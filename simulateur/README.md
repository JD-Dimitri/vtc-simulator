# VTC SIMULATOR : application

Une seule application, un seul fichier HTML, utilisable hors ligne sur ordinateur et téléphone.

| Dossier | Contenu |
|---|---|
| `src/donnees/` | Cours, 46 fiches du parcours, explications des quiz |
| `src/parcours.js` | Fiches, cases « Compris », notes, révisions, cartes mémoire, sources et limites |
| `src/securite.js` | Tests de panneaux, situations de conduite, examen blanc |
| `src/panneaux.js` | 124 panneaux et signaux dessinés pour le projet |
| `src/ateliers.js` | Neuf ateliers de calcul |
| `src/moteur.js`, `src/habitacle.js` | Conduite 3D, poste de conduite |
| `src/vie.js`, `src/personnages/` | Personnages animés de la rue et de la voiture |
| `src/app.js` | Navigation, examens, activité, gestion |

```bash
npm ci
npm run lint
npm test
npm run build               # dist/VTC_SIMULATOR.html
npm run test:navigateur     # Chromium requis (npx playwright install chromium)
```

`prive/prive.js` est facultatif et n'est jamais versionné : il ajoute des extraits de cours
personnels à une copie locale (`node scripts/construire.mjs --prive`).

Composants tiers inclus dans le fichier produit : Three.js r128 (MIT) ; polices Barlow Condensed,
Inter et JetBrains Mono (SIL Open Font License 1.1) ; GLTFLoader et SkeletonUtils de Three.js (MIT) ;
personnages et animations « Universal Base Characters » et « Universal Animation Library » de Quaternius
(CC0 1.0), repris du dépôt Cockpit School, où leur provenance et leurs empreintes sont enregistrées.
