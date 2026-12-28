// Contrôle de syntaxe et règles simples du projet sur les sources.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const racine = join(dirname(fileURLToPath(import.meta.url)), '..');
const parcourir = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? parcourir(p) : [p]; });
let erreurs = 0;
const echec = (m) => { console.error(`ÉCHEC : ${m}`); erreurs += 1; };
for (const f of ['src', 'scripts', 'tests'].flatMap((d) => parcourir(join(racine, d)))) {
  if (/\.m?js$/.test(f)) try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { echec(`${f}\n${e.stderr}`); }
  if (/src.*\.(js|css)$/.test(f)) {
    const t = readFileSync(f, 'utf8');
    // 28/12/2026 : le propriétaire a demandé les vraies marques de voitures. Leurs noms sont permis dans les fichiers du catalogue et des textes ;
    // partout ailleurs la règle reste, et les plateformes VTC réelles restent interdites dans toute l'application.
    if (!/histoire\.js$/.test(f) && /\b(uber|bolt|heetch)\b/i.test(t)) echec(`plateforme VTC réelle dans ${f}`);
    if (!/(histoire|accueil|i18n|donnees\/(marques|postes))\.js$/.test(f) && /\b(prius|toyota)\b/i.test(t)) echec(`marque réelle dans ${f}`);
    if (/donnees\/marques\.js$/.test(f) && /data:image|\.(svg|png|webp|glb)/i.test(t)) echec(`image de marque dans ${f}`);
    if (/sandbox:|chatgpt\.com|file:\/\//i.test(t)) echec(`lien privé dans ${f}`);
    if (/<script[^>]+src=|cdn\.|googleapis/i.test(t)) echec(`ressource réseau dans ${f}`);
  }
}
if (erreurs) process.exit(1);
console.log('Sources conformes');
