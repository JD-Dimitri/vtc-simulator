# vtc-simulator
Plateforme pédagogique interactive pour préparer l’examen VTC : cours expliqués, schémas animés, quiz corrigés, calculateurs de gestion et suivi de progression. Un projet évolutif pour comprendre, pratiquer et mémoriser.

# VTC Simulator

Une plateforme pédagogique interactive pour comprendre les cours VTC,
préparer l’examen et s’entraîner à des situations professionnelles.

Le projet associe explications progressives, schémas animés,
exercices corrigés et simulations de gestion.

## Objectif pédagogique

Comprendre les mécanismes avant de mémoriser les réponses.

Chaque notion doit permettre de :

- comprendre son utilité ;
- suivre un raisonnement étape par étape ;
- l’appliquer à un exemple concret ;
- identifier les erreurs fréquentes ;
- vérifier sa compréhension ;
- retrouver les notions à réviser.

## État du projet

Une première version autonome du guide interactif a été réalisée.

Elle organise les thèmes de 35 chapitres en 46 fiches de révision,
jusqu’à la notion de marge et au calcul du prix de vente.

Cette version comprend :

- un sommaire reliant les chapitres aux fiches ;
- des explications et des schémas animés ;
- des quiz avec correction expliquée ;
- neuf ateliers de calcul ;
- des cartes mémoire ;
- un suivi personnel de révision ;
- des notes personnelles ;
- l’export et l’import de la progression ;
- une présentation adaptée aux ordinateurs et aux téléphones.

Le guide est maintenant réuni avec les tests de panneaux, la conduite 3D,
les examens d’entraînement et la gestion dans une seule application :
voir [`simulateur/`](simulateur/README.md).

## Domaines étudiés

### Transport public particulier de personnes — T3P

Voie publique, obligations du conducteur et du véhicule,
assurances, contrôles, TPMR, covoiturage et intermédiaires.

### Réglementation spécifique VTC

Réservation, tarification, véhicule, signalétique, registre,
carte professionnelle et formation continue.

### Sécurité routière

Conduite, vigilance, écoconduite, entretien,
accidents, constat et permis.

### Gestion

Documents comptables, charges, coûts de revient,
agrégats financiers, rentabilité, amortissements,
formes juridiques, fiscalité, régimes sociaux et TVA.

Le parcours actuel se termine par :
**définir la marge et l’utiliser pour calculer un prix de vente**.

## Ateliers de calcul

- Marge et prix de vente.
- Coût d’une mission.
- Méthodes monôme et binôme.
- Seuil de rentabilité et point mort.
- Amortissement linéaire.
- Amortissement variable.
- TVA.
- Écoconduite et consommation.
- Frais de plateforme selon des hypothèses modifiables.

Les hypothèses, unités et formules doivent rester visibles.
Un résultat partiel ne doit pas être présenté comme un revenu net.

## Principes de contenu

- Distinguer les sources, les synthèses et les exercices nouveaux.
- Signaler les informations incomplètes ou incertaines.
- Dater les vérifications réglementaires.
- Identifier les anciennes formulations devenues obsolètes.
- Présenter les exemples fictifs comme tels.
- Ne pas présenter les quiz créés pour le projet comme des questions
  officielles d’examen.

Ce projet est un support personnel de formation.
Il n’est pas une plateforme officielle de la CMA ou d’un organisme
de formation.

## Évolutions prévues

- Compléter les contenus partiellement récupérés.
- Ajouter les prochains chapitres étudiés.
- Intégrer le développement commercial, le français et l’anglais.
- Enrichir les entraînements et les mises en situation.
- Développer progressivement les fonctions du simulateur.

Les fonctionnalités prévues ne sont pas considérées comme réalisées
tant qu’elles ne sont pas implémentées et vérifiées.

## Organisation du développement

La convention proposée est :

- `main` : versions validées ;
- `develop` : intégration des développements ;
- branches dédiées : travaux isolés lorsque nécessaire.

Les règles opérationnelles seront décrites dans `AGENTS.md`.

Avant chaque intervention : vérifier la branche, l’état Git
et les documents de suivi.

Après chaque modification cohérente : vérifier les différences,
effectuer les contrôles adaptés et actualiser la passation.

Les commits et pushes suivent les autorisations accordées
pour ce dépôt. Les fusions dans `main` et les déploiements
nécessitent un accord explicite.

## Licence

La licence du projet reste à définir.
