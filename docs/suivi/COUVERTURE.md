# Matrices de couverture

Mise à jour : 28/12/2026. **C** : contrôle automatique. **V** : regardé sur une capture. **–** : présent, non vérifié séparément. **absent** : n'existe pas. Rien n'est étendu d'un véhicule à un autre.

## Véhicules

| Véhicule | Extérieur | Habitacle | Équipements | Conduite | Route réelle |
|---|---|---|---|---|---|
| Berline hybride (référence) | V | V | C, voir ci-dessous | C | C |
| Citadine électrique | – | celui de la berline, annoncé | – | – | possible, non vérifiée |
| GT huit cylindres | – | celui de la berline, annoncé | – | – | possible, non vérifiée |
| Hypercar seize cylindres | – | celui de la berline, annoncé | – | C sur circuit : vitesse, freinage, sortie de route | possible, non vérifiée |
| Hypercar ultralégère | – | celui de la berline, annoncé | – | – | possible, non vérifiée |
| Circulation : berline, citadine, SUV, van, utilitaire, autobus, porteur | C pour longueur, largeur, sol et masse | absent | feux | C pour les chocs avec la berline | – |
| Police, pompiers, ambulance | C pour les dimensions et les gyrophares | absent | feux | C pour la police | – |

## Berline : équipement × place × caméra

| Équipement | État | Conducteur | Passagers | Extérieur |
|---|---|---|---|---|
| Direction, accélérateur, frein, sélecteur, frein de stationnement | C | C | – | – |
| Contact, compteur, témoins | C | V | – | absent |
| Clignotants, feux, avertisseur | C | V | – | – |
| Essuie-glaces, lave-glace, désembuage | C | V | – | – |
| Vitres, portes, verrouillage, alarme | C | – | – | – |
| Limiteur et régulateur | C | V | – | absent |
| Rétroviseurs | C | V | – | – |
| GPS de bord | C | V | – | absent |
| Téléphone du chauffeur | C | V | V | absent |
| Coffre, capot, boîte à gants | C | – | – | – |
| Écran central à sept pages, boutons du volant, caméra de recul | C | C | – | absent |
| Pare-soleil, aérateurs, accoudoir, pédales, ceinture, appuie-tête du conducteur | C | C | – | – |
| Feux de recul, brouillard arrière, trappe et plein ou recharge | C | C | – | C pour la trappe et le plein, V pour les feux |
| Radio de bord : quatre stations inventées, volume, téléphone du client | C | – | – | – |
| Prise accessoires, antibrouillards avant, réglage du volant | absent | | | |

Détail par commande, avec conditions et résultats : `MATRICE_VEHICULES.md`.

## Personnages

| Personnage | Animation | Objet porté | Terrain | Caméra | État |
|---|---|---|---|---|---|
| Passant | marche, pauses | sac ou aucun | trottoir plat | conducteur, extérieur | C |
| Passant | marche | aucun | pente de 8 %, montée et descente | mesure sans caméra | C : hauteur du pied à 1 cm près de celle du plat, buste droit |
| Passant | demi-tour | – | plat | mesure sans caméra | C : pivot puis départ, sans marche à reculons |
| Passant | arrêt, reprise | – | plat | – | C pour les rotations |
| Coureur | course | aucun | plat | – | C pour les rotations |
| Chauffeur | assis, mains au volant | téléphone sur support | voiture | conducteur | V |
| Passager | assis | téléphone en main droite | voiture | ses yeux, conducteur | C |
| Passager | montée et descente | valise | trottoir plat | conducteur, extérieur | C |
| Policier, gendarme | contrôle | documents | bord de route | conducteur | C |
| Livreur, éboueur, chien, chat, oiseau | absent | | | | à faire |
