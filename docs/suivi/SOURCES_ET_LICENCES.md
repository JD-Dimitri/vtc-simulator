# Sources, licences et projets ouverts

Consultés le 28/12/2026, sauf mention contraire. Une page consultable n'est pas automatiquement réutilisable : seule la licence indiquée compte.

## 1. Données intégrées dans l'application

| Donnée | Adresse | Licence et attribution | Usage et fichier | Limites |
|---|---|---|---|---|
| Overture Maps 2026-12-16.0, routes et bâtiments | https://docs.overturemaps.org/attribution | ODbL 1.0 ; « © OpenStreetMap contributors. Available under the Open Database License » ; bâtiments complétés par Microsoft (ODbL) | D 10 de Cuis à Avize : `simulateur/src/monde/lieux/cote-des-blancs.json` | Pas de largeur fiable ; hauteur rare. Le fichier dérivé reste sous ODbL |
| Copernicus DEM GLO-30 | https://registry.opendata.aws/copernicus-dem/ | Licence Copernicus : https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf. Mention obligatoire : « produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved ». Les organismes chargés du programme Copernicus n'assument aucune responsabilité pour l'usage des données | Altitudes de la même route | Modèle de **surface** à 30 m : il inclut arbres et toits. Altitudes lissées avant usage |
| ETOPO1, Blue Marble, Natural Earth | voir `../BLOCS.md` | Domaine public | Planète et villes | Échelle du globe seulement |
| Personnages Quaternius | voir `../../simulateur/README.md` | CC0 1.0 | `simulateur/src/personnages/` | Pas d'animation de course |
| Barlow Condensed, Inter, JetBrains Mono | voir `../../simulateur/README.md` | SIL Open Font License 1.1 | Textes | |
| Three.js r128, GLTFLoader, SkeletonUtils | https://github.com/mrdoob/three.js | MIT | Rendu 3D | Version ancienne ; la version publiée est 0.188.0 |

## 2. Données retenues pour la suite, non intégrées

| Source | Adresse | Licence | Utilité | Limites |
|---|---|---|---|---|
| OpenStreetMap | https://www.openstreetmap.org/copyright | ODbL 1.0 | Carte du monde : routes, sens, vitesses, ponts | Partage à l'identique des bases dérivées ; détail inégal selon les lieux |
| BD TOPO (IGN) | https://www.data.gouv.fr/datasets/bd-topo-r | Licence Ouverte 2.0 | France : routes, ponts, bâtiments avec hauteur, précision métrique | France seulement ; volume important ; service `data.geopf.fr` bloqué par le réseau de travail actuel |
| RGE ALTI (IGN) | https://www.data.gouv.fr/datasets/rge-alti | Licence Ouverte 2.0 | Terrain nu à 1 m et 5 m, bien meilleur que 30 m pour les pentes | France seulement ; la page indique un arrêt des mises à jour en 2024 |
| Copernicus DEM GLO-90 | https://registry.opendata.aws/copernicus-dem/ | Licence Copernicus | Relief du monde entier | 90 m : trop grossier pour une chaussée |

## 3. Projets et bibliothèques étudiés

Licences et versions relevées dans le registre npm ou dans le fichier `LICENSE` du dépôt. Aucun n'est intégré à ce jour.

