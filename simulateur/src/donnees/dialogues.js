/* VTC SIMULATOR : répliques des personnages. Une entrée par situation ; le moteur est dans echanges.js.
   qui     : passager ou passant.
   quand   : ce que la simulation constate (voir QUAND dans echanges.js). « chauffeur » : c'est le chauffeur qui prend la parole.
   texte   : {forme au féminin|forme au masculin} pour la personne qui parle ; [reste] [temperature] [destination] [chauffeur] sont relus dans la course.
   choix   : t phrase, pts 1, 0.5 ou 0 (repère du jeu, pas une règle officielle), retour explication, suite réponse de la personne, effet conséquence réelle dans la voiture.
   Textes rédigés pour le simulateur, sans source extérieure. */
window.DIALOGUES=[
 {id:'regard1',qui:'passager',quand:'regard',rang:1,texte:'Vous avez quelque chose à dire ?',choix:[
  {t:'Excusez-moi. Je vérifiais que tout allait bien pour vous.',pts:1,retour:'Excuse simple et courte. Un coup d’œil suffit : un regard insistant met mal à l’aise.',suite:'Tout va bien, merci.'},
  {t:'Non, rien.',pts:.5,retour:'Réponse un peu sèche. Une excuse simple aurait détendu la situation.',suite:'Alors regardez devant vous, s’il vous plaît.'},
  {t:'Je regarde où je veux, c’est ma voiture.',pts:0,retour:'Ton déplacé. Le client doit se sentir en sécurité et respecté pendant tout le trajet.',suite:'Votre réponse est déplacée. Je le signalerai.'}]},
 {id:'regard2',qui:'passager',quand:'regard',rang:2,texte:'Vous me regardez encore. Regardez plutôt la route, s’il vous plaît.',choix:[
  {t:'Vous avez raison, je vous présente mes excuses.',pts:1,retour:'Vous reconnaissez l’erreur sans vous justifier.',suite:'Merci.'},
  {t:'Je ne vous regardais pas.',pts:0,retour:'Contredire le client aggrave le malaise.',suite:'Si, et cela me met mal à l’aise.'}]},
 {id:'regard3',qui:'passager',quand:'regard',rang:3,texte:'Cela suffit. Arrêtez-vous dès que possible, je préfère descendre.',choix:[
  {t:'Je comprends. Je m’arrête au premier endroit sûr et je vous présente mes excuses.',pts:.5,retour:'Vous respectez la demande, sans arrêt dangereux. La confiance est perdue.',suite:'Très bien. Je ferai un signalement.'},
  {t:'Nous sommes bientôt arrivés, patientez.',pts:0,retour:'Un client qui demande à descendre doit pouvoir le faire, à un endroit sûr.',suite:'Je vous demande de vous arrêter.'}]},
 {id:'vitesse',qui:'passager',quand:'vitesse',texte:'Vous roulez un peu vite, non ? Je ne suis pas {rassurée|rassuré}.',choix:[
  {t:'Vous avez raison, je ralentis tout de suite.',pts:1,retour:'Relâchez l’accélérateur : la limite vaut aussi quand le client est pressé.',suite:'Merci, je préfère.'},
  {t:'Je connais la route, ne vous inquiétez pas.',pts:0,retour:'L’habitude ne permet pas de dépasser la limite.',suite:'Cela ne me rassure pas.'}]},
 {id:'secousse',qui:'passager',quand:'secousse',texte:'Pourriez-vous conduire plus doucement ? J’ai un peu mal au cœur.',choix:[
  {t:'Bien sûr. Je vais anticiper davantage. Voulez-vous un peu d’air ?',pts:1,retour:'Anticipez, freinez tôt et relâchez progressivement.',suite:'Oui, merci.',effet:'air'},
  {t:'C’est la circulation, je n’y peux rien.',pts:0,retour:'La souplesse dépend surtout de l’anticipation du chauffeur.',suite:'C’est très désagréable.'}]},
 {id:'chaud',qui:'passager',quand:'chaud',texte:'Il fait chaud ici, [temperature] degrés. Pouvez-vous baisser la température ?',choix:[
  {t:'Bien sûr, je baisse de deux degrés.',pts:1,retour:'La consigne a baissé de deux degrés : vous pouvez la relire sur l’écran.',suite:'Merci beaucoup.',effet:'frais'},
  {t:'Moi, je suis bien comme cela.',pts:0,retour:'Le confort du client passe avant celui du chauffeur.',suite:'Tant pis.'}]},
 {id:'froid',qui:'passager',quand:'froid',texte:'J’ai un peu froid, il fait [temperature] degrés. Pouvez-vous chauffer ?',choix:[
  {t:'Tout de suite, j’ajoute deux degrés.',pts:1,retour:'La consigne a monté de deux degrés : vous pouvez la relire sur l’écran.',suite:'C’est gentil, merci.',effet:'chaud'},
  {t:'Gardez votre manteau.',pts:0,retour:'Une demande simple mérite une réponse aimable et un geste.',suite:'Vraiment ?'}]},
 {id:'vitre',qui:'passager',quand:'vitre',texte:'Avec la vitre ouverte, on ne s’entend plus. Pouvez-vous la fermer ?',choix:[
  {t:'Oui, je ferme les vitres.',pts:1,retour:'Les vitres remontent.',suite:'Merci, c’est mieux.',effet:'vitres'},
  {t:'J’aime rouler avec de l’air.',pts:0,retour:'Demandez toujours au client avant d’ouvrir une vitre à vive allure.',suite:'Pas moi.'}]},
 {id:'metier',qui:'passager',quand:'conversation',texte:'Vous faites ce métier depuis longtemps ?',choix:[
  {t:'Je me forme en ce moment, et j’apprends chaque jour. Et vous, vous venez souvent ici ?',pts:1,retour:'Réponse honnête et courte, puis une question ouverte : la conversation reste au client.',suite:'De temps en temps, pour le travail.'},
  {t:'Trop longtemps, les clients sont pénibles.',pts:0,retour:'Ne critiquez jamais les clients ni la profession.',suite:'Ah. Je vois.'}]},
 {id:'arrivee',qui:'passager',quand:'arrivee',texte:'On arrive bientôt ?',choix:[
  {t:'Oui, il reste [reste]. Destination : [destination].',pts:1,retour:'Distance relue sur le guidage : une réponse précise rassure.',suite:'Parfait, je me prépare.'},
  {t:'On verra bien.',pts:0,retour:'Le guidage donne la distance : dites-la.',suite:'Vous ne savez pas ?'}]},
 {id:'s-vol',qui:'passant',quand:'scene',scene:'vol',texte:'Au voleur ! Il m’a pris mon sac !',choix:[
  {t:'Je m’arrête en sécurité et j’appelle le 17.',pts:1,retour:'17 ou 112 : donnez le lieu, la description et la direction de fuite. Ne vous mettez pas en danger.',suite:'Merci ! Il est parti tout droit, en courant.'},
  {t:'Je le poursuis avec la voiture !',pts:0,retour:'Une poursuite met en danger les piétons, votre client et vous-même. Prévenez la police.',suite:'Non, c’est trop dangereux ! Appelez plutôt la police.'},
  {t:'Je n’ai rien vu.',pts:0,retour:'Un témoignage et un appel au 17 suffisent souvent à aider la victime.',suite:'Quelqu’un peut m’aider ?'}]},
 {id:'s-accident',qui:'passager',quand:'scene',scene:'accident',texte:'Oh, il y a un accident dans cette rue. Que fait-on ?',choix:[
  {t:'Les secours sont déjà là. Je ralentis et je garde les yeux sur la route.',pts:1,retour:'Ne gênez pas les secours. S’ils n’étaient pas là : protéger, alerter au 112, secourir.',suite:'Vous avez raison.'},
  {t:'Je m’arrête au carrefour pour regarder.',pts:0,retour:'S’arrêter au carrefour crée un nouveau danger et gêne les secours.',suite:'On va gêner l’ambulance.'},
  {t:'Je filme un instant.',pts:0,retour:'Le téléphone tenu en main est interdit au volant, et les victimes ont droit au respect.',suite:'Ce n’est vraiment pas correct.'}]},
 {id:'c-confort',qui:'passager',quand:'chauffeur',t:'Tout va bien ? La température vous convient ?',pts:1,retour:'Bonne question : le client n’ose pas toujours demander.',reponses:[{si:'chaud',texte:'J’ai un peu chaud, oui.',effet:'frais',retour:'Vous baissez la consigne de deux degrés.'},{si:'froid',texte:'J’ai un peu froid, oui.',effet:'chaud',retour:'Vous montez la consigne de deux degrés.'},{texte:'Oui, c’est parfait, merci.'}]},
 {id:'c-calme',qui:'passager',quand:'chauffeur',t:'Préférez-vous discuter ou être au calme ?',pts:1,retour:'Vous laissez le client choisir l’ambiance. Respectez ensuite sa réponse.',reponses:[{si:'reserve',texte:'Au calme, merci. J’ai quelques messages à lire.',effet:'calme'},{texte:'Discuter, avec plaisir !',effet:'bavard'}]},
 {id:'c-temps',qui:'passager',quand:'chauffeur',t:'Le temps est agréable aujourd’hui, non ?',pts:.5,retour:'Sujet neutre. Évitez la politique, la religion et la vie privée.',reponses:[{si:'calme',texte:'Je préférerais être au calme, merci.',pts:0,retour:'Le client avait demandé le calme : ne relancez pas la conversation.'},{si:'pluie',texte:'Avec cette pluie ? Vous êtes optimiste !'},{texte:'Oui, on en profite.'}]},
 {id:'c-reste',qui:'passager',quand:'chauffeur',t:'Nous allons à la destination prévue, [destination]. Il reste [reste].',pts:1,retour:'Information utile et exacte, relue sur le guidage.',reponses:[{texte:'Merci de me prévenir.'}]},
 {id:'p-chemin',qui:'passant',quand:'chauffeur',t:'Bonjour ! Pour [destination], c’est bien par ici ?',pts:1,retour:'Salutation, question courte. Vérifiez ensuite avec le guidage.',reponses:[{texte:'Bonjour ! Oui, continuez tout droit, c’est à [reste].'}]},
 {id:'p-merci',qui:'passant',quand:'chauffeur',t:'Merci, bonne journée !',pts:1,retour:'La politesse compte aussi avec les passants.',reponses:[{texte:'Bonne route !'}]},
];
