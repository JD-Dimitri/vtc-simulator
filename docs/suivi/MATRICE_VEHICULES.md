# Matrice des véhicules et de leurs commandes

Mise à jour : 28/12/2026. Fichier produit par `simulateur/scripts/matrice-vehicules.mjs` à partir des résultats du contrôle `simulateur/tests/commandes.mjs`.

**Mode d'essai.** Le regard se tourne vers la commande, puis un vrai clic (ordinateur, 1366 × 768) ou un vrai toucher (téléphone, 390 × 844) est envoyé à l'endroit où elle apparaît. L'état du véhicule et la pièce concernée sont relus ensuite. Une commande visible absente du tableau fait échouer le contrôle.

**États.** « testé » : contrôle automatique réussi dans les deux formats. « validé » est réservé à un essai à la main du propriétaire : aucune ligne ne l'est encore.

## Toyota Corolla hybride (référence) : partiellement implémenté

98 lignes, 98 conformes sur ordinateur, 98 sur téléphone.

### Commandes

| Équipement et action | Conditions | Conséquence attendue | Observé, ordinateur | Observé, téléphone | État |
|---|---|---|---|---|---|
| Démarrer ou couper le contact | à l’arrêt, sélecteur sur P | coupe l’alimentation : écrans noirs, sélecteur sur P | conforme | conforme | testé |
| Écran central | contact coupé : refus attendu | refus expliqué sans alimentation | conforme | conforme | testé |
| Démarrer ou couper le contact | à l’arrêt, sélecteur sur P | frein appuyé : prêt à rouler | conforme | conforme | testé |
| Frein de stationnement | depuis la place du conducteur | desserre, témoin éteint | conforme | conforme | testé |
| Sélecteur | frein appuyé pour quitter P | passe de P à D, frein appuyé par le simulateur | conforme | conforme | testé |
| Sélecteur : R | à l’arrêt, frein appuyé | marche arrière : caméra affichée, feux de recul | conforme | conforme | testé |
| Sélecteur : N | frein appuyé pour quitter P | point mort : l’accélérateur ne pousse plus | conforme | conforme | testé |
| Sélecteur : D | frein appuyé pour quitter P | marche avant | conforme | conforme | testé |
| Sélecteur : B | frein appuyé pour quitter P | frein moteur renforcé | conforme | conforme | testé |
| Sélecteur : P | à l’arrêt, frein appuyé | stationnement | conforme | conforme | testé |
| Pédale de frein | depuis la place du conducteur | la pédale s’enfonce, la voiture freine | conforme | conforme | testé |
| Pédale d’accélérateur | depuis la place du conducteur | la pédale s’enfonce | conforme | conforme | testé |
| Avertisseur | depuis la place du conducteur | klaxon | conforme | conforme | testé |
| Commodo gauche : clignotant | depuis la place du conducteur | clignotant gauche | conforme | conforme | testé |
| Commodo gauche : clignotant droit | depuis la place du conducteur | clignotant droit | conforme | conforme | testé |
| Commodo gauche : feux de croisement | depuis la place du conducteur | feux allumés | conforme | conforme | testé |
| Commodo droit : essuie-glaces | depuis la place du conducteur | balayage intermittent, levier déplacé | conforme | conforme | testé |
| Commodo droit : lave-glace | depuis la place du conducteur | jet puis balayages | conforme | conforme | testé |
| Feux de détresse | depuis la place du conducteur | quatre clignotants | conforme | conforme | testé |
| Volant : limiteur | depuis la place du conducteur | limiteur actif | conforme | conforme | testé |
| Volant : consigne plus 5 | depuis la place du conducteur | consigne augmentée | conforme | conforme | testé |
| Volant : consigne moins 5 | depuis la place du conducteur | consigne baissée | conforme | conforme | testé |
| Volant : régulateur | à l’arrêt : refus attendu | refus expliqué à l’arrêt | conforme | conforme | testé |
| Volant : moins fort | depuis la place du conducteur | volume baissé | conforme | conforme | testé |
| Volant : plus fort | depuis la place du conducteur | volume augmenté | conforme | conforme | testé |
| Volant : page du compteur | depuis la place du conducteur | compteur sur le trajet en cours | conforme | conforme | testé |
| Compteur : page suivante | depuis la place du conducteur | compteur sur la consommation | conforme | conforme | testé |
| Volant : téléphone | à l’arrêt | téléphone agrandi, à l’arrêt | conforme | conforme | testé |
| Téléphone du chauffeur | à l’arrêt | téléphone agrandi, à l’arrêt | conforme | conforme | testé |
| Climatisation | depuis la place du conducteur | climatisation arrêtée | conforme | conforme | testé |
| Aérateur gauche | depuis la place du conducteur | volet fermé, moins d’air | conforme | conforme | testé |
| Aérateur central gauche | depuis la place du conducteur | volet fermé, moins d’air | conforme | conforme | testé |
| Aérateur central droit | depuis la place du conducteur | volet fermé, moins d’air | conforme | conforme | testé |
| Aérateur droit | depuis la place du conducteur | volet fermé, moins d’air | conforme | conforme | testé |
| Pare-soleil gauche | depuis la place du conducteur | descend et cache le haut du pare-brise | conforme | conforme | testé |
| Pare-soleil droit | depuis la place avant droite | descend et cache le haut du pare-brise | conforme | conforme | testé |
| Accoudoir : rangement | depuis la place du conducteur | couvercle ouvert | conforme | conforme | testé |
| Boîte à gants | depuis la place avant droite | ouverte | conforme | conforme | testé |
| Plafonnier | depuis la place du conducteur | lumière dans l’habitacle | conforme | conforme | testé |
| Ceinture du conducteur | depuis la place du conducteur | détachée : témoin et alerte | conforme | conforme | testé |
| Ceinture du conducteur | depuis la place du conducteur | attachée sur le corps | conforme | conforme | testé |
| Appuie-tête du conducteur | depuis la place arrière | monte de 2 cm | conforme | conforme | testé |
| Rétroviseur intérieur | depuis la place du conducteur | ouvre les réglages | conforme | conforme | testé |
| Rétroviseur gauche | depuis la place du conducteur | ouvre les réglages | conforme | conforme | testé |
| Rétroviseur droit | depuis la place avant droite | ouvre les réglages | conforme | conforme | testé |
| Verrouillage des portes | depuis la place du conducteur | portes et coffre verrouillés | conforme | conforme | testé |
| Vitre avant gauche | depuis la place du conducteur | la bonne vitre descend | conforme | conforme | testé |
| Vitre avant droite | depuis la place du conducteur | la bonne vitre descend | conforme | conforme | testé |
| Vitre arrière gauche | depuis la place du conducteur | la bonne vitre descend | conforme | conforme | testé |
| Vitre arrière droite | depuis la place du conducteur | la bonne vitre descend | conforme | conforme | testé |
| Poignée intérieure, porte avant gauche | place concernée, à l’arrêt, déverrouillé | porte ouverte | conforme | conforme | testé |
| Poignée intérieure, porte avant droite | place concernée, à l’arrêt, déverrouillé | porte ouverte | conforme | conforme | testé |
| Poignée intérieure, porte arrière gauche | place concernée, à l’arrêt, déverrouillé | porte ouverte | conforme | conforme | testé |
| Poignée intérieure, porte arrière droite | place concernée, à l’arrêt, déverrouillé | porte ouverte | conforme | conforme | testé |
| Poignée extérieure, porte | extérieur, à l’arrêt | porte ouverte de l’extérieur | conforme | conforme | testé |
| Capot | extérieur, à l’arrêt | capot levé | conforme | conforme | testé |
| Coffre | extérieur, à l’arrêt | coffre levé | conforme | conforme | testé |
| Trappe d’énergie | extérieur, à l’arrêt, portes déverrouillées | trappe ouverte | conforme | conforme | testé |
| Faire le plein | extérieur, trappe ouverte, contact coupé | le niveau remonte, contact coupé | conforme | conforme | testé |
| Écran, page climat : Moins chaud | contact mis, page ouverte | consigne baissée de 0,5 °C | conforme | conforme | testé |
| Écran, page climat : Plus chaud | contact mis, page ouverte | consigne montée de 0,5 °C | conforme | conforme | testé |
| Écran, page climat : Moins d’air | contact mis, page ouverte | ventilation baissée d’un cran | conforme | conforme | testé |
| Écran, page climat : Plus d’air | contact mis, page ouverte | ventilation montée d’un cran | conforme | conforme | testé |
| Écran, page climat : Climatisation | contact mis, page ouverte | climatisation arrêtée | conforme | conforme | testé |
| Écran, page climat : Désembuage | contact mis, page ouverte | désembuage en marche | conforme | conforme | testé |
| Écran, page climat : Fermer toutes les vitres | contact mis, page ouverte | les quatre vitres remontent | conforme | conforme | testé |
| Écran, page vehicule : Verrouillage des portes | contact mis, page ouverte | portes verrouillées | conforme | conforme | testé |
| Écran, page vehicule : Rabattre les rétroviseurs | contact mis, page ouverte | les miroirs de l’habitacle pivotent | conforme | conforme | testé |
| Écran, page vehicule : Ouvrir le coffre | contact mis, page ouverte | le coffre s’ouvre | conforme | conforme | testé |
| Écran, page vehicule : Trappe d’énergie | contact mis, page ouverte | la trappe s’ouvre | conforme | conforme | testé |
| Écran, page vehicule : Bloquer les vitres arrière | contact mis, page ouverte | commandes arrière bloquées | conforme | conforme | testé |
| Écran, page vehicule : Frein de stationnement | contact mis, page ouverte | frein desserré | conforme | conforme | testé |
| Écran, page feux : Feux de croisement | contact mis, page ouverte | feux allumés | conforme | conforme | testé |
| Écran, page feux : Feux de route | contact mis, page ouverte | feux de route allumés | conforme | conforme | testé |
| Écran, page feux : Brouillard arrière | contact mis, page ouverte | feu allumé et règle R416-7 rappelée | conforme | conforme | testé |
| Écran, page feux : Feux de détresse | contact mis, page ouverte | quatre clignotants | conforme | conforme | testé |
| Écran, page feux : Plafonnier | contact mis, page ouverte | lumière dans l’habitacle | conforme | conforme | testé |
| Écran, page reglages : Moins lumineux | contact mis, page ouverte | luminosité baissée | conforme | conforme | testé |
| Écran, page reglages : Plus lumineux | contact mis, page ouverte | luminosité montée | conforme | conforme | testé |
| Écran, page reglages : Moins fort | contact mis, page ouverte | volume baissé | conforme | conforme | testé |
| Écran, page reglages : Plus fort | contact mis, page ouverte | volume monté | conforme | conforme | testé |
| Écran, page reglages : Changer la page du compteur | contact mis, page ouverte | le compteur change de page | conforme | conforme | testé |
| Écran, page reglages : Éteindre l’écran | contact mis, page ouverte | écran noir, rallumé au toucher | conforme | conforme | testé |
| Écran, page climat : Écran : Carte | contact mis, page ouverte | la page « Carte » s’affiche | conforme | conforme | testé |
| Écran, page vehicule : Écran : Climat | contact mis, page ouverte | la page « Climat » s’affiche | conforme | conforme | testé |
| Écran, page feux : Écran : Véhicule | contact mis, page ouverte | la page « Véhicule » s’affiche | conforme | conforme | testé |
| Écran, page camera : Écran : Feux | contact mis, page ouverte | la page « Feux » s’affiche | conforme | conforme | testé |
| Écran, page reglages : Écran : Caméra | contact mis, page ouverte | la page « Caméra » s’affiche | conforme | conforme | testé |
| Écran, page carte : Écran : Réglages | contact mis, page ouverte | la page « Réglages » s’affiche | conforme | conforme | testé |

