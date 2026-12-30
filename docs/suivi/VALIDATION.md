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

La suite complète se lance d'un bloc (`npm run test:navigateur`) ou en quatre parties (`PARTIE=1`, `2`, `3`, `4`). GitHub lance les huit combinaisons en parallèle ; aucun contrôle n'a été retiré.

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

## Monde réel, 20 km autour de la voiture (28/12/2026)

Contrôle automatique `simulateur/tests/monde.mjs` : 18 réussis, 0 échec sur ordinateur, 18 réussis, 0 échec sur téléphone. La carte est fabriquée par le contrôle : il ne dépend pas d'internet et chaque résultat est connu d'avance.

Mesures sur les vraies cartes, version 2026-12-16.0, sur une machine sans carte graphique [OBSERVÉ] :

| Lieu | Bâtiments chargés | Tronçons de rue sur 20 km | Bâtiments | Données reçues |
|---|---|---|---|---|
| Paris | 20 km | 441 580 | 1 421 786 | 328 Mo |
| Paris | 5 km | 441 580 | 140 349 | 215 Mo |
| Cuis, près d'Épernay | 20 km | 21 995 (20 carreaux manquaient encore) | 91 442 | 22 Mo |
| Cuis, près d'Épernay | 5 km | 20 651 (55 carreaux manquaient encore) | 17 029 | 15 Mo |

- Départ possible après 4 à 13 s ; 20 km complets à Paris en moins de deux minutes.
- Plus long arrêt de l'image dû au décor en roulant dans Paris : 0,13 s, contre 4 s avant le découpage du travail.
- Conduites sans erreur : 15 km en campagne, 5 km avec 33 choix de rue, 3 km dans Paris avec 15 choix, rond-point de l'Étoile, Reims, 6 km sur l'A 4.
- Virages : rayon de 5,5 m au moins sur ces parcours. Écart maximal avec l'axe de la carte : 4,2 m, dans les virages serrés.

### Itinéraire vers une adresse (28/12/2026)

Contrôles automatiques sur carte fabriquée, ordinateur et téléphone : adresse trouvée, trajet continu et permis, durée égale à celle d'un calcul écrit séparément dans le test, déviation, arrivée à moins de 32 m.

Essais sur les vraies cartes, conduits par un pilote d'essai : Épernay vers 12 rue Pasteur, Avize, 14,1 km jusqu'à l'arrivée ; Louvre vers 10 rue de la Paix, Paris, 2,1 km jusqu'à l'arrivée. Calcul de l'itinéraire : moins de 0,4 s sur l'ordinateur de test.

### Courses entre deux vraies adresses (28/12/2026)

Contrôles automatiques sur carte fabriquée : tracé, distances et prix de chaque demande, voiture au même endroit après l'acceptation, client rejoint et dépose à moins de 32 m des adresses, kilomètres à vide et en charge, reprise au point de dépose.

Essai sur la vraie carte : Reims, 21 rue David vers 22 rue Pierre Corneille, 1,4 km d'approche et 2 km de course, conduits par un pilote d'essai jusqu'à la dépose. Demandes également produites à Paris et à Épernay, en 3 s environ.

### Zone légère de 300 km (28/12/2026)

| Lieu | Carreaux | Données ajoutées | Durée de chargement |
|---|---|---|---|
| Épernay | 53 | 20,9 Mo | 18 s |
| Chamonix | 42 | 15,5 Mo | 15 s |
| Lausanne | 53 | 28,7 Mo | 18 s |

Ces mesures comprennent la fin du chargement de la zone détaillée pendant la même période.

| Grand trajet | À vol d'oiseau | Distance estimée au départ | Durée estimée |
|---|---|---|---|
| Épernay, 10 rue de la Paix à Paris | 120 km | 147 km | 1 h 57 |
| Épernay, Lille | 190 km | 231 km | 2 h 31 |
| Épernay, Strasbourg | 281 km | 357 km | 3 h 44 |
| Chamonix, Lyon | 159 km | 223 km | 2 h 13 |

Un grand trajet a été conduit jusqu'au bout par un pilote d'essai : Épernay vers la rue de Vesle à Reims, 27,0 km pour 26,1 km annoncés. Les quatre autres sont calculés, pas conduits.

