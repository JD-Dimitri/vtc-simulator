// Compte dans le téléphone du chauffeur : vrai navigateur, vrai serveur PHP local, base et boîte d'envoi temporaires, adresses fictives.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, symlinkSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = (x) => fileURLToPath(new URL(x, import.meta.url)); const d = mkdtempSync(join(tmpdir(), 'vtc-tel-')); const site = mkdtempSync(join(tmpdir(), 'vtc-site-')); const boite = join(d, 'envois');
copyFileSync(ici('../dist/VTC_SIMULATOR.html'), join(site, 'index.html')); symlinkSync(ici('../../serveur/api'), join(site, 'api'));
writeFileSync(join(d, 'c.php'), `<?php return ['dsn'=>'sqlite:${join(d, 'b.sqlite')}','utilisateur'=>'','mot_de_passe'=>'','secret'=>'${'x'.repeat(40)}','mail_de'=>'a@exemple.fr','mail_contact'=>'contact@exemple.fr','admins'=>['admin@exemple.fr'],'essai_envois'=>'${boite}'];`);
const port = 20000 + Math.floor(Math.random() * 2000); const serveur = spawn('php', ['-d', `session.save_path=${d}`, '-S', `127.0.0.1:${port}`, '-t', site], { env: { ...process.env, VTC_CONFIG: join(d, 'c.php'), PHP_CLI_SERVER_WORKERS: '4' }, stdio: 'ignore', detached: true });
for (let i = 0; i < 50; i += 1) { try { await fetch(`http://127.0.0.1:${port}/api/index.php?r=etat`); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
let ok = 0; let ko = 0; const v = (n, c, x = '') => { if (c) ok += 1; else { ko += 1; console.log('ÉCHEC', n, x); } };
const envois = () => (existsSync(boite) ? readFileSync(boite, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const nav = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const mdp = 'un-mot-de-passe-1'; const erreurs = [];
try {
  for (const [qui, prenom] of [['eleve@exemple.fr', 'Léa'], ['admin@exemple.fr', 'Admin']]) {
    const p = await (await nav.newContext({ viewport: { width: 1366, height: 768 } })).newPage(); p.setDefaultTimeout(60000); p.on('pageerror', (x) => erreurs.push(String(x).slice(0, 200)));
    const code = async (n) => { for (let i = 0; i < 100; i += 1) { const L = envois(); if (L.length > n && L.at(-1)[1] === qui) return L.at(-1)[2].match(/[0-9A-Z]{4}-[0-9A-Z]{4}/)[0]; await p.waitForTimeout(100); } return ''; };
    await p.goto(`http://127.0.0.1:${port}/`); await p.waitForFunction(() => window.Drive && window.APPLI);
    await p.evaluate(() => { S.carte = Object.fromEntries(CARTE_STEPS.map((x) => [x.id, 1])); S.cp = { cas: 'sim' }; prendreService(); }); await p.waitForFunction(() => Drive.getState()?.sc2 && Drive.getState().cvT);
    await p.evaluate(() => { Drive.getState().renderer.render = () => {}; Drive.getState().montreTel(true); }); const T = p.locator('.p-tel');
    await T.locator('[data-vue=compte]').click(); await T.locator('#xi').click(); await T.locator('#xp').fill(prenom); await T.locator('#xe').fill(qui); await T.locator('#xm').fill(mdp); let n = envois().length; await T.locator('#xv').click();
    await T.locator('#xc').fill(await code(n)); await T.locator('#xv').click(); await T.locator('#md').waitFor(); v(`${prenom} : compte créé et connecté depuis le téléphone`, (await T.innerText()).includes(prenom));
    v(`${prenom} : rien de privé dans l'adresse, le stockage ni l'écran posé sur le support`, await p.evaluate(([m, x]) => !location.href.includes('@') && !Object.values(localStorage).concat(Object.values(sessionStorage)).some((s) => s.includes(m) || s.includes(x)), [qui, mdp]));
    v(`${prenom} : changer de place et fermer le téléphone garde la session et la page`, await p.evaluate(async () => { const s = Drive.getState(); s.montreTel(false); HABITACLE.asseoir(s, 1); HABITACLE.asseoir(s, 0); s.montreTel(true); return APPLI.vue === 'compte' && !!document.querySelector('.p-tel #md') && !!(await API.voir()).moi; }));
    const admin = await T.locator('[data-admin]').count(); v(`${prenom} : administration ${qui.startsWith('admin') ? 'proposée' : 'absente'}`, (admin === 1) === qui.startsWith('admin'));
    const direct = await p.evaluate(async () => (await fetch('api/index.php?r=admin/eleves', { headers: { 'X-VTC': '1' } })).status); v(`${prenom} : le serveur décide lui-même de l'accès`, qui.startsWith('admin') ? direct === 200 : direct === 404, direct);
    if (admin) { await T.locator('[data-admin]').click(); await T.locator('.tbl').waitFor(); const x = await T.locator('.tbl').innerText(); v('administration : prénom et adresse seulement', x.includes('Léa') && x.includes('eleve@exemple.fr') && (await T.locator('.tbl tr').first().locator('th').count()) === 2, x); await T.locator('#md').click(); await T.locator('#fx').waitFor(); }
    else { await T.locator('#md').click(); await T.locator('#fx').waitFor(); n = envois().length; await T.locator('#xe').fill(qui); await T.locator('#xm').fill(mdp); await T.locator('#xv').click(); await T.locator('[name=canal]').first().waitFor(); await T.locator('#xv').click(); await T.locator('#xc').fill(await code(n)); await T.locator('#xv').click(); await T.locator('#md').waitFor(); v('déconnexion, puis reconnexion avec mot de passe et code', true); await T.locator('#md').click(); await T.locator('#fx').waitFor(); }
    v(`${prenom} : session fermée côté serveur`, !(await p.evaluate(async () => (await API.voir()).moi))); await p.context().close();
  }
} finally { await nav.close(); try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ } }
v('aucune erreur JavaScript', !erreurs.length, erreurs.slice(0, 3)); console.log(`compte dans le téléphone : ${ok} contrôles réussis, ${ko} échec(s)`); process.exit(ko ? 1 : 0);
