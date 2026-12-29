# Dialogues sans déclencheur au volant

État au 29/12/2026. Le catalogue contient 220 situations : 105 peuvent arriver au volant, 115 se jouent seulement sur la page « Dialogues du métier ». Aucune n’est perdue. Une réplique n’arrive au volant que si la simulation constate vraiment le fait dont elle parle.

## Le fait n’existe pas dans le simulateur : état ou geste du client (24)

Le simulateur ne montre ni le client qui mange, dort ou pleure, ni un handicap, un animal ou une dispute. La réplique arriverait sans rien à voir. Il faudrait d’abord animer ces gestes ou ces objets.

- « Ça vous gêne si je mange mon sandwich ? Je n’ai rien avalé. » (`manger`)
- « Oups, la salade est partie partout… » (`miettes`)
- « Je peux fumer si j’ouvre la fenêtre ? » (`fumer`)
- « C’est juste de la vapeur, ça ne sent rien. » (`vapoter`)
- « Excusez-moi, j’ai la gorge sèche. » (`eau`)
- « Je vais fermer les yeux un moment, vous me réveillez ? » (`dormir`)
- « Excusez-moi… J’ai reçu une mauvaise nouvelle. » (`conv-triste`)
- « On va au cimetière, pour l’enterrement de mon père. » (`conv-deuil`)
- « Devinez quoi ? J’ai eu le poste ! » (`conv-heureux`)
- « Vous n’avez rien entendu, hein ? » (`conv-secret`)
- « Vous m’avez reconnue, n’est-ce pas ? » (`conv-celebrite`)
- « Hello! Do you speak English? » (`conv-langue`)
- « Mmh. » (`conv-muet`)
- « Non mais dis-lui, toi, chauffeur, que j’ai raison ! » (`conv-dispute`)
- « Bonjour, j’ai un fauteuil pliant. » (`fauteuil`)
- « Bonjour, je suis non-voyant. Vous êtes le chauffeur ? » (`aveugle`)
- « C’est Oslo, mon chien guide. Il se couchera à mes pieds. » (`chien-guide`)
- « Mon petit chien peut venir ? Il est adorable. » (`chien-compagnie`)
- « (Elle montre son oreille, puis son téléphone : « Je suis sourde. ») » (`sourd`)
- « Je v-v-vais à la b-bi… » (`begaiement`)
- « Vous êtes mon fils ? On va à la maison ? » (`memoire`)
- « Excusez-moi, je ne suis plus très rapide. » (`age`)
- « Je suis à huit mois, je mets la ceinture comment ? » (`enceinte`)
- « Vous pouvez m’aider avec la poussette ? J’ai le bébé dans les bras. » (`poussette`)

## Aucun enfant à bord (6)

Les passagers sont tous adultes.

- « Bonjour, c’est ma mère qui a commandé. Elle est au travail. » (`mineur-seul`)
- « Il a quatre ans, je le prends sur mes genoux, on a l’habitude. » (`enfant-sans-siege`)
- « Ça serre ! J’ai enlevé la ceinture tout seul ! » (`enfant-se-detache`)
- « Pourquoi t’as une grosse voiture ? Elle va vite ? T’as déjà vu un dinosaure ? » (`conv-enfant-questions`)
- « C’est quand qu’on arrive ? » (`combien-temps`)
- « Ouah, les pompiers ! On peut les suivre ? » (`pompiers-passager`)

## Ni radio ni musique (4)

L’autoradio ne diffuse rien, donc personne ne peut s’en plaindre.

- « Vous pouvez baisser la musique ? Je suis en réunion. » (`musique-forte`)
- « Je peux mettre ma musique ? J’ai mon téléphone. » (`musique-choix`)
- « Il y a des enfants dans la voiture. Ces paroles, ça ira. » (`paroles-choquantes`)
- « Oh non, pas les infos… Vous en pensez quoi, vous, de tout ça ? » (`radio-politique`)

## Le client est toujours là, et c’est toujours le bon (8)

Il n’y a ni attente, ni erreur de personne, ni passagers ou bagages en trop. Le chauffeur et l’occupation des places ne varient pas.