### Liens entre les systèmes

Ces lignes mesurent le calcul de conduite, sans clic.

| Lien vérifié | Ordinateur | Téléphone |
|---|---|---|
| point mort : pleins gaz, la voiture ne bouge pas | conforme | conforme |
| point mort en côte : la voiture recule, le frein de stationnement la retient | conforme | conforme |
| réservoir et batterie vides : plus de propulsion, puis le plein la rend | conforme | conforme |
| plein refusé contact mis, et compté à part de la consommation | conforme | conforme |
| aérateurs fermés : l’habitacle chauffe moins vite | conforme | conforme |
| radar de recul : distance au véhicule placé derrière | conforme | conforme |
| en marche avant, P et R sont refusés | conforme | conforme |
| changer de place ou de vue garde tous les réglages | conforme | conforme |
| les mains du conducteur touchent le volant | conforme | conforme |

### Ce qui manque pour écrire « entièrement interactif »

- L'habitacle est celui du simulateur, commun à toutes les voitures. Ce n'est pas la planche de bord de la Corolla ; l'écran central est une interface propre au simulateur.
- Commandes du guide Toyota absentes : réglage du volant en hauteur et en profondeur, maintien automatique du frein, feux de route automatiques, arrêt du contrôle de stabilité, dégivrage du pare-brise, maintien dans la voie, régulateur à distance, commande vocale, levier du capot, désactivation de l'éclairage du compteur.
- Selon la finition, donc à confirmer avant tout ajout : sièges chauffants, recharge sans fil, modes de conduite.
- Pas de radio, de musique ni de prise 12 volts.
- Les rétroviseurs rabattus se voient de l'intérieur ; ceux de la carrosserie extérieure restent ouverts.
- Emplacement de la trappe à carburant et capacité du réservoir estimés.
- Guide consulté : version nord-américaine 2024. Le manuel européen reste à comparer.

