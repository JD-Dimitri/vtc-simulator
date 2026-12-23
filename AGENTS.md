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

- `backend/` : API Symfony.
- `frontend/` : application React + Vite.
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
