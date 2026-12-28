# Diagnostics et correctifs

## Buste et tête qui tournent comme une roue (28/12/2026)

- **Observé** : un passant tournait sur lui-même au niveau du buste et de la tête.
- **Reproduit** : jusqu'à 177° d'écart mesurés sur le buste avant correction.
- **Cause** : un geste est une rotation ajoutée à la pose animée. La bibliothèque 3D ne réécrit un os que si sa valeur animée a changé. Un os immobile gardait donc le geste précédent, et le suivant s'y ajoutait à chaque image.
- **Correction** : chaque os retrouve sa pose animée avant de recevoir le geste (`simulateur/src/postures.js`, `rendre` et `noter`).
- **Contrôle** : marche, course et pauses, à 60 et 20 images par seconde et en pause.
- **Envoi** : `7a28b68`.

## Passants qui disparaissaient (28/12/2026)

- **Cause** : deux fichiers utilisaient le même compteur interne (`_tp`) pour des usages différents.
- **Correction** : compteur propre à `regards.js`.

## Essai de choc variable (28/12/2026)

- **Observé** : un contrôle de choc échouait parfois, à 73,55 pour un seuil de 74.
- **Cause** : la voiture heurtée était tirée au hasard, donc de masse variable.
- **Correction** : voiture de référence fixe dans le contrôle ; raison écrite dans le fichier de tests. Le seuil n'a pas changé.

## Derniers mètres irréguliers de la route réelle (28/12/2026)

- **Cause** : l'interpolation du tracé manquait d'un point après l'arrivée.
- **Correction** : prolongement en ligne droite du dernier segment. Écart de pas : 0,32 m avant, 0,006 m après.

## Suite complète du 28/12/2026, format téléphone : deux échecs

- **Vue depuis un passant** : le contrôle attendait 400 ms. Sur la machine de GitHub, aucune image n'avait encore été calculée. Il attend maintenant trois images ; les seuils n'ont pas changé.
- **Place 5, « on ne voit pas son propre corps »** : la directive demande de voir ses mains et son téléphone depuis la place d'un passager. Le corps reste donc visible, sauf la tête. Le contrôle vérifie cette règle, ainsi que les autres occupants.

## Passants sur une rue en pente et demi-tours (28/12/2026)

- **Observé** : l'animation est faite pour un sol plat ; à 8 % de pente, un pied entrait dans le sol de 2 à 3 cm et l'autre flottait. Au demi-tour, la personne glissait de côté en pivotant.
- **Correction** : cheville, genou et pied suivent la pente (`vie.js`, `V.incliner`) ; la personne pivote sur place, puis repart.

## Téléphone : panneau de consignes devant la route (28/12/2026)

- **Constat** : pendant la course guidée, le panneau pouvait rester ouvert devant la route en roulant.
- **Cause** : chaque nouvelle étape rouvrait le panneau en entier pendant 3,5 secondes, même en roulant. Le contrôle échouait seulement quand une étape changeait à ce moment-là.
- **Correction** : en roulant, une nouvelle étape reste sur une seule ligne ; un appui l'ouvre. Le contrôle n'a pas changé.

## Mains du conducteur loin du volant (28/12/2026)

- **Observé** : les mains restaient à 20 cm de la jante.
- **Cause** : le bras du personnage mesure 0,41 m ; il en fallait plus de 0,60 m pour atteindre le volant.
- **Correction** : siège avancé de 15 cm, colonne rapprochée de 6 cm, mains posées plus bas. Un contrôle mesure la distance entre chaque main et la jante.

## Commandes visibles mais impossibles à toucher (28/12/2026)

- **Pédales** : cachées par le moyeu du volant ; elles ont été abaissées.
- **Touche « Carte » de l'écran central** : cachée par la jante sur ordinateur ; l'écran a été déplacé vers la droite.
- **Trouvé par** : les clics réels envoyés à l'endroit où la commande apparaît. Un appel direct de la fonction n'aurait rien montré.

