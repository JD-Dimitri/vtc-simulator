// Contrôles dans Chromium, au format ordinateur et téléphone, hors connexion.
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const page0 = new URL('../dist/VTC_SIMULATOR.html', import.meta.url);
if (!existsSync(page0)) throw new Error('Lancer d’abord : npm run build');
const captures = process.env.CAPTURES; if (captures) mkdirSync(captures, { recursive: true });
let ok = 0; let ko = 0; let demande = false; // vrai pendant l'essai des images en ligne, demandées par la personne
const v = (n, c, x = '') => { if (c) ok += 1; else { ko += 1; console.log('ÉCHEC', n, x); } };
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, channel: process.env.CHROMIUM ? undefined : 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const erreurs = []; const reseau = [];
for (const [n, width, height, tactile] of [['ordinateur', 1366, 768, false], ['téléphone', 390, 844, true]]) {
  const c = await nav.newContext({ viewport: { width, height }, hasTouch: tactile, isMobile: tactile, offline: true, acceptDownloads: true });
  const p = await c.newPage(); p.setDefaultTimeout(120000);
  const jusqua = (f, a) => p.waitForFunction(f, a, { timeout: 120000, polling: 100 }).catch(() => {}); // le contrôle qui suit constate l'échec éventuel
  const U = page0.href; const t = (ms) => p.waitForTimeout(ms); const e = (f, a) => p.evaluate(f, a);
  p.on('pageerror', (x) => erreurs.push(`${n} ${String(x).slice(0, 200)}`)); p.on('request', (r) => r.url().startsWith('http') && !demande && reseau.push(r.url())); p.on('dialog', (d) => { erreurs.push('fenêtre du navigateur : ' + d.message()); d.dismiss(); });
  const aller = async (r) => { await e((x) => { location.hash = x; }, r); await t(90); };
  const photo = async (nom) => { if (captures) await p.screenshot({ path: `${captures}/${n}_${nom}.png` }); };
  await p.goto(U); await t(400);

  // Toutes les pages : pas de débordement, un titre, pas de « undefined »
  const pages = ['accueil', 'formation', 'examens', 'outils', 'passagers', 'planete', 'histoire', 'contact', 'connexion', 'admin', 'theorique-bilan', 'cartes', 'revisions', 'limites', 'panneaux', 'panneaux-entrainement', 'panneaux-situations', 'panneaux-examen', 'panneaux-revision', 'theorique', 'pratique', 'carte', 'chauffeur', 'gestion', 'conduite', ...'ABCD'.split('').map((g) => `parcours-${g}`), ...(await e(() => FICHES.map((l) => `fiche-${l.id}`))), ...(await e(() => FORM_MODULES.map((m) => `formation-${m}`))), ...(await e(() => Object.keys(ATELIERS.labs).map((k) => `calculs-${k}`)))];
  for (const r of pages) {
    await aller(r); await e(() => document.querySelectorAll('#app details').forEach((d) => { d.open = true; })); await t(30);
    const z = await e(() => ({ l: document.documentElement.scrollWidth <= innerWidth, h: !!document.querySelector('#app h1'), u: /undefined|NaN|\[object/.test(document.querySelector('#app').innerText) }));
    v(`${n} ${r}`, z.l && z.h && !z.u, JSON.stringify(z));
  }

  // Cinq espaces, sous-rubriques, anciens raccourcis
  v(`${n} sept onglets, dans l'ordre demandé`, (await e(() => [...document.querySelectorAll('#tabs a')].map((a) => a.textContent).join('|'))) === 'Entrée|Histoire de l’automobile|La formation VTC et ses modules|Examens : entraînements|Outils VTC numériques interactifs|Contact|Connexion');
  for (const [r, onglet, sous] of [['theorique', 'examens', 2], ['pratique', 'examens', 2], ['carte', 'outils', 4], ['gestion', 'outils', 4], ['conduite', 'outils', 4], ['panneaux', 'formation', 0], ['calculs', 'formation', 0], ['histoire', 'histoire', 0]]) {
    await aller(r); v(`${n} raccourci ${r}`, await e(([o, k]) => document.querySelector('#tabs a[aria-current]')?.dataset.v === o && document.querySelectorAll('#sous a').length === k, [onglet, sous]));
  }
  await aller('outils'); v(`${n} outils ouvre une rubrique`, (await e(() => document.querySelectorAll('#sous a').length)) === 4 && await e(() => document.querySelector('#app h1').textContent.startsWith('Outils')));
  await aller('fiche-C1'); v(`${n} panneaux accessibles depuis Route 1`, await e(() => ['panneaux-entrainement', 'panneaux-situations', 'panneaux-examen', "'panneaux'"].every((k) => document.querySelector('#app').innerHTML.includes(k))));
  await aller('formation-B'); v(`${n} calculs accessibles depuis le module Gestion`, (await e(() => document.querySelectorAll('#app [onclick*="calculs-"]').length)) === 9);
  await aller('gestion'); v(`${n} calculs accessibles depuis la gestion pratique`, await e(() => !!document.querySelector('#app [onclick*="calculs"]')));
  await aller('formation'); v(`${n} tous les modules présents une fois`, await e(() => FORM_MODULES.every((m) => document.querySelectorAll(`#app a[href="#formation-${m}"]`).length === 1) && 'ABCD'.split('').every((g) => document.querySelectorAll(`#app a[href="#parcours-${g}"]`).length === 1)));

  // Accueil, langues, comptes hors connexion, croix de fermeture
  await aller('accueil'); v(`${n} accueil : présentation puis onglets`, await e(() => { const h = [...document.querySelectorAll('#app h2')].map((x) => x.textContent.replace(/\s/g, ' ')); return h[0] === 'C’est quoi, ce site ?' && h.indexOf('Les onglets du site') < h.indexOf('Votre parcours') && document.querySelectorAll('.ong .card').length === 6; }));
  v(`${n} drapeau réduit d'un tiers`, (await e(() => document.querySelector('.drap i').getBoundingClientRect().width)) === 19);
  for (const [l, sens, mot] of [['en', 'ltr', 'Home'], ['ja', 'ltr', 'ホーム'], ['it', 'ltr', 'Inizio'], ['ar', 'rtl', 'الرئيسية'], ['ur', 'rtl', 'سرورق']]) {
    await p.selectOption('#langue', l); const reste = {};
    for (const r of ['accueil', 'contact', 'connexion', 'examens', 'outils']) { await aller(r); reste[r] = await e(() => ({ large: document.documentElement.scrollWidth > innerWidth, fr: [...document.querySelectorAll('#app h1,#app h2,#app h3,#app label,#app button,#app dt,#app .lead,#app .card p')].flatMap((x) => [...x.childNodes]).filter((x) => x.nodeType === 3 && /\S{3}/.test(x.nodeValue) && TR[plat(x.nodeValue)]).map((x) => x.nodeValue).slice(0, 3) })); }
    v(`${n} langue ${l} : pages traduites, sens de lecture`, (await e(() => document.querySelector('#tabs a').textContent)) === mot && (await e(() => document.documentElement.dir)) === sens && Object.values(reste).every((x) => !x.large && (!x.fr.length || l === 'it' || l === 'en')), JSON.stringify(reste));
    await aller('fiche-A1'); v(`${n} langue ${l} : cours signalé en français`, await e(() => document.querySelector('#app').lang === 'fr' && document.querySelector('#app').dir === 'ltr' && !document.querySelector('#avis').hidden));
  }
  await p.reload(); await t(300); v(`${n} langue gardée après fermeture`, (await e(() => LANG)) === 'ur'); await p.selectOption('#langue', 'fr'); await aller('accueil'); v(`${n} retour au français exact`, (await e(() => document.querySelector('#tabs a').textContent)) === 'Entrée');
  await aller('connexion'); v(`${n} connexion : copie hors ligne annoncée, bouton inactif`, await e(() => !!document.querySelector('#hors') && document.querySelector('#xv').disabled));
  await p.fill('#xm', 'essai'); await p.locator('.oeil').click(); v(`${n} œil : mot de passe affiché puis masqué`, (await e(() => document.querySelector('#xm').type)) === 'text'); await p.locator('.oeil').click(); v(`${n} œil : masqué`, (await e(() => document.querySelector('#xm').type)) === 'password');
  await p.locator('#xo').click(); v(`${n} mot de passe oublié : choix e-mail ou SMS`, (await e(() => document.querySelectorAll('[name=canal]').length)) === 2);
  await e(() => informer('Essai', 'Texte')); await p.locator('#modal .croix').click(); v(`${n} croix : fenêtre fermée`, (await e(() => document.querySelector('#modal').innerHTML)) === '');

  // Documentation : chaque solution est juste, un essai vide ou faux ne passe pas
  await aller('admin'); await jusqua(() => !!document.querySelector('#doc')); v(`${n} cours : seize solutions justes, réponses fausses refusées`, await e(() => DOC_L.length === 16 && DOC_L.filter((l) => l.ch === 'Tests').length === 6 && document.querySelectorAll('.docl').length === 2 && DOC_L.every((l) => docVerifier(l, l.s).ok && !docVerifier(l, '').ok && !docVerifier(l, 'const x = 1;').ok)), await e(() => DOC_L.map((l) => docVerifier(l, l.s).ok)));
  await p.locator('[data-l="4"]').click(); await p.fill('#drep', 'function prix(km){ return 2*km; }'); await p.locator('#dver').click(); v(`${n} cours : erreur expliquée`, (await e(() => document.querySelector('#dmsg').innerText)).includes('0,20')); await p.fill('#drep', 'function prix(km){ return 5+2*km; }'); await p.locator('#dver').click(); await p.locator('[name=dc][value="1"]').check(); await photo('cours');
  v(`${n} cours : réussite et « compris » séparés`, await e(() => S.doc[4].ok === 1 && S.doc[4].c === 1 && document.documentElement.scrollWidth <= innerWidth)); await p.locator('.docc .croix').click(); v(`${n} cours : prompt complet présent`, await e(() => DOC_PROMPT.length > 4000 && document.querySelector('.docp').textContent === DOC_PROMPT && !DOC_PROMPT.includes('agent de sécurité'))); await e(() => { S.doc = {}; save(); });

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
  // Carte professionnelle : cas réel ou fictif, puis lancement du parcours
  await e(() => { window.__s = S; S = DEFAULT_STATE(); save(); }); await aller('chauffeur'); await aller('carte'); await p.locator('#e_l').click(); v(`${n} carte : numéro exigé pour lancer`, await e(() => !!document.querySelector('#modal .box') && !S.cp)); await e(() => closeModal());
  await p.locator('#e_x').click(); await p.locator('#e_l').click(); await t(200); v(`${n} cas fictif : numéro de la bonne forme, parcours lancé`, await e(() => /^XX-\d{4}HE\d{5}$/.test(S.cp.num) && location.hash === '#chauffeur' && OFFERS.length > 0 && CARTE_STEPS.every((x) => !S.carte[x.id])));
  await aller('carte'); await p.locator('[name=cas][value=reel]').check(); await p.fill('#e_c', 'ab-1234he11338'); await p.locator('#e_l').click(); await t(200); v(`${n} cas réel : parcours lancé, numéro jamais envoyé`, await e(() => S.cp.cas === 'reel' && S.cp.num === 'AB-1234HE11338' && !JSON.stringify(sansCarte(S)).includes('11338') && location.hash === '#chauffeur')); await e(() => { S = window.__s; save(); });
  // Choix de la voiture et mode fantaisiste
  // Compteur SPEEDOMETER Auto : même vitesse, même limite et même distance que le simulateur
  await e(() => startFree({ z: 'ville' })); await jusqua(() => Drive.isRunning() && Drive.getState().sc2);
  v(`${n} compteur masqué au départ`, await p.locator('.p-compteur').isHidden());
  await p.locator('[data-a=menu]').click(); await p.locator('[data-m=compteur]').click(); v(`${n} compteur ouvert depuis le menu, conduite reprise`, await p.locator('.p-compteur').isVisible() && await e(() => !Drive.getState().paused));
  await e(() => { const s = Drive.getState(); s.car.gear = 'D'; s.car.park = false; s.car.v = 12; s.keys.arrowup = true; }); await t(2500);
  const cpt = await e(() => { const s = Drive.getState(), q = (x) => document.querySelector('.p-compteur .speedometer-v2').shadowRoot.querySelector(x), b = s.compteur.bilan(), z = (x) => document.querySelector(x).getBoundingClientRect(), c = z('.p-compteur'), touche = (r) => r.width && c.left < r.right && r.left < c.right && c.top < r.bottom && r.top < c.bottom; return { ecart: Math.abs(+q('#big').textContent - Math.abs(s.car.v) * 3.6), limite: q('#dial .second').textContent === 'Limite ' + s.limit, tag: q('#tag').textContent, dist: Math.abs(b.distance - s.car.dist), gene: ['.p-pedales', '.p-volant', '.p-barre', '.p-bandeau'].filter((x) => touche(z(x))), dedans: c.left >= 0 && c.right <= innerWidth && c.bottom <= innerHeight }; });
  v(`${n} compteur : vitesse, limite et distance du simulateur`, cpt.ecart < 3 && cpt.limite && cpt.tag === 'SIMULATEUR' && cpt.dist < 5, JSON.stringify(cpt)); v(`${n} compteur : ne recouvre aucune commande`, !cpt.gene.length && cpt.dedans, JSON.stringify(cpt)); await photo('compteur');
  await p.locator('.p-compteur .croix').click(); v(`${n} compteur : croix`, await p.locator('.p-compteur').isHidden());
  await e(() => { Drive.stop(true); }); v(`${n} compteur retiré à la fin`, await e(() => !document.querySelector('.speedometer-v2')));
  await e(() => { window._gps = { n: 0, stop: 0 }; navigator.geolocation.watchPosition = (ok) => { window._gps.n += 1; window._gps.ok = ok; return 7; }; navigator.geolocation.clearWatch = () => { window._gps.stop += 1; }; });
  await aller('compteur'); v(`${n} compteur GPS : rien demandé avant l'appui`, await e(() => window._gps.n === 0 && !!document.querySelector('#app h1')));
  await p.locator('#cptGo').click(); await e(() => { for (let i = 0; i < 9; i += 1) window._gps.ok({ timestamp: 1e12 + i * 1000, coords: { latitude: 48 + i * 1.8e-4, longitude: 2, accuracy: 5, speed: 20, altitude: null, altitudeAccuracy: null, heading: 0 } }); }); await t(200);
  v(`${n} compteur GPS : 72 km/h`, await e(() => document.querySelector('.speedometer-v2').shadowRoot.querySelector('#big').textContent === '72' && document.documentElement.scrollWidth <= innerWidth));
  await aller('conduite'); v(`${n} compteur GPS : suivi arrêté en quittant la page`, await e(() => window._gps.stop === 1));

  await aller('conduite'); await p.locator('[data-auto=citadine]').click(); await e(() => startFree({ z: 'ville' })); await jusqua(() => Drive.isRunning() && Drive.getState().sc2); v(`${n} voiture choisie utilisée`, await e(() => Drive.getState().voiture.id === 'citadine' && document.querySelector('.p-bandeau dd').textContent === 'Citadine électrique'));
  await fige(); await e(() => Drive.stop(true)); await aller('conduite'); await p.locator('[data-auto=seize]').click(); const avant = await e(() => JSON.stringify([S.points, S.courses, S.theo, S.prat, S.read, S.fi]));
  await p.locator('#fanta').click(); await jusqua(() => Drive.isRunning() && Drive.getState().sc2 && Drive.getState().t > 0); await t(800); await photo('fantaisie'); await fige();
  const vite = await e(() => { const s = Drive.getState(), c = s.car, r = { libre: s.T.LIM[2000] >= 900, trafic: s.ai.length }; c.gear = 'D'; c.park = false; s.keys.arrowup = true; const a = c.s, b = s.t; r.cap = VOITURES.liste.map((x) => x.vmax * 3.6); return Object.assign(r, { a, b }); });
  await jusqua(() => Drive.getState().mes?.p[200] != null); const m1 = await e(() => { const s = Drive.getState(); return { p: s.mes.p, v: s.car.v * 3.6, f: s.faults.length, ecran: document.querySelector('.p-bandeau [data-v]').textContent }; });
  v(`${n} fantaisie : circuit sans limitation, sans trafic, accélération crédible`, vite.libre && vite.trafic === 0 && m1.p[100] > 2 && m1.p[100] < 3.5 && m1.p[200] > 4 && m1.p[200] < 7.5 && m1.f === 0, JSON.stringify([vite, m1]));
  await e(() => { const s = Drive.getState(); s.keys.arrowup = false; s.keys.arrowdown = true; }); await jusqua(() => !!Drive.getState().mes.fr); const fr = await e(() => Drive.getState().mes.fr); const theo = (fr.v / 3.6) ** 2 / (2 * 1.25 * 9.81); v(`${n} fantaisie : distance de freinage physique`, fr.d > theo * 0.7 && fr.d < theo * 1.5, JSON.stringify([fr, theo]));
  await e(() => { const s = Drive.getState(); s.keys.arrowdown = false; s.car.v = 100; s.car.s = 5000; s.car.d = s.api.edgeR(1) + 9; }); await jusqua(() => !Drive.isRunning()); await t(300); v(`${n} fantaisie : sortie de route, bilan, rien n'est noté`, (await e(() => document.querySelector('#modal').innerText)).includes('Sortie de route à') && (await e(() => JSON.stringify([S.points, S.courses, S.theo, S.prat, S.read, S.fi]))) === avant); await photo('fantaisie_bilan');
  await e(() => { closeModal(); S.auto = 'hybride'; save(); });
  if (tactile) { // la route doit rester visible en roulant
    await e(() => courseGuidee()); await jusqua(() => Drive.isRunning() && Drive.getState().sc2); await e(() => { const s = Drive.getState(); s.car.gear = 'D'; s.car.park = false; s.car.s = 150; s.car.v = 9; s.keys.arrowup = true; }); await jusqua(() => document.querySelector('.p-cons').classList.contains('mini')); await e(() => { const s = Drive.getState(); s.lastSign = { t: s.t, idx: 5, name: 'x' }; s.api.toast(s, 'Mauvais placement : circulation à gauche de l’axe', 'warn'); }); await t(500); await photo('route_degagee');
    const gene = await e(() => { const H = innerHeight, L = innerWidth; return [...document.querySelectorAll('.p-bandeau,.p-cons,.p-surv,.p-msg p,.p-sign,.p-chrono')].filter((x) => x.offsetParent && !x.hidden).filter((x) => { const b = x.getBoundingClientRect(); return b.width && b.bottom > H * 0.24 && b.top < H * 0.46 && b.right > L * 0.25 && b.left < L * 0.75; }).map((x) => x.className); });
    v(`${n} aucun panneau devant la route en roulant`, !gene.length, gene); await fige(); await e(() => Drive.stop(true));
  }
  // Environnements : arbres au sol et hors de la route, un paysage par pays, mer, ciel
  for (const [z, pays, essences] of [['{env:ENV.VILLE,len:1500,name:"V"}', 'france', ['platane', 'tilleul']], ['{env:ENV.CAMP,len:1500}', 'japon', ['camphrier', 'muku', 'saule', 'cerisier']], ['{env:ENV.MONT,len:1500}', 'nord', ['epicea']], ['{env:ENV.CAMP,len:1500,cote:true}', 'tropical', ['palmier', 'camphrier', 'muku']]]) {
    await e(`Drive.start({root:$('#drive'),mode:'free',sansTrafic:true,zones:[${z}],seed:7,startS:400,paysage:'${pays}',clientName:'Sans client',onEnd(){}})`); await jusqua(() => Drive.getState()?.sc2 && Drive.getState().chunks.size > 5 && Drive.getState().t > 0.4); if (pays !== 'nord') await photo(`paysage_${pays}`);
    const k = await e((liste) => { const s = Drive.getState(), T = s.T, L = [...s.chunks.values()].flatMap((c) => (c ? c.arbres : [])); const route = L.filter((a) => { let m = 1e9, i0 = 0; for (let i = 0; i < T.N; i += 1) { const d = Math.hypot(T.X[i] - a.x, T.Z[i] - a.z); if (d < m) { m = d; i0 = i; } } return m < s.api.edgeR(T.A[i0]) + 0.3; }).length; return { n: L.length, route, bon: L.every((a) => liste.includes(a.esp)), sol: L.every((a) => Number.isFinite(a.y)), mer: !!s.eauMer, ciel: !!s.ciel }; }, essences);
    v(`${n} paysage ${pays} : essences du pays, aucun arbre sur la route`, k.n > 5 && !k.route && k.bon && k.sol && k.ciel && k.mer === z.includes('cote'), JSON.stringify(k)); await fige(); await e(() => Drive.stop(true));
  }
  // Passagers : tous présents, visibles en se retournant et dans le rétroviseur ; silhouette si les modèles manquent
  for (const nb of [1, 2, 3, 4]) {
    await e((k) => Drive.start({ root: $('#drive'), mode: 'free', zones: [{ env: ENV.VILLE, len: 1500, name: 'V' }], seed: 7, startS: 60, clientName: 'Mme Morel', passagers: k, onEnd() {} }), nb);
    await jusqua((k) => { const o = Drive.getState()?.occ; return o && Object.keys(o).length === k + 1 && Object.values(o).every((x) => x.h); }, nb); await e(() => HABITACLE.regarder(Drive.getState(), 'ar')); await jusqua(() => !Drive.getState().vue.but && Drive.getState().siegeC[0].visible && Drive.getState().siegeP[0].visible); await t(300); if (nb === 3) await photo('passagers');
    const vus = await e(() => { const s = Drive.getState(); s.cam2.updateMatrixWorld(); return Object.entries(s.occ).filter(([i]) => i !== '0' && i !== '1').map(([i, o]) => { let tete; o.h.obj.traverse((x) => { if (x.isBone && x.name === 'Head') tete = x; }); const w = tete.getWorldPosition(new THREE.Vector3()), q = w.clone().project(s.cam2); return { i, visible: o.g.visible && q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1, plafond: w.y < 1.3 }; }); });
    v(`${n} ${nb} passager(s) : présents derrière, dossiers avant en place`, vus.length === Math.min(3, nb) && vus.every((x) => x.visible && x.plafond), JSON.stringify(vus));
    if (nb === 1) { const r = await e(() => { const s = Drive.getState(), m = s.rt[0].r, lire = () => { const a = new Uint8Array(m.width * m.height * 4); s.renderer.readRenderTargetPixels(m, 0, 0, m.width, m.height, a); return a; }; HABITACLE.regarder(s, 'av'); for (let i = 0; i < 3; i += 1) HABITACLE.rendu(s, 0, s.api.wpos); const a = lire(), g = s.occ[4].g.parent; g.remove(s.occ[4].g); for (let i = 0; i < 3; i += 1) HABITACLE.rendu(s, 0, s.api.wpos); const b = lire(); g.add(s.occ[4].g); let d = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) d += 1; return d / (a.length / 4); }); v(`${n} passagère visible dans le rétroviseur intérieur`, r > 0.03, r); }
    await fige(); await e(() => Drive.stop(true));
  }
  // Planète : pays, altitude, paysage de conduite, images en ligne seulement sur demande
  await aller('planete'); await jusqua(() => window.THREE && document.querySelector('#plg') && !document.querySelector('#plg').disabled); await t(600); await photo('planete');
  const terre = await e(() => ({ p: [[48.86, 2.35], [34.39, 132.45], [23.3, 5.6], [24.9, 67.0], [41.9, 12.5]].map(([a, b]) => plNom(plTrouver(a, b))), n: [[34.39, 132.45], [23.3, 5.6], [46.5, 8]].map(([a, b]) => plNature(a, b)), h: [plHauteur(27.98, 86.92), plHauteur(0, -30)] }));
  v(`${n} planète : pays reconnus`, terre.p.join() === 'France,Japon,Algérie,Pakistan,Italie', terre.p); v(`${n} planète : relief et paysage réels`, terre.h[0] > 5000 && terre.h[1] < 2 && terre.n[0].p === 'japon' && terre.n[1].p === 'desert' && terre.n[2].mont, JSON.stringify([terre.n, terre.h]));
  const a0 = await e(() => PL.alt); await p.locator('#plp').click(); await jusqua((x) => PL.alt < x * 0.6 && !PL.but, a0); v(`${n} planète : zoom`, true);
  await p.route(/arcgisonline|elevation-tiles/, (r) => r.fulfill({ status: 200, contentType: 'image/png', headers: { 'access-control-allow-origin': '*' }, body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNoaGj4DwAFhAKAYKTo1wAAAABJRU5ErkJggg==', 'base64') }));
  demande = true; await e(() => { PL.la = 46; PL.lo = 7; PL.alt = 60; PL.but = null; }); await p.locator('#plo').check(); await jusqua(() => PL.piece && PL.piece.tex); v(`${n} planète : images en ligne sur demande, sources affichées`, await e(() => !!PL.piece?.tex && !document.querySelector('#pla').hidden)); await p.unroute(/arcgisonline|elevation-tiles/);
  await e(() => { document.querySelector('#plo').click(); PL.la = 36; PL.lo = 139; }); await t(200); demande = false; await p.locator('#plg').click(); await jusqua(() => Drive.isRunning() && Drive.getState().sc2); v(`${n} planète : conduite dans le paysage choisi, globe libéré`, await e(() => Drive.getState().paysage === 'japon' && PL === null)); await fige(); await e(() => Drive.stop(true));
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
  await p.keyboard.press('v'); v(`${n} touche V : vue de l'extérieur après la dernière place`, await e(() => Drive.getState().dehors)); await p.keyboard.press('v'); v(`${n} touche V : retour au volant`, await e(() => Drive.getState().siege === 0 && !Drive.getState().dehors));
  await p.locator('.p-barre [data-a=siege]').click(); await t(300); if (captures) { await e(() => { Drive.getState().renderer.render = window.__dessin; }); await t(2500); await photo('places'); await e(() => { Drive.getState().renderer.render = () => {}; }); }
  v(`${n} panneau des places entier à l'écran`, await e(() => { const b = document.querySelector('.p-places').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= document.querySelector('.p-barre').getBoundingClientRect().top + 1; }));
  // Équipements : boutons du panneau, éléments touchés dans la scène, effets et refus
  await e(() => { const s = Drive.getState(); HABITACLE.asseoir(s, 0); s.car.v = 0; s.car.gear = 'P'; s.car.park = true; }); await p.locator('.p-barre [data-a=equip]').click(); await t(200);
  v(`${n} panneau des équipements entier à l'écran`, await e(() => { const b = document.querySelector('.p-equip').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= document.querySelector('.p-barre').getBoundingClientRect().top; }));
  if (captures) { await e(() => { Drive.getState().renderer.render = window.__dessin; document.querySelector('.p-equip [data-g=v]').open = true; }); await t(2500); await photo('equipements'); await e(() => { Drive.getState().renderer.render = () => {}; }); }
  await e(() => document.querySelectorAll('.p-equip details').forEach((d) => { d.open = true; }));
  v(`${n} boutons d'équipement assez grands`, await e(() => [...document.querySelectorAll('.p-equip button')].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.width >= 44; })));
  const eqp = (k) => p.locator(`.p-equip [data-e="${k}"]`).click(); const E = (f, a) => e(`(${f})(Drive.getState().eq, Drive.getState(), ${JSON.stringify(a ?? null)})`); const eqAtt = (f, a) => jusqua(`(${f})(Drive.getState().eq, Drive.getState(), ${JSON.stringify(a ?? null)})`);
  await eqp('contact'); v(`${n} contact coupé : plus de traction`, await E('(q, s) => { const c = s.car; c.gear = "D"; for (let i = 0; i < 20; i += 1) if (EQUIP.avant(s, 0.05, 1) !== 0) return false; c.gear = "P"; return q.contact === 0; }'));
  await t(200); v(`${n} contact coupé : écrans éteints`, await E('(q, s) => { const d = s.cvI.getContext("2d").getImageData(0, 0, s.cvI.width, s.cvI.height).data; for (let i = 0; i < d.length; i += 401 * 4) if (d[i] > 20) return false; return true; }'));
  await eqp('essuie'); v(`${n} contact coupé : essuie-glaces refusés`, await E('(q) => q.essuie === 0'));
  await eqp('contact'); v(`${n} sans frein : accessoires seulement`, await E('(q) => q.contact === 1'));
  await e(() => { Drive.getState().touch.brake = true; }); await eqp('contact'); v(`${n} frein puis Démarrer : prêt`, await E('(q) => q.contact === 2')); await e(() => { Drive.getState().touch.brake = false; });
  v(`${n} frein de stationnement : retient la voiture`, await E('(q, s) => { s.car.park = true; s.car.gear = "N"; const g = EQUIP.avant(s, 0.05, 1); s.car.gear = "P"; return g === 0 && s.car.park; }'));
  for (const [k, d] of [[1, 'intermittent'], [2, 'lent'], [3, 'rapide']]) { await eqp('essuie'); v(`${n} essuie-glaces ${d}`, await E('(q, s, k) => q.essuie === k', k)); await eqAtt('(q, s) => q.angle > 0.8 && Math.abs(s.essuie[0].rotation.z - q.angle) < 0.7'); }
  await eqp('essuie'); await eqAtt('(q) => q.essuie === 0 && q.phaseE === 0'); v(`${n} balais revenus au repos`, await E('(q) => q.angle < 0.01'));
  v(`${n} eau : les balais l'enlèvent`, await E('(q, s) => { const w = s.weather, essai = (m) => { q.essuie = m; q.eau = 0; for (let i = 0; i < 1200; i += 1) EQUIP.temps(s, 0.05); return q.eau; }; s.weather = "pluie"; const sans = essai(0), avec = essai(2); s.weather = w; q.essuie = 0; q.eau = 0; return sans > 0.9 && avec < 0.2; }'));
  await eqp('lave'); v(`${n} lave-glace : jet puis balayage`, await E('(q) => q.lave > 0 && q.passes > 0'));
  v(`${n} buée : désembuage efficace`, await E('(q, s) => { q.buee = 0.8; q.desem = false; EQUIP.actions.desem(s); for (let i = 0; i < 400; i += 1) EQUIP.temps(s, 0.05); const r = q.buee < 0.05; q.desem = false; return r; }'));
  v(`${n} climatisation : la température suit la consigne`, await E('(q, s) => { q.temp = 28; q.cons = 20; q.clim = true; q.vent = 4; for (let i = 0; i < 4000; i += 1) EQUIP.temps(s, 0.05); return Math.abs(q.temp - 20) < 1.5; }'));
  for (let i = 0; i < 4; i += 1) {
    const b = p.locator(`.p-equip [data-w="${i}:1"]`); await b.scrollIntoViewIfNeeded(); const r = await b.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await eqAtt('(q, s, i) => q.vitre[i] > 0.15', i); await p.mouse.up();
    v(`${n} vitre ${i + 1} : arrêt à mi-hauteur, verre déplacé`, await E('(q, s, i) => q.vitre[i] > 0.15 && q.vitre[i] < 0.98 && q.vitreBut[i] === null && (EQUIP.rendu(s, 0), s.ouv.vitre[i].q === q.vitre[i])', i));
    await e((k) => EQUIP.actions.vitre(Drive.getState(), k, -1), i);
  }
  v(`${n} vitres arrière bloquées pour les clients`, await E('(q, s) => { q.verrouVitres = true; const m = s.siege; s.siege = 4; q.vitreBut[3] = null; EQUIP.actions.vitre(s, 3, 1); const r = q.vitreBut[3] === null; s.siege = m; q.verrouVitres = false; return r; }'));
  for (let i = 0; i < 4; i += 1) { await eqp(`porte:${i}`); await eqAtt('(q, s, i) => q.porte[i] === 1 && Math.abs(s.ouv.porte[i].g.rotation.y) > 0.9', i); v(`${n} porte ${i + 1} ouverte`, true); await eqp(`porte:${i}`); await eqAtt('(q, s, i) => q.porte[i] === 0', i); }
  v(`${n} portes refusées en roulant`, await E('(q, s) => { s.car.v = 8; EQUIP.actions.porte(s, 1); EQUIP.actions.capot(s); const r = !q.porteBut[1] && !q.capotBut; s.car.v = 0; return r; }'));
  await E('(q) => { q.verrou = false; q.auto = false; }'); await eqp('verrou'); await eqp('porte:3'); v(`${n} porte verrouillée refusée`, await E('(q) => q.verrou && !q.porteBut[3]')); await eqp('verrou');
  for (const k of ['coffre', 'capot', 'gant']) { await eqp(k); await eqAtt(`(q, s) => q.${k} === 1 && Math.abs(s.ouv.${k}.rotation.x) > 0.9`); await eqp(k); await eqAtt(`(q) => q.${k} === 0`); v(`${n} ${k} : ouverture et fermeture`, true); }
  await eqp('contact'); await eqp('alarme'); v(`${n} alarme activée, portes verrouillées`, await E('(q) => q.alarme === "armee" && q.verrou')); await eqp('porte:0'); v(`${n} alarme déclenchée par une porte`, await E('(q) => q.alarme === "sonne" && !q.porteBut[0]')); await eqp('alarme'); v(`${n} alarme désactivée`, await E('(q) => q.alarme === "off" && !q.verrou'));
  await e(() => { const s = Drive.getState(); s.touch.brake = true; EQUIP.actions.contact(s); s.touch.brake = false; });
  await eqp('plafonnier'); await eqAtt('(q, s) => s.lum.intensity > 0'); v(`${n} plafonnier`, true); await eqp('plafonnier');
  await e(() => { Drive.getState().car.lights = true; }); await eqp('route'); v(`${n} feux de route`, await E('(q) => q.route')); await eqp('feux'); v(`${n} feux éteints : route coupés`, await E('(q, s) => !q.route && !s.car.lights')); await eqp('feux');
  await eqp('miroir:1:1:0'); await eqAtt('(q, s) => q.miroir[1][0] > 0 && s.miroirG.rotation.y !== 0'); v(`${n} rétroviseur réglé`, true);
  const z0 = await e(() => Drive.getState().cam2.position.z); await eqp('siege:l:1'); await eqp('siege:l:1'); await jusqua((z) => Drive.getState().cam2.position.z > z + 0.02, z0); v(`${n} siège réglé : le regard suit`, true);
  await e(() => { const q = Drive.getState().eq; q.siege.l = 0; q.miroir[1] = [0, 0]; }); await p.locator('.p-barre [data-a=equip]').click(); v(`${n} panneau refermé`, await e(() => document.querySelector('.p-equip').hidden));
  // Toucher dans la scène : chaque zone agit, et l'état reste le même d'une vue à l'autre
  const toucher = async (nom, siege, y, pi) => { await e(([k, a, b]) => { const s = Drive.getState(); HABITACLE.asseoir(s, k); s.vue.but = null; s.vue.y = a; s.vue.p = b; s.vue.t = performance.now() + 1e7; }, [siege, y, pi]); await t(1500);
    const q = await e((x) => { const s = Drive.getState(), z = s.zones.find((o) => o.userData.nom === x), b = s.renderer.domElement.getBoundingClientRect(); s.sc2.updateMatrixWorld(true); s.cam2.updateMatrixWorld(); const w = new THREE.Vector3().setFromMatrixPosition(z.matrixWorld).project(s.cam2); const X = b.left + (w.x + 1) / 2 * b.width, Y = b.top + (1 - w.y) / 2 * b.height; return { X, Y, vu: EQUIP.viser(s, X, Y)?.userData.nom, sur: document.elementFromPoint(X, Y)?.className }; }, nom);
    if (q.vu === nom) { if (q.sur === 'p-regard') await p.mouse.click(q.X, q.Y); else await e((x) => Drive.getState().zones.find((o) => o.userData.nom === x).userData.act(), nom); } return q; };
  let g1 = await toucher('Poignée intérieure, porte avant gauche', 0, 0.75, -0.45); await t(200); v(`${n} toucher la poignée ouvre la porte`, await E('(q) => q.porteBut[0] === 1'), JSON.stringify(g1));
  g1 = await toucher('Poignée intérieure, porte arrière droite', 4, -0.9, -0.5); await t(200); v(`${n} place arrière : toucher la poignée ouvre la porte`, await E('(q) => q.porteBut[3] === 1'), JSON.stringify(g1));
  await e(() => HABITACLE.asseoir(Drive.getState(), 5)); await t(300); v(`${n} dehors : portes restées ouvertes, carrosserie visible`, await E('(q, s) => s.dehors && s.ext.visible && q.porteBut[0] === 1 && q.porteBut[3] === 1 && s.ouv.porte[0].g.rotation.y !== 0'));
  if (captures) { await e(() => { Drive.getState().renderer.render = window.__dessin; }); await t(2500); await photo('dehors'); await e(() => { Drive.getState().renderer.render = () => {}; }); }
  await E('(q) => { q.porteBut = [0, 0, 0, 0]; }'); await eqAtt('(q) => q.porte.every((x) => x === 0)'); await e(() => HABITACLE.asseoir(Drive.getState(), 0)); await t(200); v(`${n} retour au volant : carrosserie masquée`, await E('(q, s) => !s.dehors && !s.ext.visible'));
  v(`${n} mêmes mouvements à 30 et 120 images par seconde`, await E('(q, s) => { const essai = (h) => { const x = { eq: null, opts: {}, weather: "clair", car: { v: 0 } }; const y = EQUIP.etat(x); y.porteBut[0] = 1; y.vitreBut[1] = 1; y.essuie = 2; for (let i = 0; i < 0.6 / h; i += 1) EQUIP.temps(x, h); return [y.porte[0], y.vitre[1], y.angle]; }; const a = essai(1 / 30), b = essai(1 / 120); return a.every((z, i) => Math.abs(z - b[i]) < 0.02); }'));
  const nav2 = await e(() => { const s = Drive.getState(); const a = GEO.position(s); const w = s.api.wpos(s.T, s.car.s, s.car.d, 0); s.car.d += 1; const b = GEO.position(s); s.car.d += 12; const h = GEO.position(s); s.car.d -= 13; const k = GEO.position(s); return { pareil: a.x === w[0] && a.z === w[2] && k.x === a.x, bouge: Math.hypot(b.x - a.x, b.z - a.z), hors: !h.surRoute && a.surRoute, fictive: a.fictive && a.geo === null, lieu: a.lieu }; });
  v(`${n} GPS : même position que la voiture, sans recalage artificiel`, nav2.pareil && Math.abs(nav2.bouge - 1) < 0.01 && nav2.hors && nav2.fictive && nav2.lieu === 'Villebourg', JSON.stringify(nav2));
  const gestes = await e(() => Object.keys(POSTURES.gestes).map((k) => { const h = VIE.creer({ graine: 0.4, sexe: 'f' }), g = new THREE.Group(); g.add(h.obj); h.play('Idle_Loop', 0); h.mixer.update(0.1); g.updateMatrixWorld(true); POSTURES.appliquer(h, k, 1, 1, 1); const y = (o) => h.squel[o].getWorldPosition(new THREE.Vector3()).y, r = { k, pied: Math.min(y('foot_l'), y('foot_r')), bassin: y('pelvis'), main: y('hand_r'), tete: y('Head'), nan: Number.isNaN(y('hand_l')) }; window.__PS_HUMAN__.drop(h); return r; }));
  const ge = Object.fromEntries(gestes.map((x) => [x.k, x])); v(`${n} gestes : pieds au sol, mouvements reconnaissables`, gestes.every((x) => !x.nan && x.pied > 0.03 && x.pied < 0.32) && ge.signe.main > ge.signe.tete - 0.1 && ge.accroupi.bassin < 0.45 && ge.salut.tete < ge.parle.tete - 0.05 && ge.lacet.bassin < 0.7, JSON.stringify(gestes));
  await e(() => { Drive.getState().passants.forEach((q) => { q.foot = false; q.repos = 0; }); }); await jusqua(() => Drive.getState().passants.some((q) => q.act)); v(`${n} passants : ils s'arrêtent pour une vraie raison`, await e(() => Drive.getState().passants.some((q) => q.act && VIE.PAUSES[q.act.k])));
  const foule = await e(() => { const s = Drive.getState(); const L = s.passants; return { rue: L.every((q) => q.oa > 0.9 && q.oa < 3.1), croise: L.every((a, i) => L.every((b, j) => i === j || a.cote !== b.cote || Math.hypot(a.s - b.s, a.oa - b.oa) > 0.35)) }; });
  v(`${n} passants sur le trottoir, sans se traverser`, foule.rue && foule.croise, JSON.stringify(foule));
  await e(() => { const s = Drive.getState(); s.renderer.render = () => {}; }); await p.locator('.p-barre [data-a=retour]').click(); await p.locator('#mOui').click(); await jusqua(() => !Drive.isRunning()); await e(() => closeModal());
  v(`${n} personnages libérés en quittant`, (await e(() => window.__PS_HUMAN__.H.mix.length)) === 0);

  // Montée, ceintures et descente : pas fixe, donc même résultat sur tous les ordinateurs
  const bordOuvre = async (plus) => { await e(() => { document.querySelector('#drive').style.display = ''; window.FINB = null; }); await e((o) => Drive.start({ root: document.querySelector('#drive'), mode: 'free', montee: true, sansTrafic: true, zones: [{ env: ENV.VILLE, len: 1640, name: 'V' }], seed: 7, startS: 24, clientName: 'Mme Morel', onEnd: (r) => { window.FINB = r.reason; }, ...o }), plus); await fige(); await jusqua(() => Drive.getState()?.bord?.etat === 'monte'); };
  await bordOuvre({ passagers: 4 });
  const bord = await e(() => { const s = Drive.getState(), b = s.bord, L = b.L.map((x) => x.i), r = { n: L.length, dehors: L.every((i) => s.occ[i].g.position.x > 1.5) || b.t > 1, porte: [0, 0, 0, 0], nan: 0, saut: 0, traverse: 0 }; s.paused = true;
    const pas = () => { const av = L.map((i) => s.occ[i].g.position.clone()); MONTEE.maj(s, 0.025); EQUIP.temps(s, 0.025); s.eq.porte.forEach((x, k) => { r.porte[k] = Math.max(r.porte[k], x); }); L.forEach((i, k) => { const g = s.occ[i].g.position; if (!Number.isFinite(g.x + g.y + g.z)) r.nan += 1; r.saut = Math.max(r.saut, g.distanceTo(av[k])); const u = b.L.find((x) => x.i === i).k; if (['baisse', 'leve'].includes(u) && s.eq.porte[i === 1 ? 1 : 3] < 0.9) r.traverse += 1; }); };
    r.gaz = EQUIP.avant(s, 0.02, 1); for (let i = 0; i < 4000 && b.etat === 'monte'; i += 1) pas(); r.duree = b.t; r.assis = b.etat === 'assis' && L.every((i) => s.occ[i].g.position.distanceTo(s.occ[i].siege.pos) < 0.001 && s.occ[i].ceint); r.fermees = s.eq.porte.every((x) => x < 0.02); r.gaz2 = EQUIP.avant(s, 0.02, 1); r.gauche = r.porte[0] + r.porte[2];
    r.accepte = MONTEE.descendre(s, () => { r.fin = true; }); L.forEach(() => {}); for (let i = 0; i < 4000 && b.etat === 'descend'; i += 1) pas(); r.sortis = L.every((i) => s.occ[i].g.position.x > 1.5 && !s.occ[i].ceint); r.refermees = s.eq.porte.every((x) => x < 0.02); return r; });
  v(`${n} montée : quatre passagers assis, attachés, portes refermées`, bord.n === 4 && bord.assis && bord.fermees && !bord.nan, JSON.stringify(bord));
  v(`${n} montée : côté trottoir seulement, porte ouverte avant d'entrer, sans saut`, bord.gauche === 0 && bord.porte[1] === 1 && bord.porte[3] === 1 && !bord.traverse && bord.saut < 0.2, JSON.stringify(bord));
  v(`${n} montée : accélérateur sans effet tant qu'un passager bouge`, bord.gaz === 0 && bord.gaz2 === 1, JSON.stringify(bord));
  v(`${n} descente : tous sur le trottoir, détachés, portes refermées`, bord.accepte && bord.fin && bord.sortis && bord.refermees, JSON.stringify(bord));
  await e(() => Drive.stop(true)); await bordOuvre({ passagers: 2 }); await jusqua(() => !document.querySelector('.p-bord').hidden); await photo('montee');
  v(`${n} montée : phrase et bouton Passer dans l'écran`, await e(() => { const b = document.querySelector('.p-bord').getBoundingClientRect(), k = document.querySelector('.p-bord button').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && k.height >= 44; }));
  await p.locator('.p-bord button').click(); v(`${n} Passer : passagers installés aussitôt`, await e(() => { const s = Drive.getState(); return s.bord.etat === 'assis' && [4, 2].every((i) => s.occ[i].ceint); })); await jusqua(() => document.querySelector('.p-bord').hidden);
  await e(() => { const s = Drive.getState(); s.car.s = s.endS - 20; s.car.v = 0; }); await jusqua(() => Drive.getState()?.bord?.etat === 'descend'); await jusqua(() => !document.querySelector('.p-bord').hidden); await p.locator('.p-bord button').click(); await jusqua(() => window.FINB === 'arrive'); v(`${n} arrivée : descente puis fin de course`, await e(() => window.FINB === 'arrive'));
  await jusqua(() => !Drive.isRunning());

  // Glissement du regard, vue arrière, mains : ce que la personne voit et ce que la physique permet
  await e(() => { document.querySelector('#drive').style.display = ''; window.FINB = null; Drive.start({ root: document.querySelector('#drive'), mode: 'free', sansTrafic: true, zones: [{ env: ENV.VILLE, len: 1640, name: 'V' }], seed: 3, startS: 60, clientName: 'Mme Morel', passagers: 4, onEnd: (r) => { window.FINB = r.reason; } }); }); await jusqua(() => Object.values(Drive.getState()?.occ || {}).filter((o) => o.h).length === 5); await fige();
  const zr = await e(() => { const b = document.querySelector('.p-regard').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height * 0.42]; });
  const glisse = async (dx) => { await e(() => { const s = Drive.getState(); s.vue.y = 0; s.vue.p = 0; s.vue.but = null; }); await p.mouse.move(zr[0], zr[1]); await p.mouse.down(); await p.mouse.move(zr[0] + dx / 2, zr[1]); await p.mouse.move(zr[0] + dx, zr[1]); await p.mouse.up(); return e(() => Drive.getState().vue.y); };
  const vg = await glisse(-90), vd2 = await glisse(90); v(`${n} glisser à gauche montre la droite, glisser à droite montre la gauche`, vg < -0.1 && vd2 > 0.1, `${vg} ${vd2}`);
  const mains = await e(async () => { const s = Drive.getState(); let pire = 0; for (const c of ['Sitting_Idle_Loop', 'Sitting_Nodding_Loop', 'Sitting_Talking_Loop']) { Object.entries(s.occ).forEach(([i, o]) => { if (i !== '0') { o.h.play(c, 0); o.nom = c; } }); s._to = 99; for (let k = 0; k < 12; k += 1) { Object.values(s.occ).forEach((o) => o.h.mixer.update(0.25)); s._to = 99; VIE.occupants(s, HABITACLE.SIEGES, 0.016); Object.entries(s.occ).forEach(([i, o]) => { if (i !== '0') { const d = VIE.dansCuisse(o.h); pire = Math.max(pire, d.l, d.r); } }); } } return pire; });
  v(`${n} mains : jamais dans les cuisses`, mains < 0.012, String(mains));
  // Mécanique des chocs : lois de conservation sur 3 000 chocs tirés au hasard
  const lois = await e(() => { let q = 0, en = 0, n1 = 0; const R = (a, b) => a + Math.random() * (b - a); for (let k = 0; k < 3000; k += 1) { const B = (x) => { const m = R(900, 19000), l = R(1.8, 6), w = R(0.7, 1.3); return { x, y: R(-1, 1), a: R(-3, 3), vx: R(-35, 35), vy: R(-6, 6), w: R(-2, 2), m, I: m * (4 * l * l + 4 * w * w) / 12, hl: l, hw: w }; }; const a = B(0), b = B(R(1, 5)), c = CHOCS.contact(a, b); if (!c) continue; const P = () => [a.m * a.vx + b.m * b.vx, a.m * a.vy + b.m * b.vy, a.m * (a.x * a.vy - a.y * a.vx) + a.I * a.w + b.m * (b.x * b.vy - b.y * b.vx) + b.I * b.w], E = () => 0.5 * (a.m * (a.vx ** 2 + a.vy ** 2) + a.I * a.w ** 2 + b.m * (b.vx ** 2 + b.vy ** 2) + b.I * b.w ** 2); const p0 = P(), e0 = E(), r = CHOCS.impulsion(a, b, c); if (!r) continue; n1 += 1; const p1 = P(); q = Math.max(q, ...p0.map((x, i) => Math.abs(x - p1[i]) / 1e6)); if (E() > e0 * (1 + 1e-9)) en += 1; } return { q, en, n1 }; });
  v(`${n} chocs : quantité de mouvement conservée, énergie jamais créée`, lois.n1 > 300 && lois.q < 1e-6 && lois.en === 0, JSON.stringify(lois));
  const accident = async (cas) => { await e((k) => { const s = Drive.getState(), c = s.car; s.accident = null; s.paused = true; c.s = 60; c.d = 1.75; c.psi = 0; c.v = k === 'pieton' ? 9 : 13.9; if (k === 'voiture') { const m = s.api.getCar(s, 'car'); s.ai = [{ s: 70, dir: 1, d: 1.95, lane: 'R', v: 0, vd: 0, mesh: m, len: 4.4, wait: 0, hs: true, ang: 0 }]; } if (k === 'pieton') s.peds.push({ cw: null, s: 72, d: 1.6, from: 1, to: -5, state: 'done', t: 0, v: 0, mesh: VIE.pieton(s, null) }); if (k === 'mur') { c.d = 5.4; c.psi = -0.6; } }, cas);
    return e(() => { const s = Drive.getState(), c = s.car, r = { dans: 0, vmax: c.v }; s.paused = false; for (let i = 0; i < 500; i += 1) { s.pas(0.02); r.vmax = Math.max(r.vmax, Math.hypot(c.lib?.vx ?? c.v, c.lib?.vy ?? 0)); const o = s.ai.find((x) => x.hs); if (o) { const x = Math.abs(o.s - c.s) - 2.75 - 2.2; if (i > 60 && Math.abs(o.d - c.d) < 1 && Math.abs(c.psi) < 0.1) r.dans = Math.min(r.dans, x); } } s.paused = true; const p = s.peds.find((x) => x.chute); return { ...r, d: c.d, v: c.v, hs: !!c.hs, ac: s.accident && { v: s.accident.v, dv: s.accident.dv, kJ: s.accident.kJ, cm: s.accident.cm, nom: s.accident.nom }, bag: !!c.airbag, autre: s.ai.find((x) => x.hs)?.s, ped: p && { d: p.s - 72, h: p.chute.h, fin: p.chute.fin, y: p.mesh.position.y }, carte: !!document.querySelector('.p-choc') }; }); };
  const recommence = async (o) => { await e((x) => { Drive.stop(true); window.FINB = null; Drive.start({ root: document.querySelector('#drive'), mode: 'free', sansTrafic: true, zones: [{ env: ENV.VILLE, len: 1640, name: 'V' }], seed: 3, startS: 60, clientName: 'Mme Morel', passagers: 1, onEnd: (r) => { window.FINB = r.reason; }, ...x }); }, o || {}); await jusqua(() => Object.values(Drive.getState()?.occ || {}).filter((o2) => o2.h).length === 2); };
  await recommence(); await fige(); const c1 = await accident('voiture'); v(`${n} choc avec une voiture : vitesses, tôle et immobilisation cohérentes`, c1.ac && c1.ac.v === 50 && c1.ac.dv > 20 && c1.ac.dv < 30 && c1.ac.cm > 15 && c1.ac.cm < 45 && c1.autre > 74 && c1.dans > -0.08 && c1.vmax < 14 && Math.abs(c1.v) < 0.05 && c1.carte, JSON.stringify(c1));
  await photo('accident'); await p.locator('.p-choc .psf').click(); for (let i = 0; i < 3; i += 1) { await p.locator('.p-choc [data-c]').first().click(); await p.locator('.p-choc .psf').click(); } v(`${n} accident : gestes à faire, puis suite annoncée`, await e(() => /Gestes justes\s:\s\d sur 3/.test(document.querySelector('.p-choc').innerText)));
  await recommence(); await fige(); const c2 = await accident('mur'); v(`${n} choc contre un immeuble ou un poteau : la voiture ne passe pas au travers`, c2.ac && c2.d < 6.7 && c2.vmax < 14, JSON.stringify(c2));
  await recommence(); await fige(); const c3 = await accident('pieton'); const loin = 9 ** 2 / (2 * 0.68 * 9.81); v(`${n} piéton heurté : chute, distance de projection physique, voiture arrêtée`, c3.ped && c3.ped.fin === 1 && c3.ped.h === 0 && c3.ped.d > loin * 0.6 && c3.ped.d < loin * 2 && Math.abs(c3.v) < 0.05, JSON.stringify([c3, loin]));
  // Police : arrêt interdit, contrôle, montant du texte en vigueur
  await recommence(); await fige(); const pol = await e(() => { const s = Drive.getState(), r = { vu: [], sans: null }; s.paused = false; s.car.v = 0; r.k = POLICE.situation(s)?.k; for (let i = 0; i < 4000 && !s.dialog; i += 1) { s.pas(0.04); const x = s.police?.etat || 'rien'; if (!r.vu.includes(x)) r.vu.push(x); } s.paused = true; r.t = s.t; r.d = s.police && Math.hypot(s.police.pos[0] - s.car.s, s.police.pos[1] - s.car.d); r.qui = s.dialog?.who; return r; });
  v(`${n} police : appelée, arrivée, à la fenêtre du conducteur`, pol.k === 'chaussee' && pol.vu.join() === 'rien,route,descend,parle' && pol.qui === 'Police' && pol.d > 1.2 && pol.d < 1.8, JSON.stringify(pol));
  await photo('police'); await p.locator('#drive button[data-i="0"]').first().click(); const pv = await e(() => Drive.getState().fines.slice()); v(`${n} police : 35 € et aucun point, article R417-10`, pv.length === 1 && pv[0].amende === 35 && pv[0].points === 0 && pv[0].type.includes('R417-10'), JSON.stringify(pv)); await p.locator('#drive button[data-i="0"]').first().click();
  v(`${n} police : arrêt normal jamais verbalisé`, await e(() => { const s = Drive.getState(), it = s.T.inters.find((x) => x.kind === 'feu' || x.kind === 'stop'); s.police = null; s.opts.scenario = {}; const a = POLICE.situation(s); s.opts.scenario = null; s.arrivalZone = true; const b = POLICE.situation(s); s.arrivalZone = false; return a === null && b === null && !!it; }));
  await e(() => Drive.stop(true));
  // Planète : la ville et la région choisies sont celles de la conduite, même si on part pendant le vol
  for (const [lieu, ville, region] of [['Tokyo', 'Tokyo', 'Japon'], ['Karachi', 'Karachi', 'Pakistan'], ['Paris', 'Paris', 'France']]) { await aller('planete'); await jusqua(() => window.THREE && !Drive.isRunning() && PL && document.querySelector('#plg') && !document.querySelector('#plg').disabled); await t(300); await p.selectOption('#pll', { label: lieu }); await p.locator('#plg').click(); await jusqua(() => Drive.isRunning());
    const g = await e(() => { const s = Drive.getState(); return { d: s.opts.depart, l: GEO.position(s).lieu, p: s.opts.geo.pays, sg: s.T.signs.filter((x) => x.townName).map((x) => x.townName) }; }); v(`${n} planète : ${lieu} mène bien à ${ville}`, g.d === ville && g.l === ville && g.p === region && g.sg.includes(ville) && !g.sg.includes('Villebourg'), JSON.stringify(g)); await e(() => Drive.stop(true)); }
  v(`${n} planète : région et ville la plus proche hors des villes`, await e(() => { const l = plLieu(45.3, 2.9, 100); return l.region === 'Auvergne-Rhône-Alpes' && !!l.vers && l.pays === 'France'; }));

  // Passagers difficiles : version texte complète, puis arrêt réel au volant
  const psg = async (vq, sexe, bon) => { await aller('conduite'); await aller('passagers'); await p.selectOption('#psv', vq); await p.selectOption('#psg', sexe); await p.locator('#pst').click();
    for (let i = 0; i < 12 && !(await e(() => !!document.querySelector('.psf'))); i += 1) await e((q) => { const a = document.querySelector('#psa'); if (a) return a.click(); const L = Object.values(PASSAGERS[0].n).flatMap((x) => x.c || []); const B = [...document.querySelectorAll('#psj [data-p]')].map((b) => [b, L.find((x) => ['f', 'm'].some((g) => psgTxt(x[0], g).replace(/\s/g, ' ') === b.textContent.replace(/\s/g, ' ')))[1]]); B.sort((x, y) => (q ? y[1] - x[1] : x[1] - y[1]))[0][0].click(); }, bon);
    await p.locator('.psf').click(); await t(150); return e(() => document.querySelector('#app').innerText.replace(/\u00a0/g, ' ')); };
  for (const x of ['cesse', 'refuse', 'malaise']) for (const g of ['f', 'm']) { const r = await psg(x, g, true); const u = await e(() => S.pas[S.pas.length - 1]); v(`${n} passager ${x} ${g} : bilan sans erreur`, r.startsWith('Bilan') && u.v === x && u.log.every((y) => y.q === 2) && !/[{}|]|undefined/.test(r), r.slice(0, 200)); }
  const mauvais = await psg('refuse', 'f', false); v(`${n} passager : chaque erreur reçoit une meilleure réponse`, mauvais.split('Mieux :').length - 1 === await e(() => S.pas[S.pas.length - 1].log.filter((y) => y.q < 2).length) && mauvais.includes('Mieux :'));
  v(`${n} passager : aucun « Compris » automatique, 20 essais au plus`, await e(() => { const a = comprisGlobal().a; S.pas = S.pas.concat(Array(30).fill(S.pas[0])); const q = psgPartie('tenue', 'cesse', 'f'); q.choisir(0); q.choisir(0); psgFinir(q); return S.pas.length === 20 && comprisGlobal().a === a; }));
  await e(() => { S.pas = []; save(); go('passagers'); }); await t(150); await p.selectOption('#psv', 'refuse'); await p.locator('#psv3').click(); await p.waitForFunction(() => window.VIE.pret && Drive.getState()?.occ?.[4] && document.querySelector('.p-pass'), null, { timeout: 240000 });
  await e(() => { const s = Drive.getState(); s.car.s = 95; s.car.v = 6; }); await jusqua(() => !document.querySelector('.p-pass').hidden); await t(1500); await photo('passager'); await fige();
  v(`${n} passager au volant : route en pause, carte entière à l'écran`, await e(() => { const b = document.querySelector('.p-pass').getBoundingClientRect(); return Drive.getState().paused && b.left >= 0 && b.right <= innerWidth && b.bottom <= document.querySelector('.p-barre').getBoundingClientRect().top && document.querySelectorAll('.p-pass .psc').length === 4; }));
  const bonne = async () => { await e(() => { const q = Drive.getState().opts.scenario; document.querySelector(`.p-pass [data-p="${q.n.c.findIndex((x) => x[1] === 2)}"]`).click(); }); await t(100); };
  await bonne(); await bonne(); v(`${n} passager : l'arrêt est demandé, la route reprend`, await e(() => { const s = Drive.getState(); return s.opts.scenario.k === 'arret' && !s.paused; }));
  await t(1600); v(`${n} passager : sans arrêt complet, rien n'est validé`, await e(() => Drive.getState().opts.scenario.k === 'arret'));
  await e(() => { const s = Drive.getState(); s.car.v = 0; s.api.setGear(s, 'P'); if (s.car.blinkState !== 'W') s.api.toggleBlink(s, 'W'); for (let i = 0; i < 400 && (HABITACLE.prochaine(s)[0]?.d ?? 99) < 15; i += 1) s.car.s += 1; });
  await jusqua(() => Drive.getState().opts.scenario.k === 'arrete'); v(`${n} passager : arrêt, détresse et P reconnus`, true); await bonne(); await bonne(); await p.locator('.p-pass .psf').click(); await jusqua(() => !Drive.isRunning() && document.querySelector('#app h1')?.textContent.startsWith('Bilan'));
  v(`${n} passager au volant : bilan enregistré une fois`, await e(() => S.pas.length === 1 && S.pas[0].arret === true && S.pas[0].log.length === 4)); await photo('passager_bilan');
  await e(() => psgConduire('tenue', 'cesse', 'm')); await jusqua(() => !!document.querySelector('.p-pass')); await fige(); await p.locator('.p-barre [data-a=retour]').click(); await p.locator('#mOui').click(); await jusqua(() => !Drive.isRunning()); await jusqua(() => document.querySelector('#modal').innerText.includes('interrompue')); v(`${n} passager : interruption sans enregistrement`, await e(() => S.pas.length === 1)); await e(() => closeModal());

  await e(() => { S.courses = []; S.recettes = []; S.charges = []; go('chauffeur'); }); await t(150); await p.getByRole('button', { name: 'Accepter' }).first().click(); await p.locator('#wgo').click(); await t(2200); await fige();
  await e(() => { const s = Drive.getState(); s.car.s = s.endS - 20; s.car.v = 0; }); await jusqua(() => S.recettes.length > 0 && !!document.querySelector('#modal .tbl')); await t(200);
  const fin = await e(() => ({ r: S.recettes.length, p: S.courses[0]?.prix, f: S.courses[0]?.fuelCost, c: S.charges.find((x) => x.cat === 'Carburant')?.ttc, m: document.querySelector('#modal').innerText }));
  v(`${n} course : recette, carburant et bilan concordent`, fin.r === 1 && fin.p > 0 && fin.f === fin.c && fin.m.includes('Marge de la course') && fin.m.includes('pas encore votre bénéfice'), JSON.stringify(fin).slice(0, 300)); await photo('fin_de_course');
  await c.close();
}
v('aucune erreur JavaScript', !erreurs.length, erreurs.slice(0, 5)); v('aucune requête réseau', !reseau.length, reseau.slice(0, 3));
await nav.close(); console.log(`${ok} contrôles réussis, ${ko} échec(s)`); process.exit(ko ? 1 : 0);
