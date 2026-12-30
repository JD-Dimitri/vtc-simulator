// Assemble l'application en un seul fichier HTML autonome : dist/VTC_SIMULATOR.html
// Un fichier prive/prive.js, non versionné, peut ajouter des contenus personnels à une copie locale.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const lire = (p) => readFileSync(join(racine, p), 'utf8');
const base64 = (p) => readFileSync(join(racine, p)).toString('base64');
const script = (s) => `<script>${s.replaceAll('</script', '<\\/script')}</script>`;

const polices = [
  ['Barlow Condensed', 'barlow-condensed', [600, 700]],
  ['Inter', 'inter', [400, 500, 600]],
  ['JetBrains Mono', 'jetbrains-mono', [400, 600]],
].flatMap(([nom, cle, graisses]) => graisses.map((g) =>
  `@font-face{font-family:'${nom}';font-weight:${g};font-display:swap;src:url(data:font/woff2;base64,${base64(`node_modules/@fontsource/${cle}/files/${cle}-latin-${g}-normal.woff2`)}) format('woff2')}`)).join('\n');

const onglets = [['accueil', 'Entrée'], ['formation', 'Formation VTC'], ['examens', 'Examens'], ['outils', 'Outils VTC'], ['histoire', 'Car History'], ['contact', 'Contact'], ['connexion', 'Connexion']];
const theme = '<button type="button" class="ui" role="switch" aria-checked="false" aria-label="Thème clair"><span aria-hidden="true">☾</span><i></i><span aria-hidden="true">☀</span></button>';
const prive = process.argv.includes('--prive') && existsSync(join(racine, 'prive/prive.js')) ? script(lire('prive/prive.js')) : '';
const sources = ['donnees/cours.js', 'donnees/fiches.js', 'panneaux.js', 'geo.js', 'nature.js', 'postures.js', 'vie.js', 'scenes.js', 'scenettes.js', 'scenettes2.js', 'montee.js', 'haltes.js', 'gestes.js', 'enfants.js', 'accompagner.js', 'bebe.js', 'rencontre.js', 'surcharge.js', 'aine.js', 'apres.js', 'degats.js', 'corps.js', 'ralenti.js', 'chocs.js', 'infractions.js', 'police.js', 'donnees/marques.js', 'donnees/postes.js', 'voitures.js', 'places.js', 'vehicules.js', 'equipements.js', 'commandes.js', 'palettes.js', 'modes.js', 'manuelle.js', 'aides.js', 'telephone.js', 'accessoires.js', 'regards.js', 'donnees/dialogues.js', 'donnees/catalogue.js', 'echanges.js', 'radio.js', 'habitacle.js', 'moteur.js', 'tuiles.js', 'reseau.js', 'itineraire.js', 'lointain.js', 'decor.js', 'ateliers.js'];

const html = `<!doctype html>
<!-- Bibliothèques incluses : Three.js r128 (licence MIT, © 2010-2021 three.js authors). Polices Barlow Condensed, Inter et JetBrains Mono (SIL Open Font License 1.1). -->
<html lang="fr" data-ui="sombre"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>VTC SIMULATOR</title><style>${polices}
${lire('src/styles/app.css')}</style></head><body>
<header class="top"><button type="button" class="burger" aria-expanded="false" aria-controls="tabs">☰ Menu</button><button type="button" class="back" hidden>← Retour</button>
<a class="brand" href="#accueil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.6"/><path d="M2.8 11h6.6M14.6 11h6.6M12 14.6v6.6"/></svg><span>VTC <em>SIMULATOR</em></span></a>${theme}
<nav id="tabs" aria-label="Navigation principale"><button type="button" class="croix" aria-label="Fermer">×</button>${theme}${onglets.map(([v, t]) => `<a href="#${v}" data-v="${v}"${v === 'contact' || v === 'connexion' ? ' class="aux"' : ''}>${t}</a>`).join('')}</nav><span class="drap"><i aria-hidden="true"></i><select id="langue" aria-label="Langue"><option value="fr">Français</option><option value="en">English (US)</option><option value="ja">日本語</option><option value="it">Italiano</option><option value="ar">العربية</option><option value="ur">اردو</option></select></span></header>
<div class="gauge"><div class="gbar"><div class="gfill" id="gfill"></div></div><div class="gsteps" id="gsteps"></div><span id="who" hidden></span></div>
<nav id="sous" class="sous" aria-label="Rubriques" hidden></nav>
<p id="avis" hidden></p><main id="app"></main><footer class="foot">VTC SIMULATOR · projet J3DS · outil d’entraînement, données fictives. Ne remplace ni une auto-école, ni une formation agréée, ni l’examen officiel. <span class="liens"><a href="#limites">Sources et limites</a> <a href="#admin">Administration</a></span></footer><div id="drive"></div><div id="modal"></div>
${script(lire('node_modules/three/build/three.min.js'))}
${personnages()}
${sources.map((f) => script(lire(`src/${f}`))).join('\n')}
${prive}
${script(monde())}
${script(`const IMG_HERO="data:image/jpeg;base64,${base64('src/accueil.jpg')}";
${assembleApp()}`)}</body></html>`;