- « Bonsoir ! Au théâtre, s’il vous plaît. Comment ça, Morel ? Moi, c’est Garnier. » (`mauvais-client`)
- « J’arrive ! Je suis encore dans l’ascenseur, vous pouvez attendre ? » (`client-retard`)
- « Je suis devant l’entrée, je ne vous vois pas ! » (`client-introuvable`)
- « On a six valises, un vélo pliant et une guitare. Ça rentre, non ? » (`trop-bagages`)
- « On est cinq, mais on se serre, c’est à côté ! » (`trop-passagers`)
- « Ah, c’est une femme qui conduit ? Je préférerais un homme. » (`refus-conductrice`)
- « Je peux m’asseoir devant ? J’ai de grandes jambes. » (`place-avant`)
- « Salut, collègue ! Ça roule, aujourd’hui ? » (`vtc-collegue`)

## La course ne peut pas encore changer (8)

La demande modifierait l’itinéraire, l’attente ou le prix. Tant que ces suites ne sont pas simulées, la réponse n’aurait aucun effet.

- « On peut passer chercher ma sœur en route ? » (`arret-supplementaire`)
- « Finalement, je ne vais plus à l’hôtel. On va à la plage ! » (`changement-destination`)
- « J’en ai pour cinq minutes, vous m’attendez devant ? » (`attendre-course`)
- « Suivez cette voiture ! » (`suivre-voiture`)
- « Mon avion est annulé… Je fais quoi, maintenant ? » (`vol-rate`)
- « Mince, mes clés ! Je les ai laissées au restaurant ! » (`oubli-maison`)
- « Ce n’est pas le chemin habituel. Vous faites un détour ? » (`detour-soupcon`)
- « Mais… ce n’est pas ici ! C’est la rue Pasteur, pas l’avenue ! » (`mauvaise-adresse`)

## Paiement et après-course non simulés (3)

La conduite se termine quand le client est descendu.

- « Ma carte ne passe pas… Je suis très gênée. » (`carte-refusee`)
- « Salut, et merci pour la balade ! » (`part-sans-payer`)
- « Allô ? Je crois que j’ai laissé mon portefeuille chez vous ! » (`objet-oublie`)

## La voiture ou le chauffeur ne connaissent pas cet état (4)

Propreté, odeur et fatigue ne sont pas mesurées. Le téléphone du chauffeur se ferme dès que la voiture roule, il ne peut donc pas être en main.

- « Il y a des miettes sur le siège. » (`voiture-sale`)
- « Ça sent le tabac, non ? » (`odeur-voiture`)
- « Vous avez l’air épuisé. Ça va ? » (`fatigue`)
- « Vous pouvez poser votre téléphone pendant que vous conduisez ? » (`telephone-main`)

## Le lieu ou la manœuvre manque dans la rue (15)

Il faudrait construire la scène : monument reconnu, station de taxis, sas vélo, borne, dépose minute d’aéroport, contrôle du stationnement, entrée de salle, camion ou voiture en manœuvre, panne de la voiture du chauffeur, hôtel avec accueil, route fermée avec demi-tour. Le vélo du simulateur ne dépasse que par la droite.

- « C’est quoi, ce grand bâtiment ? » (`conv-quartier`)
- « C’est une station de taxis, ici. Tu n’as rien à y faire. » (`taxi-reproche`)
- « C’est le sas vélo, ici. Vous êtes dedans. » (`velo-sas`)
- « Je passe à gauche ! » (`velo-double-gauche`)
- « Vous en avez encore pour longtemps, à la borne ? » (`borne`)
- « Vous ne pouvez pas rester ici. » (`agent-aeroport`)
- « Ah, mon nom sur la pancarte ! C’est moi. » (`accueil-pancarte`)
- « Taxi, taxi ! Moins cher ! Venez, madame ! » (`racoleur`)
- « Vous ne pouvez pas stationner ici. » (`agent-stationnement`)
- « L’entrée des artistes, c’est par l’autre rue. » (`vigile`)
- « Reculez un peu, je ne passe pas ! » (`poids-lourd`)
- « Je me gare, une petite seconde ! » (`auto-creneau`)
- « Bonsoir, c’est bien la voiture qui ne démarre plus ? » (`depanneur`)
- « Votre cliente a encore dix minutes de retard. Un café ? » (`receptionniste`)
- « C’est fermé pour la course cycliste. Faites demi-tour. » (`police-perimetre`)

## Une autre scène joue déjà ce moment avec ses propres mots (5)

L’accident, l’appel aux secours et le choc léger ont déjà leurs répliques au volant ; ajouter celles-ci ferait un doublon.

