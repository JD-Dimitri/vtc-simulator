// Écrit docs/suivi/MATRICE_VEHICULES.md à partir des résultats réels du contrôle « commandes ».
// Usage, pour chaque modèle : MODELES=i4 PROPRES=i4 MATRICE='/tmp/mat/i4/*.json' ECRAN=ordinateur PARTIE=3 node tests/navigateur.mjs, puis de même avec ECRAN=téléphone,
// puis node scripts/matrice-vehicules.mjs /tmp/mat (un dossier par modèle, avec ordinateur.json et telephone.json)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ici = (p) => fileURLToPath(new URL(p, import.meta.url)), lire = (f) => JSON.parse(readFileSync(f, 'utf8'));
const BASE = process.argv[2], IDS = readdirSync(BASE).filter((x) => existsSync(`${BASE}/${x}/telephone.json`)), tout = (k) => IDS.flatMap((x) => lire(`${BASE}/${x}/${k}.json`)), pc = tout('ordinateur'), tel = tout('telephone'), REF = 'Toyota Corolla hybride';
const COND = [[/^Trappe/, 'extérieur, à l’arrêt, portes déverrouillées'], [/^Faire le plein/, 'extérieur, trappe ouverte, contact coupé'], [/^(Capot|Coffre|Poignée extérieure)/, 'extérieur, à l’arrêt'], [/^Poignée intérieure/, 'place concernée, à l’arrêt, déverrouillé'], [/^Sélecteur : [RP]/, 'à l’arrêt, frein appuyé'], [/^Sélecteur/, 'frein appuyé pour quitter P'], [/^Volant : régulateur/, 'à l’arrêt : refus attendu'], [/^Écran central/, 'contact coupé : refus attendu'], [/^Démarrer/, 'à l’arrêt, sélecteur sur P'], [/éléphone/, 'à l’arrêt'], [/^Appuie-tête/, 'depuis la place arrière'], [/^(Pare-soleil droit|Boîte à gants|Rétroviseur droit)/, 'depuis la place avant droite'], [/^Écran, page/, 'contact mis, page ouverte']];
const cond = (a) => (COND.find(([r]) => r.test(a)) || [0, 'depuis la place du conducteur'])[1];
const CONSEQ = { 'Moins chaud': 'consigne baissée de 0,5 °C', 'Plus chaud': 'consigne montée de 0,5 °C', 'Moins d’air': 'ventilation baissée d’un cran', 'Plus d’air': 'ventilation montée d’un cran', Climatisation: 'climatisation arrêtée', 'Désembuage': 'désembuage en marche', 'Fermer toutes les vitres': 'les quatre vitres remontent', 'Verrouillage des portes': 'portes verrouillées', 'Rabattre les rétroviseurs': 'les miroirs de l’habitacle pivotent', 'Ouvrir le coffre': 'le coffre s’ouvre', 'Trappe d’énergie': 'la trappe s’ouvre', 'Bloquer les vitres arrière': 'commandes arrière bloquées', 'Frein de stationnement': 'frein desserré', 'Feux de croisement': 'feux allumés', 'Feux de route': 'feux de route allumés', 'Brouillard arrière': 'feu allumé et règle R416-7 rappelée', 'Feux de détresse': 'quatre clignotants', Plafonnier: 'lumière dans l’habitacle', 'Moins lumineux': 'luminosité baissée', 'Plus lumineux': 'luminosité montée', 'Moins fort': 'volume baissé', 'Plus fort': 'volume monté', 'Changer la page du compteur': 'le compteur change de page', 'Éteindre l’écran': 'écran noir, rallumé au toucher', 'Prise de recharge': 'la prise s’ouvre, à part de la trappe à carburant' };
const attendu = ([, a, c]) => { if (c) return c; const m = a.match(/^Écran, page \S+ : (.+)$/); return m[1].startsWith('Écran : ') ? `la page « ${m[1].slice(8)} » s’affiche` : CONSEQ[m[1]] || (() => { throw Error(`conséquence à écrire : ${m[1]}`); })(); };
const etat = (r) => (r === 'ok' ? 'conforme' : r || 'non exécuté');
const lignes = (L) => L.map((x) => { const y = tel.find((z) => z[0] === x[0] && z[1] === x[1] && z[2] === x[2]); return `| ${x[1]} | ${cond(x[1])} | ${attendu(x)} | ${etat(x[3])} | ${etat(y?.[3])} | ${x[3] === 'ok' && y?.[3] === 'ok' ? 'testé' : 'en défaut'} |`; }).join('\n');
const ref = pc.filter((x) => x[0] === REF), lien = ref.findIndex((x) => x[1].startsWith('point mort')), tete = '| Équipement et action | Conditions | Conséquence attendue | Observé, ordinateur | Observé, téléphone | État |\n|---|---|---|---|---|---|\n';
const src = readFileSync(ici('../src/donnees/marques.js'), 'utf8'), brut = src.slice(src.indexOf('`') + 1, src.lastIndexOf('`')).trim().split('\n').map((l) => l.split('|'));
const EN = { e: 'électrique', d: 'diesel', h: 'hybride', g: 'GPL', x: 'exception' };
const { POSTES } = await import(`data:text/javascript,${encodeURIComponent(readFileSync(ici('../src/donnees/postes.js'), 'utf8') + ';export { POSTES };')}`);
const nomDe = (m) => { const n = `${m[1]} ${m[2]}`; return pc.some((x) => x[0] === n) ? n : null; };
const PROPRE = /^(Palette|Levier|Récupération renforcée|Sélecteur : [BSM1-6]$|Pédale d’embrayage|Choix du carburant|Prise de recharge|Écran, page vehicule : Récupération|places réellement|Siège arrière droit : accès|Troisième rang|voiture pleine|portes latérales|Brancher|Faire le plein|positions|réservoir|trappe|effet|aucune palette|roule à)/;
const compte = (n) => { const a = pc.filter((x) => x[0] === n), b = tel.filter((x) => x[0] === n); return [a.length, a.filter((x) => x[3] === 'ok').length, b.filter((x) => x[3] === 'ok').length]; };
const bilanDe = (m) => { if (m[0] === 'corolla') return 'véhicule de référence : tableaux ci-dessus'; const n = nomDe(m); if (!n) return 'dimensions et performances seulement'; const [k, a, b] = compte(n); return `${k} lignes : ${a} conformes sur ordinateur, ${b} sur téléphone`; };
const fiche = (m) => { const n = nomDe(m), q = POSTES[m[0]], [k, a, b] = compte(n), L = pc.filter((x) => x[0] === n && PROPRE.test(x[1])); return `### ${n} : partiellement implémenté

${k} lignes, ${a} conformes sur ordinateur, ${b} sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
${L.map((x) => `| ${x[1]} | ${x[2] || 'valeur ou effet relu dans le calcul'} | ${etat(x[3])} | ${etat(tel.find((z) => z[0] === n && z[1] === x[1])?.[3])} |`).join('\n')}

- Estimé : ${q.est.length ? q.est.join(', ') : 'rien de particulier'}.
- Cherché sans source suffisante, ou pas encore fait : ${(q.absent || []).join(', ') || 'rien de relevé, hors planche de bord'}.
- Sources : ${q.src.join(' ; ')}
`; };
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

