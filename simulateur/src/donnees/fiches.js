/* 46 fiches du parcours VTC. Cas de Christophe Delmas (CD Mobilité) : personnage et chiffres fictifs. */
const FICHES=[
 {
  "id": "A1",
  "group": "A",
  "title": "Utilisation de la voie publique",
  "idea": "La réservation distingue la course VTC de la recherche de clients dans la rue.",
  "body": "Le T3P signifie transport public particulier de personnes. Il faut distinguer circuler, s’arrêter, stationner et prendre un client. Le VTC ne bénéficie pas du droit de maraude du taxi. Une voie réservée n’est accessible que si la réglementation et sa signalisation l’autorisent. Être professionnel du transport ne donne pas une priorité générale.",
  "example": "Christophe reçoit une réservation Paris → Pontoise avant la prise en charge. Il ne propose pas sa voiture à un passant rencontré en circulant.",
  "trap": "Confondre disponibilité sur une plateforme et autorisation de chercher des clients dans la rue.",
  "steps": [
   "Demande du client",
   "Réservation préalable",
   "Prise en charge",
   "Course"
  ],
  "q": "Un passant te fait signe sans avoir réservé. Que faut-il retenir ?",
  "options": [
   "Un VTC peut toujours le prendre",
   "Le VTC ne dispose pas du droit de maraude",
   "Le paiement en espèces suffit"
  ],
  "answer": 1,
  "why": "La rémunération ou le moyen de paiement ne remplace pas la réservation préalable.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A2",
  "group": "A",
  "title": "Obligations liées au véhicule",
  "idea": "La voiture est un outil professionnel dont la conformité doit être démontrable.",
  "body": "Organise un dossier véhicule : certificat d’immatriculation, assurance correspondant à l’usage, contrôle technique et entretien. Ces éléments répondent à des questions différentes : identité du véhicule, couverture du risque, contrôle réglementaire, maintien en état. Une facture d’entretien ne remplace pas le contrôle technique.",
  "example": "Christophe classe les documents de la berline hybride et vérifie leurs dates avant une journée de courses.",
  "trap": "Déduire d’un bon état apparent que toutes les obligations sont remplies.",
  "steps": [
   "Identifier",
   "Assurer",
   "Contrôler",
   "Entretenir"
  ],
  "q": "Quel document identifie administrativement la berline hybride ?",
  "options": [
   "Le devis du garage",
   "La carte professionnelle du chauffeur",
   "Le certificat d’immatriculation"
  ],
  "answer": 2,
  "why": "La carte grise concerne le véhicule ; la carte professionnelle concerne la personne.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A3",
  "group": "A",
  "title": "Obligations du conducteur",
  "idea": "La carte professionnelle appartient au conducteur.",
  "body": "Sépare trois acteurs : le conducteur, l’exploitant et le véhicule. Le conducteur doit détenir les titres et l’aptitude nécessaires, entretenir ses compétences et respecter la sécurité. Les documents d’une entreprise ne donnent pas à une autre personne le droit de conduire professionnellement à sa place.",
  "example": "Christophe contrôle son permis, sa carte professionnelle et ses échéances personnelles. La conformité de la berline hybride est suivie dans un autre dossier.",
  "trap": "Croire que la carte professionnelle est liée à une voiture ou qu’elle se prête.",
  "steps": [
   "Personne",
   "Aptitude et titres",
   "Validité",
   "Conduite professionnelle"
  ],
  "q": "La carte professionnelle est attachée…",
  "options": [
   "À la voiture",
   "Au conducteur",
   "Au client"
  ],
  "answer": 1,
  "why": "Conducteur = personne ; exploitant = entreprise ; véhicule = moyen matériel.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A4",
  "group": "A",
  "title": "Organismes, juridictions et sanctions",
  "idea": "Identifie qui organise, qui contrôle et qui décide.",
  "body": "Le cours distingue les CMA pour l’examen, l’administration du registre pour l’exploitation, les autorités administratives et les juridictions. Une sanction administrative et une sanction pénale ne sont pas interchangeables. Pour un QCM, commence par identifier l’obligation puis l’acteur concerné. Les montants anciens sont à vérifier avant mémorisation.",
  "example": "Lors d’un contrôle, Christophe distingue une vérification de ses titres d’une procédure liée à une infraction.",
  "trap": "Attribuer toutes les décisions à la CMA ou apprendre une peine sans identifier l’infraction.",
  "steps": [
   "Obligation",
   "Contrôle",
   "Qualification",
   "Autorité compétente"
  ],
  "q": "Quel organisme est associé à l’organisation de l’examen ?",
  "options": [
   "La CMA",
   "L’assureur",
   "Le garage"
  ],
  "answer": 0,
  "why": "L’examen est rattaché au réseau des chambres de métiers et de l’artisanat.",
  "lab": null,
  "update": "Peines relevées le 27 juin 2026 pour l’absence de réservation ou d’inscription au registre : 3 ans d’emprisonnement et 45 000 € d’amende (service-public.gouv.fr, F31027).",
  "status": "synthese"
 },
 {
  "id": "A5",
  "group": "A",
  "title": "Assurances",
  "idea": "L’assurance auto et la RC professionnelle couvrent des risques différents.",
  "body": "L’assurance automobile doit correspondre au transport professionnel réel. La responsabilité civile professionnelle de l’exploitant constitue un autre volet de couverture. Vérifie les garanties, les exclusions, les conducteurs déclarés et les échéances. Une attestation d’assurance pour usage privé ne démontre pas à elle seule une couverture du transport rémunéré.",
  "example": "Christophe demande à l’assureur une confirmation de l’usage VTC et classe séparément l’attestation de RC professionnelle.",
  "trap": "Penser qu’un contrat auto ordinaire couvre automatiquement les courses payantes.",
  "steps": [
   "Usage déclaré",
   "Garanties",
   "Attestation",
   "Échéance"
  ],
  "q": "Une assurance auto privée prouve-t-elle à elle seule la couverture VTC ?",
  "options": [
   "Non, l’usage professionnel doit être couvert",
   "Oui, si la voiture est hybride",
   "Oui, toujours"
  ],
  "answer": 0,
  "why": "Le risque assuré dépend du contrat et de l’usage déclaré, pas seulement de la motorisation.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A6",
  "group": "A",
  "title": "Obligations en cas de contrôle",
  "idea": "Classe les preuves en quatre dossiers.",
  "body": "PERSONNE : titres du conducteur. VÉHICULE : identité et conformité. ENTREPRISE : éléments de l’exploitation et assurances. COURSE : réservation et éléments de la prestation. Cette classification aide à comprendre pourquoi un document est demandé. La liste exacte dépend du contrôle et des textes applicables.",
  "example": "Un agent demande le justificatif de réservation. Christophe le retrouve dans COURSE et ne présente pas sa facture de vidange à sa place.",
  "trap": "Conserver les pièces sans savoir à quelle obligation elles répondent.",
  "steps": [
   "Personne",
   "Véhicule",
   "Entreprise",
   "Course"
  ],
  "q": "Dans quel dossier ranger la preuve de réservation ?",
  "options": [
   "Permis",
   "Course",
   "Entretien"
  ],
  "answer": 1,
  "why": "La réservation justifie la prise en charge concernée.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A7",
  "group": "A",
  "title": "TPMR : prise en charge adaptée",
  "idea": "Respecter l’autonomie et sécuriser l’accompagnement.",
  "body": "Le transport de personnes à mobilité réduite demande d’adapter l’accueil, l’aide et le véhicule aux besoins réels. Un VTC standard et un véhicule spécialement aménagé ne sont pas équivalents. Pour un fauteuil transporté avec son occupant, les équipements et leur utilisation doivent être adaptés. On n’improvise pas une manutention risquée.",
  "example": "Christophe demande au passager quelle aide lui convient, puis vérifie que la prestation est réalisable avec le véhicule disponible.",
  "trap": "Supposer qu’une berline standard dispose des équipements d’un véhicule TPMR aménagé.",
  "steps": [
   "Écouter le besoin",
   "Vérifier le véhicule",
   "Aider avec accord",
   "Sécuriser"
  ],
  "q": "Une voiture standard est-elle automatiquement aménagée TPMR ?",
  "options": [
   "Oui",
   "Non",
   "Oui si le coffre est grand"
  ],
  "answer": 1,
  "why": "Accessibilité et équipements doivent être vérifiés concrètement.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A8",
  "group": "A",
  "title": "Covoiturage",
  "idea": "La finalité du trajet permet de distinguer partage de frais et transport professionnel.",
  "body": "Dans le covoiturage, le conducteur réalise un trajet pour son propre compte et partage les frais avec les passagers. Dans l’activité VTC, le déplacement constitue une prestation professionnelle organisée pour le client. Le simple fait de recevoir une somme ne suffit pas à définir le régime : il faut regarder la finalité et la logique économique.",
  "example": "Christophe se rend personnellement à Cergy et partage ses frais : ce n’est pas le même scénario qu’une course créée à la demande d’un client.",
  "trap": "Réduire toute différence entre VTC et covoiturage au moyen de paiement.",
  "steps": [
   "Trajet personnel",
   "Passagers",
   "Partage de frais",
   "Covoiturage"
  ],
  "q": "Quel élément caractérise le covoiturage ?",
  "options": [
   "Une carte VTC prêtée",
   "Un tarif de course imposé",
   "Un trajet effectué pour le compte du conducteur"
  ],
  "answer": 2,
  "why": "La logique du trajet personnel et du partage de frais est déterminante.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A9",
  "group": "A",
  "title": "LOTI et autres cadres de transport",
  "idea": "Un régime de transport ne se transpose pas automatiquement à un autre.",
  "body": "Le cours compare le cadre VTC aux autres régimes de transport routier, notamment ceux historiquement désignés par LOTI. Les conditions d’accès, d’organisation et de rémunération doivent être étudiées dans leur propre cadre. Cette fiche reste générale sur ce point : les articles et exceptions du cours original ne sont pas entièrement récupérés.",
  "example": "Christophe ne transforme pas une course VTC en vente de places en invoquant un autre régime de transport.",
  "trap": "Utiliser une règle LOTI pour répondre à une question spécifiquement VTC.",
  "steps": [
   "Identifier le service",
   "Choisir le cadre",
   "Vérifier les règles",
   "Appliquer"
  ],
  "q": "Peut-on mélanger sans vérification les règles VTC et celles d’un autre régime ?",
  "options": [
   "Seulement pour une hybride",
   "Oui",
   "Non"
  ],
  "answer": 2,
  "why": "Le type de prestation détermine le cadre à appliquer ; détails du cours original à consolider.",
  "lab": null,
  "update": null,
  "status": "partiel"
 },
 {
  "id": "A10",
  "group": "A",
  "title": "Centrales de réservation",
  "idea": "La centrale organise la mise en relation.",
  "body": "Distingue le client qui commande, la centrale qui reçoit ou transmet la demande, et le conducteur qui transporte. Une plateforme peut organiser l’attribution de courses sans être la personne au volant. Les obligations propres de l’intermédiaire doivent être distinguées de celles du chauffeur. Ce chapitre reste dans le cadre pédagogique de la formation.",
  "example": "Une demande Paris → Pontoise arrive dans une centrale puis est proposée à Christophe.",
  "trap": "Croire qu’un logiciel de comptabilité et une centrale attribuant des courses ont nécessairement le même rôle.",
  "steps": [
   "Client",
   "Centrale",
   "Conducteur",
   "Prestation"
  ],
  "q": "Quel rôle illustre une centrale ?",
  "options": [
   "Attribuer une demande à un conducteur",
   "Faire le contrôle technique",
   "Délivrer le permis"
  ],
  "answer": 0,
  "why": "La mise en relation et l’organisation des demandes sont au cœur du rôle décrit.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "A11",
  "group": "A",
  "title": "Intermédiaires et responsabilités",
  "idea": "Qui vend, qui encaisse et qui transporte ? ",
  "body": "Dessine les relations avant de raisonner sur les responsabilités : client, exploitant, conducteur, plateforme et prestataires. Le nom commercial visible dans une application ne suffit pas à identifier tous les rôles. Le contrat, la facturation et l’exécution du service permettent de comprendre les liens. Les obligations détaillées des intermédiaires ne sont pas toutes présentes ici.",
  "example": "Christophe conduit ; son entreprise réalise la prestation ; une centrale peut transmettre la réservation. Ces fonctions doivent être identifiées séparément.",
  "trap": "Confondre celui qui met en relation avec celui qui réalise matériellement la course.",
  "steps": [
   "Commande",
   "Contrat",
   "Encaissement",
   "Transport"
  ],
  "q": "Pour analyser une relation avec une plateforme, quelle question est utile ?",
  "options": [
   "Quelle est la couleur du logo ?",
   "La voiture est-elle propre uniquement ?",
   "Qui vend, encaisse et transporte ?"
  ],
  "answer": 2,
  "why": "Identifier les fonctions permet de répartir les obligations sans les confondre.",
  "lab": null,
  "update": null,
  "status": "partiel"
 },
 {
  "id": "B1",
  "group": "B",
  "title": "Caractéristiques du véhicule VTC",
  "idea": "Vérifie la conformité avant de choisir une voiture.",
  "body": "Le cours examine les places, portes, dimensions, puissance et ancienneté, ainsi que les exceptions. L’âge « moins de 6 ans » retrouvé dans un ancien échange n’est pas le repère actuel. La qualification hybride et les règles de plateforme doivent aussi être distinguées : une exception réglementaire ne garantit pas l’acceptation commerciale.",
  "example": "La berline hybride de Christophe est un cas fictif ; son prix de 8 290 € ne constitue ni une offre réelle ni une validation d’éligibilité.",
  "trap": "Acheter sur la seule base du prix ou supposer qu’une exception dispense de toutes les obligations.",
  "steps": [
   "Version exacte",
   "Critères",
   "Exceptions",
   "Vérification"
  ],
  "q": "Le prix attractif d’une voiture prouve-t-il son éligibilité VTC ?",
  "options": [
   "Oui sous 10 000 €",
   "Oui",
   "Non"
  ],
  "answer": 2,
  "why": "La conformité dépend de caractéristiques et règles précises, pas du prix.",
  "lab": null,
  "update": "Repère vérifié : 7 ans maximum pour le cas général, avec exceptions dont hybride/électrique. Consulte service-public.gouv.fr (F31027) pour l’ensemble des critères et exemptions.",
  "status": "synthese"
 },
 {
  "id": "B2",
  "group": "B",
  "title": "Réservation obligatoire",
  "idea": "La réservation précède la prise en charge.",
  "body": "Le justificatif permet de retracer la réservation. Le cours distingue réservation, maraude et présentation de la preuve lors d’un contrôle. Une réservation future et un stationnement opportuniste ne doivent pas être confondus. Les durées et sanctions des anciens supports ne sont pas reproduites comme règles actuelles sans vérification.",
  "example": "09:00 : le client réserve ; 09:30 : Christophe rejoint le lieu convenu ; après la dépose, il se replace dans le respect des règles applicables.",
  "trap": "Confondre absence de réservation et défaut de présentation du justificatif : ce sont des situations différentes.",
  "steps": [
   "Enregistrement",
   "Justificatif",
   "Prise en charge",
   "Fin de course"
  ],
  "q": "À quel moment doit intervenir la réservation ?",
  "options": [
   "Avant la prise en charge",
   "Seulement après le paiement",
   "Après la course"
  ],
  "answer": 0,
  "why": "Le caractère préalable est l’élément fondamental.",
  "lab": null,
  "update": "Depuis le 27 juin 2026, prendre un client sans réservation préalable expose à 3 ans d’emprisonnement et 45 000 € d’amende (service-public.gouv.fr, F31027). « 1 an / 15 000 € » est l’ancienne règle.",
  "status": "synthese"
 },
 {
  "id": "B3",
  "group": "B",
  "title": "Tarification VTC",
  "idea": "Le tarif proposé doit couvrir les coûts et la marge recherchée.",
  "body": "La prestation est pensée comme une course. Le prix commercial et le coût de revient sont deux notions différentes : le client voit le prix, l’entreprise supporte les charges. Le cours conduit donc vers le dernier chapitre : coût de revient + marge. Un prix concurrentiel peut rester déficitaire si l’on oublie des frais.",
  "example": "Christophe prépare un prix pour Paris → Pontoise à partir de ses coûts, puis le compare au marché.",
  "trap": "Confondre tarif facturé, coût de la course et somme disponible pour vivre.",
  "steps": [
   "Coût de revient",
   "Marge visée",
   "Prix proposé",
   "Information client"
  ],
  "q": "Dans le modèle étudié, le prix de vente HT se construit par…",
  "options": [
   "TVA seule",
   "Bénéfice annuel ÷ âge du véhicule",
   "Coût de revient + marge"
  ],
  "answer": 2,
  "why": "La TVA intervient séparément pour passer du HT au TTC.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "B4",
  "group": "B",
  "title": "Signalétique et vignette VTC",
  "idea": "La signalétique identifie une exploitation et un véhicule.",
  "body": "Le cours aborde la vignette VTC et les informations de l’exploitant et du véhicule. Elle ne remplace ni la carte professionnelle ni les documents du véhicule. Le support ancien emploie la formulation « deux macarons » ; les détails graphiques et durées temporaires ne sont pas déduits de mémoire.",
  "example": "Christophe vérifie la signalétique de la berline hybride, sans la confondre avec Crit’Air.",
  "trap": "Confondre vignette VTC, vignette environnementale et carte du conducteur.",
  "steps": [
   "Exploitant",
   "Véhicule",
   "Signalétique",
   "Contrôle"
  ],
  "q": "La vignette VTC remplace-t-elle la carte professionnelle ?",
  "options": [
   "Seulement pour les hybrides",
   "Non",
   "Oui"
  ],
  "answer": 1,
  "why": "La signalétique et le titre personnel répondent à des obligations distinctes.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "B5",
  "group": "B",
  "title": "Compétences professionnelles",
  "idea": "La compétence associe réglementation, conduite, gestion et relation client.",
  "body": "Les connaissances doivent être reliées à des situations : justifier une course, conduire avec anticipation, établir un prix et communiquer clairement. Le cours distingue l’acquisition des compétences, leur preuve et leur entretien. Une bonne conduite ne remplace pas l’ensemble des autres compétences.",
  "example": "Christophe sait expliquer un tarif et retrouver la preuve de réservation aussi bien que conduire.",
  "trap": "Réduire la profession à la maîtrise de la voiture.",
  "steps": [
   "Apprendre",
   "S’entraîner",
   "Démontrer",
   "Actualiser"
  ],
  "q": "Quel ensemble correspond au métier étudié ?",
  "options": [
   "Conduite uniquement",
   "Conduite, réglementation, gestion et relation client",
   "Gestion uniquement"
  ],
  "answer": 1,
  "why": "Les modules sont complémentaires et se rejoignent dans la course réelle.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "B6",
  "group": "B",
  "title": "Inscription au registre VTC — REVTC",
  "idea": "Le registre concerne l’exploitant.",
  "body": "Le cours sépare l’inscription à l’examen, le titre personnel du conducteur et l’inscription de l’exploitation. Prépare les pièces de l’entreprise, l’assurance professionnelle, les informations du véhicule et du conducteur. Le portail officiel donne la liste actualisée. Des changements d’activité peuvent nécessiter une mise à jour du dossier.",
  "example": "Christophe range l’inscription de CD Mobilité dans ENTREPRISE et sa carte dans PERSONNE.",
  "trap": "Penser que réussir l’examen inscrit automatiquement l’entreprise au registre.",
  "steps": [
   "Entreprise",
   "Pièces",
   "Demande REVTC",
   "Suivi"
  ],
  "q": "Qui est principalement concerné par l’inscription REVTC ?",
  "options": [
   "Le passager",
   "Le fabricant de la voiture",
   "L’exploitant"
  ],
  "answer": 2,
  "why": "La carte professionnelle vise le conducteur, le registre vise l’exploitation.",
  "lab": null,
  "update": "Exploiter un VTC sans être inscrit au registre expose aux mêmes peines depuis le 27 juin 2026 : 3 ans d’emprisonnement et 45 000 € d’amende (service-public.gouv.fr, F31027).",
  "status": "synthese"
 },
 {
  "id": "B7",
  "group": "B",
  "title": "Carte professionnelle sécurisée",
  "idea": "Un titre personnel à maintenir valide.",
  "body": "La carte professionnelle ne se substitue ni au permis ni à l’inscription de l’exploitation. Le cours invite à en suivre la validité et à utiliser le service officiel de contrôle. Les exemples de numéros du dossier sont fictifs et ne sont pas des titres utilisables.",
  "example": "Christophe conserve une copie, vérifie les informations et suit l’échéance.",
  "trap": "Confondre la réussite à l’examen et la détention effective du titre requis.",
  "steps": [
   "Examen",
   "Demande",
   "Carte",
   "Suivi de validité"
  ],
  "q": "La carte professionnelle remplace-t-elle le permis ?",
  "options": [
   "Oui pour une course courte",
   "Oui",
   "Non"
  ],
  "answer": 2,
  "why": "Chaque document a sa fonction propre.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "B8",
  "group": "B",
  "title": "Formation continue",
  "idea": "Planifier le renouvellement des connaissances.",
  "body": "La formation continue actualise les connaissances et s’intègre au suivi de la carte. Le repère 14 heures apparaît dans tes anciens cours et a constitué un piège de QCM. Le temps de formation ne doit pas être confondu avec la durée de validité du titre.",
  "example": "Christophe inscrit l’échéance dans son calendrier et conserve l’attestation.",
  "trap": "Répondre « 14 jours » au lieu de « 14 heures ».",
  "steps": [
   "Échéance",
   "Formation",
   "Attestation",
   "Renouvellement"
  ],
  "q": "Quelle durée de formation continue as-tu travaillée ?",
  "options": [
   "14 heures",
   "14 mois",
   "14 semaines"
  ],
  "answer": 0,
  "why": "Le repère retrouvé est 14 heures.",
  "lab": null,
  "update": "Service-public.gouv.fr (F31027) confirme 14 heures de stage pour le renouvellement quinquennal de la carte.",
  "status": "synthese"
 },
 {
  "id": "B9",
  "group": "B",
  "title": "Textes de référence — TEOM 4579",
  "idea": "Un moyen mnémotechnique sert à ranger, pas à remplacer les textes.",
  "body": "Un ancien support utilise TEOM 4579 : T3P 2014, Entreprise 2015, Opérationnel 2017, Modernisation 2019. Il s’agit d’un classement personnel des textes étudiés. Les dates précises et la correspondance avec les actes doivent être vérifiées sur les textes originaux avant d’en faire une liste de réponses d’examen.",
  "example": "Christophe associe chaque référence à son sujet : véhicule, signalétique, carte ou formation.",
  "trap": "Croire que le mémo couvre toutes les évolutions réglementaires postérieures.",
  "steps": [
   "T · 2014",
   "E · 2015",
   "O · 2017",
   "M · 2019"
  ],
  "q": "TEOM 4579 est…",
  "options": [
   "Une carte professionnelle",
   "Un montant de sanction",
   "Un classement mnémotechnique personnel"
  ],
  "answer": 2,
  "why": "Ce mémo aide à structurer les anciennes révisions ; il n’est pas une source de droit.",
  "lab": null,
  "update": null,
  "status": "partiel"
 },
 {
  "id": "C1",
  "group": "C",
  "title": "Appliquer le Code de la route",
  "idea": "Observer, anticiper et adapter la vitesse.",
  "body": "L’insertion, les changements de direction, le positionnement, les distances, le téléphone et les ceintures font partie du programme. Une limite maximale n’est pas une vitesse à atteindre systématiquement. Les repères de vitesse dépendent de la route, de la signalisation et des conditions. Le brouillard n’implique pas automatiquement une règle uniforme sans critère de visibilité.",
  "example": "Christophe prépare sa sortie, contrôle ses rétroviseurs et son angle mort puis signale son changement de direction.",
  "trap": "Apprendre « nationale = toujours 80 » ou « brouillard = toujours 50 » sans contexte.",
  "steps": [
   "Observer",
   "Anticiper",
   "Signaler",
   "Manœuvrer"
  ],
  "q": "Si la visibilité est inférieure à 50 m, le plafond général est…",
  "options": [
   "130 km/h",
   "50 km/h",
   "110 km/h"
  ],
  "answer": 1,
  "why": "Le critère est la visibilité inférieure à 50 mètres, sur tous les réseaux ; une limite locale plus basse continue à s’appliquer.",
  "lab": null,
  "update": "Sécurité routière : visibilité inférieure à 50 m → maximum 50 km/h sur l’ensemble des réseaux. Respecter toute limite plus restrictive.",
  "status": "synthese"
 },
 {
  "id": "C2",
  "group": "C",
  "title": "Stupéfiants, alcool et médicaments",
  "idea": "L’aptitude à conduire se vérifie avant la première course.",
  "body": "Le mémo DAM rassemble drogue, alcool et médicaments. Le cours fait travailler les effets sur la vigilance et les réflexes, ainsi que les unités sang/air expiré. Les pictogrammes de médicaments demandent une lecture attentive et, si nécessaire, un avis professionnel. La fatigue peut également rendre la conduite dangereuse.",
  "example": "Christophe lit la notice d’un médicament et ne conduit pas s’il est somnolent ou si l’avertissement l’interdit.",
  "trap": "Confondre g/L de sang et mg/L d’air, ou croire que « médicament prescrit » signifie conduite toujours possible.",
  "steps": [
   "État personnel",
   "Substances",
   "Vigilance",
   "Décision de conduire"
  ],
  "q": "Que signifie DAM dans tes révisions ?",
  "options": [
   "Drogue, alcool, médicaments",
   "Distance, autoroute, moteur",
   "Départ, arrivée, marge"
  ],
  "answer": 0,
  "why": "Le mémo rappelle les facteurs à examiner avant de prendre le volant. Les barèmes de sanctions restent à actualiser.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "C3",
  "group": "C",
  "title": "Éco-conduite",
  "idea": "La souplesse relie sécurité, confort et coût.",
  "body": "Anticipe les ralentissements, accélère progressivement, maintiens les pneus à la bonne pression et évite les charges inutiles. Le principe physique : accélérer une masse puis freiner inutilement consomme de l’énergie qui n’est pas entièrement récupérée. Même une hybride ne transforme pas les freinages en énergie gratuite. Le cours relie conduite rationnelle et charges variables.",
  "example": "À parcours comparable, une baisse de consommation de 1 L/100 km sur 52 000 km économise 520 L. À 1,80 €/L, cela représente 936 € dans cette hypothèse.",
  "trap": "Promettre une économie fixe à tous les véhicules à partir d’un exemple de cours.",
  "steps": [
   "Anticipation",
   "Moins d’à-coups",
   "Moins de consommation",
   "Coût réduit"
  ],
  "q": "À kilométrage identique, la réduction de consommation agit surtout sur…",
  "options": [
   "Le capital social",
   "Le numéro de carte VTC",
   "Le carburant, charge variable"
  ],
  "answer": 2,
  "why": "L’énergie consommée dépend de l’usage ; elle fait partie des coûts variables.",
  "lab": "eco",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "C4",
  "group": "C",
  "title": "Entretien du véhicule",
  "idea": "L’entretien suit la vie du véhicule ; le contrôle technique est ponctuel.",
  "body": "Surveille pneus, freinage, éclairage, essuie-glaces, niveaux et opérations du plan constructeur. Trace date, kilométrage, opération, facture et prochaine échéance. Le tableau ancien de périodicités n’est pas suffisamment lisible dans les éléments retrouvés : aucune fréquence constructeur n’est inventée ici.",
  "example": "Après une intervention, Christophe range la facture et ajoute le kilométrage au carnet. Il ne se contente pas de cocher « contrôle technique fait ».",
  "trap": "Prendre le contrôle technique comme une garantie d’absence de panne ou comme un remplacement de l’entretien.",
  "steps": [
   "Observation",
   "Intervention",
   "Facture",
   "Prochaine échéance"
  ],
  "q": "Quelle trace est utile pour suivre l’entretien ?",
  "options": [
   "Le prix des courses",
   "Date + kilométrage + opération + facture",
   "La couleur de la voiture seulement"
  ],
  "answer": 1,
  "why": "La traçabilité aide à maintenir la voiture et à comprendre ses coûts.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "C5",
  "group": "C",
  "title": "Accident — méthode P.A.S.",
  "idea": "Protéger, alerter, secourir sans créer un sur-accident.",
  "body": "P : apprécier le danger et sécuriser sans s’exposer. A : transmettre aux secours le lieu précis, les dangers et l’état apparent des personnes. S : suivre leurs consignes et agir dans la limite de ses compétences. Une fiche de révision ne remplace pas une formation pratique aux premiers secours. Les détails gestuels anciens n’ont pas été reconstruits.",
  "example": "Christophe ne se précipite pas sur la chaussée ; il évalue la situation puis donne une localisation exploitable aux secours.",
  "trap": "Secourir en s’exposant à un danger non maîtrisé, ou déplacer une victime sans nécessité de sécurité.",
  "steps": [
   "Observer le danger",
   "Protéger",
   "Alerter",
   "Secourir"
  ],
  "q": "Dans PAS, que signifie A ?",
  "options": [
   "Alerter",
   "Accélérer",
   "Attendre le garage"
  ],
  "answer": 0,
  "why": "L’alerte doit permettre aux secours de comprendre où intervenir et pour quelle situation.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "C6",
  "group": "C",
  "title": "Constat amiable",
  "idea": "Décrire les faits précisément et de façon cohérente.",
  "body": "Le recto rassemble conducteurs, véhicules, assureurs, circonstances, croquis et signatures. Relis les cases avant de signer et assure-toi que le croquis correspond aux faits. Le verso peut compléter les informations ; on ne modifie pas unilatéralement le recto après séparation des exemplaires. Le cours distingue signature du constat et reconnaissance automatique de responsabilité.",
  "example": "Christophe décrit le sens de circulation et le point de choc puis relit avec l’autre conducteur.",
  "trap": "Signer un recto incomplet ou des cases incompatibles avec le croquis.",
  "steps": [
   "Identités",
   "Circonstances",
   "Croquis",
   "Relecture"
  ],
  "q": "Après séparation des exemplaires, peux-tu changer seul le recto ?",
  "options": [
   "Oui, sans limite",
   "Oui si tu as pris une photo",
   "Non"
  ],
  "answer": 2,
  "why": "Il faut préserver la cohérence des exemplaires et la trace des faits déclarés.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "C7",
  "group": "C",
  "title": "Sanctions routières",
  "idea": "Relie une sanction à une infraction précisément définie.",
  "body": "Amende, retrait de points, suspension et sanctions pénales sont des mécanismes distincts. Un tableau simplifié peut devenir faux si une règle change ou si le contexte manque. L’ancien escalier « 1–2–3–4–6 points » ne suffit donc pas à répondre à tous les excès de vitesse actuels. La version détaillée actualisée des barèmes reste à consolider.",
  "example": "Christophe commence par relever l’infraction exacte et la date du texte avant d’apprendre le barème.",
  "trap": "Confondre montant d’amende et nombre de points, ou convertir un mémo ancien en règle universelle.",
  "steps": [
   "Fait constaté",
   "Infraction",
   "Barème applicable",
   "Conséquence"
  ],
  "q": "Une amende et un retrait de points représentent-ils exactement le même mécanisme ?",
  "options": [
   "Oui pour tous les conducteurs VTC",
   "Non",
   "Oui"
  ],
  "answer": 1,
  "why": "Les conséquences pécuniaires, administratives et pénales doivent être distinguées.",
  "lab": null,
  "update": "Depuis le 29 décembre 2025, un excès de vitesse de 50 km/h ou plus est un délit : amende forfaitaire de 300 €, jusqu’à 3 mois de prison, retrait de 6 points.",
  "status": "partiel"
 },
 {
  "id": "C8",
  "group": "C",
  "title": "Permis de conduire",
  "idea": "Le capital de points et la validité du permis se suivent.",
  "body": "Le cours aborde le permis probatoire, les pertes de points, les récupérations et le stage. Ces mécanismes comportent des conditions et des délais : aucun délai de récupération ne doit être appris sans son contexte. Conserve une distinction entre permis de conduire et carte professionnelle, même si les deux sont nécessaires dans l’activité.",
  "example": "Christophe suit la situation de son permis au lieu de supposer qu’une carte VTC valide garantit un permis valide.",
  "trap": "Supposer qu’une récupération de points est automatique quelle que soit la nouvelle infraction.",
  "steps": [
   "Situation du permis",
   "Événement",
   "Délai et conditions",
   "Vérification"
  ],
  "q": "Une carte professionnelle valide garantit-elle à elle seule un permis valide ?",
  "options": [
   "Non",
   "Oui",
   "Oui pendant cinq ans"
  ],
  "answer": 0,
  "why": "Les deux titres font l’objet de suivis distincts ; les règles détaillées de récupération restent à vérifier.",
  "lab": null,
  "update": null,
  "status": "partiel"
 },
 {
  "id": "D1",
  "group": "D",
  "title": "Facture et devis",
  "idea": "Le devis propose ; la facture constate la vente.",
  "body": "Le devis décrit une prestation et son prix avant l’exécution. La facture est une pièce justificative de vente. Ne les confonds pas avec la preuve de paiement : une facture peut rester impayée. Le cours résume les mentions par 3QCP : qui, quoi, quand, combien, paiement. La validité du devis est précisée dans l’offre ; « trois mois » n’est pas une durée universelle.",
  "example": "Pour un transfert, Christophe propose un devis puis émet une facture. Hypothèse d’exercice : 50 € HT + 5 € de TVA = 55 € TTC.",
  "trap": "Transformer un exemple simplifié de facture en modèle juridique complet sans vérifier les mentions applicables.",
  "steps": [
   "Besoin client",
   "Devis",
   "Prestation",
   "Facture"
  ],
  "q": "Une facture est-elle toujours la preuve que le client a déjà payé ?",
  "options": [
   "Oui",
   "Oui si le prix est HT",
   "Non"
  ],
  "answer": 2,
  "why": "Vente, créance et encaissement sont des notions distinctes.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D2",
  "group": "D",
  "title": "Livre-journal et grand-livre",
  "idea": "Le journal classe par date ; le grand-livre classe par compte.",
  "body": "Il s’agit de deux vues des mêmes opérations. Le journal conserve la chronologie et les références aux pièces. Le grand-livre regroupe les écritures par compte pour suivre leurs mouvements et soldes. Les petits tableaux pédagogiques du cours illustrent la logique ; ils ne constituent pas une comptabilité complète en partie double.",
  "example": "Une facture de carburant est inscrite dans le journal à sa date puis retrouvée dans le compte correspondant au grand-livre.",
  "trap": "Enregistrer une opération deux fois parce qu’elle apparaît dans deux présentations.",
  "steps": [
   "Pièce justificative",
   "Journal par date",
   "Compte concerné",
   "Grand-livre"
  ],
  "q": "Quel classement correspond au grand-livre ?",
  "options": [
   "Par couleur de justificatif",
   "Par compte",
   "Uniquement par heure"
  ],
  "answer": 1,
  "why": "Mémo : JOURNAL = date ; GRAND-LIVRE = compte.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D3",
  "group": "D",
  "title": "Charges fixes, variables et mixtes",
  "idea": "Un coût se classe selon son comportement dans le modèle.",
  "body": "Les charges fixes demeurent dans une plage d’activité : assurance, abonnement, amortissement linéaire du modèle. Les variables évoluent avec l’activité : carburant, pneus, certaines opérations d’entretien. Les mixtes associent une part fixe et une part variable. Le classement dépend de l’horizon et du contrat : un lavage forfaitaire n’a pas le même comportement qu’un lavage payé par prestation.",
  "example": "Dans notre simulation : CF = 6 915 € et CV = 11 263,20 € par an. Ce sont des hypothèses d’étude, pas un budget complet de lancement.",
  "trap": "Croire que toutes les dépenses du métier sont déjà incluses dans cet exemple : rémunération, commissions et prélèvements restent à préciser.",
  "steps": [
   "Identifier le coût",
   "Observer sa variation",
   "Fixe ou variable",
   "Calcul de coût"
  ],
  "q": "Dans ce modèle, le carburant est principalement…",
  "options": [
   "Une charge variable",
   "Le chiffre d’affaires",
   "Du capital social"
  ],
  "answer": 0,
  "why": "Le volume de carburant consommé augmente avec le roulage.",
  "lab": "cost",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D4",
  "group": "D",
  "title": "Coût de revient — méthode monôme",
  "idea": "Répartir l’ensemble des coûts sur les kilomètres.",
  "body": "Le coût kilométrique moyen est (CF + CV) ÷ kilomètres annuels. Il répartit les charges du modèle sur chaque kilomètre. La période doit être identique au numérateur et au dénominateur. Il faut compter les kilomètres de repositionnement et de retour, pas uniquement ceux avec un client. Ce coût moyen dépend du volume d’activité retenu.",
  "example": "(6 915 + 11 263,20) ÷ 52 000 = environ 0,3496 €/km. Une journée de 200 km absorbe environ 69,92 € dans ce modèle.",
  "trap": "Multiplier un coût annuel par un kilométrage journalier sans avoir calculé le coût unitaire.",
  "steps": [
   "CF + CV annuels",
   "Division par km",
   "Coût en €/km",
   "Coût de mission"
  ],
  "q": "CF 84 000 €, CV 36 000 €, 120 000 km : coût monôme ?",
  "options": [
   "10 €/km",
   "0,10 €/km",
   "1 €/km"
  ],
  "answer": 2,
  "why": "(84 000 + 36 000) ÷ 120 000 = 1 €/km.",
  "lab": "cost",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D5",
  "group": "D",
  "title": "Coût de revient — méthode binôme",
  "idea": "Séparer le coût du roulage et le coût du temps mobilisé.",
  "body": "TK = CV annuelles ÷ km annuels, en €/km. TJ = CF annuelles ÷ jours travaillés, en €/jour. Coût mission = TK × km mission + TJ × jours mobilisés. Le choix du jour comme unité vient de l’exercice ; un contrat réel peut demander une autre ventilation du temps. Le monôme et le binôme coïncident pour l’activité moyenne retenue, pas pour toutes les missions.",
  "example": "Exercice retrouvé : TK 0,30 €/km, TJ 350 €/jour, 890 km en 2 jours → 267 + 700 = 967 €.",
  "trap": "Ajouter 350 € une seule fois pour une mission de deux jours ou oublier le trajet à vide.",
  "steps": [
   "TK × kilomètres",
   "TJ × jours",
   "Addition",
   "Coût mission"
  ],
  "q": "890 km, 2 jours, TK 0,30 et TJ 350 : coût ?",
  "options": [
   "1 234 €",
   "967 €",
   "617 €"
  ],
  "answer": 1,
  "why": "0,30 × 890 + 350 × 2 = 967 €.",
  "lab": "binome",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D6",
  "group": "D",
  "title": "Prix moyen et coût moyen par course",
  "idea": "Une moyenne est un repère, pas le coût de chaque trajet.",
  "body": "Prix moyen = CA ÷ nombre de courses. Coût moyen = charges du modèle ÷ nombre de courses. Les courses peuvent être très différentes en distance et en durée : une moyenne ne prouve pas qu’un transfert particulier est rentable. Le reste après ces seules charges ne représente pas automatiquement un revenu personnel net.",
  "example": "82 680 € ÷ 2 600 = 31,80 € par course. 18 178,20 € ÷ 2 600 ≈ 6,99 € de coût moyen limité au modèle.",
  "trap": "Présenter la différence de 24,81 € comme le salaire net du chauffeur.",
  "steps": [
   "CA annuel",
   "Nombre de courses",
   "Prix moyen",
   "Comparaison au coût"
  ],
  "q": "CA 1 000 € pour 40 courses : prix moyen ?",
  "options": [
   "25 €",
   "40 €",
   "250 €"
  ],
  "answer": 0,
  "why": "1 000 ÷ 40 = 25 €, avant toute conclusion sur la marge nette.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D7",
  "group": "D",
  "title": "Compte de résultat et agrégats financiers",
  "idea": "Les produits et les charges expliquent le résultat d’une période.",
  "body": "Résultat = produits − charges. Le résultat d’exploitation décrit l’activité d’exploitation ; le résultat financier regroupe notamment les intérêts. Une charge n’est pas toujours un paiement de la période et une vente n’est pas toujours encaissée immédiatement. Un résultat avant certaines charges ne doit pas être appelé résultat net.",
  "example": "Les 6 915 € de CF contiennent 427 € d’intérêts. CF d’exploitation = 6 488 €. Résultat d’exploitation simplifié = 82 680 − 11 263,20 − 6 488 = 64 928,80 € ; résultat financier = −427 €.",
  "trap": "Compter les intérêts deux fois ou appeler le résultat simplifié « salaire ».",
  "steps": [
   "Produits",
   "Charges d’exploitation",
   "Résultat financier",
   "Résultat de période"
  ],
  "q": "Le remboursement du capital d’un emprunt est-il identique à sa charge d’intérêts ?",
  "options": [
   "Oui",
   "Oui si le prêt finance la berline hybride",
   "Non"
  ],
  "answer": 2,
  "why": "Le capital remboursé relève du financement ; les intérêts constituent son coût.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D8",
  "group": "D",
  "title": "MCV et taux de marge sur coûts variables",
  "idea": "La MCV finance les charges fixes puis le résultat.",
  "body": "MCV = CA − CV. TMCV = MCV ÷ CA. Pour calculer un seuil de rentabilité, utilise ce taux en décimal : 60 % = 0,60. Ce taux n’est ni le taux de marge sur coût de revient ni le taux de marque. Le nom de la marge doit toujours être accompagné de sa base de calcul.",
  "example": "CA 50 000 €, CV 20 000 € → MCV 30 000 € et TMCV 60 %. Les 30 000 € doivent encore couvrir les CF.",
  "trap": "Assimiler toute la MCV à du bénéfice.",
  "steps": [
   "CA",
   "Retirer CV",
   "MCV",
   "Diviser par CA"
  ],
  "q": "CA 50 000 et CV 20 000 : TMCV ?",
  "options": [
   "150 %",
   "60 %",
   "40 %"
  ],
  "answer": 1,
  "why": "(50 000 − 20 000) ÷ 50 000 = 0,60.",
  "lab": "rentabilite",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D9",
  "group": "D",
  "title": "Seuil de rentabilité et point mort",
  "idea": "Le seuil est un chiffre d’affaires ; le point mort est un temps.",
  "body": "SR = CF ÷ TMCV, si le taux est strictement positif. Au seuil, le résultat du modèle est nul. PM = SR ÷ CA annuel × nombre de jours de référence. Ton support utilise 360 jours pour cette traduction conventionnelle. Ne mélange pas jours calendaires de convention et jours réellement travaillés. Si TMCV ≤ 0, ce modèle ne donne pas de seuil fini permettant de couvrir des CF positives.",
  "example": "CF 12 000 €, TMCV 60 % → SR 20 000 €. Avec CA annuel 50 000 € et convention 360 jours : PM = 144 jours de convention.",
  "trap": "Prendre 60 au lieu de 0,60 dans CF ÷ TMCV.",
  "steps": [
   "CF",
   "TMCV positif",
   "SR en euros",
   "PM en temps"
  ],
  "q": "CF 12 000 €, TMCV 0,60 : seuil ?",
  "options": [
   "20 000 €",
   "7 200 €",
   "200 €"
  ],
  "answer": 0,
  "why": "12 000 ÷ 0,60 = 20 000 €.",
  "lab": "rentabilite",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D10",
  "group": "D",
  "title": "Bilan : actif et passif",
  "idea": "Le bilan est une photographie à une date donnée.",
  "body": "L’actif décrit les biens et droits de l’entreprise : véhicule à sa valeur comptable, créances et trésorerie. Le passif décrit les ressources qui financent l’actif : capitaux propres et dettes. Actif = passif. Une créance client est un droit à encaissement ; ce n’est pas encore de la banque. Compare avec le compte de résultat, qui décrit une période.",
  "example": "Après une année pleine d’amortissement, la berline hybride de 8 290 € figure avec une VNC de 6 632 € dans notre exemple.",
  "trap": "Confondre valeur comptable, prix de revente et solde du crédit.",
  "steps": [
   "Biens et droits",
   "Actif",
   "Ressources",
   "Passif"
  ],
  "q": "Le bilan est plutôt…",
  "options": [
   "Une liste de courses futures",
   "Le seul relevé bancaire",
   "Une photo à une date"
  ],
  "answer": 2,
  "why": "Le compte de résultat est le film de la période ; le bilan est la photo du patrimoine.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D11",
  "group": "D",
  "title": "Amortissement linéaire, prorata et VNC",
  "idea": "Répartir une base amortissable sur la durée d’utilisation.",
  "body": "Pour une base amortissable B et une durée n : annuité pleine = B ÷ n. VNC = valeur d’origine − amortissements cumulés, hors autres corrections. Le calculateur suppose une valeur résiduelle nulle. En année incomplète, applique le prorata demandé par l’énoncé. L’ancien quiz attendait « date de livraison » ; la logique comptable du linéaire se rattache à la mise en service : ne généralise pas la réponse ancienne.",
  "example": "Berline hybride : 8 290 € sur 5 ans → 1 658 €/an. Fin année 1 : VNC 6 632 €. Sur 9 mois : 1 243,50 €, calculé sans arrondir prématurément.",
  "trap": "Traiter la dotation comme un virement annuel de 1 658 € au garage ou à la banque.",
  "steps": [
   "Base amortissable",
   "Durée",
   "Annuité",
   "VNC"
  ],
  "q": "8 290 € sur 5 ans : annuité d’une année pleine ?",
  "options": [
   "8 290 €",
   "1 658 €",
   "6 632 €"
  ],
  "answer": 1,
  "why": "8 290 ÷ 5 = 1 658 €.",
  "lab": "amort",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D12",
  "group": "D",
  "title": "Amortissement variable et financement",
  "idea": "Temps, usage et remboursement ne mesurent pas la même chose.",
  "body": "L’amortissement variable repose sur une unité d’œuvre : base ÷ usage total prévu × usage de l’année. Le linéaire dépend du temps. Le capital remboursé au prêteur est un flux de financement et les intérêts un coût financier. Le dégressif est mentionné dans une ancienne fiche de formules mais son cours complet n’est pas retrouvé ; il n’est pas présenté ici comme automatiquement applicable à une voiture particulière.",
  "example": "8 290 € répartis sur 260 000 km → environ 0,0318846 €/km. À 35 000 km : 1 115,96 € de dotation, avec plafonnement au solde amortissable.",
  "trap": "Additionner amortissement et remboursement de capital comme s’il s’agissait de deux charges identiques du même véhicule.",
  "steps": [
   "Usage total prévu",
   "Coût par unité",
   "Usage annuel",
   "Dotation"
  ],
  "q": "Dans l’amortissement variable, l’annuité dépend surtout…",
  "options": [
   "De l’usage mesuré",
   "Du nombre de clients sur le permis",
   "Du logo de la plateforme"
  ],
  "answer": 0,
  "why": "On répartit la base sur les unités d’œuvre, par exemple les kilomètres.",
  "lab": "variable",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D13",
  "group": "D",
  "title": "Formes juridiques et sigles",
  "idea": "La forme décrit l’organisation juridique de l’activité.",
  "body": "EI : entreprise individuelle. EURL : entreprise unipersonnelle à responsabilité limitée. SARL : société à responsabilité limitée. SNC : société en nom collectif. SAS : société par actions simplifiée ; SASU : sa forme unipersonnelle. SA : société anonyme. Ne mémorise pas une coquille comme « F.A.R.L. » à la place de SARL. Le tableau complet est dans les repères.",
  "example": "Christophe travaille seul : EI, EURL et SASU répondent à des organisations différentes ; le choix n’est pas imposé par la berline hybride.",
  "trap": "Réciter le tableau ancien sans repérer les lignes obsolètes sur la SA ou le patrimoine de l’EI.",
  "steps": [
   "Projet",
   "Associés",
   "Organisation",
   "Forme juridique"
  ],
  "q": "Que signifie SARL ?",
  "options": [
   "Service automobile de réservation libre",
   "Société à revenu linéaire",
   "Société à responsabilité limitée"
  ],
  "answer": 2,
  "why": "Le sigle désigne une forme juridique, pas un mode de calcul de l’impôt.",
  "lab": null,
  "update": "Service-public.gouv.fr (F37402) : SA, 2 actionnaires minimum hors cotation, 7 si cotée ; capital minimum 37 000 €. Service-public.gouv.fr (F36354) : séparation des patrimoines de l’EI, avec exceptions. Les anciennes lignes contraires sont dépassées.",
  "status": "synthese"
 },
 {
  "id": "D14",
  "group": "D",
  "title": "Forme juridique, fiscalité et régime social",
  "idea": "Trois questions différentes pour une même activité.",
  "body": "FORME : comment l’entreprise est organisée ? FISCALITÉ : comment le revenu ou bénéfice est imposé ? SOCIAL : comment la personne est affiliée et cotise ? Micro désigne un régime simplifié, pas une société supplémentaire. La TVA constitue encore un axe distinct : micro ne signifie pas automatiquement absence de TVA.",
  "example": "Christophe peut être en EI avec un régime micro ; cela ne transforme pas « micro » en personne morale distincte.",
  "trap": "Confondre statut juridique, option fiscale et affiliation sociale.",
  "steps": [
   "Organisation",
   "Imposition",
   "Protection sociale",
   "TVA séparée"
  ],
  "q": "« Micro » et « SASU » sont-ils deux formes juridiques de même nature ?",
  "options": [
   "Oui si le CA est identique",
   "Non",
   "Oui"
  ],
  "answer": 1,
  "why": "SASU désigne une société ; micro désigne un régime simplifié.",
  "lab": null,
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D14S",
  "group": "D",
  "title": "Savoir définir les différents régimes sociaux",
  "idea": "Le régime social concerne la protection et les cotisations de la personne.",
  "body": "Le régime social répond à des questions de protection : maladie, retraite et autres risques selon la situation. Le cours distingue notamment travail indépendant, régime général, régime agricole et régimes particuliers. Il faut relier l’affiliation au statut réellement exercé. Assimilé salarié ne signifie pas automatiquement contrat de travail ni couverture chômage. Le texte complet et le tableau du cours ne sont pas récupérés ; cette fiche est une consolidation du thème, sans taux de cotisations inventé.",
  "example": "Christophe sépare le choix de son organisation juridique, son imposition et sa protection sociale. Il ne déduit pas le régime du dirigeant du seul prix de sa voiture.",
  "trap": "Confondre cotisation sociale et impôt, ou promettre les mêmes droits à tous les statuts.",
  "steps": [
   "Personne et statut",
   "Affiliation",
   "Cotisations",
   "Protection"
  ],
  "q": "Le régime social décrit principalement…",
  "options": [
   "La protection sociale et les cotisations",
   "Le prix de vente de chaque course",
   "Le nombre de portes de la berline hybride"
  ],
  "answer": 0,
  "why": "Forme juridique, fiscalité et protection sociale répondent à trois questions différentes.",
  "lab": null,
  "update": null,
  "status": "partiel"
 },
 {
  "id": "D15",
  "group": "D",
  "title": "Régimes d’imposition et déclarations",
  "idea": "Le CA, le bénéfice et l’impôt ne se confondent pas.",
  "body": "Dans une logique au réel, on calcule le résultat à partir des produits et des charges, puis les corrections fiscales éventuelles. En micro, la déclaration du CA/recettes suit une autre logique : les frais réels ne sont pas simplement déduits du montant à déclarer. Le cours cite 2042-C PRO pour les revenus professionnels et 2065 pour l’IS. Les formulaires et seuils doivent être rattachés au régime et à l’année.",
  "example": "82 680 € de produits − 18 178,20 € de charges du modèle = 64 501,80 € de résultat simplifié avant charges et impôts non inclus. Ce n’est pas un revenu net personnel.",
  "trap": "Utiliser le vieux total de 19 283,53 € avec le nouveau tableau de charges sans recalcul.",
  "steps": [
   "Produits",
   "Charges",
   "Résultat fiscal",
   "Impôt"
  ],
  "q": "L’IS concerne principalement…",
  "options": [
   "Chaque kilomètre parcouru",
   "Le prix total de la voiture uniquement",
   "Le bénéfice imposable de l’entité concernée"
  ],
  "answer": 2,
  "why": "Le CA et le bénéfice ne sont pas la même base.",
  "lab": null,
  "update": "impots.gouv.fr : taux normal IS 25 % ; taux réduit 15 % jusqu’à 42 500 € de bénéfice sous conditions. Les repères 38 120 € / 33⅓ % sont conservés seulement comme archives anciennes.",
  "status": "synthese"
 },
 {
  "id": "D16",
  "group": "D",
  "title": "TVA collectée, déductible, à payer",
  "idea": "La TVA collectée n’est pas ton bénéfice.",
  "body": "Dans l’exercice d’une entreprise redevable, TVA collectée = HT ventes × taux. TTC = HT × (1 + taux). TVA à payer = collectée − déductible admise. Une différence négative correspond à un crédit de TVA. L’existence d’une TVA sur une facture ne garantit pas sa déductibilité : le calculateur suppose le droit à déduction pour la somme saisie.",
  "example": "Hypothèse pédagogique : 318 € HT de courses, taux 10 %, TVA déductible admise 20 € → 31,80 € collectés, 349,80 € TTC et 11,80 € à payer.",
  "trap": "Déclarer le TTC comme CA HT, ou supposer tous les achats déductibles sans vérifier.",
  "steps": [
   "Ventes HT",
   "TVA collectée",
   "Moins TVA déductible",
   "Solde"
  ],
  "q": "31,80 € collectés et 20 € déductibles admis : solde ?",
  "options": [
   "31,80 € de bénéfice",
   "11,80 €",
   "51,80 €"
  ],
  "answer": 1,
  "why": "31,80 − 20 = 11,80 € à payer dans cet exercice.",
  "lab": "tva",
  "update": null,
  "status": "synthese"
 },
 {
  "id": "D17",
  "group": "D",
  "title": "Savoir définir la notion de marge et l’utiliser pour calculer un prix de vente",
  "idea": "La marge est un écart ; son taux dépend du dénominateur.",
  "body": "Dans cet exercice de prestation, marge = prix de vente HT − coût de revient. Taux de marge sur coût = marge ÷ coût de revient. Taux de marque = marge ÷ prix de vente HT. Avec un taux de marge m : PV = coût × (1 + m). Avec un taux de marque t : PV = coût ÷ (1 − t), pour t < 100 %. La marge sur coûts variables est une autre notion.",
  "example": "Coût de mission 967 €, prix 1 200 € HT → marge 233 €, taux sur coût 24,095 % et taux de marque 19,417 %. Pour 25 % sur coût : PV 1 208,75 €. Pour 25 % de marque : PV 1 289,33 €.",
  "trap": "Appliquer « coût × 1,25 » à une demande de taux de marque de 25 %, ou appeler toute marge « bénéfice net ».",
  "steps": [
   "Coût de revient",
   "Choix du taux",
   "Prix HT",
   "Marge vérifiée"
  ],
  "q": "Coût 80 € ; taux de marque souhaité 20 % : PV HT ?",
  "options": [
   "100 €",
   "96 €",
   "64 €"
  ],
  "answer": 0,
  "why": "80 ÷ (1 − 0,20) = 100 €. La marge est 20 €, soit 20 % du PV et 25 % du coût.",
  "lab": "marge",
  "update": null,
  "status": "synthese"
 }
];
