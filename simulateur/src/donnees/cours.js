/* ============================================================
   VTC SIMULATEUR — Contenu pédagogique et banque de questions
   Référence : arrêté du 6 avril 2017 modifié (programmes et évaluation
   des examens T3P), règlement d'examen CMA France (déc. 2024),
   Code des transports (L3120-1 et s., R3120-1 et s.), Code de la route.
   ============================================================ */

window.EPREUVES = [
  { id:'A', nom:'Réglementation du T3P, prévention des discriminations et des VSS', duree:45, coef:3, elim:6, nQCM:10, nQRC:5, ptQCM:1, ptQRC:2 },
  { id:'B', nom:'Gestion', duree:45, coef:2, elim:6, nQCM:16, nQRC:2, ptQCM:1, ptQRC:2 },
  { id:'C', nom:'Sécurité routière', duree:30, coef:3, elim:6, nQCM:20, nQRC:0, ptQCM:1, ptQRC:0 },
  { id:'D', nom:'Capacité d’expression et de compréhension en langue française', duree:30, coef:2, elim:6, nQCM:7, nQRC:3, ptQCM:2, ptQRC:2 },
  { id:'E', nom:'Capacité d’expression et de compréhension en langue anglaise (A2)', duree:30, coef:1, elim:4, nQCM:20, nQRC:0, ptQCM:1, ptQRC:0 },
  { id:'F', nom:'Développement commercial et gestion propre à l’activité de VTC', duree:30, coef:3, elim:6, nQCM:12, nQRC:4, ptQCM:1, ptQRC:2 },
  { id:'G', nom:'Réglementation nationale spécifique de l’activité de VTC', duree:20, coef:3, elim:6, nQCM:6, nQRC:2, ptQCM:2, ptQRC:4 }
];

