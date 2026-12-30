# Bilan de bascule

Document de passation : il doit suffire pour reprendre le projet sans les conversations précédentes.

Mise à jour : 29/12/2026 (Europe/Paris)

| Élément | Valeur |
|---|---|
| Projet | VTC Simulator |
| Dépôt | https://github.com/JD-Dimitri/vtc-simulator |
| Branche de travail | `feature/design-habitacle`, partie de `develop` (`46fbfaa`), non fusionnée |
| Dernier commit | `git log -1 origin/feature/design-habitacle` |
| État Git | tout est envoyé sur GitHub ; aucune fusion, aucun déploiement |
| Suivi détaillé | `docs/suivi/README.md` |
| Application | `simulateur/` (voir `simulateur/README.md`) |

## Ajouts du 28/12/2026 (branche de travail)

- Nouveau design, cinq rubriques, poste de conduite à trois écrans.
- Véhicules de la circulation et des secours redessinés ; bouton « Marques fictives » (J3DS, Velocity VTC Coopt).
- Rotation des personnages corrigée ; cause dans `docs/suivi/DIAGNOSTICS.md`.
- Téléphone du chauffeur interactif : demandes, course en sept étapes, activité, compte.
- Téléphones des passagers tenus en main ; vue depuis un passager ou un passant.
- Approche du client conduite avant la prise en charge ; même position sur tous les écrans.
- Première route réelle : D 10 de Cuis à Avize, 6,6 km (`simulateur/scripts/lieu-reel.py`).
- Passants : marche en pente, demi-tours, apparences variées ; passagers tous différents.
- Chargement de la voiture pris en compte (passagers et valises).
- Vraies marques (demande du propriétaire) : 36 modèles approximatifs rangés par motorisation, données dans `simulateur/src/donnees/marques.js`, carrosserie dans `vehicules.js` (`V.profil`, `V.carrosser`). La voiture choisie sert aux courses si elle remplit les critères VTC ; la course guidée et l'examen gardent la berline hybride.

- Commandes interactives (`simulateur/src/commandes.js`) : écran central tactile à sept pages, caméra de recul, boutons du volant, sélecteur P R N D B, pédales, pare-soleil, aérateurs, accoudoir, ceinture, trappe, plein et recharge. Véhicule de référence : Toyota Corolla hybride, **partiellement implémenté**. Inventaire et résultats : `docs/suivi/MATRICE_VEHICULES.md`, produit par `simulateur/scripts/matrice-vehicules.mjs`.

- Commandes propres au modèle, quatre lots : `simulateur/src/donnees/postes.js` (sélecteur, palettes, rapports, réservoir, batterie, prise, valeurs estimées, sources et points non trouvés de chaque voiture) et `simulateur/src/palettes.js` (palettes, levier, retenue au lever de pied) et `simulateur/src/manuelle.js` (boîte manuelle avec embrayage et calage ; essence et GPL). Places réelles de deux et quatre places : `simulateur/src/places.js`. 36 modèles sur 36 contrôlés un par un, tous **partiellement implémentés**. Pour ajouter un modèle : une entrée dans `postes.js`, une ligne dans `MODELES` de `tests/commandes.mjs`, puis la matrice.

- Rangées de sièges de la Classe V (8), du Proace Verso (9) et de la Jogger (7) : `simulateur/src/places.js` (`RANGS`, `P.ordre`, `P.amenager`), montée et descente dans `montee.js`. Le siège arrière droit se relève pour le troisième rang. Portes latérales coulissantes de la Classe V et du Proace : `P.glisse`, `P.course` et `P.passage` dans le même fichier, commande dans `equipements.js`.

- Monde réel sur 20 km (demande du propriétaire) : `simulateur/src/tuiles.js` lit les archives publiques par morceaux, `reseau.js` construit le graphe des rues et le parcours choisi à chaque carrefour, `decor.js` dessine relief, eau, forêts, rues et bâtiments. La zone suit la voiture et l'arrière est libéré. Internet est nécessaire pour ce mode seulement. Contrôle : `simulateur/tests/monde.mjs`, avec une carte fabriquée.

- Itinéraire vers une adresse (`simulateur/src/itineraire.js`) : recherche de rue et de numéro dans la carte chargée, trajet le plus rapide, guidage, nouveau calcul après un écart, arrivée. Saisie sur la page de départ ou dans le téléphone, onglet Course. Le guide est lu par `allonger` dans `reseau.js`.

