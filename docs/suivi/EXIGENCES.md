# Inventaire des exigences

Mise à jour : 28/12/2026. Les numéros sont ceux de la directive. Un état ne vaut que pour ce qui est écrit dans sa ligne.

## Premier lot

| N° | Exigence | État | Précision |
|---|---|---|---|
| 1, 2 | Rotation des personnages « en roue de vélo » | fait | Reproduite, cause mesurée, corrigée, contrôlée : `DIAGNOSTICS.md`. Le contrôle couvre la marche, la course et les pauses des passants. Pentes et demi-tours mesurés : `COUVERTURE.md` |
| 3 | Téléphone interactif du chauffeur | fait | Demandes, accepter ou refuser, course en sept étapes, activité, compte, vue agrandie. Connexion réelle avec le serveur local |
| 4 | Téléphones des passagers tenus en main | fait | Main droite, données fictives. L'écran se regarde ; il ne se manipule pas encore |
| 5 | Voir depuis un personnage, revenir au chauffeur | fait | Occupants et passants proches. Pas encore les occupants des autres voitures |
| 6 | Course et GPS synchronisés | fait | Une seule position (`geo.js`) pour la voiture, le GPS et les téléphones |
| 7 | Première zone géographique documentée | fait | D 10, de Cuis à Avize (Marne), 6,6 km |
| 8 | Tests, suivi, enregistrement et envoi | fait | `VALIDATION.md` donne le détail et ce qui reste à confirmer |

## Autres sections