/* ---------------- COURS ---------------- */
window.COURS = {
A:{ titre:'A — Réglementation du T3P, discriminations et VSS', chapitres:[
 {t:'Le transport public particulier de personnes (T3P)', h:`
<p>Le <b>T3P</b> regroupe trois professions (Code des transports, art. L3120-1) : le <b>taxi</b>, la <b>voiture de transport avec chauffeur (VTC)</b> et le <b>véhicule motorisé à deux ou trois roues (VMDTR, « moto-taxi »)</b>. Il se distingue des transports collectifs (bus, car, tram), qui suivent un itinéraire, des arrêts, des horaires et des tarifs fixés à l’avance.</p>
<ul>
<li><b>Taxi</b> : titulaire d’une <b>autorisation de stationnement (ADS)</b> ; peut stationner et circuler sur la voie publique <b>en quête de clients</b> (la <b>maraude</b>) dans le ressort de son ADS ; équipements spéciaux (taximètre, lumineux « TAXI », terminal de paiement).</li>
<li><b>VTC</b> : exploitant inscrit au <b>registre des VTC</b> ; ne travaille <b>que sur réservation préalable</b>. Pas de maraude, pas de stationnement en attente de clients sur la voie publique.</li>
<li><b>VMDTR</b> : transport d’une personne à moto ou tricycle, lui aussi sur réservation préalable.</li>
</ul>
<p class="note">Retenez : la <b>maraude</b> = prendre en charge un client sur la voie publique sans réservation préalable. Elle est <b>réservée aux taxis</b> dans leur zone.</p>`},
 {t:'Accès à la profession de conducteur', h:`
<p>Pour exercer, le conducteur doit être titulaire d’une <b>carte professionnelle</b> délivrée par le <b>préfet du département de résidence</b> (préfet de police à Paris). Conditions :</p>
<ul>
<li><b>Permis B hors période probatoire</b> (3 ans de permis, 2 ans après apprentissage anticipé de la conduite).</li>
<li><b>Honorabilité</b> : pas de condamnation incompatible inscrite au bulletin n°2 du casier judiciaire (vol, escroquerie, violences, agression sexuelle, trafic de stupéfiants, conduite sous alcool…), pas de retrait de la moitié des points du permis pour certaines infractions.</li>
<li><b>Aptitude médicale</b> constatée par un <b>médecin agréé</b> (puis visite périodique : tous les 5 ans jusqu’à 60 ans, tous les 2 ans jusqu’à 75 ans, chaque année ensuite).</li>
<li><b>Secourisme</b> : le brevet n’est <b>plus obligatoire</b>, il reste utile et conseillé (service-public.gouv.fr, fiche vérifiée le 12/08/2026).</li>
<li><b>Réussite à l’examen</b> organisé par les <b>Chambres de métiers et de l’artisanat (CMA)</b>.</li>
</ul>
<p>La carte est valable <b>5 ans</b>. Son renouvellement suppose une <b>formation continue de 14 heures</b> dans un centre agréé par le préfet. Pendant le service, la carte est <b>apposée sur le pare-brise</b> ou visible de l’extérieur.</p>`},
 {t:'Contrôles, sanctions et instances', h:`
<p><b>Agents habilités à contrôler</b> : police et gendarmerie nationales (dont les « Boers » à Paris), agents de contrôle des transports terrestres, agents de la DGCCRF pour les pratiques commerciales.</p>
<p><b>Sanctions administratives</b> (prononcées par le préfet, après avis de la <b>commission locale du T3P</b> en formation disciplinaire) : <b>avertissement</b>, <b>retrait temporaire</b> ou <b>retrait définitif</b> de la carte professionnelle.</p>
<p><b>Sanctions pénales</b> principales :</p>
<ul>
<li>Prendre un client <b>sans réservation préalable</b>, ou exploiter un VTC <b>sans être inscrit au registre</b> : jusqu’à <b>3 ans d’emprisonnement et 45 000 € d’amende</b> depuis le 27 juin 2026 (loi n° 2026-534 du 25 juin 2026). Avant cette date : 1 an et 15 000 €, chiffres encore présents dans d’anciens supports.</li>
<li>Peines complémentaires possibles : suspension du permis (5 ans maximum), immobilisation du véhicule (1 an maximum), confiscation, interdiction de certains lieux comme les gares ou les aéroports.</li>
<li class="muted">Source : service-public.gouv.fr, fiche F31027 vérifiée le 12/08/2026, consultée le 23/12/2026.</li>
</ul>
<p><b>Instances</b> : le <b>Comité national des transports publics particuliers de personnes</b> (concertation nationale), les <b>commissions locales</b> (départementales), l’<b>Observatoire national du T3P</b> (données sur le secteur). L’<b>ARPE</b> (Autorité des relations sociales des plateformes d’emploi) organise le dialogue social entre plateformes et chauffeurs indépendants.</p>`},
 {t:'Discriminations', h:`
<p>Une <b>discrimination</b> est une différence de traitement fondée sur un critère interdit par la loi (art. 225-1 du Code pénal) : origine, sexe, situation de famille, grossesse, apparence physique, patronyme, lieu de résidence, état de santé, <b>handicap</b>, mœurs, orientation sexuelle, identité de genre, âge, opinions politiques, activités syndicales, appartenance vraie ou supposée à une ethnie, une nation, une religion… (plus de 25 critères).</p>
<p>Refuser une course pour l’un de ces motifs = <b>refus de prestation discriminatoire</b> : jusqu’à <b>3 ans d’emprisonnement et 45 000 € d’amende</b> (art. 225-2).</p>
<ul>
<li>Le <b>chien guide d’aveugle ou d’assistance</b> accompagnant une personne handicapée doit être accepté, sans supplément.</li>
<li>Le fauteuil roulant pliable et les équipements d’une personne à mobilité réduite doivent être pris en charge.</li>
<li>Recours : le <b>Défenseur des droits</b> (saisine gratuite).</li>
</ul>`},
 {t:'Prévention des violences sexuelles et sexistes (VSS)', h:`
<p>Depuis le 1er avril 2024, l’épreuve A inclut la <b>prévention des violences sexuelles et sexistes</b>. Le conducteur est en situation de <b>huis clos</b> avec le client : il doit garantir sa sécurité et son confort.</p>
<ul>
<li><b>Outrage sexiste et sexuel</b> : propos ou comportement à connotation sexuelle ou sexiste qui porte atteinte à la dignité ou crée une situation intimidante, hostile ou offensante. Contravention (jusqu’à 1 500 €) ; <b>délit</b> en cas de circonstance aggravante, par exemple <b>dans un véhicule de transport</b> ou par abus d’autorité (3 750 €).</li>
<li><b>Harcèlement sexuel</b> : propos ou comportements répétés à connotation sexuelle, ou pression grave pour obtenir un acte sexuel : jusqu’à 2 ans et 30 000 € (aggravé : 3 ans et 45 000 €).</li>
<li><b>Agression sexuelle</b> : atteinte sexuelle commise avec violence, contrainte, menace ou surprise (5 ans et 75 000 €, davantage si aggravée). Le <b>viol</b> est un crime.</li>
</ul>
<p><b>Bonnes pratiques</b> : saluer, se présenter, laisser le client choisir sa place (arrière conseillé), ne pas commenter le physique, ne pas poser de questions personnelles, aucun contact physique, respecter l’itinéraire convenu, ne pas verrouiller les portes de façon intimidante, ne pas garder les coordonnées du client à des fins personnelles.</p>
<p><b>Numéros utiles</b> : <b>17</b> police, <b>112</b> urgence européen, <b>114</b> (SMS, personnes sourdes ou en danger ne pouvant parler), <b>3919</b> Violences Femmes Info, <b>119</b> enfance en danger.</p>`}
]},
B:{ titre:'B — Gestion', chapitres:[
 {t:'Formes juridiques', h:`
<table class="tbl"><tr><th>Forme</th><th>Associés</th><th>Capital</th><th>Responsabilité</th><th>Statut social du dirigeant</th></tr>
<tr><td>Entreprise individuelle (EI), dont micro-entreprise</td><td>1</td><td>Aucun</td><td>Limitée au patrimoine professionnel (depuis 2022)</td><td>Travailleur non salarié (TNS)</td></tr>
<tr><td>EURL</td><td>1</td><td>Libre (1 € min.)</td><td>Limitée aux apports</td><td>Gérant associé unique : TNS</td></tr>
<tr><td>SARL</td><td>2 à 100</td><td>Libre</td><td>Limitée aux apports</td><td>Gérant majoritaire : TNS ; minoritaire : assimilé salarié</td></tr>
<tr><td>SASU / SAS</td><td>1 / 2 et +</td><td>Libre</td><td>Limitée aux apports</td><td>Président : assimilé salarié</td></tr></table>
<p>Immatriculation : depuis 2023 via le <b>guichet unique de l’INPI</b>. L’entreprise reçoit un <b>SIREN (9 chiffres)</b> ; chaque établissement un <b>SIRET (14 chiffres = SIREN + NIC)</b>. Le code d’activité est le <b>code APE/NAF</b>.</p>`},
 {t:'Fiscalité et TVA', h:`
<ul>
<li>Le transport de voyageurs est soumis à la <b>TVA au taux de 10 %</b>.</li>
<li>Prix TTC = HT × 1,10 ; HT = TTC ÷ 1,10 ; TVA = TTC − HT. Exemple : 55 € TTC → 50 € HT + 5 € TVA.</li>
<li><b>TVA collectée</b> (sur les ventes) − <b>TVA déductible</b> (sur les achats) = TVA à reverser.</li>
<li>Une micro-entreprise peut bénéficier de la <b>franchise en base de TVA</b> : elle ne facture pas de TVA (mention « TVA non applicable, art. 293 B du CGI ») mais ne la récupère pas.</li>
<li>Impôts : <b>impôt sur le revenu</b> (catégorie BIC) pour l’EI ; <b>impôt sur les sociétés</b> pour SASU/SARL (option possible). <b>CFE</b> (cotisation foncière des entreprises), exonérée la 1re année civile.</li>
</ul>`},
 {t:'Comptabilité et rentabilité', h:`
<ul>
<li><b>Bilan</b> : photographie du patrimoine à une date. <b>Actif</b> (ce que possède l’entreprise : véhicule, trésorerie, créances) = <b>Passif</b> (ce qui le finance : capitaux propres, emprunts, dettes).</li>
<li><b>Compte de résultat</b> : produits − charges de l’exercice = bénéfice ou perte.</li>
<li><b>Amortissement</b> : constatation comptable de la perte de valeur d’un bien durable (ex. véhicule de 30 000 € amorti sur 5 ans = 6 000 €/an en linéaire).</li>
<li><b>Charges fixes</b> (assurance, crédit, abonnement, comptable) indépendantes de l’activité ; <b>charges variables</b> (carburant, péages, commissions de plateforme, entretien au km).</li>
<li><b>Seuil de rentabilité</b> = charges fixes ÷ taux de marge sur coûts variables. C’est le chiffre d’affaires à partir duquel l’entreprise ne perd plus d’argent.</li>
<li>Conservation des pièces comptables : <b>10 ans</b> (Code de commerce).</li>
</ul>`},
 {t:'Protection sociale et assurances', h:`
<ul>
<li>Le TNS est affilié à la <b>Sécurité sociale des indépendants</b> (gérée par l’URSSAF et la CPAM). Le micro-entrepreneur paie des cotisations proportionnelles au chiffre d’affaires encaissé (déclaration mensuelle ou trimestrielle).</li>
<li>Branches : maladie, vieillesse (retraite), famille, invalidité-décès. Le TNS ne cotise pas à l’assurance chômage classique.</li>
<li>Assurances : <b>RC circulation</b> obligatoire spécifique au transport de personnes à titre onéreux ; <b>RC professionnelle</b> ; facultatives : perte d’exploitation, protection juridique, prévoyance.</li>
</ul>`}
]},
C:{ titre:'C — Sécurité routière', chapitres:[
 {t:'Vitesses maximales autorisées', h:`
<table class="tbl"><tr><th>Route</th><th>Temps sec</th><th>Pluie</th></tr>
<tr><td>Autoroute</td><td>130 km/h</td><td>110 km/h</td></tr>
<tr><td>Route à 2×2 voies séparées par un terre-plein central</td><td>110 km/h</td><td>100 km/h</td></tr>
<tr><td>Route bidirectionnelle sans séparateur</td><td>80 km/h (90 si décidé par l’autorité, signalé)</td><td>80 km/h</td></tr>
<tr><td>Agglomération</td><td>50 km/h (souvent 30)</td><td>50 km/h</td></tr></table>
<p>Visibilité inférieure à <b>50 m</b> (brouillard…) : <b>50 km/h</b> partout. Sur autoroute, voie de gauche : vitesse minimale de <b>80 km/h</b> par bonnes conditions.</p>
<p><b>Excès de vitesse</b> : &lt;20 km/h → 1 point (sauf excès &lt;5 km/h : plus de retrait de point depuis 2024), amende 68 € hors agglomération, 135 € en agglomération ; 20 à 29 → 2 points ; 30 à 39 → 3 points ; 40 à 49 → 4 points et suspension possible ; ≥ 50 → 6 points, et c’est un <b>délit</b> depuis le 29 décembre 2025 (amende forfaitaire de 300 €, jusqu’à 3 mois de prison).</p>`},
 {t:'Distances, alcool, fatigue', h:`
<ul>
<li><b>Temps de réaction</b> ≈ 1 s. Distance parcourue en 1 s ≈ vitesse (km/h) × 0,28 (ex. 90 km/h ≈ 25 m).</li>
<li><b>Distance de freinage</b> sur sol sec ≈ (vitesse/10)² ; sur sol mouillé, elle augmente fortement (×1,5 environ).</li>
<li><b>Distance d’arrêt</b> = distance de réaction + distance de freinage.</li>
<li><b>Distance de sécurité</b> : au moins <b>2 secondes</b> (sur autoroute : 2 traits de balisage sur le bord).</li>
<li><b>Alcool</b> : 0,5 g/L de sang (0,25 mg/L d’air expiré). 0,2 g/L pour les permis probatoires et les conducteurs de transport en commun. À partir de 0,8 g/L : <b>délit</b>.</li>
<li>Stupéfiants : tolérance zéro (délit).</li>
<li><b>Fatigue</b> : pause d’au moins 15 min toutes les 2 heures. Médicaments : pictogrammes jaune (niveau 1), orange (niveau 2), rouge (niveau 3 : ne pas conduire).</li>
<li><b>Téléphone tenu en main</b> : 135 € et 3 points ; oreillettes et casques interdits.</li>
</ul>`},
 {t:'Véhicule, équipements, accident', h:`
<ul>
<li>Pneus : profondeur minimale des sculptures <b>1,6 mm</b>. Loi Montagne : du <b>1er novembre au 31 mars</b>, dans les communes listées, pneus hiver ou 4 saisons, ou chaînes/chaussettes dans le coffre.</li>
<li><b>Ceinture</b> : obligatoire pour le conducteur VTC et tous les passagers. Le conducteur est responsable des passagers mineurs. Enfants de moins de 10 ans : <b>dispositif de retenue adapté</b>.</li>
<li>Équipements obligatoires : <b>gilet de haute visibilité</b> (à portée de main) et <b>triangle de présignalisation</b> (posé à 30 m au moins).</li>
<li>Accident : <b>PAS</b> — <b>P</b>rotéger (feux de détresse, gilet, triangle), <b>A</b>lerter (15 SAMU, 17 police, 18 pompiers, 112), <b>S</b>ecourir (gestes de premiers secours, ne pas déplacer un blessé sauf danger).</li>
<li>Contrôle technique : tous les ans pour les véhicules de VTC (véhicules affectés au T3P).</li>
</ul>`},
 {t:'Priorités et signalisation', h:`
<ul>
<li>Règle de base : <b>priorité à droite</b> en l’absence de signalisation.</li>
<li><b>Stop (AB4)</b> : arrêt absolu à la ligne, puis céder le passage. <b>Cédez le passage (AB3a)</b> : ralentir et céder, arrêt si nécessaire.</li>
<li>Carrefour à sens giratoire (AB25) : on cède le passage aux véhicules déjà engagés sur l’anneau.</li>
<li>Feu jaune fixe : arrêt obligatoire sauf si l’arrêt est dangereux. Feu jaune clignotant : prudence, priorités de la signalisation.</li>
<li>Piétons : <b>céder le passage</b> au piéton engagé ou manifestant clairement l’intention de traverser (135 € et 6 points).</li>
<li>Formes : <b>triangle</b> = danger ; <b>rond rouge</b> = interdiction ; <b>rond bleu</b> = obligation ; <b>carré/rectangle bleu</b> = indication ; <b>jaune</b> = temporaire (travaux).</li>
</ul>
<p>Le module « Code de la route » vous fait travailler tous les panneaux un par un.</p>`}
]},
D:{ titre:'D — Français', chapitres:[
 {t:'Méthode de l’épreuve', h:`
<p>L’épreuve D comporte un <b>texte</b> (article, document professionnel) suivi de <b>QCM</b> et de <b>questions à réponse courte</b>. Elle évalue la compréhension, le vocabulaire et l’expression écrite.</p>
<ol><li>Lire les questions <b>avant</b> le texte pour savoir quoi chercher.</li>
<li>Lire le texte une première fois en entier, puis repérer les passages utiles.</li>
<li>Pour les QRC : répondre par une phrase courte, correcte, en reprenant les mots-clés du texte.</li>
<li>Relire l’orthographe : accords sujet-verbe, participes passés, homophones (a/à, et/est, ou/où, ce/se, ces/ses).</li></ol>`},
 {t:'Vocabulaire et grammaire utiles', h:`
<ul><li><b>Synonymes</b> fréquents : ponctuel = à l’heure ; courtois = poli ; itinéraire = trajet ; tarif = prix ; prestataire = celui qui fournit le service.</li>
<li><b>Homophones</b> : « il <b>a</b> déposé le client <b>à</b> la gare » ; « le client <b>est</b> pressé <b>et</b> fatigué » ; « <b>où</b> allez-vous ? » ; « à droite <b>ou</b> à gauche ».</li>
<li><b>Participe passé</b> avec avoir : accord avec le COD placé avant (« les clients que j’ai <b>conduits</b> »).</li>
<li><b>Registre</b> : vouvoiement et formules de politesse avec le client (« Bonjour Madame, je suis votre chauffeur… »).</li></ul>`}
]},
E:{ titre:'E — Anglais (niveau A2)', chapitres:[
 {t:'Accueillir le client', h:`
<ul><li><i>Good morning / Good afternoon / Good evening, I’m your driver.</i></li>
<li><i>May I help you with your luggage?</i> — Puis-je vous aider avec vos bagages ?</li>
<li><i>Please fasten your seat belt.</i> — Veuillez attacher votre ceinture.</li>
<li><i>Is the temperature OK for you?</i> — La température vous convient-elle ?</li>
<li><i>Where would you like to go?</i> / <i>Could you confirm the address?</i></li></ul>`},
 {t:'Pendant la course et à l’arrivée', h:`
<ul><li><i>The journey will take about twenty minutes.</i> — Le trajet durera environ vingt minutes.</li>
<li><i>There is a traffic jam / There are roadworks.</i> — Il y a un bouchon / des travaux.</li>
<li><i>We have arrived. Here is your receipt.</i> — Nous sommes arrivés. Voici votre reçu.</li>
<li><i>Would you like to pay by card or in cash?</i></li>
<li><i>Have a nice day! / Have a safe flight!</i></li>
<li>Lieux : <i>airport, train station, hotel, city centre, toll, motorway, exit, turn left/right, straight on, roundabout, traffic lights</i>.</li></ul>`}
]},
F:{ titre:'F — Développement commercial (VTC)', chapitres:[
 {t:'Marketing de l’activité VTC', h:`
<ul><li><b>Étude de marché</b> : clientèle (affaires, tourisme, événementiel, aéroport/gare, transport médicalisé non), concurrence (taxis, autres VTC, plateformes), zone géographique.</li>
<li><b>Analyse SWOT</b> : forces, faiblesses (internes) ; opportunités, menaces (externes).</li>
<li><b>Mix marketing (4P)</b> : <b>Produit</b> (prestation, véhicule, confort, services à bord), <b>Prix</b>, <b>Place</b> (distribution : plateformes, site, hôtels, agences), <b>Promotion</b> (communication : réseaux sociaux, cartes de visite, partenariats).</li>
<li><b>Segmentation / ciblage / positionnement</b> : choisir sa clientèle et l’image que l’on veut donner (premium, éco-responsable avec une hybride, etc.).</li></ul>`},
 {t:'Relation client et fidélisation', h:`
<ul><li>Accueil : ponctualité (arriver en avance), tenue correcte, ouverture de la porte, aide aux bagages, présentation.</li>
<li>Confort : température, musique au choix du client, eau, chargeurs, conduite souple.</li>
<li><b>Fidélisation</b> : fichier clients (<b>RGPD</b> : consentement, finalité, durée de conservation), offres d’abonnement, cartes de fidélité, suivi de satisfaction.</li>
<li>Traitement des réclamations : écouter, reformuler, s’excuser si nécessaire, proposer une solution, faire un suivi.</li>
<li><b>Devis</b> : document précisant la prestation et le prix ; une fois signé par le client, il vaut contrat.</li></ul>`},
 {t:'Prix, rentabilité et plateformes', h:`
<ul><li>Le prix d’une course VTC est <b>convenu à l’avance</b> lors de la réservation (forfait) ou calculé selon la durée et la distance ; le VTC <b>ne peut pas utiliser de taximètre</b>.</li>
<li><b>Coût de revient</b> au km = (charges fixes + charges variables) ÷ km parcourus. Un prix doit couvrir le coût de revient et dégager une marge.</li>
<li><b>Plateformes de mise en relation</b> : elles prélèvent une commission (souvent 20 à 30 %). Elles doivent être déclarées et respecter des obligations d’information envers les chauffeurs.</li>
<li>Diversifier sa clientèle (clientèle directe, entreprises, hôtels) réduit la dépendance aux plateformes.</li></ul>`}
]},
G:{ titre:'G — Réglementation nationale spécifique VTC', chapitres:[
 {t:'L’exploitant et le registre', h:`
<ul><li>Toute entreprise de VTC doit être inscrite au <b>registre des exploitants de VTC</b>, tenu par le ministère chargé des transports. Inscription valable <b>5 ans</b>.</li>
<li>Elle justifie : de la carte professionnelle de ses conducteurs, d’une assurance RC adaptée, et de <b>capacités financières</b> (1 500 € par véhicule, sauf véhicule détenu en propriété ou loué plus de 6 mois).</li>
<li>Chaque véhicule porte une <b>signalétique VTC</b> (vignette sécurisée) délivrée par l’<b>Imprimerie nationale</b>, indiquant le numéro d’inscription au registre et l’immatriculation, visible à l’avant et à l’arrière. Elle est retirée quand le véhicule n’est pas utilisé pour le VTC.</li></ul>`},
 {t:'Le véhicule', h:`
<ul><li>Entre <b>4 et 9 places</b>, conducteur compris, et au moins <b>4 portes</b>.</li>
<li>Véhicules thermiques : moins de <b>7 ans</b> (sauf véhicules de collection), longueur ≥ <b>4,50 m</b>, largeur ≥ <b>1,70 m</b>, puissance nette ≥ <b>84 kW</b>.</li>
<li><b>Véhicules hybrides et électriques : dispensés</b> de ces conditions d’âge, de dimensions et de puissance. Exemple : une berline hybride.</li>
<li>Contrôle technique annuel ; affichette d’information sur les émissions de CO₂ à bord.</li></ul>`},
 {t:'Exercice : réservation et interdictions', h:`
<ul><li><b>Réservation préalable obligatoire</b>, avec un justificatif (papier ou électronique) présentable lors d’un contrôle : identité de l’exploitant, numéro au registre, date et heure de la réservation, date, heure et lieu de prise en charge.</li>
<li><b>Interdit</b> : la maraude, prendre un client qui lève la main, <b>stationner sur la voie publique en attente de clients</b>.</li>
<li>Après une course, sauf nouvelle réservation, le VTC <b>retourne au lieu d’établissement</b> de l’exploitant ou dans un <b>lieu hors chaussée</b> où le stationnement est autorisé.</li>
<li>Aux abords des <b>gares et aérogares</b> : stationnement limité à <b>1 heure avant</b> l’heure de prise en charge réservée.</li>
<li>Interdit d’informer un client, avant réservation, à la fois de la <b>localisation et de la disponibilité</b> d’un véhicule circulant sur la voie publique.</li>
<li>Documents à bord : carte professionnelle, justificatif de réservation, attestation d’assurance, certificat d’immatriculation, justificatif d’inscription au registre.</li></ul>`}
]},
CODE:{ titre:'Code de la route — Panneaux et règles', chapitres:[
 {t:'Familles de panneaux', h:`
<ul><li><b>A — Danger</b> : triangle bordé de rouge, placé à environ <b>150 m</b> du danger hors agglomération (50 m en agglomération).</li>
<li><b>AB — Intersection et priorité</b> : losange jaune, stop, cédez le passage, triangle de priorité.</li>
<li><b>B — Prescription</b> : interdictions (rond rouge), obligations (rond bleu), fins de prescription (barré).</li>
<li><b>C — Indication</b> : carré ou rectangle bleu (parking, sens unique, impasse, autoroute…).</li>
<li><b>CE — Services</b> : carré bleu avec cartouche blanc (secours, téléphone, carburant…).</li>
<li><b>D — Direction</b>, <b>E — Localisation</b> (entrée/sortie d’agglomération).</li>
<li><b>AK / K — Temporaires</b> : fond jaune (travaux, déviation).</li></ul>
<p>Ouvrez l’<b>Atelier panneaux</b> pour les réviser un par un, puis faites le <b>quiz panneaux</b>. En conduite, chaque panneau croisé est signalé et noté.</p>`}
]},
PRAT:{ titre:'Épreuve pratique d’admission', chapitres:[
 {t:'Déroulement et grille', h:`
<p>Mise en situation de réalisation d’une course de VTC : <b>45 minutes au plus</b>, dont <b>au moins 20 minutes de conduite</b> en circulation, dans un véhicule à double commande. Note sur <b>20</b>, <b>12/20</b> minimum pour être admis. Un candidat admissible peut se présenter <b>3 fois</b> à l’épreuve d’admission dans un délai d’<b>un an</b>.</p>
<table class="tbl"><tr><th>Compétence</th><th>Points</th></tr>
<tr><td>Préparation et choix de l’itinéraire</td><td>3</td></tr>
<tr><td>Conduite en sécurité, souple et économique</td><td>10</td></tr>
<tr><td>Relation client (accueil, confort, dialogue, prise de congé)</td><td>5</td></tr>
<tr><td>Facturation et paiement</td><td>2</td></tr></table>
<p class="note">Une intervention de l’examinateur (double commande, mise en danger) entraîne l’échec. Dans le simulateur : feu rouge grillé, stop non marqué, refus de priorité à un piéton, collision ou grand excès de vitesse = <b>faute éliminatoire</b>.</p>`},
 {t:'Commandes du simulateur', h:`
<ul><li><b>Clavier</b> : ↑/Z accélérer, ↓/S freiner, ←/Q et →/D tourner, A / E clignotants gauche / droite, W feux de détresse, L feux, H klaxon, R marche arrière, Maj+D marche avant, B frein moteur, Échap menu.</li>
<li><b>Tactile</b> : glissez sur le volant en bas à gauche ; pédales à droite ; clignotants, feux et sélecteur dans la barre du bas. Glissez sur l’image pour regarder autour de vous.</li>
<li>Tenez le téléphone <b>à l’horizontale</b> pour une meilleure vue.</li></ul>`}
]}
};

