// Séquence de conduite filmée directement dans la simulation, une par modèle : ouverture, démarrage, commandes, conduite, freinage, changement de place, ouvrants, arrêt.
// Usage : node scripts/sequence.mjs <modèle> <dossier de sortie>    (après npm run build ; ffmpeg nécessaire)
// Méthode : l'horloge de la page avance de 50 ms par image. Chaque pas de simulation est dessiné et gardé : 20 images par seconde, aucune image retirée, aucune coupe, aucune accélération.
//   Le calcul peut être plus lent que la vidéo ; le mouvement montré est celui de la simulation, à sa vitesse réelle.
//   Les gestes sont de vrais clics et de vraies touches du clavier. Seul le regard est tourné par l'enregistreur. Le bandeau du bas est ajouté par lui : il dit le geste, puis la valeur relue.
//   Conditions : pas d'autre voiture, pas de contrôle de police pour l'arrêt au bord (option « exercice » de la simulation), départ sur la plus longue portion sans carrefour.
//   Qualité d’image « économique » de l’application, pour un calcul plus court. Mécanismes identiques.
//   Un geste sans effet reste dans la vidéo, est écrit « sans effet » et fait échouer la commande.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELES, DEUX, HAYON } from '../tests/commandes.mjs';

const [id, sortie = '.'] = process.argv.slice(2);
if (!MODELES[id]) throw new Error(`Modèle inconnu : ${id}. Choix : ${Object.keys(MODELES).join(', ')}`);
const [nom, , pal] = MODELES[id], bvm = pal === 'manuelle', IPS = 20, L = 1024, H = 640;
mkdirSync(sortie, { recursive: true });

const nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ viewport: { width: L, height: H } }), erreurs = [];
p.on('pageerror', (e) => erreurs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
await p.addInitScript(() => {
  let v = false, T = 0, n = 1e7; const vrai = { now: performance.now.bind(performance), raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), st: window.setTimeout.bind(window), si: window.setInterval.bind(window), ct: window.clearTimeout.bind(window) }, d0 = Date.now() - performance.now(), M = new Map(); let R = new Map();
  performance.now = () => (v ? T : vrai.now()); Date.now = () => d0 + performance.now();
  window.requestAnimationFrame = (f) => { if (!v) return vrai.raf((t) => (v ? R.set(n += 1, f) : f(t))); R.set(n += 1, f); return n; };
  window.cancelAnimationFrame = (i) => { R.delete(i); vrai.caf(i); };
  window.setTimeout = (f, d = 0, ...a) => { if (!v || typeof f !== 'function') return vrai.st(f, d, ...a); M.set(n += 1, { f: () => f(...a), t: T + d }); return n; };
  window.setInterval = (f, d = 0, ...a) => { if (!v || typeof f !== 'function') return vrai.si(f, d, ...a); M.set(n += 1, { f: () => f(...a), t: T + d, d: Math.max(d, 1) }); return n; };
  window.clearTimeout = window.clearInterval = (i) => { M.delete(i); vrai.ct(i); };
  window.HORLOGE = { prendre() { T = vrai.now(); v = true; }, avancer(ms) { T += ms; for (const [i, m] of [...M]) { if (!M.has(i) || m.t > T) continue; if (m.d) m.t = T + m.d; else M.delete(i); m.f(); } const q = R; R = new Map(); q.forEach((f) => f(T)); } };
});
await p.goto(new URL('../dist/VTC_SIMULATOR.html', import.meta.url).href);
await p.evaluate((x) => { Drive.start({ root: document.querySelector('#drive'), mode: 'free', scenario: {}, sansTrafic: true, qualite: 'eco', voiture: x, passagers: 0, clientName: 'Sans client', zones: [{ env: ENV.VILLE, len: 1640, name: 'V' }], seed: 3, startS: 60, gear: 'P', onEnd() {} }); }, id);
await p.waitForFunction(() => { const s = Drive.getState(); return s?.sc2 && s.occ?.[0]?.h && s.extC; }, null, { timeout: 90000 });
const libre = await p.evaluate(() => { const s = Drive.getState(), L = [0, ...s.T.inters.map((i) => i.s), 1640]; let m = 0; for (let i = 1; i < L.length; i += 1) if (L[i] - L[i - 1] > L[m + 1] - L[m]) m = i - 1; s.car.s = Math.max(60, L[m] + 25); return Math.round(L[m + 1] - s.car.s); });
await p.waitForTimeout(1500);
/* État de départ, fixé avant la première image : voiture garée, contact coupé, ceinture détachée, vue de dehors */
await p.evaluate(([titre, manuelle]) => { const s = Drive.getState(), c = s.car, q = s.eq; c.v = 0; c.gear = manuelle ? 'N' : 'P'; c.park = true; q.contact = 0; q.verrou = false; c.lights = false; s.ceinture = false; HABITACLE.asseoir(s, 5); s.vue.y = 0.9; s.vue.p = -0.1; document.querySelectorAll('.p-msg p').forEach((x) => x.remove());
  const b = document.createElement('div'); b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;pointer-events:none;background:#07090bee;color:#f1ece2;font:600 17px/1.25 system-ui,sans-serif;padding:7px 14px;display:flex;justify-content:space-between;gap:18px;height:44px;align-items:center;box-sizing:border-box'; b.innerHTML = `<span data-g></span><span data-r style="text-align:right"></span>`; document.body.append(b); document.querySelector('#drive').style.bottom = '44px';
  const r = document.createElement('div'); r.style.cssText = 'position:fixed;z-index:99998;pointer-events:none;width:26px;height:26px;margin:-15px 0 0 -15px;border:2px solid #ffb300;border-radius:50%;box-shadow:0 0 0 2px #0008;left:-90px;top:0'; document.body.append(r);
  window.BANDEAU = (g, x) => { if (g != null) b.children[0].textContent = `${titre} · ${g}`; if (x != null) b.children[1].textContent = x; }; window.DOIGT = (x, y, appui) => { r.style.left = `${x}px`; r.style.top = `${y}px`; r.style.background = appui ? '#ffb300aa' : 'transparent'; };
  window.LIRE = (f, a) => { const s2 = Drive.getState(); return new Function('q', 'c', 's', 'a', `return (${f})`)(s2.eq, s2.car, s2, a); }; }, [nom, bvm]);
