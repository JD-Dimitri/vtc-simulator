# Sources, licences et projets ouverts

Consultés le 28/12/2026, sauf mention contraire. Une page consultable n'est pas automatiquement réutilisable : seule la licence indiquée compte.

## 1. Données intégrées dans l'application

| Donnée | Adresse | Licence et attribution | Usage et fichier | Limites |
|---|---|---|---|---|
| Overture Maps 2026-12-16.0, routes et bâtiments | https://docs.overturemaps.org/attribution | ODbL 1.0 ; « © OpenStreetMap contributors. Available under the Open Database License » ; bâtiments complétés par Microsoft (ODbL) | D 10 de Cuis à Avize : `simulateur/src/monde/lieux/cote-des-blancs.json` | Pas de largeur fiable ; hauteur rare. Le fichier dérivé reste sous ODbL |
| Copernicus DEM GLO-30 | https://registry.opendata.aws/copernicus-dem/ | Licence Copernicus : https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf. Mention obligatoire : « produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved ». Les organismes chargés du programme Copernicus n'assument aucune responsabilité pour l'usage des données | Altitudes de la même route | Modèle de **surface** à 30 m : il inclut arbres et toits. Altitudes lissées avant usage |
| Overture Maps, tuiles de la dernière version : routes, bâtiments, occupation du sol, eau, équipements | https://docs.overturemaps.org/examples/overture-tiles/ ; attribution : https://docs.overturemaps.org/attribution/ | ODbL 1.0, « © OpenStreetMap contributors, Overture Maps Foundation » ; occupation du sol ESA WorldCover, CC BY 4.0 ; certains bâtiments CC BY 4.0 | Monde réel, 20 km : lu pendant la conduite, non copié dans le dépôt. `simulateur/src/tuiles.js` | Deux versions seulement restent en ligne : l'application cherche la plus récente. Aucun engagement de disponibilité |
| Adresses : thème « addresses » d'Overture Maps, repris d'OpenAddresses ; en France, Base Adresse Nationale | https://docs.overturemaps.org/guides/addresses/ ; https://openaddresses.io ; https://adresse.data.gouv.fr ; licence : https://www.etalab.gouv.fr/licence-ouverte-open-licence/ | France : Licence Ouverte 2.0 (Etalab), citer la source. Ailleurs : licence propre à chaque fournisseur, indiquée dans la donnée | Numéros et communes de la recherche d'adresse, lus à la demande, non copiés. `simulateur/src/itineraire.js` | Environ 0,7 Mo par carreau près d'Épernay, 2 Mo à Paris ; numéros absents dans certains pays |
| Terrain Tiles (Mapzen, Tilezen) | https://registry.opendata.aws/terrain-tiles/ ; attribution : https://github.com/tilezen/joerd/blob/master/docs/attribution.md | Selon la source : en Europe, « produced using Copernicus data and information funded by the European Union - EU-DEM layers » ; ailleurs SRTM, GMTED2010 (USGS), ETOPO1 (NOAA) et autres | Relief du monde réel, lu pendant la conduite | 25 m environ en France ; une partie des bâtiments reste dans le relief ; lissé |
| Formats PMTiles 3 et MVT 2 | https://github.com/protomaps/PMTiles ; https://github.com/mapbox/vector-tile-spec | Spécifications publiques ; lecteur écrit pour le projet, aucun code repris | `simulateur/src/tuiles.js` | |
| ETOPO1, Blue Marble, Natural Earth | voir `../BLOCS.md` | Domaine public | Planète et villes | Échelle du globe seulement |
| Personnages Quaternius | voir `../../simulateur/README.md` | CC0 1.0 | `simulateur/src/personnages/` | Pas d'animation de course ; visages remodelés et paupières ajoutées par calcul dans `apparence.js`, formes et rythme estimés |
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

## Fiches techniques des modèles de marque

Relevé du 28/12/2026. Seuls des chiffres sont repris (dimensions, masse, puissance, performances), pas de texte ni d'image. Les noms désignent les modèles ;
aucun partenariat avec les constructeurs. Puissance en chevaux métriques. Critères VTC : https://entreprendre.service-public.gouv.fr/vosdroits/F31027 (vérifié le 12/08/2026).
Vitesses annoncées et vérifiées des hypercars : https://www.autocar.co.uk/node/78034.