## Flotte des 36 modèles

Aucun résultat de la Corolla n'est étendu aux autres modèles. Ils utilisent le même habitacle et le même code, mais leurs commandes n'ont pas été contrôlées une par une.

| Modèle | Énergie | Contrôles propres au modèle | État |
|---|---|---|---|
| BMW i4 eDrive40 | électrique | motorisation, sélecteur, prise vérifiés | partiellement implémenté |
| BMW i5 eDrive40 | électrique | dimensions et performances seulement | partiellement implémenté |
| Mercedes-Benz CLA 250+ | électrique | dimensions et performances seulement | partiellement implémenté |
| Mercedes-Benz EQE 350+ | électrique | dimensions et performances seulement | partiellement implémenté |
| Toyota bZ4X | électrique | dimensions et performances seulement | partiellement implémenté |
| Lexus RZ 450e | électrique | dimensions et performances seulement | partiellement implémenté |
| Tesla Model 3 | électrique | dimensions et performances seulement | partiellement implémenté |
| Tesla Model Y | électrique | dimensions et performances seulement | partiellement implémenté |
| Volkswagen ID.7 Pro | électrique | dimensions et performances seulement | partiellement implémenté |
| Hyundai IONIQ 6 | électrique | dimensions et performances seulement | partiellement implémenté |
| BMW 320d | diesel | dimensions et performances seulement | partiellement implémenté |
| BMW 520d | diesel | dimensions et performances seulement | partiellement implémenté |
| Mercedes-Benz C 220 d | diesel | dimensions et performances seulement | partiellement implémenté |
| Mercedes-Benz E 220 d | diesel | motorisation, sélecteur, trappe vérifiés | partiellement implémenté |
| Mercedes-Benz Classe V 220 d | diesel | dimensions et performances seulement | partiellement implémenté |
| Toyota Proace Verso | diesel | dimensions et performances seulement | partiellement implémenté |
| Audi A6 2.0 TDI | diesel | dimensions et performances seulement | partiellement implémenté |
| Volkswagen Passat 2.0 TDI | diesel | dimensions et performances seulement | partiellement implémenté |
| Skoda Superb 2.0 TDI | diesel | dimensions et performances seulement | partiellement implémenté |
| Peugeot 508 BlueHDi 130 | diesel | dimensions et performances seulement | partiellement implémenté |
| Toyota Corolla hybride | hybride | véhicule de référence : tableaux ci-dessus | partiellement implémenté |
| Toyota Prius hybride | hybride | dimensions et performances seulement | partiellement implémenté |
| Toyota Camry hybride | hybride | dimensions et performances seulement | partiellement implémenté |
| Toyota RAV4 hybride | hybride | dimensions et performances seulement | partiellement implémenté |
| Lexus ES 300h | hybride | dimensions et performances seulement | partiellement implémenté |
| Lexus NX 350h | hybride | dimensions et performances seulement | partiellement implémenté |
| BMW 330e | hybride | dimensions et performances seulement | partiellement implémenté |
| BMW 530e | hybride | dimensions et performances seulement | partiellement implémenté |
| Mercedes-Benz C 300 e | hybride | dimensions et performances seulement | partiellement implémenté |
| Mercedes-Benz E 300 e | hybride | dimensions et performances seulement | partiellement implémenté |
| Dacia Jogger Eco-G 120 | GPL | dimensions et performances seulement | partiellement implémenté |
| Dacia Bigster Eco-G 140 | GPL | dimensions et performances seulement | partiellement implémenté |
| Porsche Cayenne Coupé Electric | exception | dimensions et performances seulement | partiellement implémenté |
| Bugatti Chiron | exception | dimensions et performances seulement | partiellement implémenté |
| Koenigsegg Jesko Absolut | exception | dimensions et performances seulement | partiellement implémenté |
| Hennessey Venom F5 | exception | dimensions et performances seulement | partiellement implémenté |

### Incohérences du catalogue

- Les modèles de 7 à 9 places ne montrent que cinq places ; ceux de deux places gardent une banquette arrière à l'intérieur. À corriger pour respecter les places réelles.
- Dacia Jogger et Bigster Eco-G roulent à l'essence ou au GPL. Le simulateur n'a qu'un réservoir : pas encore de passage d'un carburant à l'autre.
- Les hybrides rechargeables n'ont pas encore de prise de charge distincte de la trappe à carburant.

## Sources

| Source | Usage | Droits |
|---|---|---|
| https://assets.sia.toyota.com/publications/en/om-s/OM24E1QRG/pdf/OM24E1QRG.pdf | Liste des commandes et conditions (frein pour démarrer et quitter P) | Document protégé, consulté seulement : aucun texte ni dessin repris |
| https://www.actiroute.com/reglementation/code-route/regles/feux-de-brouillard/ | Article R416-7, feux de brouillard | Consulté seulement |