Non vérifié : fluidité sur un vrai téléphone et avec une carte graphique ; mémoire d'un téléphone pour Paris sur 20 km ; pays autres que la France ; essai à la main par le propriétaire.

### Rangées de sièges, 7 à 9 places (28/12/2026)

- Modèles : Mercedes-Benz Classe V (8), Toyota Proace Verso (9), Dacia Jogger (7).
- Contrôlé par `simulateur/tests/commandes.mjs` : chaque place existe, la voiture pleine se remplit et se vide, chacun boucle sa ceinture, le siège du deuxième rang se relève puis revient, aucun corps du troisième rang ne traverse les sièges de devant (tolérance 1 cm), refus de basculer un siège occupé.
- Jogger : troisième rang rabattu pour les valises, gardé à plat tant qu'elles y sont ; un siège replié ne reçoit plus personne.
- Défaut trouvé par ces essais et corrigé : vu de dehors, le troisième rang refusait de se rabattre parce que la dernière place regardée comptait comme occupée.
- Ligne « Accoudoir : rangement » retirée pour le Proace : une place centrale à l'avant remplace l'accoudoir.
- Essai unitaire : places, ordre des clients et nombre de clients demandé pour chaque voiture.
- Non simulé : banquettes démontables, repli du troisième rang du Proace.

### Portes latérales coulissantes (28/12/2026)

- Modèles : Mercedes-Benz Classe V et Toyota Proace Verso, portes arrière gauche et droite.
- Contrôlé par `simulateur/tests/commandes.mjs` : la porte se décolle de la caisse puis recule de 1,10 m, dans l'habitacle et sur la carrosserie ; elle ne dépasse pas le pare-chocs arrière ; les portes avant restent battantes ; refus en roulant.
- Trappe à carburant ouverte : la porte gauche s'arrête à mi-course, règle de la notice du Proace, reprise pour la Classe V faute de source. Porte gauche ouverte : la trappe est refusée.
- Obstacle : la porte motorisée de la Classe V se rouvre, celle du Proace refuse de se fermer sur un passager.
- Montée et descente voiture pleine : au moins 20 cm entre le centre de chaque passager debout et la porte ouverte.
- Estimé : course, durée, écart et place des poignées.

### Commandes propres aux modèles, quatre lots (28/12/2026)

| Contrôle | Ordinateur | Téléphone |
|---|---|---|
| 22 modèles, inventaire complet, 92 à 105 contrôles chacun | 22 sans échec | 22 sans échec |
| Deuxième lot : Tesla Model 3 et Model Y, Volkswagen ID.7 et Passat, Hyundai IONIQ 6, 95 à 97 contrôles chacun | 5 sans échec | 5 sans échec |
| Troisième lot : Audi A6, Skoda Superb, Peugeot 508, 96 à 98 contrôles ; Dacia Jogger et Bigster, 102 contrôles chacun | 5 sans échec | 5 sans échec |
| Quatrième lot : Porsche Cayenne Coupé Electric, Bugatti Chiron, Koenigsegg Jesko Absolut, Hennessey Venom F5, 93 à 99 contrôles chacun | 4 sans échec | 4 sans échec |

Chaque commande est cliquée ou touchée dans la scène, sur chaque modèle. Les valeurs attendues sont écrites à part du code, dans `tests/commandes.mjs`. À chaque envoi, GitHub Actions rejoue l'inventaire complet de la Corolla et les contrôles propres aux 36 modèles.

Voitures à deux places : banquette, portes et vitres arrière retirées, avec leurs commandes ; cloison et lunette derrière les sièges. Quatre places dans la Porsche. Les boutons de place, les clients à bord et les courses proposées suivent ce nombre : une course de quatre clients ne part jamais dans une voiture de trois places libres.

Boîte manuelle et deux carburants, mesurés en roulant sur les deux Dacia : retenue de chaque rapport, force en première et en troisième, refus d'un rapport trop court ou de la marche arrière en roulant, refus sans pédale d'embrayage, calage puis redémarrage, passage au GPL à la première accélération, consommations séparées, retour à l'essence quand le GPL est vide, arrêt et refus de démarrer sans essence. Mesure à part, en passant les rapports près du régime maximal : 0 à 100 km/h en 14,2 s (Jogger) et 13,0 s (Bigster), pour 11 à 12 s et 10 s publiés ; l'écart vient des passages de rapport simulés, assez lents.

