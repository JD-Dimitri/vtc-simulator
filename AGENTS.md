# AGENTS.md — Règles de travail du dépôt

À lire avant toute intervention, par toute personne ou tout assistant.
Le contenu pédagogique et les objectifs sont décrits dans `README.md` ;
l'avancement dans `BILAN_BASCULE_HORS_LIMITE.md`.

## Source de vérité

GitHub fait foi pour le code. Une copie locale ou une archive ne doit jamais
être supposée à jour.

## Avant chaque intervention

1. Vérifier le dépôt distant, la branche active et `git status`.
2. Exécuter `git fetch` et vérifier les divergences.
3. Lire ce fichier, puis `BILAN_BASCULE_HORS_LIMITE.md`.
4. Consulter les derniers résultats de GitHub Actions.
5. Comparer les versions existantes avant de modifier ; ne pas refaire
   une fonctionnalité déjà réalisée.

## Après chaque modification cohérente

1. Relire les différences.
2. Exécuter `bash scripts/verifier-socle.sh` et les tests du module touché.
3. Actualiser `BILAN_BASCULE_HORS_LIMITE.md`.
4. Committer et pousser selon les autorisations accordées.
5. Vérifier le commit distant et le résultat de la CI.

## Branches

- `main` : versions validées.
- `develop` : intégration.
- `feature/<sujet>` : travaux isolés, créés depuis `develop`.

## Accord explicite du propriétaire obligatoire

- fusion dans `main` ;
- déploiement ou migration en production ;
- suppression de données, de branches ou de dépôts ;
- force push ou réécriture de l'historique ;
- modification de secrets ;
- toute autre opération destructive.

## Architecture retenue

- `simulateur/` : application unique actuelle (cours, panneaux, calculs, conduite 3D, gestion),
  assemblée en un fichier HTML autonome. Toute fonction existante se modifie ici.
- `backend/` : API Symfony (à créer).
- `frontend/` : application React + Vite (à créer ; ne pas y recréer une seconde version des fonctions).
- Base MySQL / MariaDB, comptes utilisateurs, progression enregistrée en base.
- Module panneaux de signalisation : domaine C, Sécurité routière.

## Qualité et contenus

- Ne jamais annoncer un test réussi sans l'avoir exécuté.
- Ne jamais désactiver un test pour rendre la CI verte.
- Distinguer : implémenté, testé, validé, synchronisé, déployé.
- Ne jamais versionner de secret ; documenter les variables dans `.env.example`.
- Le dépôt est public : n'ajouter une image ou un texte tiers qu'après
  vérification de son droit de réutilisation, avec sa source.
- Dater les vérifications réglementaires.
- Historique Git : pas de mention d'assistant, sauf attribution légalement requise.

## Réalisme et cohérence (tous les modules, actuels et futurs)

Un exemple cité dans une demande illustre une règle générale : l'appliquer à tous les cas semblables.

1. Visuel : véhicules, panneaux, marquages, équipements et décors fidèles dans leurs formes, couleurs,
   proportions et positions. Un panneau pédagogique est sans ambiguïté et conforme à son code.
   L'interface garde l'identité de Cockpit School.
2. Fonctionnel : chaque commande a un effet vérifiable ; chaque action a ses conséquences
   (circulation, prise en charge, sécurité, temps, distance, coût). Scène, instruments, explications,
   calculs et corrections restent synchronisés. Ne pas poser sur la route un panneau que le décor contredit.
3. Pédagogique : situations plausibles ; distinguer reconnaître un panneau et décider au volant ;
   expliquer pourquoi une réponse est juste ou fausse. En gestion, indiquer hypothèses, unités et période,
   et ne jamais confondre chiffre d'affaires, marge, résultat et trésorerie.
4. Progression : « parcouru », « Compris » et résultat d'exercice restent séparés. Seule la personne coche
   « Compris ». Aucun score ni aucune partie ne le coche à sa place.
5. Vérification : contrôler chaque scénario de bout en bout, sur ordinateur et téléphone. Déclarer dans
   « Sources et limites » ce qui est simplifié, incomplet ou non simulé.

## Monde 3D

- Suivi des lots, des approximations et des décisions : `docs/FEUILLE_DE_ROUTE_3D.md`.
- Une commande sans effet est signalée comme non fonctionnelle ; elle ne doit pas sembler utilisable.
- Données d'élève : droits de `docs/COMPTES_ET_ACCES.md`, appliqués côté serveur, jamais par simple masquage.
- Pas de `alert` ni de `confirm` du navigateur : ils sont bloqués dans certains aperçus de téléphone.
- Position : une seule source, `simulateur/src/geo.js`. Aucun écran ne recalcule la sienne.
- Annoncer comme réel seulement ce qui est documenté (route, tronçon, procédure, sanction, performance).
- Vraies marques de voitures : autorisées par le propriétaire le 28/12/2026. Écrire les noms en toutes lettres, construire la carrosserie
  d'après des dimensions publiées et citées (`simulateur/src/donnees/marques.js`), et afficher « modèle approximatif ». Toujours sans logo,
  sans fichier de constructeur et sans copie de modèle 3D dont la licence ne permet pas la publication.
- Le mode fantaisiste ne valide aucune compétence du parcours VTC.
- Police et alcool : montrer risques et conséquences, jamais comment éviter un contrôle.
