# Matrice des véhicules et de leurs commandes

Mise à jour : 28/12/2026. Fichier produit par `simulateur/scripts/matrice-vehicules.mjs` à partir des résultats du contrôle `simulateur/tests/commandes.mjs`.

**Mode d'essai.** Le regard se tourne vers la commande, puis un vrai clic (ordinateur, 1366 × 768) ou un vrai toucher (téléphone, 390 × 844) est envoyé à l'endroit où elle apparaît. L'état du véhicule et la pièce concernée sont relus ensuite. Une commande visible absente du tableau fait échouer le contrôle.

**États.** « testé » : contrôle automatique réussi dans les deux formats. « validé » est réservé à un essai à la main du propriétaire : aucune ligne ne l'est encore.

## Toyota Corolla hybride (référence) : partiellement implémenté

102 lignes, 102 conformes sur ordinateur, 102 sur téléphone.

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
| positions du sélecteur | conforme | conforme |
| réservoir et batterie du modèle | conforme | conforme |
| trappe et prise du bon côté | conforme | conforme |
| effet mesuré sur la route au lever de pied | conforme | conforme |

### Ce qui manque pour écrire « entièrement interactif »

- L'habitacle est celui du simulateur, commun à toutes les voitures. Ce n'est pas la planche de bord de la Corolla ; l'écran central est une interface propre au simulateur.
- Commandes du guide Toyota absentes : réglage du volant en hauteur et en profondeur, maintien automatique du frein, feux de route automatiques, arrêt du contrôle de stabilité, dégivrage du pare-brise, maintien dans la voie, régulateur à distance, commande vocale, levier du capot, désactivation de l'éclairage du compteur.
- Selon la finition, donc à confirmer avant tout ajout : sièges chauffants, recharge sans fil. Modes de conduite : voir « Modes de conduite ».
- Radio de bord propre au simulateur (stations inventées), commune à toutes les voitures : ce n'est pas le système audio Toyota. Pas de prise 12 volts.
- Les rétroviseurs rabattus se voient de l'intérieur ; ceux de la carrosserie extérieure restent ouverts.
- Emplacement de la trappe à carburant et capacité du réservoir estimés.
- Guide consulté : version nord-américaine 2024. Le manuel européen reste à comparer.

## Flotte des 36 modèles

Aucun résultat n'est étendu d'un modèle à l'autre. Les 36 modèles ont été contrôlés un par un, commande par commande, en quatre lots (BMW, Mercedes-Benz, Toyota, Lexus, puis Tesla, Volkswagen, Hyundai, puis Audi, Skoda, Peugeot, Dacia, puis Porsche, Bugatti, Koenigsegg, Hennessey).

