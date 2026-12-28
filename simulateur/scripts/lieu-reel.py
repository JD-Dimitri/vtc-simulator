"""Prépare un lieu réel pour le simulateur : tracé de route, relief et bâtiments issus de données ouvertes.

Usage : python3 scripts/lieu-reel.py scripts/lieux/cote-des-blancs.json
Dépendances : pyarrow, numpy, tifffile, imagecodecs (préparation seulement ; le simulateur n'en a pas besoin).

Sources, lues directement dans les dépôts publics de leurs éditeurs :
- routes et bâtiments : Overture Maps, thèmes « transportation » et « buildings », données OpenStreetMap et Microsoft sous licence ODbL 1.0 ;
- altitudes : Copernicus DEM GLO-30, modèle de surface à 30 m, utilisable librement avec attribution.

Le fichier produit garde la licence ODbL 1.0 de sa source. Il indique ce qui est mesuré, lissé, estimé ou écarté.
"""
import concurrent.futures as cf, heapq, json, math, os, struct, sys, urllib.request
import numpy as np, pyarrow.fs as fs, pyarrow.parquet as pq, tifffile

D = json.load(open(sys.argv[1])); TMP = os.environ.get('LIEU_TMP', '/tmp/lieu-reel'); os.makedirs(TMP, exist_ok=True)
B = D['cadre']; s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', proxy_options=os.environ.get('HTTPS_PROXY') or None)

def wkb(b):
    e = '<' if b[0] == 1 else '>'; t = struct.unpack(e + 'I', b[1:5])[0]
    o = {2: 5, 3: 9, 6: 18}[t]; n = struct.unpack(e + 'I', b[o:o + 4])[0]; v = struct.unpack(e + f'{2 * n}d', b[o + 4:o + 4 + 16 * n])
    return [(v[2 * i], v[2 * i + 1]) for i in range(n)]
def dans(b): return b['xmin'] <= B[2] and b['xmax'] >= B[0] and b['ymin'] <= B[3] and b['ymax'] >= B[1]
def overture(theme, colonnes):
    cache = f"{TMP}/{D['id']}-{theme.split('=')[-1]}.json"
    if os.path.exists(cache): return json.load(open(cache))
    def groupes(p):
        m = pq.ParquetFile(s3.open_input_file(p)).metadata; ix = {m.row_group(0).column(i).path_in_schema: i for i in range(m.num_columns)}
        st = lambda g, n: m.row_group(g).column(ix['bbox.' + n]).statistics
        return p, [g for g in range(m.num_row_groups) if dans({'xmin': st(g, 'xmin').min, 'xmax': st(g, 'xmax').max, 'ymin': st(g, 'ymin').min, 'ymax': st(g, 'ymax').max})]
    L = [x.path for x in s3.get_file_info(fs.FileSelector(f"overturemaps-us-west-2/release/{D['version_overture']}/{theme}/"))]; out = []
    with cf.ThreadPoolExecutor(32) as ex:
        for p, G in ex.map(groupes, L):
            if G:
                for r in pq.ParquetFile(s3.open_input_file(p)).read_row_groups(G, columns=colonnes + ['geometry', 'bbox']).to_pylist():
                    if dans(r['bbox']): r['geometry'] = wkb(r['geometry']) if struct.unpack('<I', r['geometry'][1:5])[0] in (2, 3, 6) else []; out.append(r)
    json.dump(out, open(cache, 'w'), default=str); return out

# Même plan tangent que src/geo.js (WGS84) : x = −est, z = nord, en mètres
A, E2, RAD = 6378137, 0.00669437999014, math.pi / 180; LON0, LAT0 = D['origine']
k = 1 - E2 * math.sin(LAT0 * RAD) ** 2; RM = A * (1 - E2) / k ** 1.5; RN = A / math.sqrt(k)
def xz(p): return (-(p[0] - LON0) * RAD * RN * math.cos(LAT0 * RAD), (p[1] - LAT0) * RAD * RM)
def lonlat(x, z): return LON0 - x / (RN * math.cos(LAT0 * RAD)) / RAD, LAT0 + z / RM / RAD
dist = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])

