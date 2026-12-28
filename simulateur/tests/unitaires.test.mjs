import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const lire = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8');
const ctx = vm.createContext({ window: {}, console, document: { createElement: () => ({ getContext: () => ({}) }) } });
ctx.window = ctx;
const executer = (code) => vm.runInContext(code, ctx);
executer(lire('panneaux.js'));
executer(lire('donnees/marques.js') + ';globalThis.MARQUES_REELLES=MARQUES_REELLES;');
executer(lire('donnees/postes.js') + ';globalThis.POSTES=POSTES;');
executer(lire('voitures.js'));
executer(lire('places.js')); // le choix de la voiture d'une course dépend du nombre de places depuis le 28/12/2026
executer(lire('donnees/cours.js'));
executer(lire('donnees/fiches.js') + ';globalThis.FICHES=FICHES;');
executer(lire('donnees/explications.js'));
const moteur = lire('moteur.js');
const securite = lire('securite.js');
const panneaux = ctx.SIGNS.list;

test('panneaux : libellés uniques, familles connues, codes corrigés', () => {
  assert.equal(panneaux.length, 124);
  const cles = panneaux.map((s) => `${s.code}|${s.name}`);
  assert.equal(new Set(cles).size, cles.length);
  const nom = (c) => panneaux.find((s) => s.code === c)?.name ?? '';
  assert.match(nom('B21c1'), /: à droite$/);
  assert.match(nom('B21d1'), /tout droit ou à droite$/);
  assert.match(nom('B21e'), /à droite ou à gauche$/);
  assert.match(nom('B44'), /chaînes/);
  assert.equal(nom('B39'), '');
});

test('panneaux : chaque code posé sur la route existe au catalogue', () => {
  const codes = new Set(panneaux.map((s) => s.code));
  const poses = [...moteur.matchAll(/sign\([^,()]*(?:\([^)]*\))?[^,()]*,'([A-Z][A-Za-z0-9-]*)'/g)].map((m) => m[1]);
  const listes = [...moteur.matchAll(/\[('[A-Z]+[0-9]+[a-z0-9]*'(?:,'[A-Z]+[0-9]+[a-z0-9]*')+)\]/g)].flatMap((m) => m[1].replaceAll("'", '').split(','));
  assert.ok(poses.length > 25 && listes.length > 20);
  for (const c of [...poses, ...listes]) assert.ok(codes.has(c), `panneau inconnu : ${c}`);
});

test('situations : panneau existant, une explication par réponse', () => {
  const L = vm.runInNewContext(`${securite.slice(securite.indexOf('const SITUATIONS='), securite.indexOf('let testP'))};SITUATIONS`);
  assert.equal(L.length, 14);
  for (const x of L) {
    assert.ok(ctx.SIGNS.find(x.c) >= 0, x.c);
    assert.equal(x.o.length, x.r.length);
    assert.ok(x.o[x.a]);
  }
});

test('fiches : 46 fiches complètes, sans contenu tiers ni lien privé', () => {
  const F = ctx.FICHES;
  assert.equal(F.length, 46);
  assert.deepEqual(['A', 'B', 'C', 'D'].map((g) => F.filter((l) => l.group === g).length), [11, 9, 8, 18]);
  for (const l of F) {
    for (const k of ['title', 'idea', 'body', 'example', 'trap', 'q', 'why']) assert.ok(l[k], `${l.id} ${k}`);
    assert.equal(l.steps.length, 4);
    assert.ok(l.options[l.answer]);
    assert.ok(!('archive' in l));
  }
});

test('position géographique : conversion réversible, cap, route fictive sans coordonnées', () => {
  const g = vm.runInNewContext(`${lire('geo.js')};globalThis.GEO`);
  const o = { lat: 48.8566, lon: 2.3522 };
  for (const [x, z] of [[0, 0], [-1000, 0], [0, 1000], [12000, -9000]]) {
    const p = g.versGeo(o, x, z); const r = g.versScene(o, p.lat, p.lon);
    assert.ok(Math.hypot(r.x - x, r.z - z) < 0.001);
  }
  const nord = g.versGeo(o, 0, 1000); const est = g.versGeo(o, -1000, 0);
  assert.ok(Math.abs((nord.lat - o.lat) * 111.2 - 1) < 0.01 && nord.lon === o.lon);
  assert.ok(est.lon > o.lon && Math.abs((est.lon - o.lon) * 73.3 - 1) < 0.01);
  assert.ok(Math.abs(g.cap(0)) < 1e-9);
  assert.ok(Math.abs(g.cap(-Math.PI / 2) - 90) < 1e-9);
  assert.equal(g.versGeo(undefined, 1, 1), null);
});

test('questions : bonnes réponses valides et toujours une explication', () => {
  for (const [m, L] of Object.entries(ctx.QB)) for (const q of L.flatMap((x) => x.qs ?? [x])) {
    if (q.t !== 'q') continue;
    assert.ok(q.a.length && q.a.every((i) => q.o[i] !== undefined), `${m} ${q.q}`);
    if (m !== 'D') assert.ok(q.ex, `${m} sans explication : ${q.q}`);
  }
});

