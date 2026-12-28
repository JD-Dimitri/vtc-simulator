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