| Modèle | Énergie | Contrôles propres au modèle | État |
|---|---|---|---|
| BMW i4 eDrive40 | électrique | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| BMW i5 eDrive40 | électrique | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| Mercedes-Benz CLA 250+ | électrique | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| Mercedes-Benz EQE 350+ | électrique | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| Toyota bZ4X | électrique | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| Lexus RZ 450e | électrique | 94 lignes : 94 conformes sur ordinateur, 94 sur téléphone | partiellement implémenté |
| Tesla Model 3 | électrique | 92 lignes : 92 conformes sur ordinateur, 92 sur téléphone | partiellement implémenté |
| Tesla Model Y | électrique | 92 lignes : 92 conformes sur ordinateur, 92 sur téléphone | partiellement implémenté |
| Volkswagen ID.7 Pro | électrique | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| Hyundai IONIQ 6 | électrique | 94 lignes : 94 conformes sur ordinateur, 94 sur téléphone | partiellement implémenté |
| BMW 320d | diesel | 94 lignes : 94 conformes sur ordinateur, 94 sur téléphone | partiellement implémenté |
| BMW 520d | diesel | 92 lignes : 92 conformes sur ordinateur, 92 sur téléphone | partiellement implémenté |
| Mercedes-Benz C 220 d | diesel | 92 lignes : 92 conformes sur ordinateur, 92 sur téléphone | partiellement implémenté |
| Mercedes-Benz E 220 d | diesel | 92 lignes : 92 conformes sur ordinateur, 92 sur téléphone | partiellement implémenté |
| Mercedes-Benz Classe V 220 d | diesel | 96 lignes : 96 conformes sur ordinateur, 96 sur téléphone | partiellement implémenté |
| Toyota Proace Verso | diesel | 98 lignes : 98 conformes sur ordinateur, 98 sur téléphone | partiellement implémenté |
| Audi A6 2.0 TDI | diesel | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| Volkswagen Passat 2.0 TDI | diesel | 94 lignes : 94 conformes sur ordinateur, 94 sur téléphone | partiellement implémenté |
| Skoda Superb 2.0 TDI | diesel | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| Peugeot 508 BlueHDi 130 | diesel | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| Toyota Corolla hybride | hybride | véhicule de référence : tableaux ci-dessus | partiellement implémenté |
| Toyota Prius hybride | hybride | 97 lignes : 97 conformes sur ordinateur, 97 sur téléphone | partiellement implémenté |
| Toyota Camry hybride | hybride | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| Toyota RAV4 hybride | hybride | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| Lexus ES 300h | hybride | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| Lexus NX 350h | hybride | 95 lignes : 95 conformes sur ordinateur, 95 sur téléphone | partiellement implémenté |
| BMW 330e | hybride | 98 lignes : 98 conformes sur ordinateur, 98 sur téléphone | partiellement implémenté |
| BMW 530e | hybride | 96 lignes : 96 conformes sur ordinateur, 96 sur téléphone | partiellement implémenté |
| Mercedes-Benz C 300 e | hybride | 96 lignes : 96 conformes sur ordinateur, 96 sur téléphone | partiellement implémenté |
| Mercedes-Benz E 300 e | hybride | 96 lignes : 96 conformes sur ordinateur, 96 sur téléphone | partiellement implémenté |
| Dacia Jogger Eco-G 120 | GPL | 103 lignes : 103 conformes sur ordinateur, 103 sur téléphone | partiellement implémenté |
| Dacia Bigster Eco-G 140 | GPL | 99 lignes : 99 conformes sur ordinateur, 99 sur téléphone | partiellement implémenté |
| Porsche Cayenne Coupé Electric | exception | 96 lignes : 96 conformes sur ordinateur, 96 sur téléphone | partiellement implémenté |
| Bugatti Chiron | exception | 90 lignes : 90 conformes sur ordinateur, 90 sur téléphone | partiellement implémenté |
| Koenigsegg Jesko Absolut | exception | 93 lignes : 93 conformes sur ordinateur, 93 sur téléphone | partiellement implémenté |
| Hennessey Venom F5 | exception | 90 lignes : 90 conformes sur ordinateur, 90 sur téléphone | partiellement implémenté |

## Commandes propres aux modèles contrôlés

Aucun de ces modèles n'est « entièrement interactif » : la planche de bord est celle du simulateur, pas celle de la voiture, et la liste complète des commandes de chaque notice n'a pas été relevée.

### BMW i4 eDrive40 : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : B | frein moteur renforcé | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : emplacement de la prise, force de récupération.
- Cherché sans source suffisante, ou pas encore fait : réglage de la récupération dans le menu.
- Sources : https://bmwi.bimmerpost.com/forums/showthread/2081153/b-drive-mode ; https://www.autouserguide.com/bmw/2025-bmw-ix-transmission-user-guide/ ; https://www.auto-data.net/en/bmw-i4-g26-lci-facelift-2024-83.9-kwh-340hp-edrive40-51922

### BMW i5 eDrive40 : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : B | frein moteur renforcé | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://bmwi.bimmerpost.com/forums/showthread/2081153/b-drive-mode ; https://www.autouserguide.com/bmw/2025-bmw-ix-transmission-user-guide/ ; https://evguide.uk/guides/charge-port-location-guide ; https://www.encycarpedia.com/fr/bmw/23-i5-edrive40-berline