- Courses entre deux vraies adresses : `coursesMonde` et `courseMonde` dans `app.js`, `ITI.course` et `ITI.service` dans `itineraire.js`. La carte reste en mémoire d'une conduite à l'autre (`RESEAU.reprendre`).

- Zone légère de 300 km : `simulateur/src/lointain.js`. Tuiles de niveau 8 réduites à des cases de 1,6 km pour choisir la direction, altitudes de niveau 7, relief dessiné jusqu'à 120 km. Un grand trajet est précis sur 14 km et se prolonge en roulant (`lancerLoin` dans `itineraire.js`).

- Visages (demande du propriétaire, 29/12/2026) : formes féminines adoucies, visage des enfants corrigé et paupières calculées sur les modèles d'origine, dans `simulateur/src/personnages/apparence.js` (`doux`, `sourcil`, `teint`, `ferme`). Rythme du clignement dans `humains.js` (`cligner`).

- Échanges (29/12/2026) : `simulateur/src/echanges.js` (déclencheurs `QUAND`, effets `EFFETS`, tour de tête) et répliques dans `simulateur/src/donnees/dialogues.js`. Regard de quatre secondes sur une passagère : « Vous avez quelque chose à dire ? ». Bouton « Lui parler » en touchant un passager ou un passant.
- Scènes de rue du catalogue (29/12/2026) : `simulateur/src/scenettes.js`. Une scène différente par rue, tirée sans répétition ; les scènes marquées `sensible` seulement par le panneau « Météo et incidents » de l'entraînement. Les personnes sont des piétons du moteur (état `scene`), les voitures des véhicules de la circulation avec une fonction `scn`.
- Scènes de rue (29/12/2026) : `simulateur/src/scenes.js`. Vélos et motos avec pilote, qui dépassent ; vol de sac ; accident dans une rue transversale ; joggeur. Absentes de l'examen, de la course guidée et quand la circulation est coupée. Pas encore de rue transversale occupée dans le monde réel.

## Prochaine action

0. Surveiller l'essai « course réelle » : un arrêt rare avant le client, non expliqué, est décrit à la fin de `docs/suivi/DIAGNOSTICS.md`.
1. Catalogue de dialogues : 220 situations jouables (`simulateur/src/donnees/catalogue.js`, page `#dialogues` dans `simulateur/src/repliques.js`), 145 peuvent arriver au volant : par un geste du client (`simulateur/src/gestes.js` : manger, boire, dormir, téléphoner, fumer, chiens ; le geste se voit avant la réplique, miettes et odeur restent pour le client suivant), par un enfant à bord (`simulateur/src/enfants.js` : siège choisi à la portière, tirage seulement avec l'option `enfants` des courses de l'application, `ENFANTS.prochain` pour en imposer un), par une aide hors de la voiture (`simulateur/src/accompagner.js` : fauteuil pliant ou canne blanche, le chauffeur descend, aide puis range ou rend le matériel ; `ACCOMPAGNER.prochain` = 'fauteuil', 'canne', 'enceinte', 'poussette' ou 'aucun' dans les essais ; les deux dernières scènes sont dans `simulateur/src/bebe.js` : ventre par déformation du corps au repos, ceinture sous le ventre, coque dos à la route, poussette pliée au coffre, pleurs), au point de prise en charge (`simulateur/src/rencontre.js` : client en retard, introuvable, ou une autre personne à la porte ; `RENCONTRE.prochain` = 'retard', 'introuvable', 'autre' ou 'aucun' dans les essais ; partir sans le client termine la course avec la raison `sansclient` ; `simulateur/src/surcharge.js` ajoute 'groupe' et 'bagages', qui peuvent finir la course avec les raisons `charge`, `chargemuet` et `chargefaute`), par un client âgé (`simulateur/src/aine.js`, `ACCOMPAGNER.prochain` = 'age'), par la fin de course (`simulateur/src/apres.js` : paiement par carte, carte refusée, départ sans payer, portefeuille oublié ; `APRES.prochain` = 'paie', 'carte', 'fuite', 'oubli' ou 'aucun' dans les essais ; `res.fdc` porte le résultat jusqu'au bilan et aux comptes), par la radio (`simulateur/src/radio.js` : état `st.eq.radio`, notes calculées sans enregistrement, page « Audio » de l'écran central ; le volume fort et la connexion du téléphone y sont constatés), par un fait (`CAT` dans `echanges.js`), à la portière avant de monter (`E.accueil`), par une ceinture non bouclée (`E.refuse`, `libreC`), pendant un contrôle de police (`E.controle`), avant la dépose (`gene`), à l’arrivée (`E.arrive`) ou par une scène ; 142 au total sans les doublons, avec les trois regards trop longs (`simulateur/src/scenettes.js` et `scenettes2.js`, 34 scènes, `LISTE` et `DITS`). Les 78 autres, avec la raison de chacune : `docs/suivi/DIALOGUES_SANS_DECLENCHEUR.md`. La course peut changer en route (`simulateur/src/haltes.js` : arrêt ajouté, nouvelle destination, attente ; suite dans les écrans, le prix et le bilan ; pas dans le monde réel). Reste : créer en 3D les situations qui manquent, dans l’ordre donné à la fin de ce document ; `SAUF` liste celles que la simulation ne constate pas entièrement. Une entrée sur la grande détresse est gardée hors du dépôt jusqu'à relecture par un professionnel.
2. Séquence enregistrée par véhicule : `node scripts/sequence.mjs <modèle> <dossier>`, 31 gestes, environ 6 minutes par modèle. Fait pour les 36 modèles (`docs/suivi/SEQUENCES.md`) ; vidéos remises hors du dépôt. À refaire pour un modèle dont les commandes changent.
3. Modes de conduite : faits sur 14 modèles (`simulateur/src/modes.js`, champ `mod` dans `donnees/postes.js`). Pour un autre modèle, trouver d'abord la page qui nomme ses modes.