Non validé : essai à la main par le propriétaire ; vrai téléphone ; fidélité des planches de bord ; valeurs signalées comme estimées.

## Personnages, échanges et scènes de rue (29/12/2026)

- Yeux : pour onze visages, l'œil est peint en couleur vive et les points visibles sont comptés. Fermé, il en reste au plus 3 %. Un premier essai a échoué chez les hommes et l'enfant (6 à 11 % visibles) : la paupière du bas a été corrigée.
- Tous les personnages présents dans la rue et la voiture clignent, chacun à son rythme.
- Regard trop long : réplique exacte, tête tournée vers le chauffeur, téléphone baissé. Un coup d'œil de deux secondes et une marche arrière ne déclenchent rien.
- Demandes du client : aucune sans raison ; vitesse, freinages, chaleur, froid, vitre, conversation et arrivée, chacune avec sa conséquence relue.
- Moto : dépassement par la gauche à plus de 50 cm, puis retour sur la file. Vélo : passage à droite de la voiture arrêtée, sans contact.
- Vol de sac : le sac change réellement de main. Accident : tous les objets sont hors de notre route.

Non validé : essai à la main par le propriétaire ; réalisme des répliques auprès de chauffeurs en exercice.

Défaut trouvé par ces essais : l'agent de police, ou le client qui attend, restait en mémoire quand on quittait la conduite pendant sa présence. Corrigé dans `simulateur/src/vie.js` (`V.fin`).

## Dialogues du métier (29/12/2026)

- Page : les 220 situations sont jouées une par une avec toutes leurs réponses ; chacune a une explication, un personnage nommé et au moins une bonne réponse.
- Au volant : 20 répliques, vérifiées par famille de fait (freinage brusque, ralentisseur, feu orange, piéton, vélo dépassé de trop près, virage, pluie, arrêt long, moto, vélo à droite, conversation). Sans fait constaté, rien ne se dit.
- Clignement des yeux : le contrôle en intégration continue a échoué une fois, car il attendait encore un passant sorti de la rue. Le contrôle ne compte plus que les personnes présentes ; raison écrite dans le test.

## Modes de conduite et heure de la première image (29/12/2026)

- Modes de conduite : 14 modèles contrôlés un par un au format ordinateur, aucun échec ; Corolla et Cayenne aussi au format téléphone. Un modèle sans source (Chiron, Série 3) ne montre pas le bouton.
- Défaut trouvé en intégration continue : sur une machine lente, la première image portait une heure antérieure à la fin de la préparation. Le temps reculait et une erreur survenait dans les échanges. La durée d'une image est maintenant toujours positive ; un contrôle le vérifie.
- Regard vers la passagère : le contrôle attend trois images calculées au lieu d'une durée fixe, trop courte sur une machine lente.

## Scènes de rue du catalogue et dialogues au volant (29/12/2026)