# ---------- Itinéraire : plus court chemin sur le réseau réel, sens interdits respectés ----------
S = [r for r in overture('theme=transportation/type=segment', ['id', 'subtype', 'class', 'names', 'connectors', 'routes', 'speed_limits', 'access_restrictions']) if r['subtype'] == 'road']
ROUTES = {'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street'}; G, POS, SEG = {}, {}, {}
for r in S:
    if r['class'] not in ROUTES: continue
    g = [xz(p) for p in r['geometry']]; c = [0]
    for a, b in zip(g, g[1:]): c.append(c[-1] + dist(a, b))
    r['g'], r['c'] = g, c; SEG[r['id']] = r
    def at(u, g=g, c=c):
        x = u * c[-1]; i = min(max(int(np.searchsorted(c, x)) - 1, 0), len(c) - 2); f = 0 if c[i + 1] == c[i] else (x - c[i]) / (c[i + 1] - c[i]); return tuple(g[i][j] + (g[i + 1][j] - g[i][j]) * f for j in (0, 1))
    r['at'] = at; K = sorted(r['connectors'], key=lambda q: q['at'])
    for q in K: POS[q['connector_id']] = at(q['at'])
    ref = {x['ref'] for x in (r['routes'] or [])}; bon = D['route'] in ref
    sens = any(a.get('access_type') == 'denied' and (a.get('when') or {}).get('heading') == 'backward' for a in (r['access_restrictions'] or []))
    for a, b in zip(K, K[1:]):
        w = (b['at'] - a['at']) * c[-1] * (1 if bon else 4)
        G.setdefault(a['connector_id'], []).append((b['connector_id'], w, r['id'], a['at'], b['at']))
        if not sens: G.setdefault(b['connector_id'], []).append((a['connector_id'], w, r['id'], b['at'], a['at']))
pres = lambda p: min(G, key=lambda n: dist(POS[n], xz(p))); dep, arr = pres(D['depart']), pres(D['arrivee'])
F, T, P = [(0, dep)], {dep: 0}, {}
while F:
    w, n = heapq.heappop(F)
    if n == arr: break
    if w > T.get(n, 1e18): continue
    for m, q, i, a, b in G.get(n, []):
        if w + q < T.get(m, 1e18): T[m] = w + q; P[m] = (n, i, a, b); heapq.heappush(F, (w + q, m))
E = []; n = arr
while n != dep: E.append((n,) + P[n]); n = P[n][0]
E.reverse(); pts, noeuds, lim, noms, refs = [POS[dep]], [(0.0, dep)], [], [], 0.0; s = 0.0; utilises = {e[2] for e in E}
for n, _, i, a, b in E:
    r = SEG[i]; L = r['c'][-1]; u0, u1 = min(a, b) * L, max(a, b) * L; q = [r['at'](a)] + [p for p, c in (zip(r['g'], r['c']) if b > a else zip(r['g'][::-1], r['c'][::-1])) if u0 < c < u1] + [r['at'](b)]
    l = abs(b - a) * L
    for v in r['speed_limits'] or []:
        d0, d1 = v.get('between') or (0, 1); lo, hi = max(d0 * L, u0), min(d1 * L, u1)
        if hi > lo and v.get('max_speed'): lim.append((s + (lo - u0 if b > a else u1 - hi), s + (hi - u0 if b > a else u1 - lo), v['max_speed']['value']))
    if any(x['ref'] == D['route'] for x in r['routes'] or []): refs += l
    noms.append((s, s + l, (r['names'] or {}).get('primary'))); pts += q[1:]; s += l; noeuds.append((s, n))
BRUT = np.array(pts); BL = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(BRUT, axis=0).T))])

# ---------- Tracé tous les mètres : les sommets de la carte sont lissés, l'écart est mesuré ----------
def gauss(v, sigma):
    n = int(4 * sigma); w = np.exp(-.5 * (np.arange(-n, n + 1) / sigma) ** 2); w /= w.sum(); return np.convolve(np.concatenate([2 * v[0] - v[n:0:-1], v, 2 * v[-1] - v[-2:-n - 2:-1]]), w, 'valid')