// Planète : relief ETOPO1 (NOAA), couleur Blue Marble (NASA), contours Natural Earth ; tous dans le domaine public.
function monde() {
  const pays = lire('node_modules/world-atlas/countries-110m.json');
  const codes = Object.fromEntries(JSON.parse(lire('node_modules/i18n-iso-countries/codes.json')).map((c) => [c[2], c[0]]));
  return `const MONDE_RELIEF="data:image/webp;base64,${base64('src/monde/relief-10min.webp')}",MONDE_SOL="data:image/webp;base64,${base64('src/monde/sol-4096.webp')}",MONDE_PAYS=${pays},MONDE_CODES=${JSON.stringify(codes)},MONDE_VILLES=${JSON.stringify(lire('src/monde/villes.txt'))},LIEUX_REELS={${readdirSync(join(racine, 'src/monde/lieux')).filter((x) => x.endsWith('.json')).map((x) => `${JSON.stringify(x.slice(0, -5))}:${lire(`src/monde/lieux/${x}`)}`).join(',')}};`;
}

// Personnages 3D (CC0) : lus en mémoire au premier besoin, sans réseau.
function personnages() {
  const glb = (n) => base64(`src/personnages/${n}.glb`);
  const donnees = { glb: { m: glb('ubc_m'), f: glb('ubc_f'), a1: glb('anim_1'), a2: glb('anim_2'), hair: Object.fromEntries(['simpleparted', 'buzzed', 'long', 'buns', 'beard', 'buzzedfemale'].map((k) => [k, glb(`hair_${k}`)])) } };
  return [lire('src/tiers/GLTFLoader.r128.js'), lire('src/tiers/SkeletonUtils.r128.js'), `window.__PS_HUMAN_DATA__=${JSON.stringify(donnees)};`, lire('src/personnages/apparence.js'), lire('src/personnages/humains.js')].map(script).join('\n');
}

// app.js définit l'état et le routeur ; parcours et panneaux s'y greffent avant le premier affichage.
function assembleApp() {
  const app = lire('src/app.js');
  const repere = 'loadLocal(); migrer(S); repriseGuide(); route();';
  if (app.split(repere).length !== 2) throw new Error('Point de démarrage introuvable dans src/app.js');
  return app.replace(repere, () => `${lire('src/donnees/explications.js')}\n${lire('src/parcours.js')}\n${lire('src/securite.js')}\n${lire('src/examens.js')}\n${lire('src/histoire.js')}\n${lire('src/passagers.js')}\n${lire('src/repliques.js')}\n${lire('src/i18n.js')}\n${lire('src/doc.js').replace('__PROMPT_COURS__', () => JSON.stringify(lire('../docs/PROMPT_COURS_CODER_MES_PROJETS.md').split('\n').slice(2).join('\n')))}\n${lire('src/accueil.js')}\n${lire('src/comptes.js')}\n${lire('src/appchauffeur.js')}\n${lire('src/planete.js')}\n${repere}`);
}

mkdirSync(join(racine, 'dist'), { recursive: true });
const sortie = join(racine, 'dist', prive ? 'VTC_SIMULATOR_prive.html' : 'VTC_SIMULATOR.html');
writeFileSync(sortie, html);
console.log(`${sortie} : ${Math.round(html.length / 1024)} Ko`);