- « Mais vous n’avez pas vu que je freinais ? » (`auto-collision`)
- « Vous avez vu ce qui s’est passé ? » (`police-temoin`)
- « Reculez, s’il vous plaît, on a besoin de place. » (`pompier-perimetre`)
- « Qui a vu la personne tomber ? » (`ambulancier-consigne`)
- « Service d’urgence, quelle est votre adresse exacte ? » (`operateur-secours`)

## Relecture par un professionnel nécessaire (38)

Santé, violence, accident, alcool ou accueil d’une victime. Ces situations ne sont jamais tirées au hasard au volant avant la relecture d’un professionnel de santé ou de sécurité. Le vol de sac et l’accident existent déjà dans la rue, avec d’autres mots, plus courts.

- « Allez, chauffeur, mets l’ambiance ! On fait la fête ! » (`alcool-bruyant`)
- « On finit juste la bouteille, promis ! » (`alcool-bouteille`)
- « Zzz… » (`alcool-endormi`)
- « Je suis désolée… J’ai tout sali… » (`vomi`)
- « Tu conduis comme un pied ! Tu es nul ! » (`insulte`)
- « Tu vas voir, quand on sera arrivés. » (`menace`)
- « Avec tous ces gens-là, le quartier n’est plus ce qu’il était. » (`propos-racistes`)
- « Vous avez entendu ce qu’il vient de me dire ? » (`passager-vise-passager`)
- « Vous finissez à quelle heure ? On pourrait boire un verre… » (`drague-chauffeur`)
- « Alors, mon ami ! (Il pose la main sur votre épaule.) » (`contact-physique`)
- « Faites comme si on n’était pas là ! » (`couple-intime`)
- « Non, je t’ai dit que je voulais rentrer chez moi. » (`pression-passagere`)
- « Je vous filme, c’est pour mes abonnés ! » (`filme`)
- « Je ne monte pas. Livrez juste ce paquet, ne posez pas de questions. » (`colis`)
- « Tranquille, c’est juste pour ce soir. » (`drogue`)
- « T’inquiète, je l’ai toujours sur moi. » (`arme`)
- « Je ne bouge pas d’ici. » (`refuse-descendre`)
- « (La portière claque.) Oups, elle est lourde ! » (`portiere-claquee`)
- « J’ai mal… là… dans la poitrine. » (`malaise-poitrine`)
- « Je… mon bras… les mots… viennent pas… » (`avc`)
- « Je crois que le bébé arrive. Là, maintenant ! » (`accouchement`)
- « Maman, ma gorge gratte… j’arrive plus à bien respirer. » (`allergie`)
- « Aidez-le ! Il tremble, il ne me répond plus ! » (`convulsions`)
- « Aux urgences, vite, elle s’est coupée ! » (`hopital-urgence`)
- « Vous pourriez… rouler encore un peu ? Il attend devant la porte. » (`violence-signal`)
- « Mon sac ! Il m’a pris mon sac ! » (`sac-victime`)
- « Suivez-le ! Il part vers le pont ! » (`sac-passagere`)
- « Police secours. Que se passe-t-il, et où ? » (`sac-operateur`)
- « Qu’est-ce que je dois faire, maintenant ? » (`sac-aide`)
- « C’est lui, là-bas, avec le blouson rouge ! » (`sac-faux-coupable`)
- « Vite, il y a eu un choc ! Quelqu’un est au sol ! » (`accident-temoin`)
- « Ma jambe… Je veux me lever. » (`accident-victime`)
- « On lui enlève son casque ? » (`accident-casque`)
- « Je ne l’ai pas vu… Je ne l’ai pas vu ! » (`accident-conducteur`)
- « Et moi, je fais quoi ? J’ai un rendez-vous… » (`accident-passagere`)
- « Il s’en va ! Le conducteur s’enfuit ! » (`accident-fuite`)
- « Il ne répond plus ! Je crois qu’il ne respire pas ! » (`jogger-inconscient`)
- « C’est vous qui m’avez aidé, l’autre jour ? Merci. » (`jogger-merci`)

## Ce qui en débloquerait le plus

1. Une course qui change en route : arrêt ajouté, nouvelle destination, attente.
2. Des gestes de passager : manger, dormir, téléphoner, animal, fauteuil pliant.
3. Des enfants à bord avec leur siège.
4. La relecture par un professionnel des situations de santé et de violence.