u = np.arange(0, BL[-1], 1.0); X0, Z0 = np.interp(u, BL, BRUT[:, 0]), np.interp(u, BL, BRUT[:, 1]); X, Z = gauss(X0, D['lissage_trace']), gauss(Z0, D['lissage_trace'])
c = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Z)))]); m = np.arange(0, c[-1], 1.0); u2 = np.interp(m, c, u); X, Z = np.interp(m, c, X), np.interp(m, c, Z); N = len(m)
ecart = np.array([np.min(np.hypot(X0 - x, Z0 - z)) for x, z in zip(X[::5], Z[::5])]); th = np.unwrap(np.arctan2(np.gradient(X), np.gradient(Z))); courbe = np.abs(np.gradient(th)); versS = lambda v: float(np.interp(v, u2, m))

# ---------- Relief ----------
TUILES = {}
def altitude(x, z):
    lo, la = lonlat(x, z); t = (math.floor(la), math.floor(lo))
    if t not in TUILES:
        n = f"Copernicus_DSM_COG_10_{'N' if t[0] >= 0 else 'S'}{abs(t[0]):02d}_00_{'E' if t[1] >= 0 else 'W'}{abs(t[1]):03d}_00_DEM"; f = f'{TMP}/{n}.tif'
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif', f)
        TUILES[t] = tifffile.imread(f)
    R = TUILES[t]; h, w = R.shape; i = (t[0] + 1 - la) * h; j = (lo - t[1]) * w; i = min(max(i, 0), h - 1.001); j = min(max(j, 0), w - 1.001); a, b = int(i), int(j); fi, fj = i - a, j - b
    return float(R[a, b] * (1 - fi) * (1 - fj) + R[a, b + 1] * (1 - fi) * fj + R[a + 1, b] * fi * (1 - fj) + R[a + 1, b + 1] * fi * fj)
Yb = np.array([altitude(X[i], Z[i]) for i in range(0, N, 5)]); Yb = np.interp(m, m[::5][:len(Yb)], Yb); Y = gauss(Yb, D['lissage_relief']); pente = np.gradient(Y)
COTES = [-150, -75, -30, 30, 75, 150]; PAS = 20
prof = []
for i in range(0, N, PAS): fx, fz = math.sin(th[i]), math.cos(th[i]); prof.append([altitude(X[i] - fz * d, Z[i] + fx * d) - Yb[i] for d in COTES]) # d > 0 : à droite de la route
prof = np.array(prof); prof = np.stack([gauss(prof[:, j], 2.5) for j in range(len(COTES))], 1)

# ---------- Rues transversales ----------
inter = []; dejas = {i for i, _ in enumerate([])}
for s, n in noeuds[1:-1]:
    sm = versS(s); i = int(sm); cotes = set(); cl = []
    for r in SEG.values():
        if r['id'] in utilises and not any(q['connector_id'] == n for q in r['connectors']): continue
        for q in r['connectors']:
            if q['connector_id'] != n: continue
            for ds in (-12, 12):
                v = q['at'] * r['c'][-1] + ds
                if not 0 <= v <= r['c'][-1]: continue
                p = r['at'](v / r['c'][-1]); dx, dz = p[0] - X[i], p[1] - Z[i]; lat = -dx * math.cos(th[i]) + dz * math.sin(th[i])
                if abs(lat) > 6.5: cotes.add(1 if lat > 0 else -1); cl.append(r['class'])
    if cotes: inter.append([round(sm), sorted(cotes)])
prop = []
for q in inter:
    if prop and q[0] - prop[-1][0] < D['ecart_carrefours']: prop[-1][1] = sorted(set(prop[-1][1]) | set(q[1])); continue
    if 40 < q[0] < N - 60: prop.append(q)