| Modèle | Source | Valeurs estimées par nous |
|---|---|---|
| BMW i4 eDrive40 (G26, restylée) | https://www.auto-data.net/en/bmw-i4-g26-lci-facelift-2024-83.9-kwh-340hp-edrive40-51922 | aucune |
| BMW i5 eDrive40 (G60) | https://www.encycarpedia.com/fr/bmw/23-i5-edrive40-berline | Cx, porte-à-faux |
| Mercedes-Benz CLA 250+ (C174, électrique) | https://www.auto-data.net/en/mercedes-benz-cla-sedan-c174-cla-250-85-kwh-272hp-eq-technology-53915 | aucune |
| Mercedes-Benz EQE 350+ (V295) | https://www.auto-data.net/en/mercedes-benz-eqe-v295-eqe-350-105-kwh-292hp-51773 | Cx |
| Toyota bZ4X (73 kWh, restylé) | https://www.auto-data.net/en/toyota-bz4x-facelift-2025-73-kwh-224hp-bev-54888 | Cx, pneus |
| Lexus RZ 450e (première génération) | https://www.auto-data.net/en/lexus-rz-450e-71.4-kwh-313hp-direct4-45703 | Cx, masse, porte-à-faux, pneus |
| Tesla Model 3 (Grande Autonomie, restylée) | https://www.auto-data.net/en/tesla-model-3-highland-facelift-2023-long-range-79-kwh-320hp-52933 | Cx |
| Tesla Model Y (Grande Autonomie, restylé) | https://www.auto-data.net/en/tesla-model-y-juniper-facelift-2025-long-range-79-kwh-299hp-53838 | Cx |
| Volkswagen ID.7 Pro (première génération) | https://www.auto-data.net/en/volkswagen-id.7-pro-82-kwh-286hp-50072 | aucune |
| Hyundai IONIQ 6 (77 kWh, première génération) | https://www.auto-data.net/en/hyundai-ioniq-6-longrange-77.4-kwh-229hp-bev-46599 | aucune |
| BMW 320d (G20, restylée) | https://www.auto-data.net/en/bmw-3-series-sedan-g20-lci-facelift-2022-320d-190hp-mild-hybrid-steptronic-45820 | aucune |
| BMW 520d (G60) | https://www.auto-data.net/en/bmw-5-series-sedan-g60-520d-197hp-mild-hybrid-steptronic-48717 | aucune |
| Mercedes-Benz C 220 d (W206) | https://www.auto-data.net/en/mercedes-benz-c-class-w206-c-220d-200hp-eq-boost-9g-tronic-42348 | aucune |
| Mercedes-Benz E 220 d (W214) | https://www.auto-data.net/en/mercedes-benz-e-class-w214-e-220d-197hp-mild-hybrid-9g-tronic-48453 | Cx, porte-à-faux |
| Mercedes-Benz Classe V 220 d (Long, V447, restylé) | https://www.auto-data.net/en/mercedes-benz-v-class-long-v447-facelift-2024-v-220d-163hp-9g-tronic-54362 | Cx |
| Toyota Proace Verso (Long 2.0 D-4D, deuxième génération) | https://www.auto-data.net/en/toyota-proace-verso-ii-lwb-2.0-d-4d-144hp-automatic-47307 | Cx, porte-à-faux, vitesse maxi, 0 à 100 km/h |
| Audi A6 2.0 TDI (C9) | https://www.auto-data.net/en/audi-a6-limousine-c9-2.0-tdi-204hp-mild-hybrid-plus-s-tronic-54162 | aucune |
| Volkswagen Passat 2.0 TDI (150 ch, B9, break) | https://www.auto-data.net/en/volkswagen-passat-variant-b9-2.0-tdi-150hp-dsg-50499 | aucune |
| Skoda Superb 2.0 TDI (150 ch, quatrième génération) | https://www.auto-data.net/en/skoda-superb-iv-2.0-tdi-150hp-dsg-51302 | Cx, masse, porte-à-faux |
| Peugeot 508 BlueHDi 130 (deuxième génération, restylée) | https://www.auto-data.net/en/peugeot-508-ii-phase-ii-2023-1.5-bluehdi-130hp-eat8-47829 | Cx, porte-à-faux |
| Toyota Corolla hybride (berline 1.8, E210, restylée) | https://www.auto-data.net/en/toyota-corolla-xii-e210-facelift-2022-1.8-140hp-hybrid-e-cvt-48728 | Cx |
| Toyota Prius hybride (rechargeable, XW60) | https://www.auto-data.net/en/toyota-prius-v-xw60-2.0-223hp-plug-in-hybrid-e-cvt-48352 | Cx, porte-à-faux, vitesse maxi, 0 à 100 km/h |
| Toyota Camry hybride (2.5, XV70, restylée) | https://www.auto-data.net/en/toyota-camry-viii-xv70-facelift-2020-2.5-218hp-hybrid-e-cvt-46721 | Cx, porte-à-faux |
| Toyota RAV4 hybride (2.5, XA50, restylé) | https://www.auto-data.net/en/toyota-rav4-v-facelift-2021-2.5-218hp-full-hybrid-ecvt-51416 | Cx, porte-à-faux |
| Lexus ES 300h (XZ10) | https://www.auto-data.net/en/lexus-es-vii-xz10-300h-218hp-hybrid-e-cvt-33046 | aucune |
| Lexus NX 350h (AZ20) | https://www.auto-data.net/en/lexus-nx-ii-az20-350h-244hp-hybrid-e-cvt-44648 | aucune |
| BMW 330e (G20, restylée) | https://www.auto-data.net/en/bmw-3-series-sedan-g20-lci-facelift-2022-330e-292hp-plug-in-hybrid-steptronic-51864 | porte-à-faux |
| BMW 530e (G60) | https://www.auto-data.net/en/bmw-5-series-sedan-g60-530e-299hp-plug-in-hybrid-steptronic-49722 | aucune |
| Mercedes-Benz C 300 e (W206) | https://www.auto-data.net/en/mercedes-benz-c-class-w206-c-300e-313hp-plug-in-hybrid-9g-tronic-44914 | Cx |
| Mercedes-Benz E 300 e (W214) | https://www.auto-data.net/en/mercedes-benz-e-class-w214-e-300e-313hp-plug-in-hybrid-9g-tronic-48462 | Cx, porte-à-faux |
| Dacia Jogger Eco-G 120 (7 places, restylé) | https://www.auto-data.net/en/dacia-jogger-facelift-2025-1.2-eco-g-120-114-122hp-lpg-7-seat-56035 | Cx |
| Dacia Bigster Eco-G 140 (première génération) | https://www.auto-data.net/en/dacia-bigster-1.2-tce-eco-g-140hp-mild-hybrid-lpg-53508 | Cx |
| Porsche Cayenne Coupé Electric (première génération) | https://newsroom.porsche.com/en/2026/products/porsche-the-new-cayenne-coupe-electric-42213.html | masse et empattement repris du Cayenne Electric, porte-à-faux, places |
| Bugatti Chiron (première génération) | https://www.auto-data.net/en/bugatti-chiron-8.0-w16-1500hp-awd-dsg-23587 | Cx, porte-à-faux, pneus |
| Koenigsegg Jesko Absolut (première génération) | https://www.koenigsegg.com/technical-specifications-jesko-absolut | porte-à-faux, vitesse maxi, 0 à 100 km/h |
| Hennessey Venom F5 (première génération) | https://www.hennesseyspecialvehicles.com/venom-f5/full-specifications/ | porte-à-faux, 0 à 100 km/h |

