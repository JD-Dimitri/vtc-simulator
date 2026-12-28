# Monde 3D : feuille de route et suivi

Mise à jour : 28/12/2026. Exigences, sources et couverture : `suivi/`. États : **fait** (implémenté et testé), **approché**, **à faire**, **décision**.


## Règle permanente : 100 % du projet respecte les lois physiques

Demandée par l'auteur le 24/12/2026. Elle vaut pour tout ce qui bouge ou se touche.

- Deux corps solides n'occupent jamais le même volume : personnes, sièges, voitures, décor.
- Une vitesse ne change que sous l'effet d'une force ; un choc conserve la quantité de mouvement et ne crée jamais d'énergie.
- Ce qui n'est pas porté tombe à 9,81 m/s².
- Le résultat ne dépend pas du nombre d'images par seconde.
- Chaque règle mesurable a son contrôle dans `simulateur/tests/navigateur.mjs`.

Mesuré le 24/12/2026 : corps enfoncés de 4,5 cm au plus dans la mousse des sièges, jusqu'à 7 cm pendant qu'une personne s'assoit ; passants toujours à plus de 20 cm du centre d'un poteau ou d'un arbre.

L'aperçu d'un téléphone interdit `eval` et `blob:` : les modèles 3D ne doivent jamais en dépendre (contrôle « aperçu strict »).

Chocs (`chocs.js`, `degats.js`, `corps.js`, `ralenti.js`) : longueur écrasée = √(2E/k), avec k = 1 000 kN/m sur 90 cm puis 4 000 kN/m ; durée = un quart d'oscillation ; buste = pendule de 45 cm retenu par la ceinture ; personne heurtée = quinze points reliés, pesanteur et frottement de 0,7 au sol. Résistances retenues, ordres de grandeur à affiner : panneau 15 kN, feu 110 kN, lampadaire 180 kN, poteau électrique 300 kN.

Écarts connus, à corriger : les autres voitures suivent leur voie sans dérapage tant qu'elles n'ont pas été heurtées ; le relief ne fait pas décoller ni basculer la voiture (pas de tonneau) ; une porte ouverte ne heurte rien ; l'habitacle ne se déforme pas ; les vêtements, les cheveux et les bagages ne pèsent rien ; les objets posés dans la voiture n'existent pas encore ; maisons isolées et rochers ne sont pas solides.

Situations réelles à ajouter : panne et dépannage, crevaison, animal sur la route, véhicule de secours prioritaire, travaux, manifestation, malaise d'un autre usager, contrôle routier, objet oublié, fourrière.

## Lot 1 : places et personnages

| Élément | État | Précision |
|---|---|---|
| Cinq places, regard libre, retour rapide devant | fait | souris, clavier, tactile ; hauteur d'yeux propre à chaque place |
| Arrière de l'habitacle : banquette, appuie-têtes, montants, lunette, plage | fait | berline générique, aucun modèle réel |
| Trois rétroviseurs filmant la scène | fait | la carrosserie de la voiture n'y figure pas |
| Personnages de Cockpit School : modèles, squelettes, animations | fait | Quaternius, CC0 1.0 |
| Téléphones des passagers, vue depuis un passager ou un passant | fait | `simulateur/src/regards.js` |
| Conducteur et client visibles | fait | mains posées sur le volant par calcul : approché |
| Passants, sacs de courses | fait | en ville seulement |
| Coureurs | approché | animation de marche accélérée ; aucune animation de course disponible |
| Chariot de courses, occupants des autres voitures | à faire | |

## Lot 2 : ville vivante (à faire)

Oiseaux, chiens, chats, vent sur la végétation et le son, vent sur la trajectoire, collecte des déchets et
agents, livraisons, arbres de rue à la place des conifères.

## Lot 3 : véhicules

BMW, Toyota, Lexus, Mercedes-Benz et Porsche (Porsche : le plus récent, voir ci-dessous) ; Bugatti Chiron, Koenigsegg Jesko Absolut, Hennessey Venom F5.
**Décision** : une reproduction fidèle demande des modèles 3D dont la licence autorise l'usage, avec la
génération, la source et l'auteur. Sans eux, des véhicules originaux aux noms inventés, chacun avec sa
propre cabine. Ne jamais présenter la cabine générique comme l'intérieur d'un modèle réel.