## Appui perdu sur un téléphone lent (28/12/2026)

- **Observé** : sur GitHub, le premier appui sur « Démarrer » restait sans effet dans le format téléphone.
- **Cause** : un appui de plus de 0,6 seconde était ignoré, et cette durée était mesurée au moment du traitement. Pendant le chargement, un appui bref dépassait la limite.
- **Correction** : la durée vient de l'heure de l'événement et la limite passe à 3 secondes. Un glissement reste un mouvement du regard. Le contrôle n'a pas changé.

## Contrôle des commandes sur une machine lente (28/12/2026)

- Constat : sur GitHub, cinq commandes de l'ordinateur « introuvables » ou « sans effet », réussies ailleurs.
- Cause retenue : le contrôle attendait 90 ou 140 ms après avoir tourné le regard. Quand aucune image n'est dessinée pendant ce temps, il vise l'ancien regard.
- Correction : attendre deux ou trois images dessinées. Les vérifications n'ont pas changé.

## Image figée dans Paris (28/12/2026)

- Constat : jusqu'à 4 s d'arrêt en roulant, 0,7 s en moyenne par reconstruction du décor.
- Cause : relief, peinture du sol, rues et bâtiments étaient refaits d'un bloc, à chaque nouveau carreau reçu, même lointain.
- Correction : travail découpé en étapes de quelques millisecondes ; un anneau n'est refait que si ses propres carreaux ont changé ; au changement d'origine, l'ancien décor est déplacé puis remplacé pièce par pièce.
- Mesure : 0,13 s au pire, 17 ms pour 95 % des images.

## Virages impossibles en ville (28/12/2026)

- Constat : rayon de 1,8 m quand deux carrefours sont à moins de 15 m ; la voiture sortait de la chaussée.
- Correction : le lissage s'élargit jusqu'à un rayon de 5 m environ ; une rue qui demande plus de 135° d'un coup n'est pas proposée.

## Décor recalculé sans fin (28/12/2026)

- Constat : pendant l'enregistrement d'une séquence à Paris, l'image s'est bloquée. L'horloge de l'enregistrement est arrêtée pendant une image : une boucle sans fin y devient visible. En conduite normale, elle prenait 8 ms par image sans rien produire.
- Cause : entre 90 et 250 m de déplacement, la liste des bâtiments était redemandée à chaque passage, même terminée.
- Correction : la position de la dernière vérification complète est retenue. Contrôle ajouté dans `tests/monde.mjs` : tous les 110 m, le calcul doit s'arrêter.

## Clignotant éteint avant le virage (28/12/2026)

- Constat : deux fautes « Changement de direction sans clignotant » dans une séquence filmée, alors que le clignotant avait été mis.
- Cause : il s'éteignait seul après 12 s. À 30 km/h, ou au feu rouge, le virage n'était pas encore atteint.
- Correction : dans le monde réel, il s'éteint après le virage ou à la main. Les autres parcours ne changent pas. Contrôle ajouté.
- Dans la même séquence, le message était caché par le choix de la rue : il s'affiche maintenant dessous.

## Monde réel : vue coupée à 690 m (28/12/2026)

- Constat : dans la première version du monde réel, le relief et les bâtiments au-delà de 690 m étaient construits mais pas affichés, et le ciel nuageux manquait.
- Cause : le réglage de la fenêtre (`H.taille` dans `habitacle.js`) remettait la distance d'affichage des parcours fictifs après la préparation du décor.
- Correction : le monde réel garde sa propre distance, 26 km, ou 125 km avec la zone de 300 km. Contrôle ajouté dans `tests/monde.mjs`.

## Contrôles GitHub en échec sur `d2f59b4` (28/12/2026)

Trois tâches sur sept ont échoué, pour deux raisons différentes.