### Mercedes-Benz CLA 250+ : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette : tirer, plus de récupération | de D à D− | conforme | conforme |
| Palette : pousser, moins de récupération | de D à D+ | conforme | conforme |
| Palette : appuyer, D Auto | D Auto | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : emplacement de la prise.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://media.mercedes-benz.ch/download/14c5191a-9aab-4d5e-9b47-6a665a602359/250313-pi-mercedes-benz-cla-eng.pdf ; https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-cla-sedan-c174-cla-250-85-kwh-272hp-eq-technology-53915

### Mercedes-Benz EQE 350+ : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : plus de récupération | de D à D− | conforme | conforme |
| Palette droite : moins de récupération | de D à D+ | conforme | conforme |
| Palettes : D Auto | D Auto | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://media.mbusa.com/releases/the-eqe-the-new-business-avant-garde ; https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-eqe-v295-eqe-350-105-kwh-292hp-51773

### Toyota bZ4X : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Récupération renforcée | commande active, rappelée au compteur | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération, batterie : capacité brute.
- Cherché sans source suffisante, ou pas encore fait : modes ECO et neige.
- Sources : https://assets.sia.toyota.com/publications/en/om-s/OM24V6QRG/pdf/OM24V6QRG.pdf ; https://www.toyota.com/bz4x/2023/faq/ ; https://www.auto-data.net/en/toyota-bz4x-facelift-2025-73-kwh-224hp-bev-54888

### Lexus RZ 450e : partiellement implémenté

94 lignes, 94 conformes sur ordinateur, 94 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : plus de récupération | du niveau 2 au niveau 3 | conforme | conforme |
| Palette droite : moins de récupération | du niveau 2 au niveau 1 | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : emplacement de la prise, force de récupération, batterie : capacité brute.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://assets.sia.toyota.com/publications/en/om-s/OM46110U/pdf/OM46110U.pdf ; https://www.auto-data.net/en/lexus-rz-450e-71.4-kwh-313hp-direct4-45703

### Tesla Model 3 : partiellement implémenté

92 lignes, 92 conformes sur ordinateur, 92 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération, arrêt complet au lever de pied.
- Cherché sans source suffisante, ou pas encore fait : sélecteur sur l’écran tactile : ici, celui du simulateur, clignotants par touches au volant.
- Sources : https://www.tesla.com/ownersmanual/model3/en_nl/GUID-E9B387D7-AFEF-4AAF-8685-4FE71E09287D.html ; https://www.tesla.com/ownersmanual/model3/en_nl/GUID-BEE08D47-0CE0-4BDD-83F2-9854FB3D578F.html ; https://www.tesla.com/ownersmanual/model3/en_hk/GUID-4F680094-175E-44C3-8801-4965887055BE.html ; https://www.auto-data.net/en/tesla-model-3-highland-facelift-2023-long-range-79-kwh-320hp-52933

### Tesla Model Y : partiellement implémenté

92 lignes, 92 conformes sur ordinateur, 92 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération, arrêt complet au lever de pied.
- Cherché sans source suffisante, ou pas encore fait : sélecteur sur l’écran tactile : ici, celui du simulateur.
- Sources : https://www.tesla.com/ownersmanual/modely/en_ca/GUID-E9B387D7-AFEF-4AAF-8685-4FE71E09287D.html ; https://www.tesla.com/ownersmanual/modely/en_nz/GUID-BEE08D47-0CE0-4BDD-83F2-9854FB3D578F.html ; https://www.auto-data.net/en/tesla-model-y-juniper-facelift-2025-long-range-79-kwh-299hp-53838

### Volkswagen ID.7 Pro : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : B | frein moteur renforcé | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération, positions du sélecteur, d’après la notice de l’ID.4.
- Cherché sans source suffisante, ou pas encore fait : sélecteur à la colonne de direction : ici, celui du simulateur, récupération automatique en D.
- Sources : https://www.vw.com/en/owners-and-services/about-my-vehicle/quick-start-guides.html/__app/2026/id-4/gear-selection.app ; https://www.volkswagen-newsroom.com/en/the-volkswagen-id7-17897/id7-drive-efficiency-and-dynamics-17900 ; https://evkx.net/models/volkswagen/id.7/id.7_pro_my2024/

### Hyundai IONIQ 6 : partiellement implémenté

