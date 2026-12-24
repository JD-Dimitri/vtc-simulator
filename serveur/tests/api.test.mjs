// Contrôles de l'API par de vrais appels HTTP : serveur PHP local, base SQLite et boîte d'envoi temporaires.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const d = mkdtempSync(join(tmpdir(), 'vtc-')); const boite = join(d, 'envois'); const base = join(d, 'b.sqlite'); const journal = join(d, 'journal');
const env = process.env; const dsn = env.VTC_ESSAI_DSN || `sqlite:${base}`; const acces = `'${env.VTC_ESSAI_UTILISATEUR || ''}','${env.VTC_ESSAI_MDP || ''}'`; const lite = dsn.startsWith('sqlite');
const port = 18000 + Math.floor(Math.random() * 2000); const url = `http://127.0.0.1:${port}/index.php?r=`;
let serveur;
const M1 = 'un-mot-de-passe-1'; const M2 = 'un-mot-de-passe-2';
before(async () => {
  writeFileSync(join(d, 'c.php'), `<?php return ['dsn'=>'${dsn}','utilisateur'=>'${env.VTC_ESSAI_UTILISATEUR || ''}','mot_de_passe'=>'${env.VTC_ESSAI_MDP || ''}','secret'=>'${'x'.repeat(40)}','mail_de'=>'a@exemple.fr','mail_contact'=>'contact@exemple.fr','admins'=>['admin@exemple.fr'],'essai_envois'=>'${boite}'];`);
  serveur = spawn('php', ['-d', `error_log=${journal}`, '-d', `session.save_path=${d}`, '-S', `127.0.0.1:${port}`, '-t', fileURLToPath(new URL('../api', import.meta.url))], { env: { ...process.env, VTC_CONFIG: join(d, 'c.php'), PHP_CLI_SERVER_WORKERS: '4' }, stdio: 'ignore', detached: true });
  for (let i = 0; i < 50; i += 1) { try { await fetch(`${url}etat`); return; } catch { await new Promise((r) => setTimeout(r, 100)); } }
});
after(() => { try { process.kill(-serveur.pid); } catch { /* déjà arrêté */ } });
const sql = (q) => execFileSync('php', ['-r', `$d=new PDO('${dsn}',${acces});$d->exec(${JSON.stringify(q)});`]);
const contenu = () => execFileSync('php', ['-r', `$d=new PDO('${dsn}',${acces});foreach(['vtc_comptes','vtc_codes'] as $t) echo json_encode($d->query('SELECT * FROM '.$t)->fetchAll());`]).toString();
const oublier = () => sql('DELETE FROM vtc_essais');
const envois = () => (existsSync(boite) ? readFileSync(boite, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const dernier = async (vers, avant) => { for (let i = 0; i < 40; i += 1) { const L = envois(); if (L.length > avant) { const x = L.at(-1); if (x[1] === vers) return x; } await new Promise((r) => setTimeout(r, 50)); } return null; };
const codeDe = (x) => x[2].match(/[0-9A-Z]{4}-[0-9A-Z]{4}/)[0];
class Client {
  c = '';
  async f(m, r, b, h = { 'X-VTC': '1' }) {
    const x = await fetch(url + r, { method: m, headers: { ...h, 'Content-Type': 'application/json', Cookie: this.c }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) });
    const s = x.headers.getSetCookie(); if (s.length) { this.brut = s.at(-1); this.c = this.brut.split(';')[0]; }
    return { s: x.status, j: await x.json() };
  }
  async inscrire(email, mdp = M1, prenom = 'Léa') { const n = envois().length; const r = await this.f('POST', 'inscription', { prenom, email, mdp }); assert.equal(r.s, 200); return this.f('POST', 'code', { code: codeDe(await dernier(email, n)) }); }
  async entrer(email, mdp = M1, canal = 'mail', vers = email) { const r = await this.f('POST', 'connexion', { email, mdp }); if (r.s !== 200) return r; const n = envois().length; const q = await this.f('POST', 'envoyer', { canal }); assert.equal(q.s, 200); return this.f('POST', 'code', { code: codeDe(await dernier(vers, n)) }); }
}
const A = new Client(); const B = new Client(); const Z = new Client();

test('inscription : code alphanumérique par e-mail, puis session ; mots de passe et codes hachés', async () => {
  const r = await A.inscrire('a@exemple.fr'); assert.equal(r.j.moi.email, 'a@exemple.fr'); assert.equal(r.j.moi.admin, false);
  assert.match(codeDe(envois()[0]), /^(?=.*\d)(?=.*[A-Z])[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
  assert.ok(contenu().includes('a@exemple.fr') && !contenu().includes(M1)); assert.ok(!contenu().includes(codeDe(envois()[0]).replace('-', ''))); if (lite) assert.ok(!readFileSync(base).includes(M1));
  assert.match(A.brut, /HttpOnly/i); assert.match(A.brut, /SameSite=Strict/i);
});
test('le mot de passe seul ne connecte pas ; un code ne sert qu’une fois', async () => {
  const c = new Client(); assert.equal((await c.f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M1 })).j.etape, 'canal'); assert.equal((await c.f('GET', 'progression')).s, 401);
  const n = envois().length; await c.f('POST', 'envoyer', { canal: 'mail' }); const code = codeDe(await dernier('a@exemple.fr', n)); assert.equal((await c.f('POST', 'code', { code: code.toLowerCase().replace('-', ' ') })).s, 200);
  const e = new Client(); await e.f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M1 }); assert.equal((await e.f('POST', 'code', { code })).s, 401);
});
test('cinq codes faux bloquent le bon ; un code périmé est refusé', async () => {
  oublier(); const c = new Client(); await c.f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M1 }); let n = envois().length; await c.f('POST', 'envoyer', {}); let code = codeDe(await dernier('a@exemple.fr', n));
  for (let i = 0; i < 5; i += 1) assert.equal((await c.f('POST', 'code', { code: 'AAAA-AAA2' })).s, 401);
  assert.equal((await c.f('POST', 'code', { code })).s, 401);
  const e = new Client(); await e.f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M1 }); n = envois().length; await e.f('POST', 'envoyer', {}); code = codeDe(await dernier('a@exemple.fr', n)); sql('UPDATE vtc_codes SET expire=1'); assert.equal((await e.f('POST', 'code', { code })).s, 401);
});
test('un autre navigateur ne peut pas utiliser le code', async () => { const c = new Client(); assert.equal((await c.f('POST', 'code', { code: 'AAAA-AAA2' })).s, 410); });
test('le site ne révèle pas qui est inscrit', async () => {
  oublier(); const c = new Client();
  const x = await c.f('POST', 'connexion', { email: 'a@exemple.fr', mdp: 'mauvais-mot-de-passe' }); const y = await c.f('POST', 'connexion', { email: 'inconnu@exemple.fr', mdp: 'mauvais-mot-de-passe' }); assert.deepEqual(x, y);
  assert.deepEqual(await c.f('POST', 'oubli', { email: 'a@exemple.fr' }), await c.f('POST', 'oubli', { email: 'inconnu@exemple.fr' }));
  const n = envois().length; const i = await c.f('POST', 'inscription', { prenom: 'X', email: 'a@exemple.fr', mdp: M2 }); assert.equal(i.j.etape, 'code'); assert.match((await dernier('a@exemple.fr', n))[2], /déjà un compte/);
  assert.equal((await new Client().f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M2 })).s, 401);
});
test('chacun ne lit que sa progression', async () => {
  await B.inscrire('b@exemple.fr'); assert.equal((await A.f('PUT', 'progression', { donnees: { secretA: 1 } })).s, 200); assert.equal((await A.f('GET', 'progression')).j.donnees.secretA, 1);
  assert.equal((await B.f('GET', 'progression')).j.donnees, null); assert.equal((await B.f('GET', 'progression&compte=1&id=1')).j.donnees, null);
  await B.f('PUT', 'progression', { donnees: { b: 1 }, compte: 1, uid: 1 }); assert.deepEqual((await A.f('GET', 'progression')).j.donnees, { secretA: 1 });
});
test('administration : prénom et e-mail seulement, aucun accès aux données d’apprentissage', async () => {
  oublier(); assert.equal((await Z.inscrire('admin@exemple.fr', M1, 'Admin')).j.moi.admin, true);
  const r = await Z.f('GET', 'admin/eleves'); assert.equal(r.j.eleves.length, 3); for (const x of r.j.eleves) assert.deepEqual(Object.keys(x), ['prenom', 'email']); assert.ok(!JSON.stringify(r.j).includes('secretA'));
  assert.equal((await Z.f('GET', 'progression')).j.donnees, null); for (const q of ['admin/progression', 'admin/eleves/1', 'eleves/1/progression']) assert.equal((await Z.f('GET', q)).s, 404);
  assert.equal((await A.f('GET', 'admin/eleves')).s, 404); assert.equal((await new Client().f('GET', 'admin/eleves')).s, 401);
});
test('sans session ou sans en-tête de sécurité : refus partout', async () => {
  const c = new Client(); for (const [m, r] of [['GET', 'progression'], ['PUT', 'progression'], ['POST', 'telephone'], ['POST', 'supprimer']]) assert.equal((await c.f(m, r)).s, 401);
  assert.equal((await A.f('PUT', 'progression', { donnees: {} }, {})).s, 403); assert.equal((await A.f('POST', 'deconnexion', {}, {})).s, 403); assert.equal((await A.f('GET', 'progression')).s, 200);
});
test('SMS : numéro confirmé d’abord, puis choix du moyen à la connexion', async () => {
  oublier(); assert.equal((await A.f('POST', 'telephone', { tel: '06 12' })).s, 422); let n = envois().length; assert.equal((await A.f('POST', 'telephone', { tel: '06 12 34 56 78' })).j.etape, 'code');
  assert.equal((await A.f('GET', 'etat')).j.moi.tel, null); const x = await dernier('+33612345678', n); assert.equal(x[0], 'sms'); assert.ok((await A.f('POST', 'code', { code: codeDe(x) })).j.moi.tel.endsWith('78'));
  const c = new Client(); const r = await c.f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M1 }); assert.ok(r.j.tel.endsWith('78') && !r.j.tel.includes('1234'));
  assert.equal((await new Client().entrer('a@exemple.fr', M1, 'sms', '+33612345678')).s, 200);
});
test('mot de passe oublié : code, nouveau mot de passe, anciennes sessions fermées', async () => {
  oublier(); const c = new Client(); let n = envois().length; await c.f('POST', 'oubli', { email: 'a@exemple.fr', canal: 'sms', lang: 'ja' }); const x = await dernier('+33612345678', n); assert.equal(x[0], 'sms');
  assert.equal((await c.f('POST', 'code', { code: codeDe(x) })).s, 400); assert.equal((await c.f('POST', 'reinitialiser', { code: codeDe(x), mdp: 'court' })).s, 422); assert.equal((await c.f('POST', 'reinitialiser', { code: codeDe(x), mdp: M2 })).s, 200);
  assert.equal((await A.f('GET', 'progression')).s, 401); assert.equal((await new Client().f('POST', 'connexion', { email: 'a@exemple.fr', mdp: M1 })).s, 401); assert.equal((await A.entrer('a@exemple.fr', M2)).s, 200); assert.equal((await A.f('GET', 'progression')).j.donnees.secretA, 1);
});
test('langue des messages', async () => { oublier(); for (const [l, m] of [['en', 'Your code'], ['ja', '認証コード'], ['it', 'Il tuo codice'], ['ar', 'رمزك'], ['ur', 'آپ کا کوڈ']]) { const n = envois().length; await new Client().f('POST', 'oubli', { email: 'b@exemple.fr', lang: l }); assert.ok((await dernier('b@exemple.fr', n))[2].includes(m), l); sql('DELETE FROM vtc_essais'); } });
test('trop d’essais : blocage', async () => { oublier(); const c = new Client(); let s = []; for (let i = 0; i < 11; i += 1) s.push((await c.f('POST', 'connexion', { email: 'b@exemple.fr', mdp: 'faux-mot-de-passe' })).s); assert.equal(s[9], 401); assert.equal(s[10], 429); assert.equal((await c.f('POST', 'connexion', { email: 'b@exemple.fr', mdp: M1 })).s, 429); });
test('contact : message transmis, adresse du destinataire jamais renvoyée', async () => { oublier(); const n = envois().length; const r = await new Client().f('POST', 'contact', { prenom: 'Al\r\nBcc: x@y.fr', email: 'v@exemple.fr', message: 'Bonjour, une question.' }); assert.deepEqual(r.j, { ok: true }); assert.ok(!(await dernier('contact@exemple.fr', n))[2].includes('\r\nBcc')); assert.ok(!JSON.stringify((await new Client().f('GET', 'etat')).j).includes('contact@')); });
test('suppression du compte par son titulaire', async () => { oublier(); assert.equal((await B.f('POST', 'supprimer', { mdp: 'faux' })).s, 401); assert.equal((await B.f('POST', 'supprimer', { mdp: M1 })).s, 200); assert.equal((await B.f('GET', 'progression')).s, 401); assert.equal((await new Client().f('POST', 'connexion', { email: 'b@exemple.fr', mdp: M1 })).s, 401); });
test('journal : aucune donnée d’élève', () => { const j = existsSync(journal) ? readFileSync(journal, 'utf8') : ''; assert.ok(!/exemple\.fr|secretA|mot-de-passe/.test(j), j); assert.ok(!/Fatal|Warning|vtc-api/.test(j), j); });