- Distance restante de l'itinéraire trop courte, 649 m au lieu de 902 m.
  - Première explication, réelle mais pas la bonne ici (voir `0ec562f` plus bas) : quand la rue où l'on roule était reprise plus loin dans le trajet, le calcul sautait la boucle intermédiaire.
  - Correction : le trajet est lu à partir de son premier morceau (`it.dep`, `itineraire.js`). Contrôle ajouté ; il échoue avec l'ancien code.
- Piéton heurté trouvé à 12,85 m, pour une limite de 12,14 m : voir plus bas, corrigé dans l'envoi suivant.

## Numéro perdu dans une longue rue (28/12/2026)

- Constat : « 12 Rue … » menait parfois au milieu de la rue, sans le numéro.
- Cause : une rue de plus de 1,5 km est rangée en plusieurs groupes. Le numéro était cherché dans un seul.
- Correction : tous les groupes de la rue sont comparés. 120 recherches justes sur 120.

## Essais du monde réel qui échouaient au hasard (28/12/2026)

- Voiture d'essai arrêtée au bout de la route après 2 700 m : le pilote d'essai roule bien plus vite que l'horloge, qui prolonge la route toutes les 0,7 s. L'essai déclenche maintenant cette mise à jour toutes les 0,7 s de conduite. 245 trajets de suite sans arrêt.
- Distance d'un grand trajet qui remonte : la voiture d'essai, partie au hasard à plus de 8 km, rencontrait le bord de la carte fabriquée. Cette carte couvre maintenant 35 km. Les conditions vérifiées n'ont pas changé.

## Piéton heurté : rebond impossible (28/12/2026)

- Constat : sur 40 essais à 32 km/h, le corps s'arrêtait le plus souvent vers 8,7 m, mais parfois à 14,7 m.
- Cause : la correction des longueurs et des articulations, à chaque pas de calcul, créait de la vitesse. Le corps touchait le sol puis remontait à 1,7 m, et avançait plus vite qu'avant.
- Correction dans `corps.js` : sans contact avec la voiture, le sol ralentit l'ensemble du corps et ne peut pas l'accélérer ; le rebond est limité à 0,15 et un corps qui roule est retenu [ESTIMÉ].
- Résultat : 330 essais entre 8,2 et 10,3 m. La limite du contrôle n'a pas changé.

## Contrôles GitHub en échec sur `0ec562f` (28/12/2026)

- Distance restante, encore 649 m au lieu de 902 m : la première correction ne visait pas la bonne cause.
  - Cause : le trajet partait de la place de la voiture connue à l'image précédente. Dans l'essai, la voiture est déplacée de 440 m d'un coup ; sur un ordinateur lent, aucune image ne passait avant le calcul, et le trajet commençait dans une rue déjà quittée. En conduite normale, l'écart ne dépasse pas la distance parcourue pendant une image.
  - Correction : la place de la voiture est relue au début de chaque calcul, et celle de l'arrivée juste après (`lancer` et `appliquer`, `itineraire.js`).
- En cherchant cette cause, un défaut plus grave est apparu : pour une adresse derrière soi, dans la même rue, le trajet calculé faisait le tour du quartier, mais la route tracée ne le suivait pas. Le trajet est maintenant suivi morceau après morceau.
- Deux contrôles ajoutés ; ils échouent avec l'ancien code.
- Hayon du Proace : erreur dans l'essai, pas dans l'application. L'essai précédent roulait et verrouillait la voiture ; un hayon verrouillé refuse à juste titre de s'ouvrir.

## Course entre deux adresses arrêtée avant le client : non expliquée (28/12/2026)

- Constat : une fois, sur téléphone, la voiture d'essai s'est arrêtée à 1 097 m du client et la course n'a pas pu se terminer.
- Recherche : 35 essais de suite sans défaut, dont 16 dans l'ordre complet de la suite. La cause n'est pas trouvée.
- Suite : l'essai garde les mêmes conditions. En cas d'échec, il écrit maintenant l'état de la voiture, le trajet et la route tracée.