| Projet | Adresse | Licence | Version, date | Utilité | Avis |
|---|---|---|---|---|---|
| Rapier | https://github.com/dimforge/rapier | Apache 2.0 | 0.21.0, 25/09/2026 | Physique 3D à pas fixe, contacts à grande vitesse | **Retenu** pour les chocs et les corps. Environ 15 Mo de paquet : poids à mesurer dans un fichier unique |
| cannon-es | https://github.com/pmndrs/cannon-es | MIT | 0.20.0, 12/08/2022 | Physique 3D légère | Écarté : pas de version depuis 2022 |
| Project Chrono | https://github.com/projectchrono/chrono | BSD | activité non vérifiée | Véhicules, suspensions et pneus de référence | **Retenu comme référence** : comparer nos résultats. C++, pas prévu pour un navigateur |
| 3DTilesRendererJS | https://github.com/NASA-AMMOS/3DTilesRendererJS | Apache 2.0 | 0.5.5, 15/12/2026 | Affichage progressif de tuiles 3D | **Retenu** pour le monde par carreaux. Demande une version récente de Three.js |
| three-geospatial | https://github.com/takram-design-engineering/three-geospatial | MIT | 0.9.1, 06/05/2026 | Globe WGS84, atmosphère, nuages | À essayer ; demande une version récente de Three.js |
| CesiumJS | https://github.com/CesiumGS/cesium | Apache 2.0 | 1.148.1, 02/12/2026 | Globe complet et précision à grande échelle | Référence d'architecture. Trop lourd ici (81 Mo) ; certains contenus Cesium ion demandent un compte |
| MapLibre GL JS | https://github.com/maplibre/maplibre-gl-js | BSD 3 clauses | 6.23.1, 21/12/2026 | Carte vectorielle pour le GPS | À essayer pour une carte agrandie ; ne fournit ni données ni itinéraires |
| PMTiles | https://www.npmjs.com/package/pmtiles | BSD 3 clauses | 4.5.0, 10/08/2026 | Une carte dans un seul fichier, sans serveur spécialisé | **Retenu** pour un hébergement simple |
| geotiff.js | https://github.com/geotiffjs/geotiff.js | MIT | 3.0.5, 11/03/2026 | Lire les altitudes | Utile à la préparation, pas dans l'application |
| three-mesh-bvh | https://github.com/gkjohnson/three-mesh-bvh | MIT | 0.10.1, 09/12/2026 | Contacts et visée rapides | À essayer |
| recast-navigation-js | https://github.com/isaac-mason/recast-navigation-js | MIT | 0.44.0, 30/10/2026 | Déplacements des piétons | À essayer pour les trottoirs et passages |
| Eclipse SUMO | https://eclipse.dev/sumo/about | EPL 2.0 | activité non vérifiée | Trafic, feux, priorités | Référence ou préparation de scénarios. Ne tourne pas dans la page |
| A/B Street | https://github.com/a-b-street/abstreet | Apache 2.0 | non vérifiée | Carrefours détaillés à partir d'OpenStreetMap | Référence pour les voies et les intersections |
| osm2streets | https://github.com/a-b-street/osm2streets | Apache 2.0 | 0.1.4, 04/06/2023 | Voies et carrefours en géométrie | Paquet npm ancien |
| OSM2World | https://github.com/tordanik/OSM2World | MIT pour le code ; textures fournies : **à vérifier** | non vérifiée | Modèles 3D à partir d'OpenStreetMap | Référence. Ne pas reprendre ses textures avant lecture de leur licence |

## 4. Références du projet retrouvées

| Référence | Où | Révision |
|---|---|---|
| VTC Simulator, développement | `develop` | `46fbfaa` |
| VTC Simulator, travail en cours | `feature/design-habitacle` | voir `git log` |
| Compteur de vitesse | `feature/compteur-speedometer` | `b7a2395` ; diverge de `develop` (4 commits en plus, 2 en moins), non fusionnée |
| Cockpit School | https://github.com/JD-Dimitri/cockpit-school, `pro/fondations-pedagogie` | `a4540a3` |
| Module panneaux, guide interactif | déjà dans `simulateur/` | – |

## 5. Ressources manquantes

- **Modèles 3D de BMW, Toyota, Lexus, Mercedes-Benz, Porsche, Bugatti, Koenigsegg et Hennessey** : fichiers glTF ou GLB, avec une licence écrite autorisant leur publication dans un dépôt public.
- **Réseau** : `data.geopf.fr` pour l'IGN. La zone actuelle s'en passe grâce à Overture et Copernicus.
- **572 images de panneaux de passetoncode.fr** : droits non établis, donc non publiées. Les panneaux sont dessinés par l'application.