| Section | État | Ce qui existe | Ce qui manque |
|---|---|---|---|
| 02 Personnages | partiel | Rotations sans accumulation, os propres à chaque personnage, marche en pente, demi-tours, apparences variées ; visages de femmes adoucis et clignement des yeux pour tous ; échanges entre chauffeur, passagers et passants ; scènes de rue : vol de sac, accident, joggeur, vélo et moto qui dépassent, puis trente et une autres (29/12/2026) | Livreurs, éboueurs ; variété des visages |
| 03 Téléphone du chauffeur | partiel | Voir lot 1 | Téléphone tenu en main ; saisie directement dans la scène (elle passe par la vue agrandie) |
| 04 Téléphones des passagers | partiel | Réservation, destination et trajet | Notifications liées au scénario, gestes variés |
| 05 Vues | partiel | Cinq places, regard libre, passagers, passants, vue extérieure | Occupants des autres véhicules |
| 06 Navigation | fait | Cinq rubriques : libellés courts dans le menu, titre complet dans la page. Contact et Connexion en liens de service. Anciennes adresses conservées | Choix des libellés courts à confirmer par le propriétaire |
| 07 Formation, panneaux, calculs | partiel | Panneaux dans Route 1, calculs dans Gestion et depuis les outils, 46 fiches | Famille « Réglementation » réunissant A et G ; fiches incomplètes listées dans le bilan |
| 08 Pédagogie | partiel | Étapes, « Compris », jauges, exercices corrigés, notes | Schémas et animations de toutes les fiches |
| 09 Comptes | partiel | Serveur, rôles, administrateur limité au prénom et à l'e-mail, contrôles d'accès | Mise en ligne ; réglage de l'envoi des e-mails |
| 10 Identité Cockpit School | fait | Couleurs, polices, panneaux et boutons | Relecture sur un vrai téléphone et une tablette |
| 11 Véhicules et marques | partiel | 36 modèles réels au choix : 10 électriques, 10 diesel, 10 hybrides, 2 GPL, 4 d'exception (dont Porsche Cayenne Coupé Electric). Dimensions, masse, puissance et performances relevées ; portes, capot et coffre articulés ; présents aussi dans la circulation ; marques fictives J3DS et Velocity VTC Coopt | Tous sont des **modèles approximatifs** : style simplifié, habitacle commun, avec les places réelles de deux à neuf. Aucun modèle fidèle. Un modèle fidèle demande un fichier 3D sous licence publiable. Liste confirmée par le propriétaire |
| 12 Équipements interactifs | partiel | 36 modèles sur 36 contrôlés un par un par clic, toucher ou calcul : sélecteur ou boîte manuelle, palettes, essence et GPL, réservoir, batterie et prise propres au modèle, voir `MATRICE_VEHICULES.md` | Aucun modèle « entièrement interactif » : habitacle commun, commandes absentes listées dans la matrice ; 4 voitures d'exception à contrôler |
| 13 Monde habité | partiel | Passants, coureurs, sacs, passagers | Chariots, livreurs, éboueurs, oiseaux, chiens, chats, occupants des autres voitures |
| 14 Météo et son | partiel | Pluie, neige, vent sur la végétation, essuie-glaces, adhérence | Effet du vent sur la trajectoire, réglage séparé des volumes |
| 15 Physique et chocs | partiel | Voir § 28 D | Moteur 3D complet, tonneaux, contacts avec une porte ouverte |
| 16 Routes et reliefs réels | partiel | Réseau réel sur 20 km autour de la voiture, avec relief | Plusieurs voies, structure des ponts, tunnels et échangeurs |
| 17 GPS commun | partiel | Position commune, sortie de route signalée, carte réelle ou inventée annoncée | Itinéraire vers une adresse et nouveau calcul ; la rue se choisit à chaque carrefour |
| 18 Situations professionnelles | partiel | Passagers difficiles, dialogues, bilan ; 145 situations du catalogue au volant, gestes du client, chiens, enfants et sièges adaptés, aide hors de la voiture (fauteuil pliant, client non voyant, parent avec bébé et poussette), cliente enceinte, client en retard ou introuvable, mauvaise personne à la porte, groupe trop nombreux, bagages en trop, client âgé, paiement et après-course joués à bord, radio et musique, course qui change en route (arrêt ajouté, destination, attente) sur 220, les 220 sur leur page | Nausées, avances, guet-apens fictif |
| 19 Mode fantaisiste | partiel | Titre demandé, cinq voitures, circuit fermé, contrôle et refus d'obtempérer | Poursuite sur autoroute |
| 20 Car History | partiel | 12 faits sourcés | Marques, modèles, liens avec les voitures |
| 21 Sources et droits | partiel | `SOURCES_ET_LICENCES.md` | Registre étendu aux ressources les plus anciennes |
| 23 Monde partagé avec Cockpit School | hors chantier | Coordonnées et temps simulé définis | Aucun développement, comme demandé |
| 24 Couverture et performance | partiel | `COUVERTURE.md` ; chargement par tronçons de 120 m | Mesure sur un vrai téléphone |
| 25 Tests d'acceptation | partiel | `VALIDATION.md` | Validation à la main par le propriétaire |

## Directive « Réalisme 3D » du 28/12/2026 : véhicules et commandes interactifs

| Point | État | Précision |
|---|---|---|
| Liste des 36 modèles | confirmée | Confirmée par le propriétaire dans cette directive |
| Toute commande visible agit | fait sur la référence | Le contrôle échoue si une commande visible n'est pas dans la matrice |
| Véhicule de référence complet | partiel | `MATRICE_VEHICULES.md` donne la liste de ce qui manque |
| Habitacle propre à chaque véhicule, nombre de places réel | à faire | L'habitacle reste commun |
| Extension aux autres modèles | à faire | Après le réseau routier du § 28 |
| Autres projets 3D | hors chantier | Non modifiés, comme demandé |

## § 28 : monde ouvert

