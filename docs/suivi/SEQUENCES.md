# Séquences filmées, une par véhicule

Mise à jour : 29/12/2026. Produites par `node scripts/sequence.mjs <modèle> <dossier>` (dossier `simulateur`, après `npm run build`, avec ffmpeg). Les vidéos ne sont pas dans le dépôt : elles ont été remises au propriétaire.

Chaque séquence suit le même ordre : entrée et démarrage, commandes, écrans et instruments, conduite et freinage, changement de place, ouvrants, arrêt du véhicule. Chaque geste est un vrai clic à l’endroit de la commande, ou une vraie touche du clavier pour les pédales ; son effet est relu dans l’état du véhicule avant de passer au suivant. La vidéo est continue, sans coupe, et un geste sans effet y serait écrit.

**Limites.** L’horloge de l’enregistrement avance image par image : la vidéo ne prouve pas la fluidité sur un appareil donné. Une séquence montre une trentaine de gestes, pas toutes les commandes : celles-ci sont dans `MATRICE_VEHICULES.md`. Les carrosseries et intérieurs restent approximatifs.

36 véhicules sur 36.

| Véhicule | Gestes avec leur effet | Geste propre au modèle, en roulant | Durée |
|---|---|---|---|
| BMW 320d | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 68 s |
| BMW 330e | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 68 s |
| BMW 520d | 30 sur 30 | aucun | 67 s |
| BMW 530e | 30 sur 30 | aucun | 66 s |
| Audi A6 2.0 TDI | 31 sur 31 | sélecteur sur S (programme S) | 68 s |
| Dacia Bigster Eco-G 140 | 32 sur 32 | sélecteur sur 2 (deuxième engagée) | 69 s |
| Toyota bZ4X | 31 sur 31 | Récupération renforcée (récupération renforcée active) | 67 s |
| Mercedes-Benz C 220 d | 30 sur 30 | aucun | 67 s |
| Mercedes-Benz C 300 e | 30 sur 30 | aucun | 66 s |
| Toyota Camry hybride | 31 sur 31 | sélecteur sur S (position S, plages) | 69 s |
| Porsche Cayenne Coupé Electric | 30 sur 30 | aucun | 65 s |
| Bugatti Chiron | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 65 s |
| Mercedes-Benz CLA 250+ | 31 sur 31 | Palette : tirer, plus de récupération (un cran de récupération en plus) | 67 s |
| Toyota Corolla hybride | 31 sur 31 | sélecteur sur B (position B, frein moteur renforcé) | 70 s |
| Mercedes-Benz E 220 d | 30 sur 30 | aucun | 67 s |
| Mercedes-Benz E 300 e | 30 sur 30 | aucun | 66 s |
| Mercedes-Benz EQE 350+ | 31 sur 31 | Palette gauche : plus de récupération (un cran de récupération en plus) | 67 s |
| Lexus ES 300h | 31 sur 31 | sélecteur sur S (position S, plages) | 70 s |
| BMW i4 eDrive40 | 31 sur 31 | sélecteur sur B (position B, frein moteur renforcé) | 67 s |
| BMW i5 eDrive40 | 31 sur 31 | sélecteur sur B (position B, frein moteur renforcé) | 67 s |
| Volkswagen ID.7 Pro | 31 sur 31 | sélecteur sur B (position B, frein moteur renforcé) | 67 s |
| Hyundai IONIQ 6 | 31 sur 31 | Palette gauche : plus de récupération (un cran de récupération en plus) | 68 s |
| Koenigsegg Jesko Absolut | 31 sur 31 | Palette droite : rapport supérieur (rapport plus long tenu) | 66 s |
| Dacia Jogger Eco-G 120 | 32 sur 32 | sélecteur sur 2 (deuxième engagée) | 70 s |
| Tesla Model 3 | 30 sur 30 | aucun | 65 s |
| Tesla Model Y | 30 sur 30 | aucun | 65 s |
| Lexus NX 350h | 31 sur 31 | sélecteur sur S (position S, plages) | 70 s |
| Peugeot 508 BlueHDi 130 | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 71 s |
| Volkswagen Passat 2.0 TDI | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 69 s |
| Toyota Prius hybride | 31 sur 31 | sélecteur sur B (position B, frein moteur renforcé) | 68 s |
| Toyota Proace Verso | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 73 s |
| Toyota RAV4 hybride | 31 sur 31 | sélecteur sur S (position S, plages) | 69 s |
| Lexus RZ 450e | 31 sur 31 | Palette gauche : plus de récupération (un cran de récupération en plus) | 67 s |
| Skoda Superb 2.0 TDI | 31 sur 31 | sélecteur sur S (programme S) | 69 s |
| Mercedes-Benz Classe V 220 d | 30 sur 30 | aucun | 72 s |
| Hennessey Venom F5 | 31 sur 31 | Palette gauche : rapport inférieur (rapport plus court tenu) | 66 s |

Koenigsegg Jesko Absolut : à la première prise, la palette gauche n’avait pas d’effet. À 45 km/h la voiture est encore en première, donc descendre un rapport est refusé à juste titre. La séquence montre depuis la palette de droite.
