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
    if (!/histoire\.js$/.test(f) && /\b(prius|toyota|uber|bolt|heetch)\b/i.test(t)) echec(`marque réelle dans ${f}`);
    if (/sandbox:|chatgpt\.com|file:\/\//i.test(t)) echec(`lien privé dans ${f}`);
    if (/<script[^>]+src=|cdn\.|googleapis/i.test(t)) echec(`ressource réseau dans ${f}`);
  }
}
if (erreurs) process.exit(1);
console.log('Sources conformes');