## Fonctionnalités réunies dans une seule application

- Parcours VTC : 46 fiches en trois étapes, cases « Compris », schémas pas à pas, exercices expliqués,
  notes, révisions, recherche, cartes mémoire, reprise de la progression du guide autonome.
- Sécurité routière : 124 panneaux dessinés, entraînement, 14 situations de conduite, examen blanc,
  révision des erreurs.
- Cinq rubriques : Entrée, Formation VTC, Examens, Outils VTC, Car History ; Contact et Connexion en liens de service ; Administration en pied de page.
- Accueil avec présentation du site ; français, anglais (US), japonais, italien, arabe et ourdou (cours en français).
- Comptes : connexion par mot de passe et code (e-mail ou SMS), réinitialisation, administration limitée au prénom et à l'e-mail.
- Cinq voitures inventées, 36 modèles de marque et mode fantaisiste sur circuit fermé.
- Un à huit passagers, selon la voiture, visibles à leur place et dans le rétroviseur intérieur ; ils montent côté trottoir, bouclent leur ceinture et descendent à l'arrivée (`simulateur/src/montee.js`).
- Conséquences des chocs : écrasement selon la vitesse, poteaux qui cèdent, carambolage, occupants projetés et retenus, personne heurtée articulée, ralenti à quatre vues (`degats.js`, `corps.js`, `ralenti.js`).
- Collisions physiques (`chocs.js`), police pour arrêt interdit ou accident (`police.js`), ville et région réelles depuis la planète (7 342 villes, Natural Earth).
- Infractions : catalogue sourcé et surveillance dans toutes les conduites (`infractions.js`), interception et refus d'obtempérer (`police.js`).
- Contrôle routier dans l'ordre réel : présentation (force, grade, service, matricule), motif, documents dont ceux du VTC, vérification au fichier, éthylotest, procès-verbal électronique, contestation, rétention du permis. Police en ville, gendarmerie ailleurs.
- Contrôles navigateur : deux tâches en parallèle sur GitHub (variable `ECRAN` : ordinateur ou téléphone).
- Passagers difficiles : premier scénario, au volant ou en texte, trois réactions, bilan.
- Carte professionnelle : cas réel ou cas fictif, puis lancement du parcours.
- Environnements : arbres, herbe, vent, ciel, mer, sept paysages ; planète zoomable en relief (`docs/BLOCS.md`).
- Personnages : gestes d'Hiroshima sur les corps réalistes de Cockpit School.
- Documentation dans Administration : 16 leçons (Coder, Tests) et prompt de cours.
- Téléphone : bandeaux réduits pour laisser la route visible ; croix de fermeture partout.
  Les anciennes adresses et les identifiants de progression sont conservés.
