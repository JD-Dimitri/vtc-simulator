# Bilan de bascule

Document de passation : il doit suffire pour reprendre le projet sans les conversations précédentes.

Mise à jour : 23/12/2026 (Europe/Paris)

| Élément | Valeur |
|---|---|
| Projet | VTC Simulator |
| Dépôt | https://github.com/JD-Dimitri/vtc-simulator |
| Branche | `develop` |
| Dernier commit | `git log -1 origin/develop` |
| Application | `simulateur/` (voir `simulateur/README.md`) |

## Fonctionnalités réunies dans une seule application

- Parcours VTC : 46 fiches en trois étapes, cases « Compris », schémas pas à pas, exercices expliqués,
  notes, révisions, recherche, cartes mémoire, reprise de la progression du guide autonome.
- Sécurité routière : 124 panneaux dessinés, entraînement, 14 situations de conduite, examen blanc,
  révision des erreurs.
- Préparation des 7 épreuves, examen théorique, examen pratique, carte professionnelle.
- Neuf ateliers de calcul et huit calculateurs.
- Conduite 3D : course guidée, conduite libre, exposition des panneaux, examen, courses payées.
- Gestion : chiffre d'affaires, marge, résultat et trésorerie séparés.
- Export et import de toute la progression ; thèmes sombre et clair ; ordinateur et téléphone.

## Corrections de réalisme du 23/12/2026

- Panneaux redessinés d'après les modèles officiels ; codes B21 et B44 rétablis ; voies express en bleu.
- Sanction d'absence de réservation : 3 ans et 45 000 € depuis le 27/06/2026 (service-public.gouv.fr, F31027).
- Panneaux contradictoires avec le décor retirés de la route ; limite cohérente dès le départ.
- Relief de montagne progressif ; dos des panneaux à leur vraie forme.
- Graphique du CA : la commission n'est plus déduite à tort ; charges fixes sans double compte.

## Hors du dépôt public

- Les 572 images de l'ancien module panneaux : droits de redistribution non établis.
- Les extraits de cours de tiers et le sommaire du centre de formation : `simulateur/prive/`, ignoré par Git.

## Tests et CI

- `bash scripts/verifier-socle.sh`
- Dans `simulateur/` : `npm run lint`, `npm test` (6), `npm run build`, `npm run test:navigateur` (260 contrôles).
- Exécutés localement sous Chromium, formats 1366 × 768 et 390 × 844. Pas encore essayé sur un vrai téléphone.
- CI : https://github.com/JD-Dimitri/vtc-simulator/actions

## Travaux restants

1. Monde 3D vivant : vues depuis chaque siège, personnages, animaux, vent, véhicules de service, police.
2. Mode « Simulation fantaisiste, à ne pas reproduire ».
3. Tronçons réels d'autoroute, à documenter avant de les annoncer comme réels.
4. Fiches incomplètes : T3P 9 et 11, VTC 9, Route 7 et 8, régimes sociaux.
5. Pictogrammes du tableau de bord à contrôler sur la norme ISO 2575.
6. Durées et coefficients d'examen à vérifier sur l'arrêté du 6 avril 2017 en vigueur.
7. API Symfony, comptes, base de données ; portage React ; hébergement.

## Décisions attendues

- Images de panneaux : droits, ou abandon des images d'origine.
- Modèles 3D de voitures de marque : ressources sous licence à fournir ou à choisir.
- Architecture : garder l'application autonome ou la porter en React.
- Licence du projet ; hébergement.

## Prochaine action concrète

Lot 1 du monde 3D : vues depuis chaque siège, puis personnages animés.

## Progression

- JP (application unifiée) : 100 % implémentée et testée localement ; essai sur téléphone réel à faire.
- JPGLOB : environ 45 % (application autonome faite ; monde vivant, serveur, comptes et mise en ligne à faire).