test('réglementation : la peine en vigueur depuis le 27/06/2026 est la bonne réponse', () => {
  const q = ctx.QB.A.find((x) => x.q?.includes('maraude encourt'));
  assert.match(q.o[q.a[0]], /3 ans.*45 000/);
});

test('voitures : vitesse maximale, accélération et freinage issus du calcul', () => {
  const V = ctx.VOITURES; const essai = (v) => { let x = 0; const r = {}; for (let t = 0; t < 200; t += 0.01) { const f = V.forces(v, { throttle: 1, brake: 0 }, x); x = Math.min(v.vmax, x + (f.Fd - f.drag - 0.011 * v.m * 9.81) / v.m * 0.01); if (x * 3.6 >= 100 && !r.t100) r.t100 = t; } r.max = x * 3.6; return r; };
  // 28/12/2026 : les modèles de marque ont un temps publié ; il est contrôlé au plus près, au lieu de la fourchette large des voitures inventées
  for (const v of V.liste.filter((x) => x.marque)) { const r = essai(v); assert.ok(Math.abs(r.max - v.vmax * 3.6) < 1, `${v.id} ${r.max}`); assert.ok(Math.abs(r.t100 - v.t100) < v.t100 * 0.06, `${v.id} ${r.t100} au lieu de ${v.t100}`); }
  for (const v of V.liste.slice(1).filter((x) => !x.marque)) { const r = essai(v); assert.ok(Math.abs(r.max - v.vmax * 3.6) < 1, `${v.id} ${r.max}`); assert.ok(r.t100 > (v.rapide ? 2 : 6) && r.t100 < (v.rapide ? 5 : 14), `${v.id} ${r.t100}`); }
  const h = V.trouver('seize'); const sec = V.forces(h, { throttle: 0, brake: 1 }, 30, false).Fb; assert.ok(V.forces(h, { throttle: 0, brake: 1 }, 30, true).Fb < sec * 0.7);
});

test('modèles de marque : effectifs par énergie, critères VTC, source et valeurs plausibles', () => {
  const V = ctx.VOITURES, M = V.liste.filter((v) => v.marque), n = (k) => M.filter((v) => v.en === k).length;
  assert.deepEqual([n('e'), n('d'), n('h'), n('g'), n('x')], [10, 10, 10, 2, 4]); assert.equal(new Set(V.liste.map((v) => v.id)).size, V.liste.length);
  for (const v of M) { const d = v.dim; assert.match(v.src, /^https:\/\//, v.id); assert.ok(v.places >= 2 && v.m > 1200 && v.SCx > 0.4 && v.SCx < 1.2 && d.R > 0.29 && d.R < 0.42, v.id); assert.ok(d.L - d.emp - d.po > 0.5 && d.L - d.emp - d.po < 1.4, `${v.id} porte-à-faux arrière`); assert.equal(V.vtc(v).ok, v.forme !== 'hyper', v.id); }
  assert.ok(V.vtc({ ...V.trouver('jogger'), P: 74000 }).non.includes('84 kW')); assert.equal(V.service('520d'), '520d'); assert.equal(V.service('chiron'), 'hybride'); assert.equal(V.service('cayenne', 3), 'cayenne'); assert.equal(V.service('cayenne', 4), 'hybride'); assert.equal(V.service('520d', 4), '520d'); assert.equal(V.service('seize'), 'hybride');
});

test('rangs : places, ordre des clients et demandes selon la voiture', () => {
  const P = ctx.PLACES, V = ctx.VOITURES, D = (id, pers) => P.demande(V.trouver(id), { pers, bagages: '2 valises' });
  for (const [id, n] of [['v220d', 8], ['proace', 9], ['jogger', 7]]) { const v = V.trouver(id), O = P.ordre(v); assert.equal(v.places, n); assert.equal(P.liste(v).length, n); assert.equal(O.length, n - 1); assert.equal(new Set(O).size, n - 1); assert.ok(!O.includes(0) && !O.includes(5)); }
  for (const v of V.liste.filter((x) => x.marque)) assert.equal(P.liste(v).length, v.places, v.id);
  for (let i = 0; i < 200; i += 1) { assert.ok(D('v220d', 4).pers <= 7); assert.ok(D('proace', 12).pers === 8); const j = D('jogger', 4); assert.ok(j.pers <= 6 && (j.pers > 4) === (j.bagages === 'Aucun')); }
  assert.equal(D('chiron', 3).pers, 1);
});

test('langues : chaque texte existe dans les cinq langues', () => {
  const lignes = lire('i18n.js').split('`')[1].split('\n'); assert.ok(lignes.length > 220);
  for (const l of lignes) { const c = l.split('|'); assert.equal(c.length, 6, l); assert.ok(c.every((x) => x.trim()), l); }
  assert.equal(new Set(lignes.map((l) => l.split('|')[0])).size, lignes.length);
});
