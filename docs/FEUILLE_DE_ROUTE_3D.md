# Monde 3D : feuille de route et suivi

Mise à jour : 23/12/2026. États : **fait** (implémenté et testé), **approché**, **à faire**, **décision**.

## Lot 1 : places et personnages

| Élément | État | Précision |
|---|---|---|
| Cinq places, regard libre, retour rapide devant | fait | souris, clavier, tactile ; hauteur d'yeux propre à chaque place |
| Arrière de l'habitacle : banquette, appuie-têtes, montants, lunette, plage | fait | berline générique, aucun modèle réel |
| Trois rétroviseurs filmant la scène | fait | la carrosserie de la voiture n'y figure pas |
| Personnages de Cockpit School : modèles, squelettes, animations | fait | Quaternius, CC0 1.0 |
| Conducteur et client visibles | fait | mains posées sur le volant par calcul : approché |
| Passants, sacs de courses | fait | en ville seulement |
| Coureurs | approché | animation de marche accélérée ; aucune animation de course disponible |
| Chariot de courses, occupants des autres voitures | à faire | |

## Lot 2 : ville vivante (à faire)

Oiseaux, chiens, chats, vent sur la végétation et le son, vent sur la trajectoire, collecte des déchets et
agents, livraisons, arbres de rue à la place des conifères.

## Lot 3 : véhicules

BMW, Toyota, Lexus et Mercedes-Benz ; Bugatti Chiron, Koenigsegg Jesko Absolut, Hennessey Venom F5.
**Décision** : une reproduction fidèle demande des modèles 3D dont la licence autorise l'usage, avec la
génération, la source et l'auteur. Sans eux, des véhicules originaux aux noms inventés, chacun avec sa
propre cabine. Ne jamais présenter la cabine générique comme l'intérieur d'un modèle réel.

## Lot 4 : simulation fantaisiste, à ne pas reproduire (à faire)

Mode séparé, 345 km/h et plus ; vitesse de la scène, compteur, accélération, freinage, sons et adhérence issus
du même calcul ; performances documentées et paramètres inventés distingués ; aucun effet sur « Compris »,
les scores, les examens ou la gestion.

## Lot 5 : police et conséquences (à faire)

Détection, demande d'arrêt, contrôle, suites ; véhicules et agents selon le pays ; procédures et sanctions
documentées et datées. Alcool : effets annoncés comme approximation pédagogique. Montrer les risques et les
conséquences, jamais comment éviter un contrôle.

## Lot 6 : routes réelles et GPS

| Élément | État | Précision |
|---|---|---|
| Position unique pour la scène, l'écran embarqué et la vue agrandie | fait | `simulateur/src/geo.js` |
| Conversion scène ↔ latitude et longitude | fait | nord = +z, est = −x, plan tangent WGS84 ; testée dans les deux sens |
| Marqueur à la position réelle, sans recalage | fait | sortie de route signalée |
| Carte fictive annoncée, sans coordonnées | fait | toutes les routes actuelles sont fictives |
| Tronçons réels d'autoroute française et d'Autobahn | à faire | route, tronçon, voies, échangeurs, relief, signalisation, source et date |
| Fond de carte | à faire | OpenStreetMap (ODbL) envisagé : attribution et obligations de partage à respecter |
| Intersections au choix, détour, recalcul, sens inverse | à faire | demande un réseau routier ; le moteur suit aujourd'hui une seule route |

Les Autobahn ne sont pas toutes sans limitation : reprendre la signalisation du tronçon documenté.

## Piste future, hors chantier : monde commun avec Cockpit School

Un avion de Cockpit School pourrait être vu depuis une voiture lorsque leurs positions et leurs horaires
simulés correspondent à un passage réellement observable. Être dans le même pays ne suffit pas : il faudrait
partager coordonnées, altitude, temps simulé et conditions de visibilité. Pour le moment : aucun
développement, aucune dépendance. Seules contraintes gardées : coordonnées (`geo.js`) et temps simulé
(`clockStart` + `st.t`, en secondes) clairement définis.