Porsche, décision de l'auteur : le modèle le plus récent. Au 23/12/2026, le plus récent trouvé en production est le
Cayenne Coupé Electric (première mondiale le 24/04/2026, newsroom.porsche.com). La Mission S d'octobre 2026 est une
étude, et le Boxster électrique est annoncé pour 2027 : à revérifier au moment du lot.
Sans modèle 3D sous licence, un véhicule original au nom inventé remplace le véhicule de marque.

**Nouvelle décision du propriétaire, 28/12/2026** : ajouter les vraies marques sans attendre. Les 36 modèles de `simulateur/src/donnees/marques.js`
sont construits par l'application d'après leurs dimensions publiées et présentés comme approximatifs ; l'habitacle reste commun et cela est écrit.

## Lot 3 bis : équipements interactifs et physique (tous les véhicules, présents et futurs)

Les listes sont des exemples : inventorier d'abord les équipements réels de chaque modèle. Une commande sans
effet doit être signalée comme telle, jamais laissée utilisable en apparence.

| Équipement de la berline fictive | État |
|---|---|
| Direction, accélérateur, frein, sélecteur P R D B | fait |
| Clignotants, détresse, feux de croisement, klaxon, ceinture du conducteur | fait |
| Batterie, moteur thermique et puissance à l'écran | fait ; pas de compte-tours |
| Limiteur et régulateur de vitesse | fait |
| Contact (arrêt, accessoires, prêt), frein de stationnement, régime du moteur affiché | fait |
| Essuie-glaces (intermittent, lent, rapide), lave-glace, eau essuyée, feux de route | fait |
| Désembuage, buée, ventilation, climatisation | fait, calcul simplifié |
| Vitres, position partielle, blocage des commandes arrière | fait |
| Portes articulées, poignées, verrouillage, alarme sonore et lumineuse | fait ; pas de choc avec une porte ouverte |
| Rétroviseurs et siège du conducteur réglables, plafonnier | fait |
| Coffre, capot, boîte à gants | fait |
| Vue de l'extérieur, états partagés avec les cinq places | fait, carrosserie générique |
| Montée, ceintures et descente de un à quatre passagers, côté trottoir (`montee.js`) | fait |
| Appuie-têtes réglables, autres sièges, bagages, oubli de ceinture par un passager | à faire |
| Antibrouillards, prise accessoires, allume-cigare, toit ouvrant | non équipée, indiqué à l'écran |

Code : `simulateur/src/equipements.js`. Les actions `EQUIP.actions` servent au panneau, au clavier et aux éléments
touchés dans la scène ; un nouveau véhicule fournit sa géométrie et réutilise l'état et les actions.

Physique. Aujourd'hui : modèle longitudinal et latéral simplifié ; une collision est détectée, ralentit la
voiture et compte comme faute ; elle ne dépend ni de l'angle, ni de la masse de l'autre objet. À faire : moteur
physique 3D à pas fixe avec détection continue ; masse, inertie, angle et point d'impact, frottement,
restitution ; objets fixes, déplaçables, déformables, cassables, personnes articulées ; dommages avec effets.
Tests : chocs avant, latéral et arrière, faible et forte vitesse, même résultat à 30 et 120 images par seconde.
Limites à afficher : ni validation des lois physiques, ni reconstitution d'accident, ni prévision de blessure.
États partagés par toutes les places et caméras. Fumée ou vapeur : seulement avec une cause simulée.

## Lot 4 : simulation fantaisiste, à ne pas reproduire (commencé)

Fait le 24/12/2026 : choix entre cinq voitures originales (`simulateur/src/voitures.js`), circuit fermé fictif de 26 km sans
limitation, trafic en option, adhérence, puissance, traînée, appui, boîte et freinage calculés, temps et distances mesurés,
choc ou sortie de route qui termine l'essai, aucun effet sur les cours, les scores ou la gestion.
À faire : carrosserie et habitacle propres à chaque voiture (tous partagent ceux de la berline), dommages visibles,
poursuite policière, autoroutes réelles.

Mode séparé, 345 km/h et plus ; vitesse de la scène, compteur, accélération, freinage, sons et adhérence issus
du même calcul ; performances documentées et paramètres inventés distingués ; aucun effet sur « Compris »,
les scores, les examens ou la gestion.

Scénario « Excès de vitesse sur autoroute : poursuite policière », dans ce mode seulement :

