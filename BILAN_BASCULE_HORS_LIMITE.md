# Bilan de bascule

Document de passation : il doit suffire pour reprendre le projet sans les conversations précédentes.

Mise à jour : 25/12/2026 (Europe/Paris)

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
- Sept onglets : Entrée, Histoire de l'automobile, Formation, Examens, Outils, Contact, Connexion ; Administration en pied de page.
- Accueil avec présentation du site ; français, anglais (US), japonais, italien, arabe et ourdou (cours en français).
- Comptes : connexion par mot de passe et code (e-mail ou SMS), réinitialisation, administration limitée au prénom et à l'e-mail.
- Cinq voitures au choix et mode fantaisiste sur circuit fermé.
- Un à quatre passagers visibles à leur place et dans le rétroviseur intérieur ; ils montent côté trottoir, bouclent leur ceinture et descendent à l'arrivée (`simulateur/src/montee.js`).
- Conséquences des chocs : écrasement selon la vitesse, poteaux qui cèdent, carambolage, occupants projetés et retenus, personne heurtée articulée, ralenti à quatre vues (`degats.js`, `corps.js`, `ralenti.js`).
- Collisions physiques (`chocs.js`), police pour arrêt interdit ou accident (`police.js`), ville et région réelles depuis la planète (7 342 villes, Natural Earth).
- Infractions : catalogue sourcé et surveillance dans toutes les conduites (`infractions.js`), interception et refus d'obtempérer (`police.js`).
- Contrôle routier dans l'ordre réel : présentation (force, grade, service, matricule), motif, documents dont ceux du VTC, vérification au fichier, éthylotest, procès-verbal électronique, contestation, rétention du permis. Police en ville, gendarmerie ailleurs.
- Contrôles navigateur : deux tâches en parallèle sur GitHub (variable `ECRAN` : ordinateur ou téléphone).
- Passagers difficiles : premier scénario, au volant ou en texte, trois réactions, bilan.
- Carte professionnelle : cas réel ou cas fictif, puis lancement du parcours.
- Environnements : arbres, herbe, vent, ciel, mer, sept paysages ; planète zoomable en relief (`docs/BLOCS.md`).
- Personnages : gestes d'Hiroshima sur les corps réalistes de Cockpit School.
- Documentation dans Administration : 16 leçons (Coder, Tests) et prompt de cours.
- Téléphone : bandeaux réduits pour laisser la route visible ; croix de fermeture partout.
  Les anciennes adresses et les identifiants de progression sont conservés.
- Examen théorique : une épreuve avec note immédiate, ou les sept avec remise finale ; copie reprise après
  fermeture, copie corrigée conservée.
- Car History : 12 faits sourcés, le reste signalé « à compléter ».
- Préparation des 7 épreuves, examen théorique, examen pratique, carte professionnelle.
- Neuf ateliers de calcul et huit calculateurs.
- Conduite 3D : course guidée, conduite libre, exposition des panneaux, examen, courses payées.
- Monde 3D, lot 1 : regard libre depuis les cinq places, conducteur, client et passants animés.
- Berline, lot 3 bis : équipements interactifs (panneau, clavier, éléments touchés dans la scène) et vue de l'extérieur.
- GPS : position unique partagée, carte annoncée comme fictive, sortie de route signalée.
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
- Dans `serveur/` : `node --test serveur/tests/api.test.mjs` (15 contrôles ; SQLite, et MySQL en CI).
- Dans `simulateur/` : `npm run lint`, `npm test` (9), `npm run build`, `npm run test:navigateur` (669 contrôles).
- Exécutés localement sous Chromium, formats 1366 × 768 et 390 × 844. Pas encore essayé sur un vrai téléphone.
- CI : https://github.com/JD-Dimitri/vtc-simulator/actions

## Travaux restants

1. Monde 3D, lots 2 à 6 : voir `docs/FEUILLE_DE_ROUTE_3D.md`.
2. Personnages sur un vrai téléphone : fluidité à mesurer.
3. Poids du fichier : 7,9 Mo avec les personnages (1,4 Mo sans).
4. Fiches incomplètes : T3P 9 et 11, VTC 9, Route 7 et 8, régimes sociaux.
5. Pictogrammes du tableau de bord à contrôler sur la norme ISO 2575.
6. Durées et coefficients d'examen à vérifier sur l'arrêté du 6 avril 2017 en vigueur.
7. Comptes : mise en ligne sur o2switch, réglage de l'envoi des e-mails, SMS (service payant), mentions légales et confidentialité.
8. Pays : routes, panneaux, bâtiments et sens de circulation propres à chacun.
9. Relecture des traductions par des locuteurs.

## Décisions attendues

- Images de panneaux : droits, ou abandon des images d'origine.
- Modèles 3D de voitures de marque : ressources sous licence à fournir ou à choisir.
- Architecture : garder l'application autonome ou la porter en React.
- Licence du projet ; hébergement.

## Prochaine action concrète

Mettre en ligne sur o2switch (`bash deploiement/preparer.sh`, puis `deploiement/LISEZ-MOI.txt`). Ensuite : carrosseries propres à chaque voiture, puis routes propres à chaque pays.

## Progression

- JP (monde 3D) : montée, ceintures, collisions, police, villes et régions, chocs détaillés et infractions ajoutés ; environ 52 %.
- JPGLOB : environ 55 % (application autonome faite ; monde vivant, serveur, comptes et mise en ligne à faire).