- Contrôle en ligne de 374cb1d : 7 parties réussies ; ordinateur 3, 681 réussis et 1 échec (la réplique du regard trop long attendait 80 images en deux minutes, trop pour une machine lente ; non reproduit ailleurs). Contrôle réécrit par pas de temps, avec la durée de quatre secondes vérifiée.
- Contrôle en ligne de c96db59 : toutes les parties réussies (ordinateur et téléphone).
- Dernière question du client à l'arrivée, client installé : essais par blocs, ordinateur et téléphone, aucun échec ; suite complète laissée au contrôle en ligne.
- Contrôle en ligne de 8b3495b, téléphone 1 : 1 échec sur 313 (grand trajet de 300 km). L'essai roulait 1,6 km d'une traite sans laisser la carte se charger ; la voiture s'arrêtait à la fin de la carte lue, ce qui est le comportement voulu. Essai refait par étapes de 200 m, 37 contrôles réussis dans chaque format.
- Séquences filmées : 36 véhicules sur 36, chaque geste avec son effet relu, 0 erreur de console (`SEQUENCES.md`). Regardées par planches d'images, pas encore par le propriétaire.
- 31 scènes jouées une par une aux formats ordinateur et téléphone : placement, dialogue du catalogue, aucune personne heurtée quand le chauffeur s'arrête, puis tout est retiré et les feux reviennent.
- Garde-fous vérifiés : aucune scène à l'examen ni sans circulation, aucune scène sensible au hasard, six scènes différentes d'affilée.
- Au volant : 40 répliques déclenchées par un fait relu, avec pour plusieurs un contrôle du cas contraire (feu rouge sans passant, retard au vert sans voiture derrière, portière fermée, véhicule de secours sans sirène).
- Défaut corrigé : la personne assise au sol, dans la scène d'accident, tenait en équilibre sur ses pieds ; elle est maintenant vraiment assise.
- Non validé : essai à la main par le propriétaire ; relecture des conseils de santé et de sécurité par un professionnel.
- 20 dialogues et 3 scènes de plus au volant (portière, ceinture, contrôle, dépose, voiturier, joggeur, agent) : 14 contrôles par format, ordinateur et téléphone, aucun échec, avec le cas contraire pour chacun des faits de circulation. Montée, police et scènes nouvelles rejouées sans échec. Images relues : sur petit écran le bandeau de montée cachait la question ; il se retire maintenant pendant un échange.
- Contrôle en ligne de 4f2e124 : 704 réussis et 2 échecs dans la partie des scènes, ordinateur et téléphone. 1) L'essai général demandait le voiturier sur une course sans hôtel : il a maintenant son seul essai propre, et l'application explique ce qu'il faut pour le voir. 2) Un essai mettait les passants de côté sans les remettre, ils n'étaient donc jamais libérés : reproduit (8 passants écartés, 8 non libérés), essai corrigé ; aucune fuite sur les autres sessions rejouées.
- Contrôle en ligne de a35aa5e : toutes les parties réussies, 2 246 contrôles.
- Course qui change en route : six cas (arrêt, attente, destination ; enregistré ou non), arrêt dépassé, double file, examen et arrivée proche ; ordinateur et téléphone, aucun échec. Images relues à vitesse réelle : ceinture retendue sur le buste, bras exclus du calcul, nom de la personne qui monte, arrêt annoncé dans « À surveiller ».
- Contrôle en ligne de 5bdbeeb : toutes les parties réussies, 2 260 contrôles.
- Gestes du client et chiens : huit gestes (visible avant la réplique, objet à la bouche puis au repos, suite de la réponse), réveil en route et à la dépose, miettes et odeur pour le client suivant, cinq cas de chien, refus à l'examen ; ordinateur et téléphone, 18 contrôles chacun, aucun échec. Images relues : bras droit qui restait levé après un geste, corrigé. Texte corrigé dans le catalogue : le siège avant s'avance, il ne recule pas, pour faire de la place au chien guide.
- Contrôle en ligne de 424b7a9 : toutes les parties réussies, 2 292 contrôles.
- Enfants à bord : cinq cas de siège (4 et 8 ans, bon ou mauvais siège, sur les genoux), infraction R412-2, correction à l'arrêt, enfant qui se détache, mineur seul, course sans enfant ; ordinateur et téléphone, 10 contrôles chacun, aucun échec. Images relues : assise relevée, sangles posées sur le buste sans compter la tête. Règles relues sur justice.fr et sur le dépliant de la Sécurité routière.
- Contrôle en ligne de 79df8ea : toutes les parties réussies, 2 308 contrôles.
- Aide hors de la voiture : fauteuil pliant et client non voyant, bonnes et mauvaises réponses, voiture générique et Corolla, refus, bouton « Passer » ; le chauffeur ne traverse pas la carrosserie, le fauteuil entre entièrement dans le coffre, portes et coffre refermés avant de repartir ; ordinateur et téléphone, 18 contrôles chacun, aucun échec. Images relues au départ et à l'arrivée.
- Défaut corrigé, valises : sur les modèles de marque, plus courts que l'habitacle commun, elles dépassaient à l'arrière. Premier contrôle en ligne (a4744b9) : un échec par écran, les valises entraient de 3 cm dans le dossier. Elles sont maintenant posées à plat, deux côte à côte et la troisième par-dessus. Contrôle ajouté sur cinq modèles, mesures relues sur 21.
- Défaut corrigé, cinq hybrides rechargeables (330e, 530e, C 300 e, E 300 e, Prius) : la trappe de recharge et le point de prise en charge portaient le même nom dans le code ; le client restait muet et ses bagages disparaissaient. La trappe est renommée et le contrôle « trappe et prise du bon côté » vérifie aussi que l'approche n'est pas relancée.
- Contrôle en ligne de 6ec4c00 : toutes les parties réussies, 2 340 contrôles.
- Paiement et après-course : onze déroulements (carte acceptée, refusée puis acceptée, cliente enfermée, sans réponse, départ sans payer avec ou sans poursuite, portefeuille vu, réclamé, ignoré, bouton « Passer »), cas refusés et comptes (une course impayée n'entre pas en recette) ; ordinateur et téléphone, 15 contrôles chacun, aucun échec. Images relues : le terminal montrait son dos au chauffeur et le portefeuille était caché par le siège avant, corrigés.
- Contrôle en ligne de 74ee085 : toutes les parties réussies, 2 366 contrôles.
- Radio et musique à bord : son relevé à la sortie de la radio pour les cinq programmes, plus faible quand on baisse, étouffé depuis le trottoir, nul à l'arrêt ; les quatre répliques avec leurs réponses, client endormi réveillé par un volume fort ; ordinateur et téléphone, 9 contrôles chacun, aucun échec. Écran central : 9 touches ajoutées à la liste (stations, marche, volume, téléphone du client, onglet), vérifiées une à une sur la Corolla. L'écoute par une personne reste à faire.
- Contrôle en ligne de 717ce72 : toutes les parties réussies, 2 398 contrôles.
- Grossesse, bébé et poussette : ventre visible debout et assise, sangle basse mesurée sous le ventre, faute si la voiture roule sans ceinture ; bébé dos à la route dans une coque, poussette pliée entièrement dans le coffre (voiture générique et Corolla), pleurs après un freinage brusque ou une musique forte, dépose sur le trottoir ; ordinateur et téléphone, 25 contrôles chacun, aucun échec. Profondeur de coffre relevée sur les 30 modèles concernés. Images relues : corps déformé au premier rendu (mauvaise matrice), repose-pieds de la poussette qui traversait la nacelle une fois pliée, poussette plus large que le coffre de la Corolla, corrigés. Conseils de santé non relus par un professionnel.
- Défaut corrigé, trouvé par un essai interrompu une fois : une course lancée moins de 0,6 s après la fin d'une autre était coupée par la fermeture de la première. Contrôle ajouté.
- Contrôle en ligne de 01b9882 : toutes les parties réussies, 2 446 contrôles. Défaut vu ensuite en comptant : le dialogue du client âgé était annoncé « au volant » sans pouvoir y arriver ; corrigé, contrôle ajouté.
- Contrôle en ligne de ac83bcf : toutes les parties réussies, 2 448 contrôles.
- Point de prise en charge : client en retard (attendu, sans réponse, chauffeur qui part), introuvable (guidé, avertisseur), autre personne à la porte (nom vérifié ou non), arrivée après l'approche, bouton « Passer », cas refusés, comptes sans recette ; ordinateur et téléphone, 15 contrôles chacun, aucun échec. Images relues de l'intérieur et de l'extérieur. Défaut corrigé pendant l'essai : la personne restait devant la porte sans l'atteindre.
- Contrôle en ligne de ba97d62 : 1 échec par écran dans la partie des scènes, et la partie « téléphone 1 » interrompue. Deux défauts du nouveau lot, corrigés : une personne restait en mémoire quand on quittait la course pendant la rencontre ; « Passer » avant le chargement des personnages arrêtait l'application. Contrôle ajouté pour les deux ; les passants contournent aussi ces personnes.
- Contrôle en ligne de 4df11c4 : aucun échec sur les 1 656 contrôles terminés, mais « ordinateur 3 » a été coupée par la limite de 40 minutes avant son résultat ; ce lot n'est donc pas validé sur elle. Cette partie est maintenant coupée en deux (3 et 4), avec les mêmes contrôles.
- Contrôle en ligne de a1dfc61 : les huit parties réussies, 2 480 contrôles.
- Groupe trop nombreux, bagages en trop, client âgé (30/12/2026) : chaque réponse, l'absence de réponse, le départ de la voiture, « Passer », les cas refusés, la fin de course sans recette ; ordinateur et téléphone, 13 contrôles par écran. Trouvé en les écrivant : « Passer » laissait la question du client âgé ouverte, et partir sans les clients comptait aussi leurs valises comme oubliées ; corrigés.
- Contrôle en ligne de f5fb246 : les huit parties réussies, 2 506 contrôles.