94 lignes, 94 conformes sur ordinateur, 94 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : plus de récupération | du niveau 3 à i-Pedal | conforme | conforme |
| Palette droite : moins de récupération | du niveau 1 au niveau 0 | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : force de récupération, batterie : capacité brute.
- Cherché sans source suffisante, ou pas encore fait : sélecteur à la colonne de direction : ici, celui du simulateur, récupération automatique.
- Sources : https://www.carexpert.com.au/car-reviews/2023-hyundai-ioniq-6-review ; https://www.cars.com/articles/6-quirks-of-the-2024-hyundai-ioniq-6-478426 ; https://electrek.co/2023/04/02/hyundai-ioniq-6-first-drive-affordable-high-tech-ev/ ; https://www.hyundai.com/content/dam/hyundai/au/en/documents/IONIQ6-CE-Emergency-Response-Guide-AUS0223.pdf ; https://www.auto-data.net/en/hyundai-ioniq-6-longrange-77.4-kwh-229hp-bev-46599

### BMW 320d : partiellement implémenté

94 lignes, 94 conformes sur ordinateur, 94 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://www.press.bmwgroup.com/canada/article/attachment/T0391113EN/550340 ; https://www.auto-data.net/en/bmw-3-series-sedan-g20-lci-facelift-2022-320d-190hp-mild-hybrid-steptronic-45820

### BMW 520d : partiellement implémenté

92 lignes, 92 conformes sur ordinateur, 92 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, positions du sélecteur.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.auto-data.net/en/bmw-5-series-sedan-g60-520d-197hp-mild-hybrid-steptronic-48717

### Mercedes-Benz C 220 d : partiellement implémenté

92 lignes, 92 conformes sur ordinateur, 92 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-c-class-w206-c-220d-200hp-eq-boost-9g-tronic-42348

### Mercedes-Benz E 220 d : partiellement implémenté

92 lignes, 92 conformes sur ordinateur, 92 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-e-class-w214-e-220d-197hp-mild-hybrid-9g-tronic-48453

### Mercedes-Benz Classe V 220 d : partiellement implémenté

96 lignes, 96 conformes sur ordinateur, 96 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Siège arrière droit : accès au troisième rang | dossier rabattu, siège relevé | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |
| voiture pleine : montée, siège relevé puis remis, descente | valeur ou effet relu dans le calcul | conforme | conforme |
| portes latérales coulissantes : trajet, trappe, obstacle, passagers | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté et geste du siège relevable, cotes des rangs, course, durée et poignées des portes coulissantes, porte gauche arrêtée à mi-course quand la trappe est ouverte, côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant, portes coulissantes motorisées et vitres descendantes des portes coulissantes sur cette version précise : la notice décrit la motorisation, présente selon l’équipement.
- Sources : https://www.whatcar.com/mercedes-benz/v-class/mpv/20-v220d-premium-mpv-5dr-diesel-g-tronic-euro-6-ss-8-seat-long-163-ps/version ; https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-v-class-long-v447-facelift-2024-v-220d-163hp-9g-tronic-54362 ; https://manualslib.com/manual/1549567/Mercedes-Benz-V-Class.html?page=85 ; https://moba.i.mercedes-benz.com/baix/vans/447.7_audio10_2023_a/en_GB/page/ID_8871339dd9802389ac190d2b4a82d988-ae3b42c8d9802389ac190d2b2f052356-en-GB.html

### Toyota Proace Verso : partiellement implémenté

98 lignes, 98 conformes sur ordinateur, 98 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Siège arrière droit : accès au troisième rang | dossier rabattu, siège relevé | conforme | conforme |
| Sélecteur : M | mode manuel : un rapport est tenu | conforme | conforme |
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |
| voiture pleine : montée, siège relevé puis remis, descente | valeur ou effet relu dans le calcul | conforme | conforme |
| portes latérales coulissantes : trajet, trappe, obstacle, passagers | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté du siège relevable, cotes des rangs, course, durée et poignées des portes coulissantes, côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : portes coulissantes motorisées et vitres descendantes des portes coulissantes, présentes selon la version.
- Sources : https://www.toyota.fr/vehicules-neufs/proace-verso/finitions-et-motorisations ; https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/ad4da4a2-1a3b-4cd1-82f5-3b8e5fc512dc/pdf/en_gb/6d605cc0_4353_4a72_9899_197197efb4e4.pdf ; https://www.auto-data.net/en/toyota-proace-verso-ii-lwb-2.0-d-4d-144hp-automatic-47307