## Notices et pages lues pour les commandes de chaque modèle

Les adresses exactes sont dans `MATRICE_VEHICULES.md`, sous chaque modèle, et dans `simulateur/src/donnees/postes.js`.

- Utilité : positions du sélecteur, palettes, rapports, réservoir, batterie, emplacement de la prise.
- Disposition des sièges : Dacia Jogger, https://www.user-manual.dacia.com/ru/node/3141 (dossier rabattu puis assise relevée, troisième rang rabattable) ; Mercedes-Benz Classe V, https://www.whatcar.com/mercedes-benz/v-class/mpv/20-v220d-premium-mpv-5dr-diesel-g-tronic-euro-6-ss-8-seat-long-163-ps/version (deux banquettes de trois places, fiche britannique) ; Toyota Proace Verso, https://www.toyota.fr/vehicules-neufs/proace-verso/finitions-et-motorisations (trois rangs de trois places). Aucune ne donne les cotes des rangs, qui sont estimées.
- Portes coulissantes : Toyota Proace, notice https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/ad4da4a2-1a3b-4cd1-82f5-3b8e5fc512dc/pdf/en_gb/6d605cc0_4353_4a72_9899_197197efb4e4.pdf (pages 46 et 47 : à l'arrêt seulement, verrou de fin de course, jamais au-delà du pare-chocs ; page 197 : trappe ouverte, porte gauche à mi-course) ; Mercedes-Benz Classe V, https://manualslib.com/manual/1549567/Mercedes-Benz-V-Class.html?page=85 (porte motorisée selon l'équipement, arrêt, réouverture devant un obstacle).
- Modes de conduite (29/12/2026) : guides Toyota OM24E1QRG, OM23W3QRG, OM24V1QRG, OM24V6QRG, OM21K1QRG (assets.sia.toyota.com) ; Lexus ES 300h, https://www.manualslib.com/manual/1341684/Lexus-Es-300h.html?page=266 ; Hyundai Ioniq 6, https://ownersmanual.hyundai.com/full_webhelp/CE1/2025/en_US/idf708f5a5005.html ; Peugeot 508, https://www.manualslib.com/manual/3271967/Peugeot-508.html?page=113 ; Dacia Jogger et Bigster, https://www.user-manual.dacia.com/ja/node/3197 et https://www.user-manual.dacia.com/ar/node/3947 ; Volkswagen Passat, https://volkswagen-newsroom.com/en/publications/more/the-all-new-passat-2665/download ; Skoda Superb, génération précédente, https://www.manualslib.com/manual/1979339/Skoda-Superb-Iv.html?page=125 ; Audi A6, https://www.audi.com/en/media-releases/business-class-at-its-most-elegant-the-new-a6-sedan-16602 ; BMW, https://www.bmwblog.com/2025/08/12/bmw-driving-modes-comfort-sport-eco-pro-efficient-personal/ (site spécialisé, pas le constructeur) ; Porsche Cayenne électrique, https://newsroom.porsche.com/en/press-kits/Cayenne-Electric-and-Cayenne-Coup%C3%A9-Electric/Powertrain.html. Utilité : noms des modes et sens de leur effet. Limite : l'ampleur des effets n'est pas chiffrée par ces pages, elle est estimée.
- Droits : pages publiques consultées pour des faits techniques. Aucun texte, image, logo ou fichier de constructeur n'est repris.
- Limites : une notice peut décrire une autre finition ou un autre pays ; un forum de conducteurs n'est pas une source du constructeur, il est signalé quand il est utilisé.

