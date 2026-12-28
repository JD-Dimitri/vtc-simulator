// Écrit docs/suivi/MATRICE_VEHICULES.md à partir des résultats réels du contrôle « commandes ».
// Usage : MATRICE='/tmp/mat_*.json' ECRAN=ordinateur PARTIE=3 node tests/navigateur.mjs, puis de même avec ECRAN=téléphone,
// puis node scripts/matrice-vehicules.mjs /tmp/mat_ordinateur.json /tmp/mat_telephone.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ici = (p) => fileURLToPath(new URL(p, import.meta.url)), lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const [pc, tel] = process.argv.slice(2).map(lire), REF = 'Toyota Corolla hybride';
const COND = [[/^Trappe/, 'extérieur, à l’arrêt, portes déverrouillées'], [/^Faire le plein/, 'extérieur, trappe ouverte, contact coupé'], [/^(Capot|Coffre|Poignée extérieure)/, 'extérieur, à l’arrêt'], [/^Poignée intérieure/, 'place concernée, à l’arrêt, déverrouillé'], [/^Sélecteur : [RP]/, 'à l’arrêt, frein appuyé'], [/^Sélecteur/, 'frein appuyé pour quitter P'], [/^Volant : régulateur/, 'à l’arrêt : refus attendu'], [/^Écran central/, 'contact coupé : refus attendu'], [/^Démarrer/, 'à l’arrêt, sélecteur sur P'], [/éléphone/, 'à l’arrêt'], [/^Appuie-tête/, 'depuis la place arrière'], [/^(Pare-soleil droit|Boîte à gants|Rétroviseur droit)/, 'depuis la place avant droite'], [/^Écran, page/, 'contact mis, page ouverte']];
const cond = (a) => (COND.find(([r]) => r.test(a)) || [0, 'depuis la place du conducteur'])[1];
const CONSEQ = { 'Moins chaud': 'consigne baissée de 0,5 °C', 'Plus chaud': 'consigne montée de 0,5 °C', 'Moins d’air': 'ventilation baissée d’un cran', 'Plus d’air': 'ventilation montée d’un cran', Climatisation: 'climatisation arrêtée', 'Désembuage': 'désembuage en marche', 'Fermer toutes les vitres': 'les quatre vitres remontent', 'Verrouillage des portes': 'portes verrouillées', 'Rabattre les rétroviseurs': 'les miroirs de l’habitacle pivotent', 'Ouvrir le coffre': 'le coffre s’ouvre', 'Trappe d’énergie': 'la trappe s’ouvre', 'Bloquer les vitres arrière': 'commandes arrière bloquées', 'Frein de stationnement': 'frein desserré', 'Feux de croisement': 'feux allumés', 'Feux de route': 'feux de route allumés', 'Brouillard arrière': 'feu allumé et règle R416-7 rappelée', 'Feux de détresse': 'quatre clignotants', Plafonnier: 'lumière dans l’habitacle', 'Moins lumineux': 'luminosité baissée', 'Plus lumineux': 'luminosité montée', 'Moins fort': 'volume baissé', 'Plus fort': 'volume monté', 'Changer la page du compteur': 'le compteur change de page', 'Éteindre l’écran': 'écran noir, rallumé au toucher' };
const attendu = ([, a, c]) => { if (c) return c; const m = a.match(/^Écran, page \S+ : (.+)$/); return m[1].startsWith('Écran : ') ? `la page « ${m[1].slice(8)} » s’affiche` : CONSEQ[m[1]] || (() => { throw Error(`conséquence à écrire : ${m[1]}`); })(); };
const etat = (r) => (r === 'ok' ? 'conforme' : r || 'non exécuté');
const lignes = (L) => L.map((x) => { const y = tel.find((z) => z[0] === x[0] && z[1] === x[1] && z[2] === x[2]); return `| ${x[1]} | ${cond(x[1])} | ${attendu(x)} | ${etat(x[3])} | ${etat(y?.[3])} | ${x[3] === 'ok' && y?.[3] === 'ok' ? 'testé' : 'en défaut'} |`; }).join('\n');
const ref = pc.filter((x) => x[0] === REF), lien = ref.findIndex((x) => x[1].startsWith('point mort')), tete = '| Équipement et action | Conditions | Conséquence attendue | Observé, ordinateur | Observé, téléphone | État |\n|---|---|---|---|---|---|\n';
const src = readFileSync(ici('../src/donnees/marques.js'), 'utf8'), brut = src.slice(src.indexOf('`') + 1, src.lastIndexOf('`')).trim().split('\n').map((l) => l.split('|'));
const EN = { e: 'électrique', d: 'diesel', h: 'hybride', g: 'GPL', x: 'exception' }, PART = { corolla: 'véhicule de référence : tableaux ci-dessus', e220d: 'motorisation, sélecteur, trappe vérifiés', i4: 'motorisation, sélecteur, prise vérifiés' };
writeFileSync(ici('../../docs/suivi/MATRICE_VEHICULES.md'), `# Matrice des véhicules et de leurs commandes

Mise à jour : 28/12/2026. Fichier produit par \`simulateur/scripts/matrice-vehicules.mjs\` à partir des résultats du contrôle \`simulateur/tests/commandes.mjs\`.

**Mode d'essai.** Le regard se tourne vers la commande, puis un vrai clic (ordinateur, 1366 × 768) ou un vrai toucher (téléphone, 390 × 844) est envoyé à l'endroit où elle apparaît. L'état du véhicule et la pièce concernée sont relus ensuite. Une commande visible absente du tableau fait échouer le contrôle.

**États.** « testé » : contrôle automatique réussi dans les deux formats. « validé » est réservé à un essai à la main du propriétaire : aucune ligne ne l'est encore.

## ${REF} (référence) : partiellement implémenté

${ref.length} lignes, ${ref.filter((x) => x[3] === 'ok').length} conformes sur ordinateur, ${tel.filter((x) => x[0] === REF && x[3] === 'ok').length} sur téléphone.

### Commandes

${tete}${lignes(ref.slice(0, lien))}

### Liens entre les systèmes

Ces lignes mesurent le calcul de conduite, sans clic.

| Lien vérifié | Ordinateur | Téléphone |
|---|---|---|
${ref.slice(lien).map((x) => `| ${x[1]} | ${etat(x[3])} | ${etat(tel.find((z) => z[0] === REF && z[1] === x[1])?.[3])} |`).join('\n')}

### Ce qui manque pour écrire « entièrement interactif »

- L'habitacle est celui du simulateur, commun à toutes les voitures. Ce n'est pas la planche de bord de la Corolla ; l'écran central est une interface propre au simulateur.
- Commandes du guide Toyota absentes : réglage du volant en hauteur et en profondeur, maintien automatique du frein, feux de route automatiques, arrêt du contrôle de stabilité, dégivrage du pare-brise, maintien dans la voie, régulateur à distance, commande vocale, levier du capot, désactivation de l'éclairage du compteur.
- Selon la finition, donc à confirmer avant tout ajout : sièges chauffants, recharge sans fil, modes de conduite.
- Pas de radio, de musique ni de prise 12 volts.
- Les rétroviseurs rabattus se voient de l'intérieur ; ceux de la carrosserie extérieure restent ouverts.
- Emplacement de la trappe à carburant et capacité du réservoir estimés.
- Guide consulté : version nord-américaine 2024. Le manuel européen reste à comparer.

## Flotte des ${brut.length} modèles

Aucun résultat de la Corolla n'est étendu aux autres modèles. Ils utilisent le même habitacle et le même code, mais leurs commandes n'ont pas été contrôlées une par une.

| Modèle | Énergie | Contrôles propres au modèle | État |
|---|---|---|---|
${brut.map((m) => `| ${m[1]} ${m[2]} | ${EN[m[5]]} | ${PART[m[0]] || 'dimensions et performances seulement'} | partiellement implémenté |`).join('\n')}

### Incohérences du catalogue

- Les modèles de 7 à 9 places ne montrent que cinq places ; ceux de deux places gardent une banquette arrière à l'intérieur. À corriger pour respecter les places réelles.
- Dacia Jogger et Bigster Eco-G roulent à l'essence ou au GPL. Le simulateur n'a qu'un réservoir : pas encore de passage d'un carburant à l'autre.
- Les hybrides rechargeables n'ont pas encore de prise de charge distincte de la trappe à carburant.

## Sources

| Source | Usage | Droits |
|---|---|---|
| https://assets.sia.toyota.com/publications/en/om-s/OM24E1QRG/pdf/OM24E1QRG.pdf | Liste des commandes et conditions (frein pour démarrer et quitter P) | Document protégé, consulté seulement : aucun texte ni dessin repris |
| https://www.actiroute.com/reglementation/code-route/regles/feux-de-brouillard/ | Article R416-7, feux de brouillard | Consulté seulement |
`);