### Audi A6 2.0 TDI : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : S | programme S | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, position S, d’après un essai de la même boîte.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.automobile.at/magazin/754667 ; https://www.audi.com/en/the-new-audi-a6-avant-business-class-meets-sports-elite-16487/fuel-efficient-and-high-performance-mhev-plus-technology-16495 ; https://www.auto-data.net/en/audi-a6-limousine-c9-2.0-tdi-204hp-mild-hybrid-plus-s-tronic-54162

### Volkswagen Passat 2.0 TDI : partiellement implémenté

94 lignes, 94 conformes sur ordinateur, 94 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : position S, sélecteur à la colonne de direction : ici, celui du simulateur.
- Sources : https://www.topgear.com/car-reviews/volkswagen/passat/driving ; https://volkswagen-newsroom.com/en/publications/more/the-all-new-passat-2665/download ; https://www.auto-data.net/en/volkswagen-passat-variant-b9-2.0-tdi-150hp-dsg-50499

### Skoda Superb 2.0 TDI : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : S | programme S | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant : citées seulement pour la génération précédente, sélecteur à la colonne de direction : ici, celui du simulateur.
- Sources : https://www.skoda-storyboard.com/en/models/superb/practical-and-ergonomic-why-the-gear-selector-is-being-repositioned/ ; https://www.auto-data.net/en/skoda-superb-iv-2.0-tdi-150hp-dsg-51302

### Peugeot 508 BlueHDi 130 : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : M | mode manuel : un rapport est tenu | conforme | conforme |
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, positions R, N et M.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://www.autojm.fr/pdf/notices/PEUGEOT/508-2023.pdf ; https://www.auto-selection.com/fiche-technique/peugeot/508/2023/bluehdi-130ch-ss-allure-eat8-2758567 ; https://www.auto-data.net/en/peugeot-508-ii-phase-ii-2023-1.5-bluehdi-130hp-eat8-47829

### Toyota Prius hybride : partiellement implémenté

97 lignes, 97 conformes sur ordinateur, 97 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : B | frein moteur renforcé | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| Prise de recharge | prise ouverte, à part de la trappe à carburant | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| roule à l’électricité à 90 km/h, puis au moteur batterie vide | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, emplacement de la prise, batterie : capacité brute.
- Cherché sans source suffisante, ou pas encore fait : choix des modes de conduite.
- Sources : https://assets.sia.toyota.com/publications/en/om-s/OM23W3QRG/pdf/OM23W3QRG.pdf ; https://www.auto-data.net/en/toyota-prius-v-xw60-2.0-223hp-plug-in-hybrid-e-cvt-48352

### Toyota Camry hybride : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : S | plages S1 à S6 | conforme | conforme |
| Levier : plage inférieure | en S, de S4 à S3 | conforme | conforme |
| Levier : plage supérieure | en S, de S4 à S5 | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/af638848-ce5b-4297-ad01-ed0635eba8d1/pdf/en_gb/c195bcf8_39f9_49af_a893_11b5ed5e4ec9.pdf ; https://www.auto-data.net/en/toyota-camry-viii-xv70-facelift-2020-2.5-218hp-hybrid-e-cvt-46721

### Toyota RAV4 hybride : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : S | plages S1 à S6 | conforme | conforme |
| Levier : plage inférieure | en S, de S4 à S3 | conforme | conforme |
| Levier : plage supérieure | en S, de S4 à S5 | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : mode électrique et mode piste.
- Sources : https://assets.sia.toyota.com/publications/en/om-s/OM24V1QRG/pdf/OM24V1QRG.pdf ; https://www.auto-data.net/en/toyota-rav4-v-facelift-2021-2.5-218hp-full-hybrid-ecvt-51416