# ---------- Bâtiments : emprises réelles à moins de 85 m ----------
bat = []; stats = {'lus': 0, 'recul': [], 'ecartes': 0, 'hauteur_connue': 0}
for r in overture('theme=buildings/type=building', ['height', 'num_floors', 'class']):
    g = [xz(p) for p in r['geometry'][:-1]]
    if len(g) < 3: continue
    cx, cz = np.mean([p[0] for p in g]), np.mean([p[1] for p in g]); d2 = np.hypot(X - cx, Z - cz); i = int(np.argmin(d2))
    if d2[i] > 85: continue
    stats['lus'] += 1; fx, fz = math.sin(th[i]), math.cos(th[i]); sd = [((p[0] - X[i]) * fx + (p[1] - Z[i]) * fz, -(p[0] - X[i]) * fz + (p[1] - Z[i]) * fx) for p in g]; ds = [q[0] for q in sd]; dd = [q[1] for q in sd]; cote = 1 if np.mean(dd) > 0 else -1; pr = min(cote * q for q in dd); larg = max(ds) - min(ds)
    recul = max(0, D['retrait'] - pr)
    if recul > 5 or min(ds) + i < 5 or max(ds) + i > N - 5: stats['ecartes'] += 1; continue
    if any(cote in q[1] and min(ds) + i - 4.6 < q[0] < max(ds) + i + 4.6 for q in prop) and pr < 88: stats['ecartes'] += 1; continue
    if recul: stats['recul'].append(recul)
    g = [(p[0] - fz * cote * recul, p[1] + fx * cote * recul) for p in g]; h = r['height'] or (r['num_floors'] or 0) * 3; stats['hauteur_connue'] += bool(h)
    air = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(g, g[1:] + g[:1]))) / 2
    if air < 12: continue
    bat.append([i, round(min(ds) + i, 1), round(max(ds) + i, 1), round(min(dd) + cote * recul, 1), round(max(dd) + cote * recul, 1), round(h or 0, 1), [round(v * 10) for p in g for v in p]])
bat.sort(key=lambda q: q[0])

# ---------- Zones et limites ----------
L50 = [(versS(a), versS(b), v) for a, b, v in lim]; vit = np.zeros(N, int)
for a, b, v in L50: vit[int(a):int(b) + 1] = v
connue = float((vit > 0).mean()); zones = []; villages = list(D['villages']) # agglomération : là où la carte donne 50 km/h ou moins
for i in range(N): # trou d'un segment à l'autre : la vitesse précédente continue
    if vit[i] == 0: vit[i] = vit[i - 1] if i else 80
for i in range(N):
    v = int(vit[i])
    if not zones or zones[-1][3] != v: zones.append([i, N, None, v])
for a, b in zip(zones, zones[1:]): a[1] = b[0]
for z in zones: z[2] = villages.pop(0) if z[3] <= 50 else D['campagne']
out = {'id': D['id'], 'nom': D['nom'], 'geo': {'lat': LAT0, 'lon': LON0, 'source': 'Overture Maps ' + D['version_overture'] + ' (© contributeurs OpenStreetMap, Microsoft)', 'licence': 'ODbL 1.0', 'precision': f"tracé lissé, écart médian {np.median(ecart):.1f} m, au plus {ecart.max():.1f} m"},
       'relief': {'source': 'Copernicus DEM GLO-30', 'licence': '© DLR e.V. 2010-2014 et © Airbus Defence and Space GmbH 2014-2018, fourni dans le cadre de COPERNICUS par l’Union européenne et l’ESA ; tous droits réservés', 'pas': PAS, 'cotes': COTES, 'h': [[round(v * 10) for v in q] for q in prof.tolist()]},
       'pas': 5, 'xz': [round(v * 100) for i in range(0, N, 5) for v in (X[i], Z[i])], 'y': [round(Y[i] * 100) for i in range(0, N, 5)], 'zones': zones, 'inter': prop, 'bat': bat,
       'bilan': {'longueur_m': N, 'part_sur_la_route_choisie': round(refs / BL[-1], 3), 'vitesse_connue': round(connue, 3), 'altitude': [round(float(Y.min()), 1), round(float(Y.max()), 1)], 'pente_max': round(float(np.abs(pente).max()), 3), 'rayon_min_m': round(1 / float(courbe.max()), 1), 'batiments': {'lus': stats['lus'], 'places': len(bat), 'ecartes': stats['ecartes'], 'recules': len(stats['recul']), 'recul_moyen_m': round(float(np.mean(stats['recul'] or [0])), 1), 'hauteur_connue': stats['hauteur_connue']}}}
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'monde', 'lieux', D['id'] + '.json'); json.dump(out, open(f, 'w'), ensure_ascii=False, separators=(',', ':')); print(os.path.getsize(f), json.dumps(out['bilan'], ensure_ascii=False), out['geo']['precision'], [z for z in zones], len(prop))
if "--rues" in sys.argv:
    for a, b, n in noms: print(int(versS(a)), int(versS(b)), n)
