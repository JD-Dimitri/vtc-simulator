// Contrôles dans Chromium, au format ordinateur et téléphone, hors connexion.
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const page0 = new URL('../dist/VTC_SIMULATOR.html', import.meta.url);
if (!existsSync(page0)) throw new Error('Lancer d’abord : npm run build');
const captures = process.env.CAPTURES; if (captures) mkdirSync(captures, { recursive: true });
let ok = 0; let ko = 0;
const v = (n, c, x = '') => { if (c) ok += 1; else { ko += 1; console.log('ÉCHEC', n, x); } };
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, channel: process.env.CHROMIUM ? undefined : 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const erreurs = []; const reseau = [];
for (const [n, width, height, tactile] of [['ordinateur', 1366, 768, false], ['téléphone', 390, 844, true]]) {
  const c = await nav.newContext({ viewport: { width, height }, hasTouch: tactile, isMobile: tactile, offline: true, acceptDownloads: true });
  const p = await c.newPage(); p.setDefaultTimeout(120000);
  const jusqua = (f, a) => p.waitForFunction(f, a, { timeout: 120000, polling: 100 }).catch(() => {}); // le contrôle qui suit constate l'échec éventuel
  const U = page0.href; const t = (ms) => p.waitForTimeout(ms); const e = (f, a) => p.evaluate(f, a);
  p.on('pageerror', (x) => erreurs.push(`${n} ${String(x).slice(0, 200)}`)); p.on('request', (r) => r.url().startsWith('http') && reseau.push(r.url())); p.on('dialog', (d) => { erreurs.push('fenêtre du navigateur : ' + d.message()); d.dismiss(); });
  const aller = async (r) => { await e((x) => { location.hash = x; }, r); await t(90); };
  const photo = async (nom) => { if (captures) await p.screenshot({ path: `${captures}/${n}_${nom}.png` }); };
  await p.goto(U); await t(400);

  // Toutes les pages : pas de débordement, un titre, pas de « undefined »
  const pages = ['accueil', 'formation', 'examens', 'outils', 'histoire', 'theorique-bilan', 'cartes', 'revisions', 'limites', 'panneaux', 'panneaux-entrainement', 'panneaux-situations', 'panneaux-examen', 'panneaux-revision', 'theorique', 'pratique', 'carte', 'chauffeur', 'gestion', 'conduite', ...'ABCD'.split('').map((g) => `parcours-${g}`), ...(await e(() => FICHES.map((l) => `fiche-${l.id}`))), ...(await e(() => FORM_MODULES.map((m) => `formation-${m}`))), ...(await e(() => Object.keys(ATELIERS.labs).map((k) => `calculs-${k}`)))];
  for (const r of pages) {
    await aller(r); await e(() => document.querySelectorAll('#app details').forEach((d) => { d.open = true; })); await t(30);
    const z = await e(() => ({ l: document.documentElement.scrollWidth <= innerWidth, h: !!document.querySelector('#app h1'), u: /undefined|NaN|\[object/.test(document.querySelector('#app').innerText) }));
    v(`${n} ${r}`, z.l && z.h && !z.u, JSON.stringify(z));
  }

  // Cinq espaces, sous-rubriques, anciens raccourcis
  v(`${n} cinq onglets`, (await e(() => [...document.querySelectorAll('#tabs a')].map((a) => a.textContent).join('|'))) === 'Entrée|La formation VTC et ses modules|Examens|Outils VTC numériques interactifs|Car History');
  for (const [r, onglet, sous] of [['theorique', 'examens', 2], ['pratique', 'examens', 2], ['carte', 'outils', 4], ['gestion', 'outils', 4], ['conduite', 'outils', 4], ['panneaux', 'formation', 0], ['calculs', 'formation', 0], ['histoire', 'histoire', 0]]) {
    await aller(r); v(`${n} raccourci ${r}`, await e(([o, k]) => document.querySelector('#tabs a[aria-current]')?.dataset.v === o && document.querySelectorAll('#sous a').length === k, [onglet, sous]));
  }
  await aller('outils'); v(`${n} outils ouvre une rubrique`, (await e(() => document.querySelectorAll('#sous a').length)) === 4 && await e(() => document.querySelector('#app h1').textContent.startsWith('Outils')));
  await aller('fiche-C1'); v(`${n} panneaux accessibles depuis Route 1`, await e(() => ['panneaux-entrainement', 'panneaux-situations', 'panneaux-examen', "'panneaux'"].every((k) => document.querySelector('#app').innerHTML.includes(k))));
  await aller('formation-B'); v(`${n} calculs accessibles depuis le module Gestion`, (await e(() => document.querySelectorAll('#app [onclick*="calculs-"]').length)) === 9);
  await aller('gestion'); v(`${n} calculs accessibles depuis la gestion pratique`, await e(() => !!document.querySelector('#app [onclick*="calculs"]')));
  await aller('formation'); v(`${n} tous les modules présents une fois`, await e(() => FORM_MODULES.every((m) => document.querySelectorAll(`#app a[href="#formation-${m}"]`).length === 1) && 'ABCD'.split('').every((g) => document.querySelectorAll(`#app a[href="#parcours-${g}"]`).length === 1)));

  // Examens : une épreuve, puis toutes
  const bonnes = () => e(() => { const ep = EX.eps[EX.cur]; ep.qs.forEach((q, i) => { if (q.t === 'text') return; const el = document.querySelector(`#eq .q[data-i="${i}"]`); if (q.t === 'q') q.a.forEach((k) => { const c = el.querySelectorAll('input')[k]; if (!c.checked) c.click(); }); else { el.querySelector('.qrc').value = q.r; el.querySelector('.qrc').dispatchEvent(new Event('change', { bubbles: true })); } }); });
  await e(() => { S = DEFAULT_STATE(); EX = null; gardeEX(); save(); }); await aller('theorique');
  await p.locator('[data-ep=B]').click(); await bonnes(); await p.reload(); await t(300); await aller('theorique'); await p.locator('#repr').click();
  v(`${n} copie reprise après fermeture`, (await e(() => document.querySelectorAll('#eq input:checked').length)) > 5);
  await p.locator('#rendre').click(); await photo('rendre_copie'); await p.locator('#mNon').click(); v(`${n} annuler garde la copie`, await e(() => exEnCours()));
  await p.locator('#rendre').click(); await p.locator('#mOui').click(); await t(200); await photo('note');
  v(`${n} une épreuve : note reçue`, await e(() => /20,00 \/ 20/.test(document.querySelector('#note').innerText.replace(/\s/g, ' ')) && S.theo.length === 1 && S.theo[0].partiel === 'B' && S.theo[0].notes.B === 20), await e(() => document.querySelector('#note')?.innerText));
  await p.reload(); await t(300); await aller('theorique-bilan'); v(`${n} note conservée`, await e(() => !!document.querySelector('#note')));
  await aller('theorique'); await p.locator('#tout').click();
  for (let i = 0; i < 7; i += 1) { await bonnes(); await p.locator('#rendre').click(); await p.locator('#mOui').click(); await t(60); if (i < 6) v(`${n} épreuve ${i + 1} : pas de note avant la fin`, await e((k) => S.theo.length === 1 && EX.cur === k + 1, i)); }
  v(`${n} toutes validées : bouton de remise`, await e(() => !!document.querySelector('#toutrendre') && S.theo.length === 1));
  await p.locator('#toutrendre').click(); await t(200);
  const tous = await e(() => ({ n: Object.keys(S.theo[1].notes).length, m: S.theo[1].moyenne, a: S.theo[1].admissible, l: document.querySelectorAll('#app .tbl tr').length }));
  v(`${n} toutes les notes reçues`, tous.n === 7 && tous.l === 8 && tous.m > 18 && tous.a, JSON.stringify(tous));
  await aller('theorique'); await p.locator('[data-ep=G]').click(); await e(() => { EX.eps[0].time = 1; }); await jusqua(() => !!document.querySelector('#note')); v(`${n} temps écoulé : copie rendue et notée`, await e(() => S.theo.length === 3 && !!document.querySelector('#note')));
  v(`${n} une note ne coche pas « Compris »`, (await e(() => comprisGlobal().a)) === 0);

  // Parcouru, compris et exercice restent séparés
  await e(() => { S = DEFAULT_STATE(); save(); }); await p.goto(`${U}#fiche-D17`); await p.reload(); await t(250);
  const dd = () => e(() => [...document.querySelectorAll('#jf dd')].map((x) => x.textContent));
  v(`${n} fiche ouverte`, (await dd()).join() === '1 / 3,0 / 3,0 / 1', await dd());
  await e(() => { document.querySelectorAll('#exo input')[fiche('D17').answer].click(); document.querySelector('#exo button').click(); });
  v(`${n} bonne réponse sans « Compris »`, (await dd()).join() === '1 / 3,0 / 3,1 / 1', await dd());
  await e(() => document.querySelector('[data-ok="0"]').click()); v(`${n} case Compris`, (await dd())[1] === '1 / 3');
  await p.fill('#nt', 'ma note'); await p.reload(); await t(250);
  v(`${n} progression et note conservées`, (await dd()).join() === '1 / 3,1 / 3,1 / 1' && (await p.inputValue('#nt')) === 'ma note', await dd());
  v(`${n} jauge globale`, (await e(() => comprisGlobal().a)) === 1);
  await e(() => document.querySelector('[data-ok="0"]').click()); v(`${n} case décochée`, (await dd())[1] === '0 / 3');
  await e(() => { document.querySelectorAll('#exo input')[2].click(); document.querySelector('#exo button').click(); });
  v(`${n} erreur expliquée et ajoutée aux révisions`, (await e(() => document.querySelector('#exr').innerText)).includes('Vous avez répondu') && (await e(() => aRevoir().length)) === 1);
  await e(() => { document.querySelectorAll('#app details').forEach((d) => { d.open = true; }); document.querySelector('[data-fx="1"]').click(); });
  v(`${n} schéma pas à pas`, (await e(() => document.querySelectorAll('#flux .on').length)) === 1);

  // Calculs vérifiés à la main
  const lab = async (k, champs) => { await aller(`calculs-${k}`); return e((ch) => { for (const [i, x] of Object.entries(ch)) { const el = document.getElementById(i); el.value = x; el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); } return document.querySelector('#labOutput').innerText.replace(/\s/g, ' '); }, champs); };
  let r = await lab('marge', { cost: 40, rate: 25, tax: 10 }); v(`${n} marge 40 € à 25 %`, r.includes('50,00 €') && r.includes('55,00 €'), r);
  r = await lab('marge', { cost: 80, mode: 'marque', rate: 20 }); v(`${n} marque 20 %`, r.includes('100,00 €'), r);
  r = await lab('marge', { cost: 40, mode: 'prix', rate: 50 }); v(`${n} prix connu`, r.includes('10,00 €') && r.includes('25 %'), r);
  r = await lab('rentabilite', { ca: 50000, cv: 20000, cf: 12000, panier: 25 }); v(`${n} seuil`, r.includes('20 000,00 €') && r.includes('800'), r);
  r = await lab('amort', { base: 32000, years: 5, months: 240 }); v(`${n} amortissement`, r.includes('4 266,67 €') && r.includes('6 400,00 €'), r);
  r = await lab('binome', { tk: 0.3, tj: 350, km: 890, days: 2 }); v(`${n} binôme`, r.includes('967,00 €'), r);
  r = await lab('tva', { ht: 318, tax: 10, deductible: 40 }); v(`${n} crédit de TVA`, r.toLowerCase().includes('crédit de tva') && r.includes('8,20 €'), r);
  r = await e(() => CALCS.find((x) => x.id === 'exces').f({ mes: 140, lim: 80, agglo: 0 }).replace(/<[^>]+>/g, '')); v(`${n} excès de vitesse`, /6 point/.test(r) && /300,00/.test(r) && /Délit/.test(r), r);

  // Panneaux
  await aller('panneaux-entrainement'); await e(() => document.querySelectorAll('#tp .optb')[(testP.q[0].a + 1) % 4].click());
  v(`${n} erreur : le panneau confondu est montré`, (await e(() => document.querySelectorAll('#cor .cmp canvas').length)) === 1 && (await e(() => panErreurs().length)) === 1);
  await e(() => { document.querySelector('#sv').click(); for (let i = 1; i < 20; i += 1) { document.querySelectorAll('#tp .optb')[testP.q[i].a].click(); document.querySelector('#sv').click(); } });
  v(`${n} série de 20`, (await e(() => document.querySelector('#tp .big').textContent)).includes('19 / 20'));
  await aller('panneaux-examen'); await e(() => { document.querySelector('#dex').click(); for (let i = 0; i < 40; i += 1) document.querySelectorAll('#tp .optb')[(testP.q[i].a + (i < 6 ? 1 : 0)) % 4].click(); });
  v(`${n} examen 34 / 40 non réussi`, (await e(() => document.querySelector('#tp').innerText)).includes('Il faut 35') && (await e(() => S.pan.ex[0].n)) === 34);
  await e(() => { sitN = 0; }); await aller('panneaux-situations'); await e(() => { const L = SIGNS.list; [...document.querySelectorAll('#s1 .optb')].find((b) => b.textContent === L[SIGNS.find('AB1')].name).click(); document.querySelectorAll('#s2 .optb')[1].click(); });
  v(`${n} situation : chaque réponse expliquée`, (await e(() => document.querySelectorAll('#c2 li').length)) === 3 && (await e(() => S.pan.sit.AB1)) === false);
  v(`${n} aucun « Compris » automatique`, (await e(() => comprisGlobal().a)) === 0);

  // Sauvegarde, reprise du guide
  await e(() => { S.fi.ok.A1 = { 0: 1 }; GTAB = 'export'; go('gestion'); }); await t(150);
  const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Exporter', exact: true }).nth(4).click()]); const f = await d.path();
  await e(() => { closeModal(); S = DEFAULT_STATE(); save(); route(); }); await t(100); await p.setInputFiles('#imp', { name: 's.json', mimeType: 'application/json', buffer: (await import('node:fs')).readFileSync(f) }); await t(300);
  v(`${n} export puis import`, await e(() => S.fi.ok.A1[0] === 1 && S.fi.notes.D17 === 'ma note' && S.pan.ex.length === 1));
  await e(() => { GTAB = 'export'; go('gestion'); }); await t(100); await p.setInputFiles('#imp', { name: 'g.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ schema: 1, states: { B1: 'done', B2: 'review' }, answers: { B1: 0 }, notes: { B1: 'x' }, last: 'B2' })) }); await t(300);
  v(`${n} reprise de la progression du guide`, await e(() => nbFiche('ok', fiche('B1')) === 3 && S.fi.rev.B2 === 1 && S.fi.notes.B1 === 'x' && S.fi.ok.A1[0] === 1));
  v(`${n} ancienne étape « marge » reprise dans la fiche`, await e(() => { const s = migrer({ read: { CALC: { 5: 1 } }, vu: {} }); return s.fi.ok.D17[2] === 1 && !s.read.CALC[5]; }));

  // Gestion : quatre notions distinctes, calcul contrôlé
  const k = await e(() => { const s = S; S = DEFAULT_STATE(); S.day = 3; S.courses = [{ day: 1, prix: 110, kmC: 20, kmV: 5, min: 30, fuelL: 1, note: 5 }]; S.recettes = [{ ttc: 110, taux: 10 }]; S.charges = [{ cat: 'Commission plateforme', ttc: 24, taux: 20, ded: true }, { cat: 'Carburant', ttc: 12, taux: 20, ded: true }]; const a = kpi(); S.charges.push({ cat: 'Assurance', ttc: 200, taux: 0, ded: true }); const b = kpi(); S = s; return { a, b }; });
  const proche = (a, b) => Math.abs(a - b) < 0.01;
  v(`${n} CA, marge, résultat, trésorerie`, proche(k.a.caHT, 100) && proche(k.a.mcv, 70) && proche(k.a.fixes, 9720 / 365 * 3) && proche(k.a.resultat, 70 - 9720 / 365 * 3) && proche(k.a.cotis, 21.2) && proche(k.a.tresor, 110 - 36 - 9720 / 365 * 3), JSON.stringify(k.a));
  v(`${n} facture réelle sans double compte`, proche(k.b.fixes, 200 + 7320 / 365 * 3), k.b.fixes);

  // Conduite : cinq modes, puis course payée
  await e(() => { closeModal(); unlockAll(); });
  const fige = () => e(() => { Drive.getState().renderer.render = () => {}; });
  for (const [nom, js] of [['guidée', 'courseGuidee()'], ['libre', 'startFree({z:"mix"})'], ['panneaux', 'startFree({signTrack:true})'], ['autoroute de nuit', 'startFree({z:"auto",n:true})'], ['montagne', 'startFree({z:"mont"})']]) {
    await e(js); await jusqua(() => Drive.isRunning() && Drive.getState().t > 0); await t(1500); await photo(nom.replaceAll(' ', '_'));
    v(`${n} conduite ${nom}`, await e(() => Drive.isRunning() && Drive.getState().t > 0));
    const coupes = await e(() => [...document.querySelectorAll('#drive button,.p-bandeau')].filter((x) => { const b = x.getBoundingClientRect(); return x.offsetParent && (b.left < 0 || b.right > innerWidth || b.bottom > innerHeight); }).map((x) => x.textContent)); v(`${n} conduite ${nom} : rien de coupé`, !coupes.length, coupes);
    const lim = await e(() => { const s = Drive.getState(); return [s.T.LIM[2], s.T.lims[0]?.v]; }); if (nom === 'montagne' || nom === 'autoroute de nuit') v(`${n} ${nom} : limite cohérente au départ`, lim[0] >= 70, lim);
    await fige(); await p.locator('.p-barre [data-a=retour]').click(); await p.locator('#mOui').click(); await jusqua(() => !Drive.isRunning()); v(`${n} conduite ${nom} : retour`, !(await e(() => Drive.isRunning()))); await e(() => closeModal());
  }
  // Places, regard, personnages
  await e(() => courseGuidee()); await p.waitForFunction(() => window.VIE.pret && Drive.getState().occ && Drive.getState().occ[4] && (Drive.getState().passants || []).length > 1, null, { timeout: 240000 }); await photo('personnages'); // ensuite, l'image n'est plus dessinée : seuls les calculs comptent
  await e(() => { const s = Drive.getState(); window.__dessin = s.renderer.render; s.renderer.render = () => {}; });
  const oeil = () => e(() => { const c2 = Drive.getState().cam2; return [c2.position.x, c2.position.z]; });
  for (let i = 0; i < 5; i += 1) {
    await e((k) => HABITACLE.asseoir(Drive.getState(), k), i); await jusqua((k) => { const s = Drive.getState(); return Math.abs(s.cam2.position.x - HABITACLE.SIEGES[k].x) < 0.02 && Math.abs(s.cam2.position.z - HABITACLE.SIEGES[k].z) < 0.02 && Object.entries(s.occ).every(([a, b]) => b.g.visible === (+a !== k)); }, i);
    const o = await oeil(); const z = await e((k) => ({ s: HABITACLE.SIEGES[k], v: Object.entries(Drive.getState().occ).map(([a, b]) => [+a, b.g.visible]) }), i);
    v(`${n} place ${i + 1} : yeux à la bonne place`, Math.abs(o[0] - z.s.x) < 0.02 && Math.abs(o[1] - z.s.z) < 0.02, o);
    v(`${n} place ${i + 1} : on ne voit pas son propre corps`, z.v.every(([a, b]) => b === (a !== i)), JSON.stringify(z.v));
    for (const [d, test] of [['ar', (y) => Math.abs(y) > 2.8], ['g', (y) => y > 1.2], ['d', (y) => y < -1.2], ['av', (y) => Math.abs(y) < 0.1]]) { await e((x) => HABITACLE.regarder(Drive.getState(), x), d); await p.waitForFunction(() => !Drive.getState().vue.but, null, { timeout: 120000, polling: 100 }); v(`${n} place ${i + 1} : regard ${d}`, test(await e(() => Drive.getState().vue.y))); }
  }
  if (tactile) v(`${n} pédales et volant entièrement accessibles`, await e(() => ['.ped.fr', '.ped.ac', '.p-volant'].every((q) => { const b = document.querySelector(q).getBoundingClientRect(); return [[0.5, 0.1], [0.5, 0.5], [0.5, 0.95]].every(([x, y]) => document.elementFromPoint(b.left + b.width * x, b.top + b.height * y)?.closest(q)); })));
  await p.keyboard.press('v'); v(`${n} touche V : place suivante`, (await e(() => Drive.getState().siege)) === 0);
  await p.locator('.p-barre [data-a=siege]').click(); await t(300); if (captures) { await e(() => { Drive.getState().renderer.render = window.__dessin; }); await t(2500); await photo('places'); await e(() => { Drive.getState().renderer.render = () => {}; }); }
  v(`${n} panneau des places entier à l'écran`, await e(() => { const b = document.querySelector('.p-places').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= document.querySelector('.p-barre').getBoundingClientRect().top + 1; }));
  const nav2 = await e(() => { const s = Drive.getState(); const a = GEO.position(s); const w = s.api.wpos(s.T, s.car.s, s.car.d, 0); s.car.d += 1; const b = GEO.position(s); s.car.d += 12; const h = GEO.position(s); s.car.d -= 13; const k = GEO.position(s); return { pareil: a.x === w[0] && a.z === w[2] && k.x === a.x, bouge: Math.hypot(b.x - a.x, b.z - a.z), hors: !h.surRoute && a.surRoute, fictive: a.fictive && a.geo === null, lieu: a.lieu }; });
  v(`${n} GPS : même position que la voiture, sans recalage artificiel`, nav2.pareil && Math.abs(nav2.bouge - 1) < 0.01 && nav2.hors && nav2.fictive && nav2.lieu === 'Villebourg', JSON.stringify(nav2));
  const foule = await e(() => { const s = Drive.getState(); const L = s.passants; return { rue: L.every((q) => q.oa > 0.9 && q.oa < 3.1), croise: L.every((a, i) => L.every((b, j) => i === j || a.cote !== b.cote || Math.hypot(a.s - b.s, a.oa - b.oa) > 0.35)) }; });
  v(`${n} passants sur le trottoir, sans se traverser`, foule.rue && foule.croise, JSON.stringify(foule));
  await e(() => { const s = Drive.getState(); s.renderer.render = () => {}; }); await p.locator('.p-barre [data-a=retour]').click(); await p.locator('#mOui').click(); await jusqua(() => !Drive.isRunning()); await e(() => closeModal());
  v(`${n} personnages libérés en quittant`, (await e(() => window.__PS_HUMAN__.H.mix.length)) === 0);

  await e(() => { S.courses = []; S.recettes = []; S.charges = []; go('chauffeur'); }); await t(150); await p.getByRole('button', { name: 'Accepter' }).first().click(); await p.locator('#wgo').click(); await t(2200); await fige();
  await e(() => { const s = Drive.getState(); s.car.s = s.endS - 20; s.car.v = 0; }); await jusqua(() => S.recettes.length > 0 && !!document.querySelector('#modal .tbl')); await t(200);
  const fin = await e(() => ({ r: S.recettes.length, p: S.courses[0]?.prix, f: S.courses[0]?.fuelCost, c: S.charges.find((x) => x.cat === 'Carburant')?.ttc, m: document.querySelector('#modal').innerText }));
  v(`${n} course : recette, carburant et bilan concordent`, fin.r === 1 && fin.p > 0 && fin.f === fin.c && fin.m.includes('Marge de la course') && fin.m.includes('pas encore votre bénéfice'), JSON.stringify(fin).slice(0, 300)); await photo('fin_de_course');
  await c.close();
}
v('aucune erreur JavaScript', !erreurs.length, erreurs.slice(0, 5)); v('aucune requête réseau', !reseau.length, reseau.slice(0, 3));
await nav.close(); console.log(`${ok} contrôles réussis, ${ko} échec(s)`); process.exit(ko ? 1 : 0);