### Lexus ES 300h : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : S | plages S1 à S6 | conforme | conforme |
| Palette gauche : plage inférieure | en S, de S4 à S3 | conforme | conforme |
| Palette droite : plage supérieure | en S, de S4 à S5 | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://www.autouserguide.com/lexus/2023-lexus-es-300h-hybrid-transmission-user-guide/ ; https://www.auto-data.net/en/lexus-es-vii-xz10-300h-218hp-hybrid-e-cvt-33046

### Lexus NX 350h : partiellement implémenté

95 lignes, 95 conformes sur ordinateur, 95 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : S | plages S1 à S6 | conforme | conforme |
| Palette gauche : plage inférieure | en S, de S4 à S3 | conforme | conforme |
| Palette droite : plage supérieure | en S, de S4 à S5 | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://assets.sia.toyota.com/publications/en/om-s/OM78634U/pdf/OM78634U.pdf ; https://www.auto-data.net/en/lexus-nx-ii-az20-350h-244hp-hybrid-e-cvt-44648

### BMW 330e : partiellement implémenté

98 lignes, 98 conformes sur ordinateur, 98 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| Prise de recharge | prise ouverte, à part de la trappe à carburant | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| roule à l’électricité à 90 km/h, puis au moteur batterie vide | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, prise : avant ou arrière.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://www.press.bmwgroup.com/canada/article/attachment/T0391113EN/550340 ; https://www.manualslib.com/manual/3911675/Bmw-320e.html ; https://www.auto-data.net/en/bmw-3-series-sedan-g20-lci-facelift-2022-330e-292hp-plug-in-hybrid-steptronic-51864

### BMW 530e : partiellement implémenté

96 lignes, 96 conformes sur ordinateur, 96 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| Prise de recharge | prise ouverte, à part de la trappe à carburant | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |
| roule à l’électricité à 90 km/h, puis au moteur batterie vide | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, emplacement de la prise, positions du sélecteur.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.bmw.co.uk/en/all-models/5-series/saloon/bmw-5-series-saloon-phev-technical-data.html/bmw-530e-m-sport-pro-saloon/steptronic-transmission-with-gearshift-paddles.bmw ; https://www.auto-data.net/en/bmw-5-series-sedan-g60-530e-299hp-plug-in-hybrid-steptronic-49722

### Mercedes-Benz C 300 e : partiellement implémenté

96 lignes, 96 conformes sur ordinateur, 96 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| Prise de recharge | prise ouverte, à part de la trappe à carburant | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |
| roule à l’électricité à 90 km/h, puis au moteur batterie vide | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, emplacement de la prise.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-c-class-w206-c-300e-313hp-plug-in-hybrid-9g-tronic-44914

### Mercedes-Benz E 300 e : partiellement implémenté

96 lignes, 96 conformes sur ordinateur, 96 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| Prise de recharge | prise ouverte, à part de la trappe à carburant | conforme | conforme |
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| aucune palette affichée sans source | valeur ou effet relu dans le calcul | conforme | conforme |
| roule à l’électricité à 90 km/h, puis au moteur batterie vide | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, emplacement de la prise, batterie utilisable.
- Cherché sans source suffisante, ou pas encore fait : palettes au volant.
- Sources : https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever ; https://www.auto-data.net/en/mercedes-benz-e-class-w214-e-300e-313hp-plug-in-hybrid-9g-tronic-48462

### Dacia Jogger Eco-G 120 : partiellement implémenté

