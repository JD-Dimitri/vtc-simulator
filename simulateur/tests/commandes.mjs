// Matrice « équipement × action × conséquence » : chaque commande est visée du regard puis touchée à l'écran, à l'endroit où une personne la toucherait.
// Aucune fonction n'est appelée à la place du clic. Une zone de la scène absente du tableau fait échouer le contrôle.
import { writeFileSync } from 'node:fs';

// Colonnes : zone, place, préparation, conséquence attendue (texte), vérification. q = équipements, c = voiture, s = simulation, a = valeur lue avant.
const L = [
  ['Démarrer ou couper le contact', 0, 'q.contact=2;c.v=0', 'coupe l’alimentation : écrans noirs, sélecteur sur P', 'q.contact===0&&c.gear==="P"&&c.park&&!COMMANDES.actif(s)'],
  ['Écran central', 0, 'q.contact=0', 'refus expliqué sans alimentation', 'q.contact===0&&/alimentation/.test(message())'],
  ['Démarrer ou couper le contact', 0, 'q.contact=0;c.gear="P";s.touch.brake=true', 'frein appuyé : prêt à rouler', '(s.touch.brake=false,q.contact===2)'],
  ['Frein de stationnement', 0, 'c.park=true', 'desserre, témoin éteint', 'c.park===false&&s.ledP.material.color.getHex()===0x2a1210'],
  ['Sélecteur', 0, 'c.gear="P"', 'passe de P à D, frein appuyé par le simulateur', 'c.gear==="D"&&c.aideFrein!==undefined'],
  ['Sélecteur : R', 0, 'c.gear="P"', 'marche arrière : caméra affichée, feux de recul', 'c.gear==="R"&&COMMANDES.page(s)==="camera"'],
  ['Sélecteur : N', 0, 'c.gear="D"', 'point mort : l’accélérateur ne pousse plus', 'c.gear==="N"'],
  ['Sélecteur : D', 0, 'c.gear="N"', 'marche avant', 'c.gear==="D"'],
  ['Sélecteur : B', 0, 'c.gear="D"', 'frein moteur renforcé', 'c.gear==="B"'],
  ['Sélecteur : P', 0, 'c.gear="D";c.v=0', 'stationnement', 'c.gear==="P"'],
  ['Pédale de frein', 0, 'c.brake=0', 'la pédale s’enfonce, la voiture freine', 'max.brake>.3&&max.pedale<-.65'],
  ['Pédale d’accélérateur', 0, 'c.throttle=0', 'la pédale s’enfonce', 'max.throttle>.3'],
  ['Avertisseur', 0, '', 'klaxon', 'max.horn===true'],
  ['Commodo gauche : clignotant', 0, 'c.blinkState=null', 'clignotant gauche', 'c.blinkState==="L"'],
  ['Commodo gauche : clignotant droit', 0, 'c.blinkState=null', 'clignotant droit', 'c.blinkState==="R"'],
  ['Commodo gauche : feux de croisement', 0, 'c.lights=false', 'feux allumés', 'c.lights===true'],
  ['Commodo droit : essuie-glaces', 0, 'q.essuie=0', 'balayage intermittent, levier déplacé', 'q.essuie===1&&s.commodoD.rotation.z<0'],
  ['Commodo droit : lave-glace', 0, 'q.essuie=0;q.lave=0;q.passes=0', 'jet puis balayages', 'q.lave>0||q.passes>0||q.phaseE>0'],
  ['Feux de détresse', 0, 'c.blinkState=null', 'quatre clignotants', 'c.blinkState==="W"'],
  ['Volant : limiteur', 0, 'AIDES.etat(s).mode=null', 'limiteur actif', 'AIDES.etat(s).mode==="lim"'],
  ['Volant : consigne plus 5', 0, '', 'consigne augmentée', 'AIDES.etat(s).v===a+5', 'AIDES.etat(s).v'],
  ['Volant : consigne moins 5', 0, '', 'consigne baissée', 'AIDES.etat(s).v===a-5', 'AIDES.etat(s).v'],
  ['Volant : régulateur', 0, 'AIDES.etat(s).mode=null;c.v=0', 'refus expliqué à l’arrêt', 'AIDES.etat(s).mode!=="reg"&&/régulateur/i.test(message())'],
  ['Volant : moins fort', 0, 'q.son=1', 'volume baissé', 'q.son===.9'],
  ['Volant : plus fort', 0, 'q.son=.5', 'volume augmenté', 'q.son===.6'],
  ['Volant : page du compteur', 0, 'q.info=0', 'compteur sur le trajet en cours', 'q.info===1&&/TRAJET/.test(COMMANDES.info(s))'],
  ['Compteur : page suivante', 0, 'q.info=1', 'compteur sur la consommation', 'q.info===2&&/CONSO|100 km/.test(COMMANDES.info(s))'],
  ['Volant : téléphone', 0, 's.montreTel(false)', 'téléphone agrandi, à l’arrêt', '!s.pTel.hidden'],
  ['Téléphone du chauffeur', 0, 's.montreTel(false)', 'téléphone agrandi, à l’arrêt', '!s.pTel.hidden'],
  ['Climatisation', 0, 's.montreTel(false);q.clim=true', 'climatisation arrêtée', 'q.clim===false'],
  ['Aérateur gauche', 0, 'q.aer=[1,1,1,1]', 'volet fermé, moins d’air', 'q.aer[0]===0&&COMMANDES.debit(q)<1'],
  ['Aérateur central gauche', 0, 'q.aer=[1,1,1,1]', 'volet fermé, moins d’air', 'q.aer[1]===0'],
  ['Aérateur central droit', 0, 'q.aer=[1,1,1,1]', 'volet fermé, moins d’air', 'q.aer[2]===0'],
  ['Aérateur droit', 0, 'q.aer=[1,1,1,1]', 'volet fermé, moins d’air', 'q.aer[3]===0'],
  ['Pare-soleil gauche', 0, 'q.soleilBut=[0,0]', 'descend et cache le haut du pare-brise', 'q.soleil[0]>.9&&s.soleil[0].rotation.x>1.2'],
  ['Pare-soleil droit', 1, 'q.soleilBut=[0,0]', 'descend et cache le haut du pare-brise', 'q.soleil[1]>.9&&s.soleil[1].rotation.x>1.2'],
  ['Accoudoir : rangement', 0, 'q.accoudoirBut=0', 'couvercle ouvert', 'q.accoudoir>.9&&s.accoudoir.rotation.x>1'],
  ['Boîte à gants', 1, 'q.gantBut=0', 'ouverte', 'q.gant>.9'],
  ['Plafonnier', 0, 'q.plafonnier=false', 'lumière dans l’habitacle', 'q.plafonnier&&s.lum.intensity>0'],
  ['Ceinture du conducteur', 0, 's.ceinture=true', 'détachée : témoin et alerte', '!s.ceinture&&AIDES.alertes(s).some(x=>/Ceinture/.test(x))'],
  ['Ceinture du conducteur', 0, 's.ceinture=false', 'attachée sur le corps', 's.ceinture&&!!s.occ[0].ceint'],
  ['Appuie-tête du conducteur', 2, 'q.siege.t=.02', 'monte de 2 cm', 'Math.abs(q.siege.t-.04)<1e-6'],
  ['Rétroviseur intérieur', 0, 's.montreEq(false)', 'ouvre les réglages', '!s.pEq.hidden'],
  ['Rétroviseur gauche', 0, 's.montreEq(false)', 'ouvre les réglages', '!s.pEq.hidden'],
  ['Rétroviseur droit', 1, 's.montreEq(false)', 'ouvre les réglages', '!s.pEq.hidden'],
  ['Verrouillage des portes', 0, 's.montreEq(false);q.verrou=false', 'portes et coffre verrouillés', 'q.verrou'],
  ['Vitre avant gauche', 0, 'q.verrou=false;q.vitre[0]=0;q.vitreBut[0]=null', 'la bonne vitre descend', 'q.vitre[0]>.1&&q.vitre[1]<.02'],
  ['Vitre avant droite', 0, 'q.vitre[1]=0;q.vitreBut[1]=null', 'la bonne vitre descend', 'q.vitre[1]>.1'],
  ['Vitre arrière gauche', 0, 'q.vitre[2]=0;q.vitreBut[2]=null', 'la bonne vitre descend', 'q.vitre[2]>.1'],
  ['Vitre arrière droite', 0, 'q.vitre[3]=0;q.vitreBut[3]=null', 'la bonne vitre descend', 'q.vitre[3]>.1'],
  ['Poignée intérieure, porte avant gauche', 0, 'q.porteBut[0]=0', 'porte ouverte', 'q.porte[0]>.5'],
  ['Poignée intérieure, porte avant droite', 1, 'q.porteBut[0]=0;q.porteBut[1]=0', 'porte ouverte', 'q.porte[1]>.5'],
  ['Poignée intérieure, porte arrière gauche', 2, 'q.porteBut[1]=0;q.porteBut[2]=0', 'porte ouverte', 'q.porte[2]>.5'],
  ['Poignée intérieure, porte arrière droite', 4, 'q.porteBut[2]=0;q.porteBut[3]=0', 'porte ouverte', 'q.porte[3]>.5'],
  ['Poignée extérieure, porte', 5, 'q.porteBut=[0,0,0,0];q.verrou=false', 'porte ouverte de l’extérieur', 'q.porteBut.some(x=>x)'],
  ['Capot', 5, 'q.porteBut=[0,0,0,0];q.capotBut=0', 'capot levé', 'q.capot>.5'],
  ['Coffre', 5, 'q.capotBut=0;q.coffreBut=0', 'coffre levé', 'q.coffre>.5'],
  ['Trappe d’énergie', 5, 'q.coffreBut=0;q.trappeBut=0;q.verrou=false', 'trappe ouverte', 'q.trappe>.9'],
  ['Faire le plein', 5, 'q.contact=0;c.gear="P";c.fuelL=20;c.plein=0', 'le niveau remonte, contact coupé', 'c.plein>.5&&q.remplit'],
];
// Zones tenues par d'autres contrôles de la suite : tenue, sacs, bagages, choix d'une personne ; poignées extérieures de l'habitacle commun, doublées par celles du modèle.
const AILLEURS = /passager|^Valise|^Téléphone : |^Choisir : |^Poignée extérieure, porte (avant|arrière)/;
// Écran central : page, touche, préparation, vérification
const ECRAN = [
  ['climat', 'Moins chaud', 'q.cons=21', 'q.cons===20.5'], ['climat', 'Plus chaud', 'q.cons=21', 'q.cons===21.5'], ['climat', 'Moins d’air', 'q.vent=2', 'q.vent===1'], ['climat', 'Plus d’air', 'q.vent=2', 'q.vent===3'], ['climat', 'Climatisation', 'q.clim=true', '!q.clim'], ['climat', 'Désembuage', 'q.desem=false', 'q.desem'], ['climat', 'Fermer toutes les vitres', 'q.vitre=[.5,.5,.5,.5]', 'q.vitre.every(x=>x<.45)'],
  ['vehicule', 'Verrouillage des portes', 'q.verrou=false', 'q.verrou'], ['vehicule', 'Rabattre les rétroviseurs', 'q.rabatBut=0', 'q.rabat>.1&&s.tetesR[0][1].rotation.y>.42'], ['vehicule', 'Ouvrir le coffre', 'q.verrou=false;q.coffreBut=0', 'q.coffreBut===1'], ['vehicule', 'Trappe d’énergie', 'q.trappeBut=0;q.verrou=false', 'q.trappeBut===1'], ['vehicule', 'Bloquer les vitres arrière', 'q.verrouVitres=false', 'q.verrouVitres'], ['vehicule', 'Frein de stationnement', 'c.park=true', '!c.park'],
  ['feux', 'Feux de croisement', 'c.lights=false', 'c.lights'], ['feux', 'Feux de route', 'c.lights=true;q.route=false', 'q.route'], ['feux', 'Brouillard arrière', 'c.lights=true;q.brouillard=false', 'q.brouillard&&/R416-7/.test(message())'], ['feux', 'Feux de détresse', 'c.blinkState=null', 'c.blinkState==="W"'], ['feux', 'Plafonnier', 'q.plafonnier=false', 'q.plafonnier'],
  ['reglages', 'Moins lumineux', 'q.lum=1', 'q.lum===.9'], ['reglages', 'Plus lumineux', 'q.lum=.5', 'q.lum===.6'], ['reglages', 'Moins fort', 'q.son=1', 'q.son===.9'], ['reglages', 'Plus fort', 'q.son=.5', 'q.son===.6'], ['reglages', 'Changer la page du compteur', 'q.info=0', 'q.info===1'], ['reglages', 'Éteindre l’écran', 'q.ecran=true', '!q.ecran&&!COMMANDES.actif(s)'],
  ...[['carte', 'Carte'], ['climat', 'Climat'], ['vehicule', 'Véhicule'], ['feux', 'Feux'], ['camera', 'Caméra'], ['reglages', 'Réglages']].map(([k, x], i, T) => [T[(i + 1) % 6][0], `Écran : ${x}`, '', `COMMANDES.page(s)==="${k}"`]),
];