- excès, détection, intervention, gyrophares et sirènes, demande d'arrêt ; suite selon les décisions ;
- ralentir et s'arrêter à un endroit approprié est toujours possible ; commande pour quitter à tout moment ;
- police, trafic, GPS, sons, lumières, rétroviseurs, freinage et chocs dans le même calcul ;
- véhicules et signalisation du pays représenté ; effets cinématographiques annoncés ;
- aucune récompense pour la fuite, aucun conseil d'évasion, aucune procédure présentée comme exacte ;
- récapitulatif final : physique simulée, éléments fantaisistes, limites et conséquences.

Nature et planète, 24/12/2026 : fait. Voir `docs/BLOCS.md`. Reste : bâtiments, routes et panneaux propres à chaque pays, circulation à
gauche (Japon, Royaume-Uni, Pakistan), animaux, saisons, mesure de la fluidité sur un vrai téléphone.

## Lot 5 : police et conséquences (commencé)

Fait : arrêt interdit et accident ; catalogue `simulateur/src/infractions.js`, surveillé dans tous les modes ; police qui suit, arrête et
verbalise ; refus d'obtempérer ; circuit fermé sans Code au choix en mode fantaisiste.
Reste : infractions marquées « Pas encore », règles du métier de VTC, procédures par pays. Une sanction ajoutée doit citer son article et
avoir été vérifiée sur une source officielle.

Détection, demande d'arrêt, contrôle, suites ; véhicules et agents selon le pays ; procédures et sanctions
documentées et datées. Alcool : effets annoncés comme approximation pédagogique. Montrer les risques et les
conséquences, jamais comment éviter un contrôle.

## Lot 6 : routes réelles et GPS

| Élément | État | Précision |
|---|---|---|
| Position unique pour la scène, l'écran embarqué et la vue agrandie | fait | `simulateur/src/geo.js` |
| Conversion scène ↔ latitude et longitude | fait | nord = +z, est = −x, plan tangent WGS84 ; testée dans les deux sens |
| Marqueur à la position réelle, sans recalage | fait | sortie de route signalée |
| Carte fictive annoncée, sans coordonnées | fait | toutes les routes sont fictives, sauf la D 10 |
| D 10 de Cuis à Avize (Marne), 6,6 km | fait | Overture Maps et Copernicus DEM ; `scripts/lieu-reel.py` ; limites dans `suivi/SOURCES_ET_LICENCES.md` |
| Suite de la route hors zone documentée | fait | 5 km inventés en conduite libre, annoncés par un message et par le GPS |
| Monde ouvert (§ 28) | à faire | architecture proposée dans `suivi/EXIGENCES.md` |
| Tronçons réels d'autoroute française et d'Autobahn | à faire | route, tronçon, voies, échangeurs, relief, signalisation, source et date |
| Fond de carte complet | à faire | OpenStreetMap (ODbL) : attribution et obligations de partage à respecter |
| Intersections au choix, détour, recalcul, sens inverse | à faire | demande un réseau routier ; le moteur suit aujourd'hui une seule route |

Exigences pour tout tronçon annoncé comme réel, dans tous les modes :

- tracé, courbure, voies, largeurs, échangeurs, ponts, tunnels, passages à niveau, marquages, signalisation ;
- deux routes qui se croisent sur la carte ne forment pas toujours une intersection : niveaux respectés ;
- altitudes et pentes tirées de données de terrain ; la chaussée ne flotte pas et ne traverse pas le sol ;
- distances et dénivelés identiques dans la scène, le GPS et les calculs de conduite ;
- registre par tronçon : source, date, résolution, licence, limites, points de référence contrôlés ;
- donnée manquante signalée comme approximative ; décor inventé jamais présenté comme un lieu réel.

Les Autobahn ne sont pas toutes sans limitation : reprendre la signalisation du tronçon documenté.

## Lot 7 : passagers difficiles et situations à risque (à faire)

Cahier des scénarios : `SCENARIOS_PASSAGERS.md`. Personnages, dialogues à choix, conséquences et débriefing.

## Piste future, hors chantier : monde commun avec Cockpit School

Un avion de Cockpit School pourrait être vu depuis une voiture lorsque leurs positions et leurs horaires
simulés correspondent à un passage réellement observable. Être dans le même pays ne suffit pas : il faudrait
partager coordonnées, altitude, temps simulé et conditions de visibilité. Pour le moment : aucun
développement, aucune dépendance. Seules contraintes gardées : coordonnées (`geo.js`) et temps simulé
(`clockStart` + `st.t`, en secondes) clairement définis.