103 lignes, 103 conformes sur ordinateur, 103 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Siège arrière droit : accès au troisième rang | dossier rabattu, siège relevé | conforme | conforme |
| Troisième rang : rabattre ou relever | dossiers du troisième rang à plat | conforme | conforme |
| Sélecteur : 1 | rapport 1 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 2 | rapport 2 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 3 | rapport 3 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 4 | rapport 4 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 5 | rapport 5 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 6 | rapport 6 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Pédale d’embrayage | la pédale s’enfonce, le moteur est débrayé | conforme | conforme |
| Choix du carburant : essence ou GPL | le moteur revient à l’essence | conforme | conforme |
| Faire le plein de GPL | le réservoir de GPL remonte, à part de l’essence | conforme | conforme |
| Faire le plein | l’essence remonte, contact coupé, un seul pistolet à la fois | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |
| voiture pleine : montée, siège relevé puis remis, descente | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : cotes des rangs, côté de la trappe, place de la commande de GPL et du second orifice, dessin de la grille.
- Cherché sans source suffisante, ou pas encore fait : boîte automatique, qui existe sur une autre version : https://www.auto-data.net/en/dacia-jogger-facelift-2025-1.2-eco-g-120-114-122hp-lpg-edc-7-seat-56037.
- Sources : https://www.user-manual.dacia.com/ru/node/3141 ; https://www.user-manual.dacia.com/ja/node/3126 ; https://www.user-manual.dacia.com/ka/node/2439 ; https://www.auto-data.net/en/dacia-jogger-facelift-2025-1.2-eco-g-120-114-122hp-lpg-7-seat-56035

### Dacia Bigster Eco-G 140 : partiellement implémenté

99 lignes, 99 conformes sur ordinateur, 99 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Sélecteur : 1 | rapport 1 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 2 | rapport 2 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 3 | rapport 3 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 4 | rapport 4 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 5 | rapport 5 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Sélecteur : 6 | rapport 6 engagé, embrayage enfoncé par le simulateur | conforme | conforme |
| Pédale d’embrayage | la pédale s’enfonce, le moteur est débrayé | conforme | conforme |
| Choix du carburant : essence ou GPL | le moteur revient à l’essence | conforme | conforme |
| Faire le plein de GPL | le réservoir de GPL remonte, à part de l’essence | conforme | conforme |
| Faire le plein | l’essence remonte, contact coupé, un seul pistolet à la fois | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, place de la commande de GPL et du second orifice, dessin de la grille.
- Cherché sans source suffisante, ou pas encore fait : rien de relevé, hors planche de bord.
- Sources : https://www.user-manual.dacia.com/ja/node/3875 ; https://www.user-manual.dacia.com/sr/node/3934 ; https://www.user-manual.dacia.com/ru/node/3876 ; https://www.auto-data.net/en/dacia-bigster-1.2-tce-eco-g-140hp-mild-hybrid-lpg-53508

### Porsche Cayenne Coupé Electric : partiellement implémenté

96 lignes, 96 conformes sur ordinateur, 96 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Brancher la recharge | la batterie se charge, contact coupé | conforme | conforme |
| Écran, page vehicule : Récupération | valeur ou effet relu dans le calcul | conforme | conforme |
| Écran, page vehicule : Récupération | valeur ou effet relu dans le calcul | conforme | conforme |
| Écran, page vehicule : Récupération | valeur ou effet relu dans le calcul | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : positions du sélecteur, batterie utilisable, d’après un essai du Cayenne Turbo Electric.
- Cherché sans source suffisante, ou pas encore fait : seconde prise, à droite, pour le courant alternatif seulement, modes de conduite, sélecteur à droite du volant : ici, celui du simulateur.
- Sources : https://newsroom.porsche.com/dam/jcr:32d35762-fd67-415e-88da-ef4d66422c8b/PAG_Cayenne_Electric%20and%20Cayenne%20Coup%C3%A9%20Electric_EN_V05-ld.pdf.PDF ; https://ask.porsche.com/us/en-US/charging-flap-cayenne-electric/ ; https://www.topgear.com/car-reviews/porsche/cayenne-electric

### Bugatti Chiron : partiellement implémenté

90 lignes, 90 conformes sur ordinateur, 90 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, positions du sélecteur.
- Cherché sans source suffisante, ou pas encore fait : molette des modes de conduite au volant.
- Sources : https://www.auto-data.net/en/bugatti-chiron-8.0-w16-1500hp-awd-dsg-23587 ; https://practicalmotoring.com.au/car-reviews/2018-bugatti-chiron-review/ ; https://www.thedrive.com/new-cars/41031/2021-bugatti-chiron-pur-sport-first-drive-review-the-absolute-pinnacle-of-internal-combustion.md

### Koenigsegg Jesko Absolut : partiellement implémenté