export async function commandes({ p, e, t, v, n, jusqua, tactile }) {
  const lignes = [];
  const demarrer = async (id) => { await e((x) => { if (Drive.isRunning()) Drive.stop(true); S.auto = x; Drive.start({ root: document.querySelector('#drive'), mode: 'free', sansTrafic: true, voiture: x, passagers: 0, clientName: 'Sans client', zones: [{ env: ENV.VILLE, len: 1640, name: 'V' }], seed: 3, startS: 60, gear: 'P', onEnd() {} }); }, id);
    await jusqua(() => { const s = Drive.getState(); return s?.sc2 && s.occ?.[0]?.h && s.extC; });
    await e(() => { const s = Drive.getState(); s.renderer.render = () => {}; window.message = () => [...document.querySelectorAll('.p-msg p')].map((x) => x.textContent).join(' '); window.JS = (f, a, max) => { const s2 = Drive.getState(); return new Function('q', 'c', 's', 'a', 'max', f)(s2.eq, s2.car, s2, a, max); }; });
    await e(() => { window.suivre = () => { const s = Drive.getState(), c = s.car, m = window.MAX = { brake: 0, throttle: 0, horn: false, pedale: 0 }; clearInterval(window.SUI); window.SUI = setInterval(() => { if (!s.pedales) return; m.brake = Math.max(m.brake, c.brake); m.throttle = Math.max(m.throttle, c.throttle); m.horn = m.horn || !!c.horn; m.pedale = Math.min(m.pedale, s.pedales[1].rotation.x); }, 15); }; }); };
  /* Regard vers un point, dans les limites laissées à la personne, puis recherche d'un pixel libre où la zone répond. */
  /* Attend des images réellement dessinées, et non une durée : sur une machine lente (GitHub, 28/12/2026), 140 ms ne laissaient pas passer une seule image, l'appui visait donc l'ancien regard. */
  const images = async (k) => { const n0 = await e(() => Drive.getState()._n); await jusqua(([a, b]) => Drive.getState()._n >= a + b, [n0, k]); };
  const viser = async (nom, place) => { await e(([x, k]) => { const s = Drive.getState(), V = s.vue; if (s.siege !== k && k < 5 || s.dehors !== (k === 5)) HABITACLE.asseoir(s, k); V.but = null; V.t = performance.now() + 1e7; window.CIBLE = x; }, [nom, place]); await images(2);
    const essais = place === 5 ? [[0.9, -0.1], [2.2, -0.1], [-0.9, -0.1], [-2.2, -0.1], [3, -0.4], [0, -0.4], [1.4, 0], [1.9, -0.3]] : [[0, 0], [0, 0.18], [0, -0.18], [0.25, 0], [-0.25, 0], [0.2, 0.25], [-0.2, 0.25]];
    for (const q of essais) { await e(([d, dehors]) => { const s = Drive.getState(), V = s.vue; s.sc2.updateMatrixWorld(true); if (dehors) { V.y = d[0]; V.p = d[1]; return; } const z = s.zones.filter((o) => o.userData.nom === window.CIBLE)[0], w = z.getWorldPosition(new THREE.Vector3()), o = s.cam2.position, y = Math.atan2(-(w.x - o.x), -(w.z - o.z)), k = s.siege ? 0.45 : 1; V.y = Math.max(-3.05, Math.min(3.05, y + d[0])); V.p = Math.max(-0.95, Math.min(1, Math.atan2(w.y - o.y, Math.hypot(w.x - o.x, w.z - o.z)) - s.incl * k * Math.max(0, Math.cos(V.y)) + d[1])); }, [q, place === 5]); await images(3);
      const r = await e(() => { const s = Drive.getState(), b = s.renderer.domElement.getBoundingClientRect(); s.sc2.updateMatrixWorld(true); s.cam2.updateMatrixWorld(); for (const z of s.zones.filter((o) => o.userData.nom === window.CIBLE)) { const g = z.geometry; g.computeBoundingBox(); const B = g.boundingBox; for (const [i, j, k] of [[0.5, 0.5, 0.5], [0.3, 0.5, 0.5], [0.7, 0.5, 0.5], [0.5, 0.2, 0.5], [0.5, 0.8, 0.5], [0.2, 0.8, 0.5], [0.8, 0.8, 0.5], [0.2, 0.2, 0.5], [0.8, 0.2, 0.5], [0.5, 0.9, 0.9], [0.5, 0.9, 0.1], [0.1, 0.5, 0.2], [0.9, 0.5, 0.8]]) { const w = new THREE.Vector3(B.min.x + (B.max.x - B.min.x) * i, B.min.y + (B.max.y - B.min.y) * j, B.min.z + (B.max.z - B.min.z) * k).applyMatrix4(z.matrixWorld).project(s.cam2); if (w.z > 1 || Math.abs(w.x) > 0.98 || Math.abs(w.y) > 0.98) continue; const X = b.left + (w.x + 1) / 2 * b.width, Y = b.top + (1 - w.y) / 2 * b.height; if (document.elementFromPoint(X, Y)?.className !== 'p-regard') continue; if (EQUIP.viser(s, X, Y)?.userData.nom === window.CIBLE) return { X, Y }; } } return null; });
      if (r) return r; } return null; };
  const toucher = (q) => (tactile ? p.touchscreen.tap(q.X, q.Y) : p.mouse.click(q.X, q.Y));
  const verifier = async (test, a, ms = 6000) => { for (let k = 0; k < ms / 80; k += 1) { if (await e(([f, x]) => !!window.JS(`return (${f})`, x, window.MAX), [test, a])) return true; await t(80); } return false; };
  const ligne = async ([nom, place, prep, attendu, test, lire]) => { await e((f) => { const s = Drive.getState(); if (s.pres) COMMANDES.approcher(s, false); window.JS(f); document.querySelectorAll('.p-msg p').forEach((x) => x.remove()); window.suivre(); }, prep); const q = await viser(nom, place); if (!q) return [nom, attendu, 'introuvable à l’écran']; const a = lire ? await e((f) => window.JS(`return ${f}`), lire) : null; await toucher(q); return [nom, attendu, await verifier(test, a) ? 'ok' : 'sans effet']; };

  await demarrer('corolla');
  const oubli = await e(([noms, ail]) => [...new Set(Drive.getState().zones.map((z) => z.userData.nom))].filter((x) => !noms.includes(x) && !new RegExp(ail).test(x)), [L.map((x) => x[0]), AILLEURS.source]);
  v(`${n} commandes : aucune zone de l'habitacle sans contrôle`, !oubli.length, oubli.join(' | '));
  for (const l of L) { const r = await ligne(l); lignes.push(['Toyota Corolla hybride', ...r]); v(`${n} toucher « ${l[0]} » : ${l[3]}`, r[2] === 'ok', r[2]); }
  // écran central : sur un petit affichage, le premier appui rapproche l'écran
  await e(() => { const s = Drive.getState(), q = s.eq; q.contact = 2; q.ecran = true; q.trappeBut = q.remplit = 0; q.coffreBut = 0; s.car.gear = 'P'; HABITACLE.asseoir(s, 0); }); await t(300);
  const pres = async () => { if (await e(() => !!Drive.getState().pres)) return true; const q = await viser('Écran central', 0); if (!q) return false; if (!(await e(() => COMMANDES.petit(Drive.getState())))) return true; await toucher(q); await jusqua(() => Drive.getState().presT > 0.99); return true; };
  v(`${n} écran central : ${tactile ? 'un appui le rapproche' : 'touches utilisables depuis le siège'}`, await pres() && await e((x) => !!Drive.getState().pres === x, tactile), JSON.stringify(await e(() => { const s = Drive.getState(); return [s.pres, COMMANDES.petit(s), s.W, s.H, s.vue]; })));
  for (const [page, nom, prep, test] of ECRAN) { await e(([k, f]) => { const s = Drive.getState(); s.eq.ecran = true; s.eq.page = k; window.JS(f); document.querySelectorAll('.p-msg p').forEach((x) => x.remove()); }, [page, prep]); await pres(); const n0 = await e(() => Drive.getState()._n); await jusqua((k) => Drive.getState()._n > k + 6, n0); // six images : l'écran est redessiné
   
    const q = await e((x) => { const s = Drive.getState(), b = s.renderer.domElement.getBoundingClientRect(), z = (s.tact || []).find((o) => o.nom === x); if (!z) return null; s.sc2.updateMatrixWorld(true); s.cam2.updateMatrixWorld(); const w = new THREE.Vector3(((z.x + z.w / 2) / 1048 - 0.5) * 0.262, (0.5 - (z.y + z.h / 2) / 656) * 0.164, 0).applyMatrix4(s.dalleT.matrixWorld).project(s.cam2), u = z.w / 1048 * 0.262, h = z.h / 656 * 0.164, d = s.cam2.position.distanceTo(s.dalleT.getWorldPosition(new THREE.Vector3())), k = b.height / 2 / Math.tan(s.cam2.fov * Math.PI / 360) / d; return { X: b.left + (w.x + 1) / 2 * b.width, Y: b.top + (1 - w.y) / 2 * b.height, l: Math.round(u * k), h: Math.round(h * k) }; }, nom);
    let r = 'introuvable à l’écran'; if (q) { const sur = await e((x) => document.elementFromPoint(x.X, x.Y)?.className, q); if (sur === 'p-regard') { await toucher(q); r = await verifier(test, null) ? 'ok' : 'sans effet'; } else r = `caché par ${sur}`; }
    lignes.push(['Toyota Corolla hybride', `Écran, page ${page} : ${nom}`, '', r]); v(`${n} écran « ${page} », touche « ${nom} »`, r === 'ok', `${r} ${JSON.stringify(q)}`); }

  // Conséquences physiques et liens entre systèmes
  const lien = async (nom, f) => { const r = await e(f); lignes.push(['Toyota Corolla hybride', nom, '', r === true ? 'ok' : 'écart']); v(`${n} ${nom}`, r === true, JSON.stringify(r)); };
  const base = 'const s=Drive.getState(),c=s.car,q=s.eq;s.paused=true;q.contact=2;q.porteBut=[0,0,0,0];q.porte=[0,0,0,0];q.coffre=q.coffreBut=q.capot=q.capotBut=q.trappe=q.trappeBut=0;q.remplit=false;q.verrou=false;c.park=false;c.fuelL=0;c.plein=0;c.soc=.62;c.d=1.75;c.psi=0;c.s=60;c.v=0;c.steer=c.steerIn=0;c.throttle=c.brake=0;s.keys={};s.touch.gas=s.touch.brake=false;c.aideFrein=c.aideGaz=0;s.eq.siege.l=0;AIDES.etat(s).mode=null;const pas=(t)=>{for(let k=0;k<t/.02;k+=1)s.pas(.02);};';
  const J = (corps) => new Function(base + corps);
  await lien('point mort : pleins gaz, la voiture ne bouge pas', J('c.gear="N";s.touch.gas=true;pas(2);s.touch.gas=false;return Math.abs(c.v)<.05;'));
  await lien('point mort en côte : la voiture recule, le frein de stationnement la retient', J('const i=Math.floor(c.s),m=s.T.SL;const S=Array.from(m);for(let k=i-40;k<i+40;k+=1)m[k]=.08;c.gear="N";pas(2);const v=c.v;c.v=0;c.s=i;c.park=true;pas(1);const r=c.v;for(let k=0;k<S.length;k+=1)m[k]=S[k];return v<-.5&&Math.abs(r)<.05||[v,r];'));
  await lien('réservoir et batterie vides : plus de propulsion, puis le plein la rend', J('c.gear="D";c.fuelL=43;c.plein=0;c.soc=.16;s.touch.gas=true;pas(3);const a=c.v;c.v=0;c.plein=43;pas(3);s.touch.gas=false;return a<.1&&c.v>3||[a,c.v];'));
  await lien('plein refusé contact mis, et compté à part de la consommation', J('c.fuelL=10;q.trappe=q.trappeBut=1;EQUIP.actions.plein(s);const a=q.remplit;q.contact=0;EQUIP.actions.plein(s);pas(12);const r=!a&&!q.remplit&&COMMANDES.reserve(s)===1&&c.fuelL===10;q.contact=2;return r;'));
  await lien('aérateurs fermés : l’habitacle chauffe moins vite', J('const f=(x)=>{q.temp=10;q.cons=24;q.clim=true;q.vent=3;q.aer=x;for(let k=0;k<600;k+=1)EQUIP.temps(s,.05);return q.temp;};const a=f([1,1,1,1]),b=f([0,0,0,0]);q.aer=[1,1,1,1];return a-b>1||[a,b];'));
  await lien('radar de recul : distance au véhicule placé derrière', J('const g=VEHICULES.creer(s,"car");const x={mesh:g,s:c.s-10,d:c.d,len:4.4,v:0,vd:0,dir:1,lane:"R"};s.ai.push(x);const d=COMMANDES.derriere(s);s.ai.splice(s.ai.indexOf(x),1);const w=10-2.2-c.dim.ar;return Math.abs(d-w)<.01||[d,w];'));
  await lien('en marche avant, P et R sont refusés', J('c.gear="D";c.v=8;s.api.setGear(s,"P");const a=c.gear;s.api.setGear(s,"R");const r=a==="D"&&c.gear==="D";c.v=0;return r;'));
  await lien('changer de place ou de vue garde tous les réglages', J('q.soleilBut[1]=1;q.page="feux";q.info=2;c.gear="N";const x=JSON.stringify([q.soleilBut,q.page,q.info,c.gear]);[3,5,1,0].forEach(k=>HABITACLE.asseoir(s,k));return x===JSON.stringify([q.soleilBut,q.page,q.info,c.gear]);'));
  await lien('les mains du conducteur touchent le volant', () => { const s = Drive.getState(); s.paused = false; HABITACLE.asseoir(s, 1); s.sc2.updateMatrixWorld(true); VIE.occupants(s, HABITACLE.SIEGES, 0.016); const h = s.occ[0].h, r = ['l', 'r'].map((c) => { let w; h.obj.traverse((x) => { if (x.isBone && x.name === `hand_${c}`) w = x.getWorldPosition(new THREE.Vector3()); }); const q = s.volant.worldToLocal(w); return +Math.hypot(Math.hypot(q.x, q.y) - 0.184, q.z).toFixed(3); }); HABITACLE.asseoir(s, 0); return r.every((x) => x < 0.09) || r; });

  // Différences de motorisation, vérifiées sur un diesel et une électrique : elles ne valent pas validation de ces modèles
  for (const [id, nom, plein, moteur] of [['e220d', 'Mercedes-Benz E 220 d', 'Faire le plein', true], ['i4', 'BMW i4', 'Brancher la recharge', false]]) { await demarrer(id); await t(300);
    const r = await e(([pl, mo]) => { const s = Drive.getState(); return { pos: COMMANDES.positions(s.voiture).join(''), b: (s.api.setGear(s, 'B'), s.car.gear), plein: s.zones.some((z) => z.userData.nom === pl), moteur: s.car.engineOn === mo }; }, [plein, moteur]); const bon = r.pos === 'PRND' && r.b === 'P' && r.plein && r.moteur;
    lignes.push([nom, 'Motorisation, sélecteur et prise propres au modèle', '', bon ? 'ok' : 'écart']); v(`${n} ${nom} : motorisation, sélecteur et prise propres au modèle`, bon, JSON.stringify(r)); }
  await e(() => { clearInterval(window.SUI); Drive.stop(true); S.auto = 'hybride'; save(); });
  if (process.env.MATRICE) writeFileSync(process.env.MATRICE.replace('*', tactile ? 'telephone' : 'ordinateur'), JSON.stringify(lignes));
}