/* ---------------- BANQUE DE QUESTIONS ----------------
 t:'q' = QCM (une ou plusieurs bonnes réponses, notation tout ou rien)
 t:'r' = QRC (réponse courte, correction par mots-clés ; k = groupes de mots dont un de chaque groupe doit apparaître)
--------------------------------------------------------*/
window.QB = {
A:[
{t:'q',q:'Quelles professions composent le transport public particulier de personnes (T3P) ?',o:['Taxi','VTC','VMDTR (moto-taxi)','Autocar de tourisme'],a:[0,1,2],ex:'Art. L3120-1 du Code des transports : taxis, VTC et VMDTR.'},
{t:'q',q:'La maraude consiste à :',o:['Prendre en charge un client sur la voie publique sans réservation préalable','Rouler au-dessus de la vitesse autorisée','Refuser une course','Stationner sur une place de livraison'],a:[0],ex:'La maraude est réservée aux taxis dans le ressort de leur autorisation.'},
{t:'q',q:'Qui délivre la carte professionnelle de conducteur de VTC ?',o:['La CMA','Le préfet du département de résidence','Le maire','Le ministère de l’Intérieur'],a:[1],ex:'Préfet du département de résidence (préfet de police à Paris).'},
{t:'q',q:'Quelle est la durée de validité de la carte professionnelle ?',o:['2 ans','3 ans','5 ans','10 ans'],a:[2],ex:'5 ans, renouvelable avec la formation continue.'},
{t:'q',q:'La formation continue obligatoire du conducteur VTC dure :',o:['7 heures tous les 3 ans','14 heures tous les 5 ans','16 heures tous les 5 ans','21 heures tous les 10 ans'],a:[1],ex:'14 heures tous les 5 ans (les taxis : 14 h également, plus des modules locaux selon les cas).'},
{t:'q',q:'Pour devenir chauffeur VTC, le brevet de secourisme est :',o:['Obligatoire, de moins de 2 ans','Obligatoire, sans limite de date','Conseillé, mais plus obligatoire','Interdit'],a:[2],ex:'Service-public.gouv.fr, fiche vérifiée le 12/08/2026.'},
{t:'q',q:'Quelles sont les sanctions administratives possibles contre un conducteur de T3P ?',o:['Avertissement','Retrait temporaire de la carte professionnelle','Retrait définitif de la carte professionnelle','Peine d’emprisonnement'],a:[0,1,2],ex:'L’emprisonnement est une sanction pénale, prononcée par un juge.'},
{t:'q',q:'Un VTC qui pratique la maraude encourt :',o:['Une simple amende de 135 €','1 an d’emprisonnement et 15 000 € d’amende','3 ans d’emprisonnement et 45 000 € d’amende','Aucune sanction s’il est en règle'],a:[2],ex:'Peine maximale portée à 3 ans et 45 000 € depuis le 27 juin 2026. « 1 an et 15 000 € » était la règle précédente.'},
{t:'q',q:'Quel permis faut-il pour être conducteur de VTC ?',o:['Permis B, même en période probatoire','Permis B hors période probatoire','Permis D','Permis B depuis 10 ans'],a:[1],ex:'3 ans de permis (2 ans après conduite accompagnée).'},
{t:'q',q:'Qui organise l’examen d’accès à la profession de VTC ?',o:['Les préfectures','Les chambres de métiers et de l’artisanat','Les auto-écoles','Les plateformes'],a:[1],ex:'Les CMA, selon un règlement d’examen de CMA France.'},
{t:'q',q:'Un client accompagné d’un chien guide d’aveugle demande une course. Que faites-vous ?',o:['Je refuse, les animaux salissent le véhicule','J’accepte en demandant un supplément','J’accepte sans supplément','J’accepte seulement si le chien voyage dans le coffre'],a:[2],ex:'Le refus serait une discrimination liée au handicap.'},
{t:'q',q:'Un refus de prestation discriminatoire est puni au maximum de :',o:['1 an et 15 000 €','3 ans et 45 000 €','5 ans et 75 000 €','Une contravention de 4e classe'],a:[1],ex:'Art. 225-2 du Code pénal.'},
{t:'q',q:'Parmi ces motifs de refus, lesquels sont discriminatoires ?',o:['L’origine du client','Le lieu de résidence du client','Le handicap du client','Le client est ivre et menaçant'],a:[0,1,2],ex:'Un comportement dangereux ou menaçant est un motif légitime ; les autres sont des critères prohibés.'},
{t:'q',q:'Quel organisme peut être saisi gratuitement par une victime de discrimination ?',o:['Le Défenseur des droits','La CMA','La DGCCRF','L’URSSAF'],a:[0],ex:'Autorité administrative indépendante.'},
{t:'q',q:'Un outrage sexiste commis dans un véhicule de transport de personnes est :',o:['Autorisé s’il s’agit d’humour','Une circonstance aggravante qui en fait un délit','Une simple impolitesse sans sanction','Sanctionné uniquement par la plateforme'],a:[1],ex:'L’outrage sexiste aggravé (notamment dans un transport) est un délit.'},
{t:'q',q:'Quels comportements sont à proscrire avec un client ?',o:['Commenter son apparence physique','Lui demander son numéro personnel','Lui proposer de régler la température','Modifier l’itinéraire sans son accord pour prolonger la course'],a:[0,1,3],ex:'Proposer la température fait partie d’un bon accueil.'},
{t:'q',q:'Le numéro 3919 est :',o:['Le numéro national Violences Femmes Info','Le SAMU','Le numéro des objets trouvés','Le service client des plateformes'],a:[0],ex:'Gratuit et anonyme.'},
{t:'q',q:'Le 114 permet :',o:['De contacter les urgences par SMS','D’appeler les pompiers à l’étranger','De signaler un nid de poule','De joindre la préfecture'],a:[0],ex:'Pour les personnes sourdes, malentendantes ou ne pouvant pas parler.'},
{t:'q',q:'Quelles instances concernent le T3P ?',o:['Le comité national des transports publics particuliers de personnes','Les commissions locales du T3P','L’Observatoire national du T3P','Le Conseil constitutionnel'],a:[0,1,2],ex:''},
{t:'q',q:'Le taxi se distingue du VTC car il :',o:['Dispose d’une autorisation de stationnement','Peut pratiquer la maraude dans sa zone','Est équipé d’un taximètre','Ne paie jamais de TVA'],a:[0,1,2],ex:''},
{t:'q',q:'La visite médicale du conducteur de 45 ans doit être renouvelée tous les :',o:['ans','2 ans','5 ans','10 ans'],a:[2],ex:'Tous les 5 ans jusqu’à 60 ans.'},
{t:'q',q:'Le harcèlement sexuel suppose en principe :',o:['Des propos ou comportements répétés à connotation sexuelle','Une seule remarque sur la météo','Un retard du chauffeur','Un refus de payer'],a:[0],ex:'Ou une pression grave, même non répétée, pour obtenir un acte sexuel.'},
{t:'r',q:'Comment appelle-t-on la prise en charge d’un client sur la voie publique sans réservation préalable ?',k:[['maraude']],r:'La maraude.'},
{t:'r',q:'Quel document délivré par le préfet permet d’exercer comme conducteur de VTC ?',k:[['carte']],r:'La carte professionnelle de conducteur de VTC.'},
{t:'r',q:'Citez une sanction administrative encourue par un conducteur de T3P.',k:[['avertissement','retrait','suspension']],r:'L’avertissement, le retrait temporaire ou le retrait définitif de la carte professionnelle.'},
{t:'r',q:'Dans quel ordre agit-on face à un accident ? Donnez le premier des trois mots (P, A, S).',k:[['proteger','protection']],r:'Protéger, puis alerter, puis secourir.'},
{t:'r',q:'Quel numéro d’urgence européen fonctionne dans tous les pays de l’UE ?',k:[['112']],r:'Le 112.'},
{t:'r',q:'Quel article du Code pénal donne la liste des critères de discrimination ?',k:[['225']],r:'L’article 225-1 du Code pénal.'},
{t:'r',q:'Quelle est la durée de la formation continue obligatoire du conducteur VTC ?',k:[['14']],r:'14 heures, tous les 5 ans.'},
{t:'r',q:'Qui peut contrôler un conducteur de T3P sur la route ? (citez un corps)',k:[['police','gendarm','boers','controleur']],r:'Police nationale, gendarmerie, agents de contrôle des transports terrestres…'},
{t:'r',q:'Quel est le numéro d’appel pour l’enfance en danger ?',k:[['119']],r:'Le 119.'}
],
B:[
{t:'q',q:'Quel est le taux de TVA applicable au transport de voyageurs ?',o:['5,5 %','10 %','20 %','2,1 %'],a:[1],ex:''},
{t:'q',q:'Une course est facturée 66 € TTC. Le montant HT est de :',o:['52,80 €','59,40 €','60,00 €','55,00 €'],a:[2],ex:'66 ÷ 1,10 = 60 €.'},
{t:'q',q:'Une course de 45 € HT est facturée TTC :',o:['49,50 €','54,00 €','47,25 €','45,00 €'],a:[0],ex:'45 × 1,10 = 49,50 €.'},
{t:'q',q:'Le numéro SIREN comporte :',o:['9 chiffres','11 chiffres','14 chiffres','5 chiffres'],a:[0],ex:'Le SIRET en comporte 14.'},
{t:'q',q:'Le bilan comptable présente :',o:['Le patrimoine de l’entreprise à une date donnée','Les produits et charges de l’année','Le planning des courses','Le tableau d’amortissement uniquement'],a:[0],ex:'Le compte de résultat présente produits et charges.'},
{t:'q',q:'Au bilan, le véhicule de l’entreprise figure :',o:['À l’actif','Au passif','Au compte de résultat en produit','Nulle part'],a:[0],ex:'Immobilisation corporelle à l’actif.'},
{t:'q',q:'Un véhicule de 30 000 € amorti linéairement sur 5 ans génère une dotation annuelle de :',o:['3 000 €','5 000 €','6 000 €','7 500 €'],a:[2],ex:'30 000 ÷ 5.'},
{t:'q',q:'Parmi ces charges, lesquelles sont variables ?',o:['Carburant','Commission de plateforme','Prime d’assurance annuelle','Péages'],a:[0,1,3],ex:'L’assurance annuelle ne dépend pas du nombre de courses.'},
{t:'q',q:'Le président d’une SASU relève du régime :',o:['Des travailleurs non salariés','Des assimilés salariés','Des fonctionnaires','Agricole'],a:[1],ex:''},
{t:'q',q:'Le gérant associé unique d’une EURL relève du régime :',o:['Des travailleurs non salariés (TNS)','Des assimilés salariés','Des retraités','Aucun'],a:[0],ex:''},
{t:'q',q:'Le capital minimum d’une SARL est de :',o:['1 €','1 500 €','7 500 €','37 000 €'],a:[0],ex:'Capital librement fixé, 1 € minimum.'},
{t:'q',q:'Une SARL compte :',o:['1 associé maximum','2 à 100 associés','7 associés minimum','Pas d’associé'],a:[1],ex:'Avec un seul associé, c’est une EURL.'},
{t:'q',q:'La TVA à reverser au Trésor est égale à :',o:['TVA collectée − TVA déductible','TVA déductible − TVA collectée','Chiffre d’affaires × 20 %','Bénéfice × 10 %'],a:[0],ex:''},
{t:'q',q:'Une micro-entreprise en franchise en base de TVA :',o:['Facture la TVA à 10 %','Ne facture pas la TVA et ne la récupère pas','Récupère la TVA sur ses achats','Paye la TVA en double'],a:[1],ex:'Mention : « TVA non applicable, art. 293 B du CGI ».'},
{t:'q',q:'Les pièces comptables doivent être conservées :',o:['3 ans','5 ans','6 ans','10 ans'],a:[3],ex:'Code de commerce.'},
{t:'q',q:'Le seuil de rentabilité correspond :',o:['Au chiffre d’affaires pour lequel le résultat est nul','Au prix maximum d’une course','Au montant des impôts','À l’épargne de l’entreprise'],a:[0],ex:''},
{t:'q',q:'Depuis 2023, les formalités de création d’entreprise se font :',o:['Au guichet unique de l’INPI','En mairie','À la CMA uniquement, sur papier','Au commissariat'],a:[0],ex:''},
{t:'q',q:'La CFE est :',o:['Une cotisation foncière des entreprises','Une carte de fidélité','Une assurance obligatoire','Une taxe sur le carburant'],a:[0],ex:'Exonération l’année de création.'},
{t:'q',q:'Les capitaux propres figurent :',o:['À l’actif','Au passif','En charges','En produits'],a:[1],ex:''},
{t:'q',q:'Quelle assurance est obligatoire pour circuler avec des clients ?',o:['RC circulation couvrant le transport de personnes à titre onéreux','Assurance vie','Assurance habitation','Protection juridique'],a:[0],ex:''},
{t:'q',q:'Un chauffeur réalise 4 000 € HT de CA et 2 600 € de charges. Son résultat est :',o:['1 400 €','2 600 €','6 600 €','−1 400 €'],a:[0],ex:'4 000 − 2 600.'},
{t:'q',q:'Le compte de résultat contient :',o:['Les produits','Les charges','Le résultat de l’exercice','La liste des clients'],a:[0,1,2],ex:''},
{t:'q',q:'Le travailleur indépendant cotise à :',o:['L’assurance maladie','L’assurance vieillesse','Les allocations familiales','L’assurance chômage des salariés'],a:[0,1,2],ex:''},
{t:'q',q:'Un emprunt bancaire figure au bilan :',o:['À l’actif','Au passif (dettes)','Au compte de résultat en produit','Il n’apparaît pas'],a:[1],ex:''},
{t:'r',q:'Calculez la TVA contenue dans une course de 88 € TTC.',k:[['8']],r:'88 ÷ 1,10 = 80 € HT ; TVA = 8 €.'},
{t:'r',q:'Que signifie le sigle TNS ?',k:[['travailleur'],['non salari']],r:'Travailleur non salarié.'},
{t:'r',q:'Combien de chiffres comporte un numéro SIRET ?',k:[['14','quatorze']],r:'14 chiffres.'},
{t:'r',q:'Quel document comptable donne une photographie du patrimoine de l’entreprise ?',k:[['bilan']],r:'Le bilan.'},
{t:'r',q:'Comment s’appelle la constatation de la perte de valeur d’un véhicule dans le temps ?',k:[['amortissement']],r:'L’amortissement.'}
],
C:[
{t:'q',q:'Sur autoroute par temps de pluie, la vitesse maximale est :',o:['130 km/h','110 km/h','100 km/h','90 km/h'],a:[1],ex:''},
{t:'q',q:'Sur une route bidirectionnelle sans séparateur central, la vitesse maximale par défaut est :',o:['70 km/h','80 km/h','90 km/h','110 km/h'],a:[1],ex:'90 km/h seulement si l’autorité gestionnaire l’a décidé et signalé.'},
{t:'q',q:'Visibilité inférieure à 50 m : la vitesse est limitée à :',o:['30 km/h','50 km/h','70 km/h','80 km/h'],a:[1],ex:'Sur toutes les routes, y compris l’autoroute.'},
{t:'q',q:'Le taux d’alcool maximal autorisé pour un conducteur VTC titulaire d’un permis définitif est :',o:['0,2 g/L de sang','0,5 g/L de sang','0,8 g/L de sang','0 g/L'],a:[1],ex:'0,25 mg/L d’air expiré.'},
{t:'q',q:'À partir de quel taux l’alcoolémie devient-elle un délit ?',o:['0,5 g/L','0,8 g/L','1 g/L','1,2 g/L'],a:[1],ex:''},
{t:'q',q:'La distance de sécurité minimale correspond à :',o:['1 seconde','2 secondes','4 secondes','10 mètres'],a:[1],ex:''},
{t:'q',q:'À 90 km/h, la distance parcourue pendant 1 seconde de temps de réaction est d’environ :',o:['9 m','25 m','45 m','81 m'],a:[1],ex:'90 × 0,28 ≈ 25 m.'},
{t:'q',q:'À 90 km/h sur sol sec, la distance de freinage est d’environ :',o:['25 m','50 m','81 m','120 m'],a:[2],ex:'(90/10)² = 81 m.'},
{t:'q',q:'La distance d’arrêt est égale à :',o:['Distance de réaction + distance de freinage','Distance de freinage seule','Distance de sécurité × 2','Vitesse ÷ 2'],a:[0],ex:''},
{t:'q',q:'La profondeur minimale des sculptures des pneus est de :',o:['1 mm','1,6 mm','3 mm','4 mm'],a:[1],ex:''},
{t:'q',q:'Téléphoner avec le téléphone tenu en main coûte :',o:['1 point','3 points et 135 €','6 points','Rien à l’arrêt au feu'],a:[1],ex:'Interdit même à l’arrêt au feu (le véhicule est en circulation).'},
{t:'q',q:'Le conducteur VTC doit-il porter sa ceinture de sécurité ?',o:['Oui, toujours','Non, il en est dispensé comme les taxis en ville','Seulement sur autoroute','Seulement sans client'],a:[0],ex:''},
{t:'q',q:'Les enfants de moins de 10 ans doivent voyager :',o:['Avec un dispositif de retenue adapté','Sur les genoux d’un adulte','À l’avant obligatoirement','Sans ceinture'],a:[0],ex:'Sauf exception liée à la morphologie de l’enfant.'},
{t:'q',q:'En cas d’accident, l’ordre des actions est :',o:['Protéger, Alerter, Secourir','Secourir, Protéger, Alerter','Alerter, Secourir, Protéger','Photographier, Alerter, Partir'],a:[0],ex:''},
{t:'q',q:'Le triangle de présignalisation se place à au moins :',o:['5 m','10 m','30 m','100 m'],a:[2],ex:'Gilet enfilé avant de sortir du véhicule.'},
{t:'q',q:'Le numéro du SAMU est le :',o:['15','17','18','115'],a:[0],ex:''},
{t:'q',q:'Au feu jaune fixe, je dois :',o:['Accélérer pour passer','M’arrêter, sauf si l’arrêt est dangereux','Klaxonner','Passer si personne ne vient'],a:[1],ex:''},
{t:'q',q:'Un piéton manifeste clairement l’intention de traverser sur un passage piéton :',o:['Je lui cède le passage','Je klaxonne pour le prévenir','Je passe si je suis prioritaire','Je fais un appel de phares et je passe'],a:[0],ex:'Non-respect : 135 € et 6 points.'},
{t:'q',q:'Au panneau stop, je dois :',o:['Marquer un arrêt complet à la limite de la chaussée','Ralentir seulement','M’arrêter uniquement si un véhicule arrive','Klaxonner'],a:[0],ex:'4 points en cas de non-respect.'},
{t:'q',q:'Dans un carrefour giratoire signalé par le panneau AB25 :',o:['Je cède le passage aux véhicules circulant sur l’anneau','J’ai la priorité en entrant','La priorité à droite s’applique toujours','Je m’arrête obligatoirement'],a:[0],ex:''},
{t:'q',q:'Un médicament portant un pictogramme rouge (niveau 3) signifie :',o:['Soyez prudent','Soyez très prudent','Attention, danger : ne pas conduire','Aucun effet sur la conduite'],a:[2],ex:''},
{t:'q',q:'Il est conseillé de faire une pause :',o:['Toutes les 2 heures','Toutes les 5 heures','Une fois par jour','Seulement en cas de somnolence forte'],a:[0],ex:''},
{t:'q',q:'Sur l’autoroute, la vitesse minimale sur la voie de gauche par bonnes conditions est :',o:['60 km/h','80 km/h','90 km/h','Pas de minimum'],a:[1],ex:''},
{t:'q',q:'Un excès de vitesse de 25 km/h entraîne un retrait de :',o:['1 point','2 points','3 points','4 points'],a:[1],ex:'De 20 à moins de 30 km/h.'},
{t:'q',q:'Un excès de vitesse de 3 km/h relevé par un radar :',o:['Ne fait plus perdre de point depuis 2024','Fait perdre 1 point','Fait perdre 2 points','Entraîne une suspension'],a:[0],ex:'L’amende reste due.'},
{t:'q',q:'Le panneau triangulaire à bord rouge annonce :',o:['Un danger','Une interdiction','Une obligation','Une indication'],a:[0],ex:''},
{t:'q',q:'Hors agglomération, un panneau de danger est placé à environ :',o:['50 m du danger','150 m du danger','500 m du danger','1 km du danger'],a:[1],ex:'50 m en agglomération.'},
{t:'q',q:'La loi Montagne impose des équipements hivernaux du :',o:['1er octobre au 31 mars','1er novembre au 31 mars','1er décembre au 28 février','15 novembre au 15 avril'],a:[1],ex:'Dans les communes listées par arrêté préfectoral.'},
{t:'q',q:'Le contrôle technique d’un véhicule de VTC est :',o:['Annuel','Tous les 2 ans','Tous les 4 ans','Facultatif'],a:[0],ex:'Les véhicules affectés au T3P passent un contrôle technique chaque année.'},
{t:'q',q:'En l’absence de signalisation à une intersection, la règle est :',o:['La priorité à droite','La priorité à gauche','La priorité au plus gros véhicule','La priorité au plus rapide'],a:[0],ex:''},
{t:'q',q:'Quels équipements sont obligatoires dans le véhicule ?',o:['Gilet de haute visibilité','Triangle de présignalisation','Extincteur','Trousse de secours'],a:[0,1],ex:'Extincteur et trousse sont recommandés mais pas obligatoires pour une voiture.'},
{t:'q',q:'Sous la pluie, sur une route à 2×2 voies avec séparateur limitée à 110 km/h, je roule au maximum à :',o:['90 km/h','100 km/h','110 km/h','80 km/h'],a:[1],ex:''}
],
D:[
{t:'texte',id:'T1',titre:'Texte : « Le métier de chauffeur évolue »',texte:`<p>Longtemps perçu comme un simple conducteur, le chauffeur de VTC est aujourd’hui un véritable prestataire de services. Ses clients attendent de lui une ponctualité irréprochable, une conduite souple et une discrétion à toute épreuve. Beaucoup de professionnels ont compris que la qualité de l’accueil faisait la différence : une bouteille d’eau, un chargeur de téléphone ou simplement un mot aimable suffisent souvent à transformer un trajet ordinaire en expérience agréable.</p><p>Le développement des véhicules hybrides et électriques a également modifié les habitudes. Silencieux en ville, plus économes, ils permettent de réduire les coûts de carburant tout en répondant aux préoccupations environnementales d’une partie de la clientèle. Certains chauffeurs mettent d’ailleurs en avant cet argument écologique dans leur communication.</p><p>Toutefois, la profession reste exigeante. Les journées sont longues, la circulation dense et la concurrence vive. Pour durer, le chauffeur doit savoir gérer sa fatigue, entretenir son véhicule et diversifier sa clientèle afin de ne pas dépendre d’une seule plateforme.</p>`,
qs:[
{t:'q',q:'Selon le texte, le chauffeur de VTC est aujourd’hui :',o:['Un simple conducteur','Un prestataire de services','Un fonctionnaire','Un vendeur de voitures'],a:[1]},
{t:'q',q:'Quelles attentes des clients sont citées ?',o:['La ponctualité','Une conduite souple','La discrétion','Des tarifs toujours bas'],a:[0,1,2]},
{t:'q',q:'Le mot « irréprochable » signifie :',o:['Parfait, sans défaut','Discutable','Approximatif','Ancien'],a:[0]},
{t:'q',q:'D’après le texte, les véhicules hybrides sont :',o:['Bruyants en ville','Silencieux en ville et plus économes','Interdits aux VTC','Plus chers à l’usage'],a:[1]},
{t:'q',q:'Le mot « Toutefois » introduit :',o:['Une opposition','Une conséquence','Un exemple','Une conclusion chiffrée'],a:[0]},
{t:'q',q:'Quel est le synonyme de « vive » dans « la concurrence vive » ?',o:['Intense','Lente','Joyeuse','Faible'],a:[0]},
{t:'q',q:'Quelle phrase est correctement orthographiée ?',o:['Les clients que j’ai conduit étaient satisfaits.','Les clients que j’ai conduits étaient satisfaits.','Les clients que j’ai conduites étaient satisfait.','Les clients que j’ai conduis étaient satisfaits.'],a:[1]},
{t:'r',q:'Citez un geste d’accueil mentionné dans le texte.',k:[['eau','chargeur','mot aimable','aimable']],r:'Une bouteille d’eau, un chargeur de téléphone ou un mot aimable.'},
{t:'r',q:'Pourquoi le chauffeur doit-il diversifier sa clientèle ?',k:[['dependre','plateforme']],r:'Pour ne pas dépendre d’une seule plateforme.'},
{t:'r',q:'Quel argument certains chauffeurs mettent-ils en avant dans leur communication ?',k:[['ecolog','environnement']],r:'L’argument écologique (véhicules hybrides ou électriques).'}
]},
{t:'texte',id:'T2',titre:'Texte : « Une nuit à l’aéroport »',texte:`<p>Il est 5 h 30 lorsque Karim arrive au terminal 2. Sa cliente, une avocate qui doit plaider à Lyon dans la matinée, a réservé la veille un trajet vers la gare. Karim a vérifié l’itinéraire avant de partir : des travaux ferment l’accès habituel, il empruntera donc la rocade.</p><p>Le vol a vingt minutes de retard. Plutôt que de stationner sur la voie de dépose-minute, ce qui est interdit, Karim attend au parking réservé aux professionnels. Il envoie un message à sa cliente pour lui indiquer l’endroit exact du rendez-vous.</p><p>Lorsqu’elle arrive, épuisée, il la salue, prend sa valise et lui propose de régler la température. Pendant le trajet, il reste silencieux, comprenant qu’elle souhaite relire ses notes. À la gare, il lui remet sa note et lui souhaite bonne chance. Le lendemain, elle réserve à nouveau, cette fois directement auprès de lui.</p>`,
qs:[
{t:'q',q:'Pourquoi Karim emprunte-t-il la rocade ?',o:['Parce que des travaux ferment l’accès habituel','Parce que c’est plus court','À la demande de la cliente','Pour augmenter le prix'],a:[0]},
{t:'q',q:'Où Karim attend-il sa cliente ?',o:['Sur la voie de dépose-minute','Au parking réservé aux professionnels','Devant la porte du terminal en double file','À la gare'],a:[1]},
{t:'q',q:'Le mot « épuisée » signifie :',o:['Très fatiguée','En colère','Pressée','Heureuse'],a:[0]},
{t:'q',q:'Pourquoi Karim reste-t-il silencieux ?',o:['Il est fâché','La cliente souhaite relire ses notes','Il téléphone','La radio est forte'],a:[1]},
{t:'q',q:'Quel est le temps du verbe dans « il empruntera » ?',o:['Futur simple','Passé composé','Imparfait','Conditionnel'],a:[0]},
{t:'q',q:'Que montre la fin du texte ?',o:['La cliente a été fidélisée','La cliente a porté plainte','Karim a changé de métier','La course a été annulée'],a:[0]},
{t:'q',q:'Quelle phrase est correcte ?',o:['Il la salue et prend sa valise.','Il la salut et prend sa valise.','Il la salues et prends sa valise.','Il là salue et prend sa valise.'],a:[0]},
{t:'r',q:'Quelle est la profession de la cliente ?',k:[['avocat']],r:'Elle est avocate.'},
{t:'r',q:'Qu’est-ce que Karim remet à la cliente à la gare ?',k:[['note','facture','recu']],r:'Sa note (facture).'},
{t:'r',q:'Comment Karim prévient-il sa cliente du lieu de rendez-vous ?',k:[['message','sms']],r:'Il lui envoie un message.'}
]}
],
E:[
{t:'q',q:'« Please fasten your seat belt » means:',o:['Veuillez attacher votre ceinture','Veuillez ouvrir la fenêtre','Veuillez payer','Veuillez descendre'],a:[0]},
{t:'q',q:'A client says: « Could you turn the air conditioning down? » He wants:',o:['Moins de climatisation','Plus de musique','Changer de route','S’arrêter'],a:[0]},
{t:'q',q:'« How long will the journey take? » — Best answer:',o:['About twenty minutes.','It costs thirty euros.','Yes, I do.','At the airport.'],a:[0]},
{t:'q',q:'« Luggage » means:',o:['Bagages','Billets','Clés','Monnaie'],a:[0]},
{t:'q',q:'Choose the correct sentence:',o:['Where do you want to go?','Where you want go?','Where does you want to go?','Where want you to go?'],a:[0]},
{t:'q',q:'« Traffic jam » means:',o:['Embouteillage','Feu rouge','Péage','Confiture'],a:[0]},
{t:'q',q:'« Turn left at the traffic lights » means:',o:['Tournez à gauche aux feux','Tournez à droite aux feux','Continuez tout droit','Faites demi-tour'],a:[0]},
{t:'q',q:'The client asks « Can I pay by card? ». You accept:',o:['Yes, of course.','No, thank you.','I am fine.','See you later.'],a:[0]},
{t:'q',q:'« Toll » means:',o:['Péage','Pont','Tunnel','Taxe de séjour'],a:[0]},
{t:'q',q:'« Have a safe flight! » is said to someone going to:',o:['The airport','The hospital','The restaurant','The office'],a:[0]},
{t:'q',q:'Complete: « I ___ your driver today. »',o:['am','is','are','be'],a:[0]},
{t:'q',q:'« We are running late because of roadworks » means:',o:['Nous sommes en retard à cause de travaux','Nous courons vite','Nous sommes en avance','La route est fermée définitivement'],a:[0]},
{t:'q',q:'« Receipt » means:',o:['Reçu / note','Recette de cuisine','Réservation','Rétroviseur'],a:[0]},
{t:'q',q:'Complete: « The train station is ___ the left. »',o:['on','in','at','by'],a:[0]},
{t:'q',q:'« Would you like some water? » is:',o:['Une proposition polie','Un ordre','Une plainte','Une question sur le prix'],a:[0]},
{t:'q',q:'Choose the correct past tense: « Yesterday I ___ a client to Nice. »',o:['drove','drive','driven','driving'],a:[0]},
{t:'q',q:'« Straight on » means:',o:['Tout droit','À droite','Demi-tour','Ralentir'],a:[0]},
{t:'q',q:'The client says « I’m in a hurry ». He is:',o:['Pressé','Malade','Perdu','Fatigué'],a:[0]},
{t:'q',q:'« Motorway » is the British word for:',o:['Autoroute','Moto','Rond-point','Trottoir'],a:[0]},
{t:'q',q:'Complete: « ___ is the fare? » — « Forty euros. »',o:['How much','How many','What time','Where'],a:[0]},
{t:'q',q:'« Roundabout » means:',o:['Rond-point','Carrefour à feux','Impasse','Station-service'],a:[0]},
{t:'q',q:'« Could you drop me off here? » means:',o:['Pouvez-vous me déposer ici ?','Pouvez-vous me prendre ici ?','Pouvez-vous attendre ?','Pouvez-vous accélérer ?'],a:[0]},
{t:'q',q:'« Booking » means:',o:['Réservation','Livre','Paiement','Annulation'],a:[0]},
{t:'q',q:'Polite answer to « Thank you very much »:',o:['You’re welcome.','Goodbye.','I don’t know.','Yes, please.'],a:[0]},
{t:'q',q:'« The fare includes the motorway tolls » means:',o:['Le prix comprend les péages','Le prix n’inclut pas les péages','Il n’y a pas d’autoroute','Les péages sont gratuits'],a:[0]},
{t:'q',q:'Choose the correct question:',o:['Are you comfortable?','Do you comfortable?','Is you comfortable?','Comfortable you are?'],a:[0]},
{t:'q',q:'« Pick-up point » means:',o:['Lieu de prise en charge','Lieu de dépôt','Point de vue','Station de recharge'],a:[0]},
{t:'q',q:'« I’m sorry for the delay » means:',o:['Je suis désolé pour le retard','Je suis désolé pour le bruit','Je suis désolé pour le prix','Je suis désolé, c’est fermé'],a:[0]},
{t:'q',q:'« Child seat » means:',o:['Siège enfant','Ceinture','Siège passager','Banquette arrière'],a:[0]},
{t:'q',q:'« Fuel » / « Petrol » means:',o:['Carburant / essence','Pneu','Huile','Batterie'],a:[0]}
],
F:[
{t:'q',q:'Les 4P du marketing mix sont :',o:['Produit, Prix, Place (distribution), Promotion (communication)','Prix, Publicité, Profit, Patron','Produit, Personnel, Plateforme, Paiement','Planification, Prix, Position, Partenaire'],a:[0]},
{t:'q',q:'Dans une analyse SWOT, les opportunités et menaces sont :',o:['Des facteurs externes','Des facteurs internes','Des données comptables','Des obligations légales'],a:[0]},
{t:'q',q:'Un devis signé par le client :',o:['A valeur de contrat','N’a aucune valeur','Doit être déposé en préfecture','Remplace la carte professionnelle'],a:[0]},
{t:'q',q:'Le VTC peut fixer son prix :',o:['Par un forfait convenu lors de la réservation','En fonction de la durée et de la distance, communiqué au client','Avec un taximètre','Après la course, selon son humeur'],a:[0,1]},
{t:'q',q:'La fidélisation consiste à :',o:['Faire revenir les clients','Augmenter les prix','Changer de véhicule','Travailler moins'],a:[0]},
{t:'q',q:'Un fichier clients doit respecter :',o:['Le RGPD','Le Code de la route','La loi Montagne','Le règlement de copropriété'],a:[0]},
{t:'q',q:'Quels canaux permettent de trouver une clientèle directe ?',o:['Partenariats avec des hôtels','Site internet et réseaux sociaux','Cartes de visite','Racoler les clients à la sortie de la gare'],a:[0,1,2],ex:'Le racolage sur la voie publique est interdit au VTC.'},
{t:'q',q:'Le coût de revient kilométrique est :',o:['Le total des charges divisé par les kilomètres parcourus','Le prix d’un litre de carburant','La commission de la plateforme','Le prix moyen d’une course'],a:[0]},
{t:'q',q:'Avec une commission de 25 %, une course à 40 € rapporte au chauffeur (avant charges) :',o:['30 €','10 €','35 €','40 €'],a:[0],ex:'40 × 0,75.'},
{t:'q',q:'Face à une réclamation, la première étape est :',o:['Écouter le client','Contredire le client','Ignorer le message','Bloquer le client'],a:[0]},
{t:'q',q:'Quel positionnement peut mettre en valeur une berline hybride ?',o:['Écoresponsable et économique','Sportif et bruyant','Utilitaire de chantier','Véhicule de collection'],a:[0]},
{t:'q',q:'La segmentation consiste à :',o:['Diviser le marché en groupes de clients homogènes','Diviser son véhicule','Réduire ses prix','Créer une SARL'],a:[0]},
{t:'q',q:'Les services à bord qui améliorent l’expérience client :',o:['Eau et chargeurs','Choix de la musique','Wifi','Commentaires sur la tenue du client'],a:[0,1,2]},
{t:'q',q:'Dépendre d’une seule plateforme est :',o:['Un risque commercial','Une obligation légale','Une garantie de revenu','Interdit'],a:[0]},
{t:'q',q:'Une clientèle « affaires » attend surtout :',o:['Ponctualité, discrétion, facture','Une conduite sportive','Des discussions personnelles','Le prix le plus bas à tout prix'],a:[0]},
{t:'q',q:'Une campagne sur les réseaux sociaux relève du P de :',o:['Promotion (communication)','Prix','Produit','Place'],a:[0]},
{t:'q',q:'Le chiffre d’affaires correspond :',o:['Au total des ventes HT','Au bénéfice','Au total des charges','À la trésorerie'],a:[0]},
{t:'q',q:'Le taux de marge se calcule ainsi :',o:['(Prix de vente HT − coût de revient) ÷ coût de revient × 100','Prix TTC ÷ prix HT','Charges ÷ CA','CA − TVA'],a:[0]},
{t:'r',q:'Que signifie le « S » de SWOT ?',k:[['strength','force']],r:'Strengths : les forces.'},
{t:'r',q:'Citez un des 4P du marketing mix.',k:[['produit','prix','place','promotion','distribution','communication']],r:'Produit, Prix, Place (distribution), Promotion (communication).'},
{t:'r',q:'Quel règlement européen encadre le fichier clients ?',k:[['rgpd','gdpr']],r:'Le RGPD.'},
{t:'r',q:'Quel document chiffré propose une prestation et son prix avant accord du client ?',k:[['devis']],r:'Le devis.'},
{t:'r',q:'Une course coûte 50 € et la commission est de 20 %. Combien perçoit le chauffeur ?',k:[['40']],r:'40 €.'},
{t:'r',q:'Comment appelle-t-on l’ensemble des actions pour faire revenir un client ?',k:[['fidelis']],r:'La fidélisation.'},
{t:'r',q:'Quel appareil de calcul du prix est interdit au VTC ?',k:[['taximetre','compteur']],r:'Le taximètre.'}
],
G:[
{t:'q',q:'Un véhicule de VTC comporte :',o:['Entre 4 et 9 places, conducteur compris','Entre 2 et 5 places','Plus de 9 places','Exactement 5 places'],a:[0]},
{t:'q',q:'Un véhicule thermique de VTC doit avoir moins de :',o:['5 ans','6 ans','7 ans','10 ans'],a:[2],ex:'Porté à 7 ans depuis décembre 2023 ; hybrides et électriques dispensés.'},
{t:'q',q:'Quelles conditions s’appliquent à un véhicule thermique de VTC ?',o:['Longueur ≥ 4,50 m','Largeur ≥ 1,70 m','Puissance nette ≥ 84 kW','Couleur noire'],a:[0,1,2]},
{t:'q',q:'Une berline hybride utilisée en VTC :',o:['Est dispensée des conditions d’âge, de dimensions et de puissance','Doit avoir moins de 3 ans','Est interdite','Doit dépasser 120 kW'],a:[0]},
{t:'q',q:'Qui délivre la signalétique VTC ?',o:['L’Imprimerie nationale','La mairie','La plateforme','Le garage'],a:[0]},
{t:'q',q:'L’inscription au registre des VTC est valable :',o:['1 an','3 ans','5 ans','À vie'],a:[2]},
{t:'q',q:'Après une course sans nouvelle réservation, le VTC doit :',o:['Retourner au lieu d’établissement ou stationner hors chaussée dans un lieu autorisé','Attendre des clients devant la gare','Circuler lentement en ville pour trouver un client','Se garer sur une station de taxis'],a:[0]},
{t:'q',q:'Aux abords d’une gare, un VTC peut stationner au maximum :',o:['1 heure avant la prise en charge réservée','3 heures avant','Toute la journée','15 minutes après'],a:[0]},
{t:'q',q:'Lors d’un contrôle, le conducteur doit présenter :',o:['Sa carte professionnelle','Le justificatif de réservation préalable','L’attestation d’assurance','Son diplôme du baccalauréat'],a:[0,1,2]},
{t:'q',q:'La capacité financière exigée de l’exploitant est de :',o:['1 500 € par véhicule','15 000 € au total','150 € par an','Aucune'],a:[0],ex:'Sauf véhicule en propriété ou loué plus de 6 mois.'},
{t:'q',q:'Un passant lève la main pour arrêter votre VTC libre :',o:['Je refuse : je ne peux prendre que des clients ayant réservé','Je le prends s’il paie en liquide','Je le prends s’il réserve en montant dans la voiture','Je le prends la nuit uniquement'],a:[0]},
{t:'q',q:'Le registre des VTC est tenu par :',o:['Le ministère chargé des transports','La CMA','L’URSSAF','La commune'],a:[0]},
{t:'r',q:'Quelle est la longueur minimale d’un véhicule thermique de VTC ?',k:[['4,5','4.5','4,50','4.50']],r:'4,50 m.'},
{t:'r',q:'Quelle est la puissance nette minimale d’un véhicule thermique de VTC ?',k:[['84']],r:'84 kW.'},
{t:'r',q:'Quel organisme délivre la signalétique (vignette) VTC ?',k:[['imprimerie']],r:'L’Imprimerie nationale.'},
{t:'r',q:'Quelle condition préalable est indispensable pour toute course de VTC ?',k:[['reservation']],r:'La réservation préalable.'},
{t:'r',q:'Combien de portes au minimum doit avoir un véhicule de VTC ?',k:[['4','quatre']],r:'4 portes.'}
]
};