93 lignes, 93 conformes sur ordinateur, 93 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Levier : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Levier : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Levier : second cran, meilleur rapport | saute plusieurs rapports d’un coup | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, positions du sélecteur, trois touches à la place du levier à deux crans.
- Cherché sans source suffisante, ou pas encore fait : second cran des palettes au volant, modes de conduite.
- Sources : https://www.koenigsegg.com/technical-specifications-jesko-absolut ; https://www.koenigsegg.com/lst ; https://news.cision.com/koenigsegg/r/all-new-koenigsegg-jesko-announced-at-geneva-2019,c3630153 ; https://www.topgear.com/car-reviews/koenigsegg/jesko/driving

### Hennessey Venom F5 : partiellement implémenté

90 lignes, 90 conformes sur ordinateur, 90 sur téléphone. Ci-dessous, celles qui lui sont propres ; les autres sont les commandes communes, touchées une par une sur ce modèle.

| Équipement ou mesure | Conséquence attendue | Ordinateur | Téléphone |
|---|---|---|---|
| Palette gauche : rapport inférieur | tient un rapport plus court | conforme | conforme |
| Palette droite : rapport supérieur | tient un rapport plus long | conforme | conforme |
| Faire le plein | le niveau remonte, contact coupé | conforme | conforme |
| positions du sélecteur | valeur ou effet relu dans le calcul | conforme | conforme |
| réservoir et batterie du modèle | valeur ou effet relu dans le calcul | conforme | conforme |
| trappe et prise du bon côté | valeur ou effet relu dans le calcul | conforme | conforme |
| effet mesuré sur la route au lever de pied | valeur ou effet relu dans le calcul | conforme | conforme |
| places réellement présentes | valeur ou effet relu dans le calcul | conforme | conforme |

- Estimé : côté de la trappe, positions du sélecteur, contenance du réservoir.
- Cherché sans source suffisante, ou pas encore fait : cinq modes de conduite : Sport, Wet, Drag, Track et F5.
- Sources : https://www.hennesseyspecialvehicles.com/venom-f5/full-specifications/ ; https://www.topgear.com/car-reviews/venom-f5/first-drive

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

## Modes de conduite (29/12/2026)

Bouton « Mode de conduite » dans les réglages de l'écran, présent seulement si une page lue cite les modes du modèle. Effets vérifiés par mesure : réponse de l'accélérateur, consommation de la climatisation, passage tardif des rapports, texte au compteur, retour au mode de départ à la coupure du contact. L'ampleur des effets est estimée.

| Modèle | Modes repris | Contrôle |
|---|---|---|
| Toyota Corolla, Toyota Prius, Toyota RAV4, Lexus ES 300h, Hyundai Ioniq 6, Peugeot 508 | ECO, Normal, Sport | conforme |
| Toyota bZ4X, Dacia Jogger, Dacia Bigster | ECO, Normal | conforme |
| Volkswagen Passat | Eco, Comfort, Sport | conforme |
| Skoda Superb | Eco, Comfort, Normal, Sport (notice de la génération précédente) | conforme |
| Audi A6 | Efficiency, Comfort, Balanced, Dynamic | conforme |
| BMW i4 | Efficient, Personal, Sport | conforme |
| Porsche Cayenne | Normal, Sport Plus | conforme |

Contrôle fait sur les 14 modèles au format ordinateur, et au format téléphone pour la Corolla et la Cayenne. Modes cités par les notices mais pas repris : neige, tout-terrain, électrique forcé et individuel. Sans source suffisante, le bouton est absent des 22 autres modèles. Les lignes « pas encore fait » des fiches ci-dessus, pour ces 14 modèles, valent pour les modes non repris seulement.

## Sources

| Source | Usage | Droits |
|---|---|---|
| https://assets.sia.toyota.com/publications/en/om-s/OM24E1QRG/pdf/OM24E1QRG.pdf | Liste des commandes et conditions (frein pour démarrer et quitter P) | Document protégé, consulté seulement : aucun texte ni dessin repris |
| https://www.actiroute.com/reglementation/code-route/regles/feux-de-brouillard/ | Article R416-7, feux de brouillard | Consulté seulement |