## Dialogues, vélos et motos, scènes de rue (29/12/2026)

- Écart latéral pour dépasser un cycliste, au moins 1 m en agglomération et 1,5 m hors agglomération : article R414-4 du code de la route [OFFICIEL], à relire sur https://www.legifrance.gouv.fr (page non ouverte depuis l'environnement de développement, le réseau la refuse).
- Répliques de `simulateur/src/donnees/dialogues.js` : rédigées pour le simulateur, sans texte repris d'une page extérieure. La première phrase du regard insistant a été demandée par le propriétaire.
- Vélo, moto, casque, sac : formes dessinées par calcul, sans fichier extérieur ni marque.
- Bus qui quitte son arrêt en agglomération : article R412-11 du code de la route [OFFICIEL], page non ouverte depuis l'environnement de développement.
- Scènes de rue de `simulateur/src/scenettes.js` et `scenettes2.js` : chien, ballon, échelle, cônes, triangle, accordéon, banderole et fumée dessinés par calcul ; petit air d'accordéon composé par calcul, sans œuvre reprise. Déroulement écrit pour le simulateur ; conseils repris du catalogue, avec leur source quand elle existe.
- Durées de regard, vitesses et fréquences des deux-roues, distances d'écoute : repères de jeu [ESTIMÉ].
- Catalogue `simulateur/src/donnees/catalogue.js` : 220 situations, répliques rédigées pour le simulateur. 113 conseils gardent l'adresse de la page consultée, dans leur champ `source` ; 38 s'appuient sur une page dont l'adresse cite une plateforme, elle n'est pas publiée ; 69 sont rédigés sans source. Aucun montant venu d'une source non officielle ne sert de règle dans le jeu.
- Bébé et grossesse (29/12/2026), Sécurité routière : siège auto, dos à la route jusqu'à 83 cm et 15 mois, https://www.securite-routiere.gouv.fr/sites/default/files/2026-05/sr_siege_auto_depliant_2025_bd_1.pdf ; ceinture et grossesse, https://www.securite-routiere.gouv.fr/sites/default/files/2026-07/nv_depliant_ceinture_3v-exe_bd.pdf. Lus pour les règles seulement, aucune image reprise.
- Prise en charge (29/12/2026) : avertisseur en agglomération, article R416-1, https://www.legipermis.com/infractions/klaxon-amende.html et réponse ministérielle https://www.assemblee-nationale.fr/dyn/11/questions/QANR5L11QE61028.pdf ; réservation préalable, article L3120-2 du code des transports, https://questions.assemblee-nationale.fr/dyn/15/questions/QANR5L15QE8530.pdf. Textes lus par ces pages, Légifrance non ouvert.
- Groupe et bagages en trop (30/12/2026) : port de la ceinture par chaque passager, article R412-1 du code de la route, https://content.preventionbtp.fr/pdf/droit_de_la_prevention/article-r412-1-du-code-de-la-route.pdf ; chargement sans dommage ni danger, article R312-19, https://content.preventionbtp.fr/pdf/droit_de_la_prevention/article-r312-19-du-code-de-la-route-poids-et-dimensions-des-vehicules.pdf (copies consultées, Légifrance non lu). Vélo plié et étui de guitare : dessins par calcul, sans fichier externe.
