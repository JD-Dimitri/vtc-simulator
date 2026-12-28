/* Repris de Cockpit School (J3DS). Modèles et animations : Quaternius, licence CC0 1.0. */
(function(){
if (window.__PS_APPEAR__ || typeof THREE === 'undefined') return;
var PREFIX = 'Appearance_', own = function(o, k){ return Object.prototype.hasOwnProperty.call(o, k); };
var N = ['FaceRefined', 'BodySlim', 'ShoulderNatural', 'MuscleNatural', 'GarmentFit'].map(function(n){ return PREFIX + n; });
function ref(a){ var o = {}; N.forEach(function(n, i){ o[n] = a[i]; }); return Object.freeze(o); }
/* F01 à H03 : les six personnages de la planche, poids fournis par l'auteur. F04, F05, H04, H05 : silhouettes ajoutées pour la diversité
   des autres passagers (la demande exclut une morphologie unique par sexe). */
var PROFILES = Object.freeze({
  F01: ref([0.65, 0.70, 0.65, 0.80, 0.70]), H01: ref([0.10, 0.15, 0.40, 0.65, 0.15]), F02: ref([0.60, 0.65, 0.60, 0.80, 0.65]),
  H02: ref([0.15, 0.12, 0.45, 0.70, 0.12]), F03: ref([0.70, 0.68, 0.60, 0.80, 0.68]), H03: ref([0.10, 0.18, 0.40, 0.65, 0.18]),
  F04: ref([0.35, 0.25, 0.55, 0.70, 0.95]), F05: ref([0.50, 0.95, 0.75, 0.90, 0.55]), H04: ref([0.05, 0.02, 0.35, 0.52, 0.28]), H05: ref([0.35, 0.38, 0.55, 0.80, 0.14]),
  E01: ref([0.10, 0.55, 0.75, 0.90, 0.16]) });   /* enfant, fille ou garçon : buste plat, épaules étroites (avant, une fille avait un corps de femme réduit) */
/* identités visuelles de la planche */
var REFS = {
  F01: { sex: 'f', hairStyle: 'long', hair: 0x8d9296, skin: 0xf1cfb4, top: 0xf07c1e, pants: 0x4f739c, shoes: 0x17171a },
  H01: { sex: 'm', hairStyle: 'none', hair: 0x1a1210, skin: 0x6b4429, top: 0x2a52b4, pants: 0x45474c, shoes: 0x17171a },
  F02: { sex: 'f', hairStyle: 'long', hair: 0x4a3020, skin: 0xae7a50, top: 0xb32a48, pants: 0x4f739c, shoes: 0xf0f0ee },
  H02: { sex: 'm', hairStyle: 'simpleparted', hair: 0x1c1410, skin: 0xc08a5e, top: 0xa52a3a, pants: 0x46484d, shoes: 0xc4c6ca },
  F03: { sex: 'f', hairStyle: 'buns', hair: 0x7a3018, skin: 0xf1cfb4, top: 0x2a52b4, pants: 0x9b8467, shoes: 0x17171a },
  H03: { sex: 'm', hairStyle: 'simpleparted', hair: 0x1c1410, skin: 0xb07c52, top: 0x84bcbc, pants: 0xc9c0b2, shoes: 0x3a2416 } };
var PLAN = { m: [{ mesh: 'SuperHero_Male', morphs: N.slice() }], f: [{ mesh: 'Superhero_Female', morphs: N.slice() }] };

function applyCharacterAppearance(root, profileId, meshPlan){
  if (!root || typeof root.traverse !== 'function') throw new Error('Racine 3D invalide');
  if (!own(PROFILES, profileId)) throw new Error('Profil inconnu : ' + profileId); var weights = PROFILES[profileId];
  if (!Array.isArray(meshPlan) || !meshPlan.length) throw new Error('Manifeste morphologique absent');
  var byName = new Map(), dup = new Set(), pending = [], covered = new Set(), planned = new Set();
  root.traverse(function(n){ if (!n.isMesh) return; if (byName.has(n.name)) dup.add(n.name); byName.set(n.name, n); });
  meshPlan.forEach(function(e){ if (!e || typeof e.mesh !== 'string' || !Array.isArray(e.morphs) || !e.morphs.length) throw new Error('Entrée de manifeste invalide');
    var mesh = byName.get(e.mesh); if (!mesh || dup.has(e.mesh) || planned.has(e.mesh)) throw new Error('Mesh absent, ambigu ou dupliqué : ' + e.mesh); planned.add(e.mesh);
    var d = mesh.morphTargetDictionary, v = mesh.morphTargetInfluences; if (!d || !Array.isArray(v)) throw new Error('Morph targets absents : ' + e.mesh);
    new Set(e.morphs).forEach(function(m){ if (typeof m !== 'string' || m.indexOf(PREFIX) !== 0 || !own(d, m) || !own(weights, m)) throw new Error('Morph d\'apparence manquant : ' + e.mesh + '/' + m); var i = d[m], w = weights[m]; if (!Number.isInteger(i) || i < 0 || i >= v.length) throw new Error('Index de morph invalide : ' + m); if (!Number.isFinite(w) || w < 0 || w > 1) throw new Error('Poids d\'apparence invalide : ' + m); pending.push([mesh, i, w]); covered.add(m); });
    Object.keys(d).forEach(function(m){ if (m.indexOf(PREFIX) === 0 && e.morphs.indexOf(m) < 0) throw new Error('Morph d\'apparence non déclaré : ' + e.mesh + '/' + m); }); });
  byName.forEach(function(mesh, name){ if (Object.keys(mesh.morphTargetDictionary || {}).some(function(m){ return m.indexOf(PREFIX) === 0; }) && (!planned.has(name) || dup.has(name))) throw new Error('Mesh d\'apparence non déclaré ou ambigu : ' + name); });
  Object.keys(weights).forEach(function(m){ if (weights[m] !== 0 && !covered.has(m)) throw new Error('Profil incomplet : ' + m); });
  pending.forEach(function(p){ p[0].morphTargetInfluences[p[1]] = p[2]; }); root.userData.appearanceProfileId = profileId; root.updateMatrixWorld(true); return { profileId: profileId, applied: pending.length }; }

function unit(a){ if (!a.normalized) return 1; var r = a.array; return r instanceof Int16Array ? 1 / 32767 : r instanceof Uint16Array ? 1 / 65535 : r instanceof Int8Array ? 1 / 127 : 1 / 255; }
/* ---------- Visages (29/12/2026, demande du propriétaire : visages de femmes plus doux, yeux fins, et tous les personnages clignent des yeux) ----------
   Le modèle d'origine n'a ni paupière mobile ni visage souple. Tout est calculé ici sur ses propres sommets, en mètres, corps au repos et face vers +z ; aucune ressource ajoutée. Formes [ESTIMÉ].
   YEUX : centre et rayon de l'œil, puis bord des paupières ouvertes mesuré sur le maillage : distance latérale, bord bas, bord haut (mm, depuis le centre de l'œil). */
var YEUX = { f: { x: 0.0345, y: 1.656, z: 0.0591, r: 0.0163, b: [[-17, -4.2, -3.2], [-12.5, -6.5, -0.5], [-9.5, -7, 0.5], [-6.5, -7.5, 1.5], [0, -7.5, 2], [5.5, -7, 2.5], [11.5, -6, 2.5], [14.5, -3.5, 2], [18, -0.5, 1.5]] },
  m: { x: 0.0338, y: 1.6986, z: 0.0659, r: 0.0148, b: [[-15, -2.8, -2.2], [-11.8, -4.5, -1], [-8.8, -6, 0.5], [-5.8, -6.5, 1.5], [-2.8, -7, 2.5], [0, -7, 3.5], [6.2, -5.5, 3.5], [9.2, -4, 3], [12.2, -2.3, 3], [16, 0.8, 1.8]] } };
YEUX.e = YEUX.m;   /* l'enfant a le modèle court du corps masculin */
function sm(a, b, x){ x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
function cl(v, c, r){ v = (v - c) / r; return Math.exp(-v * v); }
function bords(b, x){ var n = b.length - 1, i = 0; if (x <= b[0][0]) return [b[0][1], b[0][2]]; if (x >= b[n][0]) return [b[n][1], b[n][2]]; while (x > b[i + 1][0]) i++; var u = (x - b[i][0]) / (b[i + 1][0] - b[i][0]); return [b[i][1] + (b[i + 1][1] - b[i][1]) * u, b[i][2] + (b[i + 1][2] - b[i][2]) * u]; }
/* Position d'un sommet paupières fermées : la paupière du haut descend sur l'œil, celle du bas monte un peu, et toutes deux restent devant le globe */
function ferme(E, p, cils){ var sg = p[0] < 0 ? -1 : 1, x = (p[0] * sg - E.x) * 1e3, y = (p[1] - E.y) * 1e3, z = (p[2] - E.z) * 1e3; if (z < 2 || x < -22 || x > 24 || y > 16 || y < -16) return p;
  var B = bords(E.b, x), c = B[0] + (B[1] - B[0]) * 0.14, cote = (1 - sm(E.b[E.b.length - 1][0], 24, x)) * sm(-22, E.b[0][0], x), haut = 0, k;
  if (y > (B[0] + B[1]) / 2) { k = cils || y <= B[1] + 0.8 ? 1 : 1 - sm(B[1] + 0.8, B[1] + 10, y); y -= (B[1] - c + 0.9) * k * cote; haut = k * 0.4; } else { k = y >= B[0] - 2.4 ? 1 : 1 - sm(0, 7, B[0] - 2.4 - y); y += (c - B[0]) * k * cote; haut = Math.min(1, k * 2) * 1.6 * cote; }
  var R = E.r * 1e3 + (cils ? 2.3 : 1.7) + haut, d = R * R - x * x - y * y; if (d > 0 && k > 0) z = Math.max(z, Math.sqrt(d)); return [p[0], E.y + y / 1e3, E.z + z / 1e3]; }
/* Peau autour de l'œil : jamais en dessous du globe (il ressortait par la joue de l'enfant et du profil H05) */
function devant(E, p){ var sg = p[0] < 0 ? -1 : 1, x = p[0] * sg - E.x, y = p[1] - E.y, z = p[2] - E.z, R = E.r + 0.0008, d = Math.hypot(x, y, z), B = bords(E.b, x * 1e3); if (z < 0.004 || d >= R || d < 0.006 || y * 1e3 > B[0] - 1.5) return p; var q = R * R - x * x - y * y; return q > 0 ? [p[0], p[1], E.z + Math.sqrt(q)] : p; }
/* Visage féminin : mâchoire et menton plus fins, nez plus petit, arcade adoucie, lèvres un peu plus pleines, coins relevés, joues plus rondes */
function doux(p){ var sg = p[0] < 0 ? -1 : 1, x = p[0] * sg, y = p[1], z = p[2]; if (y < 1.535 || z < -0.02) return p; var av = sm(-0.02, 0.03, z), n, m, x0 = x, y0 = y, z0 = z;
  x *= 1 - av * (0.09 * (1 - sm(1.582, 1.606, y0)) * sm(1.54, 1.562, y0)) - 0.12 * cl(y0, 1.566, 0.014) * sm(0.05, 0.078, z0); y += 0.0070 * cl(y0, 1.560, 0.016) * sm(0.045, 0.08, z0);
  n = sm(1.598, 1.607, y0) * (1 - sm(1.64, 1.664, y0)) * (1 - sm(0.016, 0.026, x0)) * sm(0.078, 0.092, z0); x *= 1 - 0.27 * n; m = n * cl(x0, 0, 0.014) * sm(0.093, 0.110, z0); z -= 0.0048 * m; y += 0.0030 * m;
  z -= 0.0026 * cl(y0, 1.677, 0.009) * (1 - sm(0.045, 0.065, x0)) * sm(0.06, 0.075, z0);
  y += 0.0018 * cl(x0, 0.034, 0.011) * cl(y0, 1.6590, 0.0042) + 0.0010 * cl(x0, 0.050, 0.007) * cl(y0, 1.656, 0.006);
  m = cl(y0, 1.5945, 0.0085) * (1 - sm(0.022, 0.032, x0)) * sm(0.074, 0.086, z0); y += (y0 - 1.5948) * 0.22 * m; z += 0.0012 * m; x *= 1 - 0.07 * m; y += 0.0030 * cl(x0, 0.023, 0.009) * cl(y0, 1.5945, 0.007) * sm(0.06, 0.075, z0);
  z += 0.0022 * cl(x0, 0.041, 0.014) * cl(y0, 1.622, 0.014) * av; x += 0.0032 * cl(y0, 1.611, 0.015) * sm(0.026, 0.040, x0) * av; return [sg * x, y, z]; }
/* Sourcils féminins : deux fois plus fins, début moins bas, arche douce (ils donnaient un air fâché) */
var S0 = [[0.0113, 1.675], [0.025, 1.6745], [0.04, 1.679], [0.05, 1.6815], [0.063, 1.6745]], S1 = [[0.0113, 1.6772], [0.025, 1.6800], [0.04, 1.6826], [0.05, 1.6820], [0.063, 1.6755]];
function ligne(L, x){ var i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; var u = Math.max(0, Math.min(1, (x - L[i][0]) / (L[i + 1][0] - L[i][0]))); return L[i][1] + (L[i + 1][1] - L[i][1]) * u; }
function sourcil(p){ var x = Math.abs(p[0]); return [p[0], ligne(S1, x) + (p[1] - ligne(S0, x)) * 0.58, p[2]]; }
/* Teint uni : part de la peinture du visage (ombres grises des paupières, creux des joues) remplacée par la teinte de peau ; lèvres gardées */
function teint(p, sex){ var x = Math.abs(p[0]), y = p[1], z = p[2]; if (sex === 'e') return 0.4 * sm(1.575, 1.60, y) * (1 - sm(1.655, 1.68, y)) * (1 - 0.95 * cl(y, 1.632, 0.011) * cl(x, 0, 0.030)) * sm(-0.01, 0.03, z); if (y < 1.54 || z < 0) return 0; var a = 0.72 * sm(1.6595, 1.6625, y) * (1 - sm(1.690, 1.705, y)) + 0.45 * cl(y, 1.640, 0.012) + 0.35 * sm(1.605, 1.625, y); return Math.min(0.75, a) * (1 - 0.95 * cl(y, 1.594, 0.012) * cl(x, 0, 0.032)) * sm(0, 0.04, z); }
/* Traits d'un maillage du visage : positions sculptées, et écart vers la position paupières fermées (attribut aCil, joué par le shader) */
function traits(mesh, sex, pos){ mesh.updateWorldMatrix(true, false); var sk = mesh.skeleton, M = new THREE.Matrix4().multiplyMatrices(sk.bones[0].matrixWorld, sk.boneInverses[0]).multiply(mesh.bindMatrix), I = M.clone().invert(), n = pos.length / 3, cil = new Float32Array(n * 3), tn = sex !== 'm' && /Superhero/i.test(mesh.material.name || '') ? new Float32Array(n) : null, v = new THREE.Vector3(), w = new THREE.Vector3(), E = YEUX[sex], corps = /Superhero/i.test(mesh.material.name || '');
  for (var i = 0; i < n; i++) { v.fromArray(pos, i * 3).applyMatrix4(M); if (v.y < E.y - 0.13) continue; var p = [v.x, v.y, v.z]; if (tn) tn[i] = teint(p, sex); var poil = !corps && (p[1] - E.y) * 1e3 > (sex === 'f' ? 9.5 : 6), q; if (corps) p = devant(E, p); q = poil ? p : ferme(E, p, !corps); if (sex === 'e' && poil) { p[1] = E.y + 0.0165 + (p[1] - E.y - 0.0165) * 0.62; q = p; } if (sex === 'f') { if (poil) p = q = doux(sourcil(p)); else { p = doux(p); q = doux(q); } }
    v.fromArray(p).applyMatrix4(I).toArray(pos, i * 3); w.fromArray(q).applyMatrix4(I).sub(v).toArray(cil, i * 3); } cil.teint = tn; return cil; }
/* Sourcils et cils : même traitement, dans une géométrie propre au profil */
function poils(root, sex){ root.traverse(function(o){ if (!o.isSkinnedMesh || !/MI_Hair/.test((o.material && o.material.name) || '')) return; var g = o.geometry.clone(), P = o.geometry.attributes.position, dq = unit(P), n = P.count, pos = new Float32Array(n * 3); for (var i = 0; i < n; i++) { pos[i * 3] = P.getX(i) * dq; pos[i * 3 + 1] = P.getY(i) * dq; pos[i * 3 + 2] = P.getZ(i) * dq; } g.setAttribute('aCil', new THREE.BufferAttribute(traits(o, sex, pos), 3)); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeBoundingSphere(); o.geometry = g; }); }
/* fige les cibles d'apparence du maillage dans sa propre géométrie (clonée) ; les autres cibles restent vivantes */
function bake(mesh, sex){ var d = mesh.morphTargetDictionary || {}, v = mesh.morphTargetInfluences || [], g = mesh.geometry.clone(), P = mesh.geometry.attributes.position, MA = mesh.geometry.morphAttributes.position || [], n = P.count, dq = unit(P), pos = new Float32Array(n * 3), i;
  for (i = 0; i < n; i++) { pos[i * 3] = P.getX(i) * dq; pos[i * 3 + 1] = P.getY(i) * dq; pos[i * 3 + 2] = P.getZ(i) * dq; }
  var key = {}, can = new Int32Array(n), nc = 0; for (i = 0; i < n; i++) { var k = Math.round(pos[i * 3] * 2e4) + '_' + Math.round(pos[i * 3 + 1] * 2e4) + '_' + Math.round(pos[i * 3 + 2] * 2e4); if (key[k] == null) key[k] = nc++; can[i] = key[k]; }   /* soudure d'après la pose d'origine */
  var names = Object.keys(d), keep = names.filter(function(m){ return m.indexOf(PREFIX) !== 0; });
  names.forEach(function(m){ if (m.indexOf(PREFIX) !== 0 || !v[d[m]]) return; var A = MA[d[m]], w = v[d[m]] * unit(A); for (var q = 0; q < n; q++) { pos[q * 3] += A.getX(q) * w; pos[q * 3 + 1] += A.getY(q) * w; pos[q * 3 + 2] += A.getZ(q) * w; } });
  if (sex) { var ci = traits(mesh, sex, pos); g.setAttribute('aCil', new THREE.BufferAttribute(ci, 3)); g.setAttribute('aTeint', new THREE.BufferAttribute(ci.teint || new Float32Array(n), 1)); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  /* normales : moyenne des faces autour de chaque sommet soudé (aucune couture visible) */
  var nn = new Float64Array(nc * 3), I = g.index, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); for (var t = 0; t < I.count; t += 3) { var x = I.getX(t), y = I.getX(t + 1), z = I.getX(t + 2); a.fromArray(pos, x * 3); b.fromArray(pos, y * 3).sub(a); c.fromArray(pos, z * 3).sub(a); b.cross(c); [x, y, z].forEach(function(s){ var o = can[s] * 3; nn[o] += b.x; nn[o + 1] += b.y; nn[o + 2] += b.z; }); }
  var nor = new Float32Array(n * 3); for (i = 0; i < n; i++) { var o = can[i] * 3, l = Math.hypot(nn[o], nn[o + 1], nn[o + 2]) || 1; nor[i * 3] = nn[o] / l; nor[i * 3 + 1] = nn[o + 1] / l; nor[i * 3 + 2] = nn[o + 2] / l; } g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  var dict = {}, inf = [], left = []; keep.forEach(function(m){ dict[m] = left.length; left.push(MA[d[m]]); inf.push(v[d[m]]); }); g.morphAttributes = left.length ? { position: left } : {}; g.computeBoundingBox(); g.computeBoundingSphere(); mesh.geometry = g;
  if (left.length) { mesh.morphTargetDictionary = dict; mesh.morphTargetInfluences = inf; } else { mesh.morphTargetDictionary = undefined; mesh.morphTargetInfluences = undefined; if (mesh.material) { mesh.material = mesh.material.clone(); mesh.material.morphTargets = false; mesh.material.morphNormals = false; } } return g; }
/* articulations déplacées avec la chair : position de l'os et matrice de liaison (poids et rotations inchangés) */
function moveJoints(root, mesh, weights, extras){ var sh = new THREE.Vector3(), any = false; Object.keys(extras || {}).forEach(function(m){ if (extras[m].upperarm && weights[m]) { sh.addScaledVector(new THREE.Vector3().fromArray(extras[m].upperarm), weights[m]); any = true; } }); if (!any) return;
  root.updateMatrixWorld(true); var B = {}; root.traverse(function(o){ if (o.isBone) B[o.name] = o; }); var sks = []; root.traverse(function(o){ if (o.isSkinnedMesh) { o.skeleton = new THREE.Skeleton(o.skeleton.bones, o.skeleton.boneInverses.map(function(q){ return q.clone(); })); sks.push(o); } });
  ['l', 'r'].forEach(function(s){ var u = B['upperarm_' + s], dl = sh.clone(); if (s === 'r') dl.x *= -1; if (!u) return; var bones = []; u.traverse(function(o){ if (o.isBone) bones.push(o); });
    sks.forEach(function(o){ bones.forEach(function(b){ var i = o.skeleton.bones.indexOf(b); if (i < 0) return; var S = new THREE.Matrix4().multiplyMatrices(b.matrixWorld, o.skeleton.boneInverses[i]).invert(), p0 = new THREE.Vector3().applyMatrix4(S), p1 = dl.clone().applyMatrix4(S).sub(p0); o.skeleton.boneInverses[i].multiply(new THREE.Matrix4().makeTranslation(-p1.x, -p1.y, -p1.z)); }); });
    var pi = new THREE.Matrix4().copy(u.parent.matrixWorld).invert(), z = new THREE.Vector3().applyMatrix4(pi); u.position.add(dl.clone().applyMatrix4(pi).sub(z)); }); root.updateMatrixWorld(true); }
/* modèle d'un profil : clone du modèle d'origine, profil appliqué puis figé ; mis en cache par l'appelant */
function build(raw, sex, id){ var root = THREE.SkeletonUtils.clone(raw); applyCharacterAppearance(root, id, PLAN[sex]); var mesh = root.getObjectByName(PLAN[sex][0].mesh); root.updateMatrixWorld(true); bake(mesh, id === 'E01' ? 'e' : sex); poils(root, id === 'E01' ? 'e' : sex); moveJoints(root, mesh, PROFILES[id], (mesh.userData || {}).articulations); root.userData.appearanceProfileId = id; return root; }
function profileFor(sex, r, ref){ if (ref && own(PROFILES, ref)) return ref; var L = sex === 'f' ? ['F01', 'F02', 'F03', 'F04', 'F05'] : ['H01', 'H02', 'H03', 'H04', 'H05']; return L[Math.floor(((r * 31.7) % 1) * L.length) % L.length]; }
/* les clips viennent d'un mannequin dont les os n'ont pas les longueurs de nos corps : leurs pistes de position étiraient les épaules des femmes
   de 8 cm de chaque côté et allongeaient les bras de 10 %. On ne garde que les rotations, et la position du bassin à l'échelle des jambes. */
function retarget(clips, root){ var B = {}, out = {}; root.traverse(function(o){ if (o.isBone) B[o.name] = o; }); var leg = B.calf_l.position.length() + B.foot_l.position.length();
  Object.keys(clips).forEach(function(n){ var c = clips[n], T = {}; c.tracks.forEach(function(t){ T[t.name] = t; }); var q = T['calf_l.position'], f = T['foot_l.position'], L = q && f ? Math.hypot(q.values[0], q.values[1], q.values[2]) + Math.hypot(f.values[0], f.values[1], f.values[2]) : leg, k = leg / L;
    out[n] = new THREE.AnimationClip(c.name, c.duration, c.tracks.filter(function(t){ return !/\.(position|scale)$/.test(t.name) || t.name === 'pelvis.position' || /\.morphTargetInfluences/.test(t.name) && !new RegExp(PREFIX).test(t.name); }).map(function(t){ if (t.name !== 'pelvis.position') return t; t = t.clone(); for (var i = 0; i < t.values.length; i++) t.values[i] *= k; return t; })); }); return out; }
window.__PS_APPEAR__ = { PROFILES: PROFILES, REFS: REFS, PLAN: PLAN, NAMES: N, apply: applyCharacterAppearance, bake: bake, build: build, profileFor: profileFor, retarget: retarget };
})();