await p.evaluate(() => { window.dispatchEvent(new Event('resize')); HORLOGE.prendre(); });

const film = join(sortie, `${id}.mp4`), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(IPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', film], { stdio: ['pipe', 'inherit', 'inherit'] });
const fini = new Promise((ok, non) => { ff.on('close', (k) => (k ? non(new Error(`ffmpeg : ${k}`)) : ok())); }), cdp = await p.context().newCDPSession(p);
let images = 0; const journal = [];
const image = async (f, a) => { await p.evaluate(([g, x]) => { HORLOGE.avancer(50); if (g) new Function('s', 'a', g)(Drive.getState(), x); }, [f, a]); const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((ok) => { ff.stdin.once('drain', ok); }); images += 1; };
const attendre = async (s) => { for (let i = 0; i < s * IPS; i += 1) await image(); };
const lire = (f, a) => p.evaluate(([g, x]) => window.LIRE(g, x), [f, a]);
const bandeau = (g, r) => p.evaluate(([x, y]) => window.BANDEAU(x, y), [g, r]);
const jusqua = async (f, s, a) => { for (let i = 0; i < s * IPS; i += 1) { if (await lire(f, a)) return true; await image(); } return !!(await lire(f, a)); };
const regard = async (y, h, s = 0.6) => { const [y0, p0] = await lire('[s.vue.y,s.vue.p]'), k = Math.max(2, Math.round(s * IPS)); for (let i = 1; i <= k; i += 1) { const u = i / k, l = u * u * (3 - 2 * u); await image('s.vue.but=null;s.vue.t=performance.now()+1e6;s.vue.y=a[0];s.vue.p=a[1]', [y0 + (y - y0) * l, p0 + (h - p0) * l]); } };
/* Note le résultat relu dans l'état du véhicule, et l'affiche */
const noter = async (geste, bon, texte) => { journal.push({ geste, effet: texte, resultat: bon ? 'ok' : 'sans effet', t: +(images / IPS).toFixed(1) }); console.error(`${(images / IPS).toFixed(1)} s · ${bon ? 'ok' : 'SANS EFFET'} · ${geste}`); await bandeau(null, bon ? `✓ ${texte}` : `✗ sans effet : ${texte}`); await attendre(0.5); };
const doigt = async (X, Y, relire) => { const [x0, y0] = await p.evaluate(() => window.OU ?? [innerWidth / 2, innerHeight / 2]); for (let i = 1; i <= 6; i += 1) await image('window.DOIGT(a[0],a[1],false);window.OU=a', [x0 + (X - x0) * i / 6, y0 + (Y - y0) * i / 6]); for (let i = 0; relire && i < 12; i += 1) { const q = await relire(); if (q && q[0] === X && q[1] === Y) break; if (q) [X, Y] = q; await image('window.DOIGT(a[0],a[1],false);window.OU=a', [X, Y]); } /* la tête finit de tourner : on vise ce qui est réellement sous le doigt */ await p.evaluate(([x, y]) => window.DOIGT(x, y, true), [X, Y]); await p.mouse.click(X, Y); await image(); await image('window.DOIGT(a[0],a[1],false)', [X, Y]); };
/* Bouton de l'interface */
const bouton = async (css) => { if (!(await p.locator(css).first().isVisible())) return false; const b = await p.locator(css).first().boundingBox(); if (!b) return false; await doigt(b.x + b.width / 2, b.y + b.height / 2); return true; };
/* Direction du regard qui amène une zone devant les yeux, puis pixel où elle répond */
const vers = (zone, rang) => p.evaluate(([z0, k]) => { const s = Drive.getState(); s.sc2.updateMatrixWorld(true); const z = z0.startsWith('touche:') ? s.dalleT : s.zones.filter((o) => o.userData.nom === z0)[k]; if (!z) return null; if (s.pres) return [s.vue.y, s.vue.p]; const w = z.getWorldPosition(new THREE.Vector3()), o = s.cam2.position; return [Math.max(-3.05, Math.min(3.05, Math.atan2(-(w.x - o.x), -(w.z - o.z)))), Math.max(-0.95, Math.min(1, Math.atan2(w.y - o.y, Math.hypot(w.x - o.x, w.z - o.z)) - s.incl * (s.siege ? 0.45 : 1))), z.position.x]; }, [zone, rang]);
const pixel = (zone, rang) => p.evaluate(([z0, r]) => { const s = Drive.getState(), b = s.renderer.domElement.getBoundingClientRect(); s.sc2.updateMatrixWorld(true); s.cam2.updateMatrixWorld();
  if (z0.startsWith('touche:')) { const t = (s.tact || []).find((o) => o.nom === z0.slice(7)); if (!t) return null; const w = new THREE.Vector3(((t.x + t.w / 2) / 1048 - 0.5) * 0.262, (0.5 - (t.y + t.h / 2) / 656) * 0.164, 0).applyMatrix4(s.dalleT.matrixWorld).project(s.cam2), X = Math.round(b.left + (w.x + 1) / 2 * b.width), Y = Math.round(b.top + (1 - w.y) / 2 * b.height); return document.elementFromPoint(X, Y)?.className === 'p-regard' && EQUIP.viser(s, X, Y) === s.dalleT ? [X, Y] : null; }
  if (z0 === 'à côté') { for (let y = 0.3; y < 0.9; y += 0.08) for (const x of [0.12, 0.88, 0.2, 0.8]) { let X = Math.round(b.left + x * b.width), Y = Math.round(b.top + y * b.height); if (document.elementFromPoint(X, Y)?.className === 'p-regard' && !EQUIP.viser(s, X, Y)) return [X, Y]; } return null; }
  const z = s.zones.filter((o) => o.userData.nom === z0)[r]; if (!z) return null; const g = z.geometry; g.computeBoundingBox(); const B = g.boundingBox;
  for (const [i, j, k] of [[0.5, 0.5, 0.5], [0.3, 0.5, 0.5], [0.7, 0.5, 0.5], [0.5, 0.2, 0.5], [0.5, 0.8, 0.5], [0.2, 0.8, 0.5], [0.8, 0.8, 0.5], [0.2, 0.2, 0.5], [0.8, 0.2, 0.5], [0.5, 0.9, 0.9], [0.5, 0.9, 0.1], [0.1, 0.5, 0.2], [0.9, 0.5, 0.8]]) { const w = new THREE.Vector3(B.min.x + (B.max.x - B.min.x) * i, B.min.y + (B.max.y - B.min.y) * j, B.min.z + (B.max.z - B.min.z) * k).applyMatrix4(z.matrixWorld).project(s.cam2); if (w.z > 1 || Math.abs(w.x) > 0.96 || Math.abs(w.y) > 0.96) continue; let X = Math.round(b.left + (w.x + 1) / 2 * b.width), Y = Math.round(b.top + (1 - w.y) / 2 * b.height); if (document.elementFromPoint(X, Y)?.className !== 'p-regard') continue; if ([[0, 0], [0, 2], [0, -2], [2, 0], [-2, 0]].every(([x, y]) => EQUIP.viser(s, X + x, Y + y) === z)) return [X, Y]; } return null; }, [zone, rang]);
/* Tourne le regard vers une commande, la touche, attend la conséquence et la relit */
const agir = async (geste, zone, test, effet, { rang = 0, dehors = null, delai = 4, a } = {}) => {
  await bandeau(geste, ''); const avant = a ? await lire(a) : null, vues = dehors ? [dehors, [dehors[0] + 0.3, dehors[1]], [dehors[0] - 0.3, dehors[1]], [dehors[0] + 0.7, dehors[1]], [dehors[0] - 0.7, dehors[1]]] : [[0, 0], [0, 0.18], [0, -0.18], [0.25, 0], [-0.25, 0]]; let q = null;
  for (const d of vues) { const o = dehors ? d : await vers(zone, rang); if (!o) break; const [y, h] = dehors ? d : [o[0] + d[0], o[1] + d[1]]; await regard(y, h, d === vues[0] ? 0.6 : 0.3); q = await pixel(zone, rang); if (q) break; }
  if (!q) { await noter(geste, false, `${zone} introuvable à l’écran`); return false; }
  await doigt(...q, () => pixel(zone, rang)); const bon = await jusqua(test, delai, avant); await noter(geste, bon, effet); return bon; };
const place = async (i, texte) => { await bandeau(`changer de place : ${texte}`, ''); if (!(await p.locator(`[data-s="${i}"]`).first().isVisible())) { await bouton('#drive [data-a="siege"]'); } await bouton(`[data-s="${i}"]`); await bouton('.p-places:has([data-s]) .croix'); const bon = await jusqua(i === 5 ? 's.dehors' : `!s.dehors&&s.siege===${i}`, 1); await noter(`place : ${texte}`, bon, i === 5 ? 'vue de l’extérieur' : `assis : ${texte}`); };
const touche = async (k, bas) => { await (bas ? p.keyboard.down(k) : p.keyboard.up(k)); };
/* Roule jusqu'à une vitesse, puis lâche l'accélérateur */
const lancer = async (kmh, s = 14) => { await bandeau(`accélérer jusqu’à ${kmh} km/h`, ''); await regard(0, -0.12, 0.4); await touche('ArrowUp', true); const bon = await jusqua(`c.v*3.6>=${kmh}`, s); await touche('ArrowUp', false); await noter(`accélérer jusqu’à ${kmh} km/h`, bon, `vitesse affichée : ${Math.round(await lire('c.v*3.6'))} km/h`); };
const freiner = async () => { await bandeau('freiner jusqu’à l’arrêt', ''); await regard(0, -0.12, 0.3); const s0 = await lire('c.s'), v0 = await lire('c.v*3.6'); await touche('ArrowDown', true); const bon = await jusqua('Math.abs(c.v)<.05', 9); await touche('ArrowDown', false); await noter('freiner jusqu’à l’arrêt', bon, `de ${Math.round(v0)} à 0 km/h en ${Math.round(await lire('c.s') - s0)} m`); };

const deux = DEUX.includes(id), porteAr = deux ? 1 : 3;
try {
  await bandeau('séquence filmée dans la simulation, sans coupe', ''); await regard(2.2, -0.12, 2.2);
  await agir('ouvrir la porte du conducteur', 'Poignée extérieure, porte', 'q.porte[0]>.95', 'porte avant gauche ouverte', { rang: 0, dehors: [0.9, -0.1] });
  await place(0, 'conducteur');
  await agir('fermer la porte', 'Poignée intérieure, porte avant gauche', 'q.porte[0]===0', 'porte fermée');
  await agir('attacher la ceinture', 'Ceinture du conducteur', 's.ceinture&&!!s.occ[0].ceint', 'ceinture attachée');
  await touche('ArrowDown', true); await agir('frein appuyé, démarrer', 'Démarrer ou couper le contact', 'q.contact===2&&COMMANDES.actif(s)', 'prêt à rouler, écrans allumés'); await touche('ArrowDown', false);
  await agir('allumer les feux', 'Commodo gauche : feux de croisement', 'c.lights===true', 'feux de croisement allumés');
  await agir('essuie-glaces', 'Commodo droit : essuie-glaces', 'q.essuie===1&&q.phaseE>.2', 'balayage intermittent');
  await agir('baisser la vitre', 'Vitre avant gauche', 'q.vitre[0]>.6', 'vitre du conducteur baissée');
  { const o = await vers('Écran central', 0); if (o) await regard(o[0], o[1], 0.5); } // la taille de l'écran se juge les yeux dessus
  if (await lire('COMMANDES.petit(s)')) await agir('approcher l’écran central', 'Écran central', 's.presT>.99', 'écran vu de près');
  await agir('écran : page Climat', 'touche:Écran : Climat', 'COMMANDES.page(s)==="climat"', 'page Climat affichée');
  await agir('écran : plus chaud', 'touche:Plus chaud', 'q.cons===a+.5', 'consigne augmentée de 0,5 °C', { a: 'q.cons' });
  await agir('écran : page Carte', 'touche:Écran : Carte', 'COMMANDES.page(s)==="carte"', 'carte affichée');
  if (await lire('!!s.pres')) { await bandeau('reculer', ''); const q = await pixel('à côté', 0); if (q) await doigt(...q); await noter('reculer', await jusqua('s.presT<.01', 2), 'vue normale'); }
  if (bvm) await agir('engager la première', 'Sélecteur : 1', 'c.gear==="D"&&c.plage===1', 'première engagée'); else await agir('passer en marche avant', 'Sélecteur : D', 'c.gear==="D"', 'position D');
  if (await lire('c.park')) await agir('desserrer le frein de stationnement', 'Frein de stationnement', '!c.park', 'frein desserré');
  await agir('clignotant gauche avant de partir', 'Commodo gauche : clignotant', 'c.blinkState==="L"', 'clignotant gauche');
  await lancer(bvm ? 18 : 30); await freiner();
  await lancer(bvm ? 20 : 45);
  const PALETTES = { rapports: ['Palette gauche : rapport inférieur', 'c.plage>=1', 'rapport plus court tenu'], hyper: ['Palette gauche : rapport inférieur', 'c.plage>=1', 'rapport plus court tenu'], upod: ['Palette gauche : rapport inférieur', 'c.plage>=1', 'rapport plus court tenu'], unique: ['Palette : tirer, plus de récupération', 'PALETTES.niveau(s)===a+1', 'un cran de récupération en plus'], recup: ['Palette gauche : plus de récupération', 'PALETTES.niveau(s)===a+1', 'un cran de récupération en plus'], niveaux: ['Palette gauche : plus de récupération', 'PALETTES.niveau(s)===a+1', 'un cran de récupération en plus'], ipedal: ['Palette gauche : plus de récupération', 'PALETTES.niveau(s)===a+1', 'un cran de récupération en plus'], boost: ['Récupération renforcée', 'c.boost===true', 'récupération renforcée active'], B: ['Sélecteur : B', 'c.gear==="B"', 'position B, frein moteur renforcé'], manuelle: ['Sélecteur : 2', 'c.gear==="D"&&c.plage===2', 'deuxième engagée'], plages: ['Sélecteur : S', 'c.gear==="S"', 'position S, plages'], levier: ['Sélecteur : S', 'c.gear==="S"', 'position S, plages'], sport: ['Sélecteur : S', 'c.gear==="S"', 'programme S'] }; let X = PALETTES[pal];
  // Un rapport long laisse parfois la voiture en première à 45 km/h (Jesko) : descendre est alors refusé à juste titre, la palette de droite est montrée à la place
  if (X && /rapport inférieur$/.test(X[0]) && await lire('c.plage==null&&VOITURES.boite(s.voiture,c.v,c.throttle).rapport===1')) X = ['Palette droite : rapport supérieur', 'c.plage===2', 'rapport plus long tenu'];
  if (X) await agir(`en roulant : ${X[0].replace(/^Sélecteur : /, 'sélecteur sur ')}`, X[0], X[1], X[2], { a: /niveau/.test(X[1]) ? 'PALETTES.niveau(s)' : undefined });
  if (bvm) await lancer(32);
  await freiner();
  await agir(bvm ? 'point mort' : 'stationnement', bvm ? 'Sélecteur : N' : 'Sélecteur : P', bvm ? 'c.gear==="N"' : 'c.gear==="P"', bvm ? 'point mort' : 'position P');
  if (!(await lire('c.park'))) await agir('serrer le frein de stationnement', 'Frein de stationnement', 'c.park', 'frein serré');
  await place(deux ? 1 : 4, deux ? 'avant droit' : 'arrière droit'); await bandeau('regarder autour depuis cette place', ''); await regard(1.0, 0, 1); await regard(-1.2, 0, 1.4);
  await agir('ouvrir sa porte', deux ? 'Poignée intérieure, porte avant droite' : 'Poignée intérieure, porte arrière droite', `q.porte[${porteAr}]>.95`, 'porte ouverte');
  await place(5, 'dehors'); await regard(-0.9, -0.1, 1);
  await agir('refermer la porte de l’extérieur', 'Poignée extérieure, porte', `q.porte[${porteAr}]===0`, 'porte fermée', { rang: porteAr, dehors: [-0.9, -0.1] });
  const coffre = HAYON.includes(id) ? 'Hayon' : 'Coffre', arr = [2.9, -0.15];
  await agir(`ouvrir ${coffre === 'Hayon' ? 'le hayon' : 'le coffre'}`, coffre, 'q.coffre>.95', 'ouvert', { dehors: arr });
  await agir('refermer', coffre, 'q.coffre===0', 'fermé', { dehors: arr });
  await place(0, 'conducteur');
  await agir('couper le contact', 'Démarrer ou couper le contact', 'q.contact===0&&!COMMANDES.actif(s)', 'contact coupé, écrans éteints'); await attendre(1);
} finally { ff.stdin.end(); await fini; }
const rate = journal.filter((x) => x.resultat !== 'ok'), fautes = await lire('(s.faults||s.fautes||[]).map(x=>x.m||x.t||x.msg||JSON.stringify(x))');
writeFileSync(join(sortie, `${id}.json`), JSON.stringify({ id, nom, images, duree: images / IPS, gestes: journal, fautes, erreurs }, null, 1));
await nav.close();
console.log(`${nom} : ${journal.length - rate.length} gestes sur ${journal.length} avec leur effet, ${(images / IPS).toFixed(0)} s, ${erreurs.length} erreur de console, ${libre} m libres au départ${rate.map((x) => `\n  ✗ ${x.geste} : ${x.effet}`).join('')}`);
process.exitCode = rate.length || erreurs.length ? 1 : 0;
