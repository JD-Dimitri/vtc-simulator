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
