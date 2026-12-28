# Résultats de validation

Mise à jour : 28/12/2026. Formats : ordinateur 1366 × 768 et téléphone 390 × 844, sous Chromium avec rendu logiciel.

| Contrôle | Résultat | Portée |
|---|---|---|
| Lint, neuf tests unitaires, socle, construction | réussis | version de ce lot |
| Premier lot : téléphones, vues, approche, étapes | 14 sur 14 sur ordinateur, 14 sur 14 sur téléphone | version `87a2b97` |
| Compte sur le téléphone du chauffeur, avec le vrai serveur PHP local | 15 sur 15 | version `87a2b97` |
| Route réelle et berline de référence | 10 sur 10 sur ordinateur, 10 sur 10 sur téléphone | version de ce lot |
| Navigation, toutes les pages, langues | 140 sur 140 sur ordinateur, 141 sur 141 sur téléphone | version de ce lot |
| Marche à 8 % de pente, demi-tour, variété | 4 sur 4 sur ordinateur et sur téléphone | version de ce lot |
| Suite complète, version `4bc415c` | téléphone : 406 réussis, 2 échecs ; ordinateur : 415 réussis, 1 échec, à la limite des 40 minutes. Échecs corrigés depuis (détail dans `DIAGNOSTICS.md`) | GitHub Actions |
| Suite complète | exécutée par GitHub Actions à chaque envoi : lire le résultat du dernier envoi | https://github.com/JD-Dimitri/vtc-simulator/actions |

## Mesures sur la D 10

| Mesure | Résultat |
|---|---|
| Écart du tracé lissé avec la carte | 0,3 m médian, 1,1 m au plus |
| Écart entre le GPS et la voiture | inférieur à 1 mm |
| Altitudes | 87 à 204 m ; pente la plus forte 8,2 % |
| Pesanteur retrouvée sur les pentes | 9,76 m/s² pour 9,81 attendus |
| Arrêt depuis 50 km/h, sans temps de réaction | 16,3 à 17,1 m de 20 à 120 calculs par seconde |
| Même arrêt en montant et en descendant | 15,7 m et 19,8 m |
| Accélération en virage | 7,5 m/s² au plus |
| Choc contre un bâtiment | voiture arrêtée par le mur à 20, 50 et 80 km/h |
| Triangles affichés, après la zone documentée | environ 60 000 par image, 132 appels de dessin |

## Non vérifié

- Fluidité sur un vrai téléphone et sur un ordinateur avec carte graphique.
- Essai à la main du parcours complet par le propriétaire.
- Comparaison de la physique avec un logiciel ou des mesures de référence. Ces contrôles prouvent la cohérence du calcul, pas l'exactitude d'une voiture réelle.

La suite complète se lance d'un bloc (`npm run test:navigateur`) ou en trois parties (`PARTIE=1`, `2`, `3`). GitHub lance les six combinaisons en parallèle ; aucun contrôle n'a été retiré.

## Modèles de marque (28/12/2026)

- 36 modèles : vitesse maximale à 1 km/h près et 0 à 100 km/h à 6 % près de la valeur retenue (contrôle `unitaires.test.mjs`).
- 36 carrosseries : longueur (12 cm de tolérance pour les pare-chocs) et hauteur (2 cm) comparées aux valeurs publiées.
- Critères VTC recalculés pour chaque modèle ; coût de l'énergie contrôlé pour une électrique, une GPL et une diesel.
- Non validé : ressemblance de style, consommation réelle, étagement de la boîte de vitesses.

## Commandes interactives, véhicule de référence (28/12/2026)

| Contrôle | Résultat |
|---|---|
| Commandes de la Toyota Corolla hybride, clic réel dans la scène, ordinateur | 103 réussis, 0 échec |
| Les mêmes, toucher réel, téléphone | 103 réussis, 0 échec |
| Suite ordinateur, partie 1 | 279 réussis, 0 échec, avant le dernier déplacement de l'écran central |
| Suite complète des six parties | exécutée par GitHub Actions à l'envoi de ce lot : lire le résultat |

Le contrôle des touches de l'écran attend maintenant six images au lieu de 170 ms : sur une machine lente, l'écran n'était pas encore redessiné. La vérification elle-même n'a pas changé.

Non validé : essai à la main par le propriétaire ; les 35 autres modèles ; fidélité à la planche de bord de la Corolla.
