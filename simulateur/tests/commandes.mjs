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
  /* Voiture à l'arrêt et déverrouillée : les essais des palettes roulent, ce qui verrouille les portes, et un coffre verrouillé refuse à juste titre de s'ouvrir (Proace, GitHub, 28/12/2026) */
  ['Coffre', 5, 'c.v=0;q.verrou=false;q.capotBut=0;q.coffreBut=0', 'coffre levé', 'q.coffre>.5'],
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

/* Ce que chaque modèle contrôlé doit proposer, écrit ici une seconde fois à partir des sources : le contrôle ne relit pas les données de l'application.
   [nom, positions, commande au lever de pied, réservoir (L), batterie (kWh), côté de la trappe, prise [côté, place]] ; côté : -1 gauche, 1 droite ; place : -1 avant, 1 arrière */
const MODELES = {
  i4: ['BMW i4 eDrive40', 'PRNDB', 'B', 0, 81.3, 0, [1, 1]], i5: ['BMW i5 eDrive40', 'PRNDB', 'B', 0, 81.2, 0, [1, 1]], '320d': ['BMW 320d', 'PRND', 'rapports', 59, 0, 1], '330e': ['BMW 330e', 'PRND', 'rapports', 40, 19.5, 1, [-1, -1]], '520d': ['BMW 520d', 'PRND', '', 60, 0, 1], '530e': ['BMW 530e', 'PRND', '', 60, 18.7, 1, [-1, -1]],
  cla: ['Mercedes-Benz CLA 250+', 'PRND', 'unique', 0, 85, 0, [1, 1]], eqe: ['Mercedes-Benz EQE 350+', 'PRND', 'recup', 0, 96, 0, [1, 1]], c220d: ['Mercedes-Benz C 220 d', 'PRND', '', 40, 0, 1], e220d: ['Mercedes-Benz E 220 d', 'PRND', '', 66, 0, 1], v220d: ['Mercedes-Benz Classe V 220 d', 'PRND', '', 70, 0, -1], c300e: ['Mercedes-Benz C 300 e', 'PRND', '', 50, 19.53, 1, [-1, 1]], e300e: ['Mercedes-Benz E 300 e', 'PRND', '', 50, 19.5, 1, [-1, 1]],
  bz4x: ['Toyota bZ4X', 'PRND', 'boost', 0, 73, 0, [-1, -1]], proace: ['Toyota Proace Verso', 'PRNDM', 'rapports', 69, 0, -1], corolla: ['Toyota Corolla hybride', 'PRNDB', 'B', 43, 0, -1], prius: ['Toyota Prius hybride', 'PRNDB', 'B', 40, 13.6, -1, [1, 1]], camry: ['Toyota Camry hybride', 'PRNDS', 'levier', 50, 0, -1], rav4: ['Toyota RAV4 hybride', 'PRNDS', 'levier', 55, 0, -1],
  rz: ['Lexus RZ 450e', 'PRND', 'niveaux', 0, 71.4, 0, [-1, -1]], es300h: ['Lexus ES 300h', 'PRNDS', 'plages', 50, 0, -1], nx350h: ['Lexus NX 350h', 'PRNDS', 'plages', 55, 0, -1],
  model3: ['Tesla Model 3', 'PRND', 'arret', 0, 79, 0, [-1, 1]], modely: ['Tesla Model Y', 'PRND', 'arret', 0, 79, 0, [-1, 1]], id7: ['Volkswagen ID.7 Pro', 'PRNDB', 'B', 0, 77, 0, [1, 1]], ioniq6: ['Hyundai IONIQ 6', 'PRND', 'ipedal', 0, 77.4, 0, [1, 1]], passat: ['Volkswagen Passat 2.0 TDI', 'PRND', 'rapports', 66, 0, 1],
  a6: ['Audi A6 2.0 TDI', 'PRNDS', 'sport', 60, 0, 1], superb: ['Skoda Superb 2.0 TDI', 'PRNDS', 'sport', 66, 0, 1], p508: ['Peugeot 508 BlueHDi 130', 'PRNDM', 'rapports', 55, 0, 1], jogger: ['Dacia Jogger Eco-G 120', 'RN123456', 'manuelle', 50, 0, 1], bigster: ['Dacia Bigster Eco-G 140', 'RN123456', 'manuelle', 50, 0, 1],
};
const RECHARGE = ['Brancher la recharge', 5, 'q.contact=0;c.gear="P";c.soc=.3', 'la batterie se charge, contact coupé', 'c.soc>.32'];
const PROPRES = {
  unique: [['Palette : tirer, plus de récupération', 0, 'c.gear="D";c.niv=1', 'de D à D−', 'PALETTES.niveau(s)===2&&PALETTES.lettre(s,"D")==="D−"'], ['Palette : pousser, moins de récupération', 0, 'c.gear="D";c.niv=1', 'de D à D+', 'PALETTES.niveau(s)===0'], ['Palette : appuyer, D Auto', 0, 'c.gear="D";c.niv=0', 'D Auto', 'PALETTES.niveau(s)===-1']],
  recup: [['Palette gauche : plus de récupération', 0, 'c.gear="D";c.niv=1', 'de D à D−', 'PALETTES.niveau(s)===2&&PALETTES.lettre(s,"D")==="D−"'], ['Palette droite : moins de récupération', 0, 'c.gear="D";c.niv=1', 'de D à D+', 'PALETTES.niveau(s)===0'], ['Palettes : D Auto', 0, 'c.gear="D";c.niv=1', 'D Auto', 'PALETTES.niveau(s)===-1']],
  niveaux: [['Palette gauche : plus de récupération', 0, 'c.gear="D";c.niv=1', 'du niveau 2 au niveau 3', 'PALETTES.niveau(s)===2'], ['Palette droite : moins de récupération', 0, 'c.gear="D";c.niv=1', 'du niveau 2 au niveau 1', 'PALETTES.niveau(s)===0']],
  plages: [['Palette gauche : plage inférieure', 0, 'c.v=0;c.gear="S";c._gp=null', 'en S, de S4 à S3', 'c.plage===3&&PALETTES.lettre(s,"S")==="S3"'], ['Palette droite : plage supérieure', 0, 'c.v=0;c.gear="S";c._gp=null', 'en S, de S4 à S5', 'c.plage===5']],
  levier: [['Levier : plage inférieure', 0, 'c.v=0;c.gear="S";c._gp=null', 'en S, de S4 à S3', 'c.plage===3&&PALETTES.lettre(s,"S")==="S3"'], ['Levier : plage supérieure', 0, 'c.v=0;c.gear="S";c._gp=null', 'en S, de S4 à S5', 'c.plage===5']],
  rapports: [['Palette gauche : rapport inférieur', 0, 'c.gear="D";c.park=false;c.s=60;c.v=15;c.throttle=0;c.plage=null', 'tient un rapport plus court', 'c.plage>1&&c.plage<=a&&c.rapport===c.plage', 'VOITURES.boite(s.voiture,c.v,0).rapport'], ['Palette droite : rapport supérieur', 0, 'c.gear="D";c.park=false;c.s=60;c.v=15;c.plage=4;c.plageT=s.t', 'tient un rapport plus long', 'c.plage===5']],
  boost: [['Récupération renforcée', 0, 'c.boost=false', 'commande active, rappelée au compteur', 'c.boost===true']], arret: [], sport: [],
  manuelle: [['Pédale d’embrayage', 0, 'c.gear="N";c.embr=0', 'la pédale s’enfonce, le moteur est débrayé', 'c.embr>.8&&s.pedaleE.rotation.x<-.8'], ['Choix du carburant : essence ou GPL', 0, 'c.carb="g";c.throttle=0;q.gplVeut=true', 'le moteur revient à l’essence', 'c.carb==="e"&&!q.gplVeut&&AIDES.energie(s)[0]==="Essence"']],
  ipedal: [['Palette gauche : plus de récupération', 0, 'c.gear="D";c.niv=3', 'du niveau 3 à i-Pedal', 'PALETTES.niveau(s)===4&&PALETTES.lettre(s,"D")==="i-Pedal"'], ['Palette droite : moins de récupération', 0, 'c.gear="D";c.niv=1', 'du niveau 1 au niveau 0', 'PALETTES.niveau(s)===0&&PALETTES.lettre(s,"D")==="D0"']], B: [], '': [],
};
const POSITIONS = { R: L[5], N: L[6], D: L[7], B: L[8], P: L[9], S: ['Sélecteur : S', 0, 'c.gear="D"', 'plages S1 à S6', 'c.gear==="S"&&c.plage>=4'], sport: ['Sélecteur : S', 0, 'c.gear="D"', 'programme S', 'c.gear==="S"&&PALETTES.lettre(s,"S")==="S"'], M: ['Sélecteur : M', 0, 'c.gear="D"', 'mode manuel : un rapport est tenu', 'c.gear==="M"&&c.plage>=1'] };
/* Boîte manuelle : ni P ni D. Les lignes communes qui en parlent sont réécrites, les autres restent identiques. */
const RAPPORT = (n) => [`Sélecteur : ${n}`, 0, n === '1' ? 'c.v=0;c.gear="N"' : 'c.park=false;c.s=60;c.gear="D";c.plage=1;c.v=4', `rapport ${n} engagé, embrayage enfoncé par le simulateur`, `c.gear==="D"&&c.plage===${n}&&COMMANDES.position(s)==="${n}"`];
/* À la fin de la liste : il coupe le contact, comme les autres pleins */
const PLEIN_GPL = ['Faire le plein de GPL', 5, 'q.contact=0;c.gear="N";c.park=true;q.verrou=false;q.trappe=q.trappeBut=1;c.gplL=20;c.gplP=0', 'le réservoir de GPL remonte, à part de l’essence', 'c.gplP>.5&&q.remplitG&&!q.remplit'];
const DEBUT_BVM = [['Démarrer ou couper le contact', 0, 'q.contact=2;c.v=0;c.gear="N"', 'coupe l’alimentation : écrans noirs, point mort, frein serré', 'q.contact===0&&c.gear==="N"&&c.park&&!COMMANDES.actif(s)'], L[1], ['Démarrer ou couper le contact', 0, 'q.contact=0;c.gear="N";s.touch.brake=true', 'point mort et frein appuyé : prêt à rouler', '(s.touch.brake=false,q.contact===2)'], L[3], ['Sélecteur', 0, 'c.v=0;c.gear="N"', 'du point mort à la première', 'c.gear==="D"&&c.plage===1']];
const POSITIONS_BVM = { R: ['Sélecteur : R', 0, 'c.v=0;c.gear="N"', 'marche arrière : bague levée, caméra affichée', 'c.gear==="R"&&COMMANDES.page(s)==="camera"&&s.bague.position.y>.075'], N: ['Sélecteur : N', 0, 'c.v=0;c.gear="D";c.plage=1', 'point mort', 'c.gear==="N"&&c.plage===null'] };
const HAYON = ['i4', 'bz4x', 'rz', 'prius', 'rav4', 'nx350h', 'v220d', 'proace', 'modely', 'id7', 'passat', 'superb', 'p508', 'jogger', 'bigster']; // cinq portes dans la fiche du modèle
const PRISE = ['Prise de recharge', 5, 'q.trappeBut=0;q.priseBut=0;q.verrou=false', 'prise ouverte, à part de la trappe à carburant', 'q.prise>.9&&!q.trappeBut'];
/* Commandes attendues sur un modèle : la liste commune, avec ses positions, sa commande au lever de pied et son énergie. */
const listeDe = (id) => { const [, pos, pal, res, bat] = MODELES[id], reste = L.slice(10, -1).map((x) => (x[0] === 'Coffre' && HAYON.includes(id) ? ['Hayon', ...x.slice(1)] : x)); if (pal === 'manuelle') return [...DEBUT_BVM, ...pos.split('').map((x) => POSITIONS_BVM[x] ?? RAPPORT(x)), ...PROPRES[pal], ...reste, PLEIN_GPL, ['Faire le plein', 5, `${L[L.length - 1][2]};c.gplL=c.gplP=0;q.remplitG=false`, 'l’essence remonte, contact coupé, un seul pistolet à la fois', L[L.length - 1][4]]]; return [...L.slice(0, 5), ...pos.replace('P', '').split('').concat('P').map((x) => POSITIONS[x === 'S' && pal === 'sport' ? 'sport' : x]), ...PROPRES[pal], ...reste, res ? L[L.length - 1] : RECHARGE, ...(res && bat ? [PRISE, RECHARGE] : [])]; };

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
      const r = await e(() => { const s = Drive.getState(), b = s.renderer.domElement.getBoundingClientRect(); s.sc2.updateMatrixWorld(true); s.cam2.updateMatrixWorld(); for (const z of s.zones.filter((o) => o.userData.nom === window.CIBLE)) { const g = z.geometry; g.computeBoundingBox(); const B = g.boundingBox; for (const [i, j, k] of [[0.5, 0.5, 0.5], [0.3, 0.5, 0.5], [0.7, 0.5, 0.5], [0.5, 0.2, 0.5], [0.5, 0.8, 0.5], [0.2, 0.8, 0.5], [0.8, 0.8, 0.5], [0.2, 0.2, 0.5], [0.8, 0.2, 0.5], [0.5, 0.9, 0.9], [0.5, 0.9, 0.1], [0.1, 0.5, 0.2], [0.9, 0.5, 0.8]]) { const w = new THREE.Vector3(B.min.x + (B.max.x - B.min.x) * i, B.min.y + (B.max.y - B.min.y) * j, B.min.z + (B.max.z - B.min.z) * k).applyMatrix4(z.matrixWorld).project(s.cam2); if (w.z > 1 || Math.abs(w.x) > 0.98 || Math.abs(w.y) > 0.98) continue; const X = Math.round(b.left + (w.x + 1) / 2 * b.width), Y = Math.round(b.top + (1 - w.y) / 2 * b.height); /* pixel entier, comme l'écran tactile */ if (document.elementFromPoint(X, Y)?.className !== 'p-regard') continue; /* les pixels voisins doivent répondre aussi : à la limite de deux zones, le moindre mouvement de l'image faisait toucher l'autre (clignotants de la Lexus RZ, 28/12/2026) */ if ([[0, 0], [0, 2], [0, -2], [2, 0], [-2, 0]].every(([i2, j2]) => EQUIP.viser(s, X + i2, Y + j2)?.userData.nom === window.CIBLE)) return { X, Y }; } } return null; });
      if (r) return r; } return null; };
  const toucher = (q) => (tactile ? p.touchscreen.tap(q.X, q.Y) : p.mouse.click(q.X, q.Y));
  const verifier = async (test, a, ms = 6000) => { for (let k = 0; k < ms / 80; k += 1) { if (await e(([f, x]) => !!window.JS(`return (${f})`, x, window.MAX), [test, a])) return true; await t(80); } return false; };
  const ligne = async ([nom, place, prep, attendu, test, lire]) => { await e((f) => { const s = Drive.getState(); if (s.pres) COMMANDES.approcher(s, false); s.car.v = 0; window.JS(f); document.querySelectorAll('.p-msg p').forEach((x) => x.remove()); window.suivre(); }, prep); const q = await viser(nom, place); if (!q) return [nom, attendu, 'introuvable à l’écran']; const a = lire ? await e((f) => window.JS(`return ${f}`), lire) : null; await toucher(q); return [nom, attendu, await verifier(test, a) ? 'ok' : 'sans effet']; };

  // Liste complète, écran central compris, pour un modèle
  const complet = async (id) => { const nom0 = MODELES[id][0], LM = listeDe(id), ref = id === 'corolla' ? '' : `${nom0} : `;
  await demarrer(id);
  const oubli = await e(([noms, ail]) => [...new Set(Drive.getState().zones.map((z) => z.userData.nom))].filter((x) => !noms.includes(x) && !new RegExp(ail).test(x)), [LM.map((x) => x[0]), AILLEURS.source]);
  v(`${n} ${ref}commandes : aucune zone de l'habitacle sans contrôle`, !oubli.length, oubli.join(' | '));
  for (const l of LM) { const r = await ligne(l); lignes.push([nom0, ...r]); v(`${n} ${ref}toucher « ${l[0]} » : ${l[3]}`, r[2] === 'ok', r[2]); }
  // écran central : sur un petit affichage, le premier appui rapproche l'écran
  await e(() => { const s = Drive.getState(), q = s.eq; q.contact = 2; q.ecran = true; q.trappeBut = q.remplit = 0; q.coffreBut = 0; s.car.gear = 'P'; HABITACLE.asseoir(s, 0); }); await t(300);
  const pres = async () => { if (await e(() => !!Drive.getState().pres)) return true; const q = await viser('Écran central', 0); if (!q) return false; if (!(await e(() => COMMANDES.petit(Drive.getState())))) return true; await toucher(q); await jusqua(() => Drive.getState().presT > 0.99); return true; };
  v(`${n} ${ref}écran central : ${tactile ? 'un appui le rapproche' : 'touches utilisables depuis le siège'}`, await pres() && await e((x) => !!Drive.getState().pres === x, tactile), JSON.stringify(await e(() => { const s = Drive.getState(); return [s.pres, COMMANDES.petit(s), s.W, s.H, s.vue]; })));
  const EC = MODELES[id][3] && MODELES[id][4] ? [...ECRAN, ['vehicule', 'Prise de recharge', 'q.priseBut=0;q.verrou=false', 'q.priseBut===1']] : ECRAN;
  for (const [page, nom, prep, test] of EC) { await e(([k, f]) => { const s = Drive.getState(); s.eq.ecran = true; s.eq.page = k; window.JS(f); document.querySelectorAll('.p-msg p').forEach((x) => x.remove()); }, [page, prep]); await pres(); const n0 = await e(() => Drive.getState()._n); await jusqua((k) => Drive.getState()._n > k + 6, n0); // six images : l'écran est redessiné
   
    const q = await e((x) => { const s = Drive.getState(), b = s.renderer.domElement.getBoundingClientRect(), z = (s.tact || []).find((o) => o.nom === x); if (!z) return null; s.sc2.updateMatrixWorld(true); s.cam2.updateMatrixWorld(); const w = new THREE.Vector3(((z.x + z.w / 2) / 1048 - 0.5) * 0.262, (0.5 - (z.y + z.h / 2) / 656) * 0.164, 0).applyMatrix4(s.dalleT.matrixWorld).project(s.cam2), u = z.w / 1048 * 0.262, h = z.h / 656 * 0.164, d = s.cam2.position.distanceTo(s.dalleT.getWorldPosition(new THREE.Vector3())), k = b.height / 2 / Math.tan(s.cam2.fov * Math.PI / 360) / d; return { X: b.left + (w.x + 1) / 2 * b.width, Y: b.top + (1 - w.y) / 2 * b.height, l: Math.round(u * k), h: Math.round(h * k) }; }, nom);
    let r = 'introuvable à l’écran'; if (q) { const sur = await e((x) => document.elementFromPoint(x.X, x.Y)?.className, q); if (sur === 'p-regard') { await toucher(q); r = await verifier(test, null) ? 'ok' : 'sans effet'; } else r = `caché par ${sur}`; }
    lignes.push([nom0, `Écran, page ${page} : ${nom}`, '', r]); v(`${n} ${ref}écran « ${page} », touche « ${nom} »`, r === 'ok', `${r} ${JSON.stringify(q)}`); } };
  const choix = (process.env.MODELES ?? 'corolla').split(',');
  for (const id of choix.filter(Boolean)) await complet(id);
  if (choix.includes('corolla')) {
  await demarrer('corolla');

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

  }

  /* Ce qui est propre à chaque modèle. Remplace l'ancien contrôle « diesel et électrique », limité à deux voitures et devenu faux : il attendait l'i4 sans position B, que ses conducteurs décrivent (source dans donnees/postes.js).
     Sans réglage MODELES, la suite touche ici les seules commandes propres au modèle ; la liste complète de chacun se lance avec MODELES=i4,i5. PROPRES=i4,i5 limite cette partie à quelques modèles. */
  const propres = async (id) => { const [nom, pos, pal, res, bat, cote, prise] = MODELES[id], faits = choix.includes(id);
    if (!faits || id === 'corolla') await demarrer(id); await e(() => { const s = Drive.getState(); if (s.pres) COMMANDES.approcher(s, false); HABITACLE.asseoir(s, 0); s.eq.contact = 2; });
    if (!faits) { const communs = L.filter((x) => !/^Sélecteur : |^Faire le plein/.test(x[0])); for (const l of listeDe(id).filter((x) => !communs.includes(x))) { const pr = /^(Faire le plein|Brancher la recharge)$/.test(l[0]); if (pr) await e((x) => { const q = Drive.getState().eq; q.trappeBut = q.trappe = x ? 1 : 0; q.priseBut = q.prise = x ? 0 : 1; }, l[0] === 'Faire le plein' || !res); const r = await ligne(l); lignes.push([nom, ...r]); v(`${n} ${nom} : toucher « ${l[0]} », ${l[3]}`, r[2] === 'ok', r[2]); } }
    const r = await e(([po, k]) => { const s = Drive.getState(), c = s.car, q = s.eq, V = s.voiture; s.paused = true; q.contact = 2; q.remplit = q.charge = false; q.trappe = q.trappeBut = q.prise = q.priseBut = 0; q.porte = [0, 0, 0, 0]; q.porteBut = [0, 0, 0, 0]; c.park = false; c.fuelL = 0; c.plein = 0; s.keys = {}; s.touch.gas = s.touch.brake = false; c.aideFrein = c.aideGaz = 0; AIDES.etat(s).mode = null;
      const essai = (g, v0, avant) => { c.s = 100; c.d = 1.75; c.psi = c.steer = c.steerIn = 0; c.gear = g; c.throttle = c.brake = 0; c.v = v0; c.soc = 0.5; c.niv = 1; c.boost = false; c.plage = null; c._gp = g; if (avant) avant(); const v1 = c.v, s1 = c.soc; for (let i = 0; i < 25; i += 1) s.pas(0.02); return { a: (v1 - c.v) / 0.5, soc: c.soc - s1, plage: c.plage }; };
      const D = essai('D', 20), o = { pos: COMMANDES.positions(V).join('') === po, cap: COMMANDES.capacite(s), bat: V.poste.bat || 0, moteur: null, D: D.a };
      const deux = (a, b, ecart, energie) => a.a - b.a > ecart && (!energie || a.soc > b.soc) || [a, b];
      if (k === 'B') { const B = essai('B', 20); o.eff = deux(B, D, 0.4, true); }
      if (k === 'unique' || k === 'recup') { const fort = essai('D', 20, () => { c.niv = 2; }), rien = essai('D', 20, () => { c.niv = 0; }), libre = essai('D', 20, () => { c.niv = -1; }), a = { mesh: VEHICULES.creer(s, 'car'), s: 130, d: c.d, len: 4.4, v: 8, vd: 8, dir: 1, lane: 'R' }; s.ai.push(a); const suivi = essai('D', 20, () => { c.niv = -1; }); s.ai.splice(s.ai.indexOf(a), 1); o.eff = deux(fort, rien, 2.5, true) === true && deux(D, rien, 0.8, true) === true && deux(suivi, libre, 1.5) === true && Math.abs(libre.a - rien.a) < 0.05 || [fort, D, rien, suivi, libre]; }
      if (k === 'niveaux') { const N = [0, 1, 2, 3].map((i) => essai('D', 20, () => { c.niv = i; })); o.eff = N.every((x, i) => !i || deux(x, N[i - 1], 0.3, true) === true) || N; }
      /* Une pédale : arrêt complet sans frein, maintien dans une pente de 8 %, reprise à l'accélérateur ; ailleurs, la voiture roule encore après 20 s */
      const vide = () => { s.peds = []; c.lib = null; s.pas(0.02); }; /* sans piéton : cette mesure roule 12 s, un passant qui traverse arrêtait parfois la voiture */ const pedale = (niv) => { const m = s.T.SL, S0 = Array.from(m); essai('D', 6, () => { c.niv = niv; }); for (let i = 0; i < 400; i += 1) vide(); const v1 = c.v; for (let i = 0; i < m.length; i += 1) m[i] = -0.08; for (let i = 0; i < 100; i += 1) vide(); const v2 = c.v; for (let i = 0; i < m.length; i += 1) m[i] = S0[i]; s.touch.gas = true; for (let i = 0; i < 100; i += 1) vide(); s.touch.gas = false; return [v1, v2, c.v]; };
      if (k === 'arret') { const q1 = pedale(null), libre = essai('N', 20); o.eff = q1[0] === 0 && Math.abs(q1[1]) < 0.02 && q1[2] > 2 && deux(D, libre, 1.4, true) === true && !s.zones.some((z) => /Palette|Levier|Récupération/.test(z.userData.nom)) || [q1, D, libre]; }
      if (k === 'ipedal') { const N = [0, 1, 2, 3, 4].map((i) => essai('D', 20, () => { c.niv = i; })), q1 = pedale(4), q2 = pedale(1); c.niv = 4; c.v = 0; c.gear = 'P'; vide(); const oubli2 = c.niv; o.eff = N.every((x, i) => !i || deux(x, N[i - 1], 0.3, true) === true) && q1[0] === 0 && Math.abs(q1[1]) < 0.02 && q1[2] > 2 && q2[0] > 0 && oubli2 === 1 || [N, q1, q2, oubli2]; }
      if (k === 'boost') o.eff = deux(essai('D', 20, () => { c.boost = true; }), D, 0.7, true);
      if (k === 'plages' || k === 'levier') { const N = [1, 3, 6].map((i) => essai('S', 8, () => { c.plage = i; })), vite = essai('S', 40, () => { c.plage = 2; }); const f = (i) => { essai('S', 8, () => { c.plage = i; s.touch.gas = true; c.throttle = 0; }); s.touch.gas = false; return c.throttle; }; c.gear = 'S'; c.v = 30; c.plage = 5; c._gp = 'S'; PALETTES.changer(s, -1); const permis = c.plage; PALETTES.changer(s, -1); o.eff = deux(N[0], N[1], 0.4) === true && deux(N[1], N[2], 0.4) === true && vite.plage >= 5 && f(1) >= f(6) && permis === 4 || [N, vite, permis, c.plage]; }
      if (k === 'rapports') { const court = essai('D', 15, () => { c.plage = 3; c.plageT = s.t; }), long = essai('D', 15, () => { c.plage = 6; c.plageT = s.t; }), libre = essai('D', 15); c.gear = 'D'; c._gp = 'D'; c.v = 35; c.plage = 4; c.plageT = s.t; PALETTES.changer(s, -1); const refus = c.plage; c.plageT = s.t - 9; s.pas(0.02); o.eff = deux(court, long, 0.2) === true && deux(long, libre, 0.1) === true && refus === 4 && c.plage === null || [court, long, libre, refus, c.plage]; }
      /* Programme S : rapport plus court et retenue plus forte à la même vitesse, sans palettes inventées */
      if (k === 'sport') { const S = essai('S', 14), rs = c.rapport, D2 = essai('D', 14), rd = c.rapport; o.eff = deux(S, D2, 0.15) === true && rs < rd && !s.zones.some((z) => /Palette|Levier|Récupération/.test(z.userData.nom)) || [S, D2, rs, rd]; }
      /* Boîte manuelle et deux carburants : chaque conséquence est mesurée en roulant, aide à l'embrayage puis pédale à la main */
      if (k === 'manuelle') { const g = V.poste.gpl, F = o.detail = {}, pas = (t) => { for (let i = 0; i < t / 0.02; i += 1) { s.peds = []; c.lib = null; s.pas(0.02); } }, zero = () => { essai('N', 0); c.embr = 0; s.touch.gas = s.touch.brake = s.touch.embr = false; q.contact = 2; c.park = false; c.fuelL = c.plein = c.gplL = c.gplP = 0; }, elan = (n) => { zero(); c.s = 60; s.api.setGear(s, n); s.touch.gas = true; pas(2.5); s.touch.gas = false; return c.v; };
        const f3 = essai('D', 14, () => { c.plage = 3; }), f5 = essai('D', 14, () => { c.plage = 5; }), f0 = essai('N', 14); F.retenue = deux(f3, f5, 0.15) === true && deux(f5, f0, 0.1) === true;
        F.couple = elan('1') > elan('3') * 1.4 && elan('N') < 0.05; zero(); c.v = 30; c.gear = 'D'; c.plage = 5; s.api.setGear(s, '2'); F.surregime = c.plage === 5; c.v = 5; s.api.setGear(s, 'R'); F.arriere = c.gear === 'D';
        zero(); q.embrAuto = false; s.api.setGear(s, '1'); const sans = c.gear; s.touch.embr = true; pas(0.4); s.api.setGear(s, '1'); F.refusSansPedale = sans === 'N' && c.gear === 'D'; s.touch.gas = true; pas(0.6); F.debraye = c.v < 0.05; s.touch.embr = false; pas(2); F.embraye = c.v > 1.5 && q.contact === 2;
        s.touch.gas = false; s.touch.brake = true; pas(4); F.cale = c.cale && q.contact === 1 && /calé/.test(message()); EQUIP.actions.contact(s); const refuse = q.contact; s.touch.embr = true; pas(0.4); EQUIP.actions.contact(s); F.redemarre = refuse === 1 && q.contact === 2; q.embrAuto = true;
        zero(); s.api.setGear(s, '1'); s.touch.brake = true; pas(3); F.aideSansCalage = q.contact === 2 && !c.cale;
        zero(); q.contact = 1; pas(0.1); q.contact = 2; q.gplVeut = true; const dep = c.carb; pas(4); const att = c.carb; s.api.setGear(s, '1'); s.touch.gas = true; pas(1); F.gpl = dep === 'e' && att === 'e' && c.carb === 'g' && c.gplL > 0; const e0 = COMMANDES.reserve(s); pas(1); F.compte = Math.abs(COMMANDES.reserve(s) - e0) < 1e-9; c.gplL = g; pas(0.5); const v0 = c.v; pas(1); F.gplVide = c.carb === 'e' && c.v > v0 && /GPL vide/.test(message()); c.gplL = 0; c.gplP = 0; c.fuelL = 50; pas(1); const v1 = c.v; pas(1); F.essenceVide = c.v < v1; s.touch.gas = false; c.v = 0; c.gear = 'N'; q.contact = 1; s.touch.brake = true; EQUIP.actions.contact(s); F.sansEssence = q.contact === 1; s.touch.brake = false; zero();
        o.eff = Object.values(F).every(Boolean) || F; }
      if (!k) { PALETTES.changer(s, -1); o.eff = c.plage == null && !s.zones.some((z) => /Palette|Levier|Récupération/.test(z.userData.nom)); }
      const cote = (g) => [Math.sign(g.position.x), Math.sign(g.position.z)]; o.trappe = cote(s.trappe); o.prise = s.prise ? cote(s.prise) : null;
      if (COMMANDES.branchable(s)) { c.gear = 'D'; c.v = 25; c.soc = 0.6; s.touch.gas = false; c.throttle = 0.3; const f0 = c.fuelL; s.touch.gas = true; for (let i = 0; i < 20; i += 1) { c.v = 25; c.throttle = 0.3; s.pas(0.01); } const elec = !c.engineOn && c.fuelL === f0; c.soc = 0.2; for (let i = 0; i < 20; i += 1) { c.v = 25; c.throttle = 0.3; s.pas(0.01); } s.touch.gas = false; o.phev = elec && c.engineOn && c.fuelL > f0 || [elec, c.engineOn, c.fuelL]; }
      c.v = 0; s.paused = false; return o; }, [pos, pal]);
    const cap = !res || Math.abs(r.cap - res) < 1e-6, trap = res ? r.trappe[0] === cote && r.trappe[1] === 1 : r.trappe[0] === prise[0] && r.trappe[1] === prise[1], pris = res && prise ? !!r.prise && r.prise[0] === prise[0] && r.prise[1] === prise[1] : !r.prise;
    for (const [x, bon] of [['positions du sélecteur', r.pos], ['réservoir et batterie du modèle', cap && r.bat === bat], ['trappe et prise du bon côté', trap && pris], [pal ? 'effet mesuré sur la route au lever de pied' : 'aucune palette affichée sans source', r.eff === true], ...(res && bat ? [['roule à l’électricité à 90 km/h, puis au moteur batterie vide', r.phev === true]] : [])]) { lignes.push([nom, x, '', bon ? 'ok' : 'écart']); v(`${n} ${nom} : ${x}`, bon, JSON.stringify(r)); } };
  for (const id of process.env.PROPRES ? process.env.PROPRES.split(',') : process.env.MODELES ? choix : Object.keys(MODELES)) await propres(id);
  await e(() => { clearInterval(window.SUI); Drive.stop(true); S.auto = 'hybride'; save(); });
  if (process.env.MATRICE) writeFileSync(process.env.MATRICE.replace('*', tactile ? 'telephone' : 'ordinateur'), JSON.stringify(lignes));
}
