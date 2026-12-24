# Blocs réutilisables

Un bloc = un fichier, une porte d'entrée, des sources connues. Voir `DIRECTIVE_REUTILISATION.md`.

| Bloc | Fichier | Porte d'entrée | Origine | Adapté ici |
|---|---|---|---|---|
| Arbres, herbe, vent, mer | `simulateur/src/nature.js` | `NATURE` | Hiroshima (`atomic-reaction-v83.html`) | Three.js r128, mètres, essences par pays, image pour le lointain |
| Ciel et nuages | `simulateur/src/nature.js` | `NATURE.ciel` | écrit ici | calculé une fois, sans coût ensuite |
| Planète zoomable | `simulateur/src/planete.js` | page `#planete` | zoom et tuiles : Hiroshima ; relief et couleurs : Cockpit School | fonctionne hors ligne, tuiles en ligne sur demande |
| Personnages réalistes | `simulateur/src/personnages/` | `__PS_HUMAN__` | Cockpit School, modèles Quaternius CC0 | aucun changement |
| Gestes et postures | `simulateur/src/postures.js` | `POSTURES.appliquer` | Hiroshima | angles convertis en directions d'os, pieds gardés au sol |
| Passants | `simulateur/src/vie.js` | `VIE` | écrit ici | choisit les gestes selon la situation |
| Voitures et physique | `simulateur/src/voitures.js` | `VOITURES` | écrit ici | |
| Équipements de voiture | `simulateur/src/equipements.js` | `EQUIP` | écrit ici | |
| Compteur de vitesse et trajet | `simulateur/src/compteur.js` | `COMPTEUR` | SPEEDOMETER, V2 voiture, 24/12/2026 (`src/tiers/speedometer-vtc.js`, produit par `npm run build:v2`) | lit la vitesse du simulateur en conduite, le GPS sur la page `#compteur` |
| Langues | `simulateur/src/i18n.js` | `TR`, `choisirLangue` | écrit ici | |
| Comptes et codes | `serveur/api/` | `api/index.php` | écrit ici | |

Données : relief ETOPO1 (NOAA), couleur du sol Blue Marble (NASA), contours Natural Earth : domaine public.

Non repris d'Hiroshima : ville de 1945, explosion, avions, habitants nommés, images dont la source reste « à confirmer ».

## Ajouter un pays

Dans `simulateur/src/nature.js`, ajouter une ligne à `NATURE.paysages` (essences de ville, de campagne, de montagne, couleurs du sol),
et au besoin une essence à `NATURE.especes`. La planète choisit le paysage dans `plNature` (`planete.js`).
Limite : routes, panneaux, bâtiments et sens de circulation restent français dans tous les pays.