Aucun résultat n'est étendu d'un modèle à l'autre. Les 36 modèles ont été contrôlés un par un, commande par commande, en quatre lots (BMW, Mercedes-Benz, Toyota, Lexus, puis Tesla, Volkswagen, Hyundai, puis Audi, Skoda, Peugeot, Dacia, puis Porsche, Bugatti, Koenigsegg, Hennessey).

| Modèle | Énergie | Contrôles propres au modèle | État |
|---|---|---|---|
${brut.map((m) => `| ${m[1]} ${m[2]} | ${EN[m[5]]} | ${bilanDe(m)} | partiellement implémenté |`).join('\n')}

## Commandes propres aux modèles contrôlés

Aucun de ces modèles n'est « entièrement interactif » : la planche de bord est celle du simulateur, pas celle de la voiture, et la liste complète des commandes de chaque notice n'a pas été relevée.

${brut.filter((m) => m[0] !== 'corolla' && nomDe(m)).map(fiche).join('\n')}
### Incohérences du catalogue

- Mercedes-Benz Classe V, Toyota Proace Verso, Dacia Jogger : 8, 9 et 7 places montrées. Cotes des rangs et côté du siège relevable estimés. Portes latérales coulissantes simulées, avec une course et une durée estimées ; leur motorisation et leurs vitres descendantes dépendent de l'équipement réel. Banquettes démontables et repli du troisième rang du Proace non simulés.
- Hennessey Venom F5 : aucune source trouvée ne donne la contenance du réservoir. Les 80 L sont estimés et signalés dans la fiche.
- Bugatti Chiron, Koenigsegg Jesko Absolut, Hennessey Venom F5 : positions du sélecteur et côté de la trappe non trouvés, donc estimés. Leurs modes de conduite, cités par les sources, ne sont pas simulés.
- Koenigsegg Jesko Absolut : le vrai levier a deux crans, repris ici par trois touches. Le second cran des palettes n'est pas simulé.
- Porsche Cayenne Coupé Electric : la voiture a une prise de chaque côté à l'arrière ; seule celle de gauche, qui accepte les deux courants, est simulée. La batterie utilisable vient d'un essai du Cayenne Turbo Electric. La source annonce deux places arrière ou « 2+1 » : quatre places sont montrées.
- Dacia Jogger Eco-G 120 : la fiche retenue dans le catalogue est celle de la boîte manuelle, reproduite ici. Une version à boîte automatique existe, à 1 354 kg et 10,7 s de 0 à 100 km/h : elle n'est pas dans le catalogue.
- Dacia Bigster Eco-G 140 : la notice annonce environ 51 L de GPL utiles, la fiche technique 50 L. La valeur de la fiche est gardée. La fiche décrit une hybridation légère de 48 V, non simulée à part.
- Peugeot 508 : la notice lue nomme P, D et les palettes au volant ; les positions R, N et M sont estimées. Le catalogue français consulté ne cite pas les palettes.
- Audi A6 et Skoda Superb : aucune source trouvée sur des palettes au volant pour ces versions. Elles ne sont pas montrées.
- Toyota Proace Verso : la notice européenne annonce un réservoir diesel de 50 L, la fiche technique du modèle 69 L. La valeur de la fiche, propre à cette version, est gardée.
- BMW i4 et i5 : la position B est décrite par des conducteurs et par la notice de la BMW iX, pas par une notice de l'i4 ou de l'i5 consultée ici.
- Toyota Camry : le guide américain cite des palettes selon la finition ; la notice européenne lue décrit seulement le levier. C'est elle qui est suivie.

## Sources

| Source | Usage | Droits |
|---|---|---|
| https://assets.sia.toyota.com/publications/en/om-s/OM24E1QRG/pdf/OM24E1QRG.pdf | Liste des commandes et conditions (frein pour démarrer et quitter P) | Document protégé, consulté seulement : aucun texte ni dessin repris |
| https://www.actiroute.com/reglementation/code-route/regles/feux-de-brouillard/ | Article R416-7, feux de brouillard | Consulté seulement |
`);
