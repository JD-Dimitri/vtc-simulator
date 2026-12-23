# Bilan de bascule

Document de passation : il doit suffire pour reprendre le projet sans les
conversations précédentes.

Mise à jour : 23/12/2026 (Europe/Paris)

| Élément | Valeur |
|---|---|
| Projet | VTC Simulator |
| Dépôt | https://github.com/JD-Dimitri/vtc-simulator |
| Branche | `develop`, créée depuis `main` |
| Commit de départ | `4f95c82` (`main`) |
| Dernier commit | `git log -1 origin/develop` |

## Fonctionnalités réalisées dans le dépôt

- Socle : règles de travail, passation, contrôles automatiques.
- Aucune fonctionnalité applicative.

## Travaux existants hors du dépôt

| Travail | État connu |
|---|---|
| Guide interactif VTC (35 chapitres, 46 fiches) | Annoncé réalisé dans le README ; fichier à fournir |
| Module panneaux (572 panneaux), version HTML autonome | Réalisé ; non versionné |
| Module panneaux, version React + Vite | Commencé sur `feature/code-de-la-route`, branche locale non poussée |
| Simulation 3D | Sources à récupérer |

Ces états sont déclarés ; ils n'ont pas été vérifiés depuis ce dépôt.

## Tests et CI

- Contrôle du socle : `bash scripts/verifier-socle.sh`.
- Résultats CI : https://github.com/JD-Dimitri/vtc-simulator/actions
- Les étapes `frontend` et `backend` de la CI sont ignorées tant que ces
  dossiers n'existent pas ; elles n'ont donc pas encore été éprouvées.

## Travaux restants

1. Intégrer le guide interactif VTC.
2. Pousser `feature/code-de-la-route`, puis l'intégrer à `develop`.
3. Créer l'API Symfony : comptes, progression, base de données.
4. Relier React à l'API.
5. Récupérer et intégrer la simulation 3D.
6. Préparer l'hébergement et la mise en production.

## Blocages

- Guide VTC et sources 3D : fichiers à fournir.
- Symfony : l'environnement utilisé pour le module panneaux n'accède pas aux
  dépôts Composer.

## Décisions attendues

- Droits de réutilisation des images de panneaux (source actuelle :
  passetoncode.fr), ou remplacement par des visuels sous licence libre.
- Licence du projet.
- Hébergement.

## Prochaine action concrète

Ajouter le fichier HTML du guide VTC sur une branche `feature/guide-vtc`.

## Progression

- JP (socle) : 100 % implémenté ; validation par la CI à consulter.
- JPGLOB : 1 étape sur 7 (socle, puis les 6 travaux restants), soit environ 14 %.