| Point | État | Précision |
|---|---|---|
| Zone complète de 20 km qui suit la voiture | fait | Toutes les routes, le relief et les bâtiments de la carte. Contrôlé avec une carte fabriquée, mesuré sur de vraies cartes à Paris et près d'Épernay |
| Itinéraire vers une adresse | fait | Recherche sur la carte chargée, numéro compris quand il existe ; trajet le plus rapide, sens uniques respectés ; guidage sur l'écran, le téléphone et le bandeau ; nouveau calcul après un écart ; arrivée annoncée. Limité à la zone chargée |
| Courses entre deux vraies adresses | fait | Trois demandes autour de la voiture, trajet calculé avant la proposition ; approche, montée, dépose et reprise au même endroit, carte gardée en mémoire |
| Zone de 300 km | partiel | Version légère voulue comme premier palier : grandes routes, altitudes, carte de la zone sur le téléphone, grands trajets vers une ville, relief dessiné jusqu'à 120 km. Rues, bâtiments et forêts restent limités à 20 km |
| Zone de 300 km (idéal du propriétaire) | à faire | Mesuré : 11 à 14 Mo pour les grandes routes de niveau 8, 19 à 24 Mo au niveau 9 |
| Circuler sans limite de ville, de région ou de pays | partiel | La zone avance avec la voiture. Essayé en Champagne et à Paris seulement : la couverture détaillée du monde entier n'est **pas** vérifiée |
| Pas de mur invisible au bout de la zone | partiel | En conduite libre, la route continue 5 km après Avize dans un décor inventé, puis la conduite se termine. Message et GPS en orange |
| A. Référence géographique commune | fait sur la zone | Latitude et longitude WGS84, plan tangent local |
| A. Courbure de la Terre, précision sur de longues distances | partiel | L'origine se déplace avec la voiture tous les 12 km. L'horizon reste plat |
| A. Chargement et déchargement progressifs | fait | Carreaux du plus proche au plus lointain ; libérés au-delà de 24 km environ |
| A. Niveaux de détail, tuiles | fait | Trois anneaux de relief ; bâtiments détaillés, simples, puis peints |
| A. Frontières, règles par pays | à faire | |
| B. Données réelles, reconstituées et inventées distinguées | fait sur la zone | Page « Sources et limites » |
| C. Projets et données ouverts | fait | `SOURCES_ET_LICENCES.md`, avec adresses, licences et limites |
| D. Physique : masse, inertie, transfert de charge, adhérence, air, roulement, pente | partiel | Voir ci-dessous |
| E. Zone réelle et voiture de référence vérifiées ensemble | partiel | Tout est contrôlé sauf la fluidité sur la machine visée |

### Physique, point par point

| Phénomène | État |
|---|---|
| Pesanteur sur la pente | fait : 9,81 m/s² retrouvés à 0,1 m/s² près sur la D 10 |
| Masse et chargement | fait : 75 kg par passager, 18 kg par valise ; accélération et freinage en dépendent |
| Freinage, adhérence, limite en virage | approché : adhérence globale, sans modèle de pneu roue par roue |
| Traînée de l'air, roulement | approché : coefficients constants |
| Suspension, transfert de charge | approché : effet visible sur la caisse, sans calcul par roue |
| Vent sur la voiture | à faire |
| Chocs | approché : énergie, angle et résistance de l'obstacle ; pas de déformation par éléments finis |
| Pression des pneus, pression hydraulique, pression de l'air | les pneus ont une pression simulée affichée ; aucun paramètre « pression » commun, comme demandé |

## Architecture proposée pour la suite du monde ouvert

1. **Réseau** : remplacer la route unique par un graphe de tronçons (Overture ou BD TOPO), avec niveaux pour les ponts et les tunnels.
2. **Tuiles** : préparer par carreau le terrain, les routes et les bâtiments, avec le script `scripts/lieu-reel.py` généralisé.
3. **Origine mobile** : positions en latitude, longitude et altitude ; la scène garde des coordonnées locales recentrées sur la voiture.
4. **Qualité annoncée** : chaque carreau porte son niveau (documenté, approché, inventé), affiché par le GPS.
5. **Itinéraire** : calcul sur le graphe, puis détour et nouveau calcul.
6. **Hébergement** : le fichier unique hors ligne ne peut pas contenir le monde. Les carreaux doivent être servis par un hébergement, avec un repli hors ligne sur les zones livrées.

Une mer ou un océan ne se traverse pas en voiture. Les traversées en ferry ou en train seront une fonction à part.