- Examen théorique : une épreuve avec note immédiate, ou les sept avec remise finale ; copie reprise après
  fermeture, copie corrigée conservée.
- Car History : 12 faits sourcés, le reste signalé « à compléter ».
- Préparation des 7 épreuves, examen théorique, examen pratique, carte professionnelle.
- Neuf ateliers de calcul et huit calculateurs.
- Conduite 3D : course guidée, conduite libre, exposition des panneaux, examen, courses payées.
- Monde 3D, lot 1 : regard libre depuis chaque place, conducteur, client et passants animés.
- Berline, lot 3 bis : équipements interactifs (panneau, clavier, éléments touchés dans la scène) et vue de l'extérieur.
- GPS : position unique partagée, carte annoncée comme fictive, sortie de route signalée.
- Gestion : chiffre d'affaires, marge, résultat et trésorerie séparés.
- Export et import de toute la progression ; thèmes sombre et clair ; ordinateur et téléphone.

## Corrections de réalisme du 23/12/2026

- Panneaux redessinés d'après les modèles officiels ; codes B21 et B44 rétablis ; voies express en bleu.
- Sanction d'absence de réservation : 3 ans et 45 000 € depuis le 27/06/2026 (service-public.gouv.fr, F31027).
- Panneaux contradictoires avec le décor retirés de la route ; limite cohérente dès le départ.
- Relief de montagne progressif ; dos des panneaux à leur vraie forme.
- Graphique du CA : la commission n'est plus déduite à tort ; charges fixes sans double compte.

## Hors du dépôt public

- Les 572 images de l'ancien module panneaux : droits de redistribution non établis.
- Les extraits de cours de tiers et le sommaire du centre de formation : `simulateur/prive/`, ignoré par Git.

## Tests et CI

- `bash scripts/verifier-socle.sh`
- Dans `serveur/` : `node --test serveur/tests/api.test.mjs` (SQLite, et MySQL en CI).
- Dans `simulateur/` : `npm run lint`, `npm test`, `npm run build`, `npm run test:navigateur`, `npm run test:compte`.
- Résultats et limites : `docs/suivi/VALIDATION.md`. Pas encore essayé sur un vrai téléphone.
- CI : https://github.com/JD-Dimitri/vtc-simulator/actions

## Travaux restants

1. Monde 3D, lots 2 à 6 : voir `docs/FEUILLE_DE_ROUTE_3D.md`.
2. Personnages sur un vrai téléphone : fluidité à mesurer.
3. Poids du fichier : 7,9 Mo avec les personnages (1,4 Mo sans).
4. Fiches incomplètes : T3P 9 et 11, VTC 9, Route 7 et 8, régimes sociaux.
5. Pictogrammes du tableau de bord à contrôler sur la norme ISO 2575.
6. Durées et coefficients d'examen à vérifier sur l'arrêté du 6 avril 2017 en vigueur.
7. Comptes : mise en ligne sur o2switch, réglage de l'envoi des e-mails, SMS (service payant), mentions légales et confidentialité.
8. Pays : routes, panneaux, bâtiments et sens de circulation propres à chacun.
9. Relecture des traductions par des locuteurs.

## Décisions attendues

- Navigation : cinq rubriques en place, avec libellés courts dans le menu ; à confirmer.
- Fusion de `feature/design-habitacle` dans `develop`.
- Images de panneaux : droits, ou abandon des images d'origine.
- Modèles de marque fidèles : ressources 3D sous licence à fournir.
- Architecture : garder l'application autonome ou la porter en React.
- Licence du projet ; hébergement.

## Blocages

- Modèles 3D de marque : fichiers avec licence de publication nécessaires.
- `data.geopf.fr` (IGN) : non accessible depuis l'environnement de travail ; contourné par Overture et Copernicus.

## Prochaine action concrète

Voir « Prochaine action » plus haut.

## Progression

- JP (premier lot de la directive, section 27) : 8 points sur 8 implémentés. Un point est validé quand la CI complète est verte et que le propriétaire l'a essayé.
- JPGLOB (sections 02 à 21, 24, 25 et § 28 de la directive) : pas de pourcentage. Le décompte par état est dans `docs/suivi/EXIGENCES.md`. L'ancienne estimation de 55 % ne reposait pas sur un périmètre mesurable.
