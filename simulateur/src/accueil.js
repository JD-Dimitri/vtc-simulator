/* Entrée du site : présentation, étapes d'une course, voitures, cours, parcours personnel. */
/* Les six étapes d'une course. Le poste de conduite (aides.js) affiche les mêmes, dans le même ordre. */
const ETAPES_COURSE=[['Avant service','Tour du véhicule, papiers, propreté.'],['Course reçue','Lire, vérifier la réservation, accepter.'],['Prise en charge','Accueil, bagages, ceintures.'],['Trajet','Anticiper, respecter, rassurer.'],['Dépose','S’arrêter au bon endroit, vérifier les oublis.'],['Bilan','Ce qui va, ce qui se corrige.']];
/* Silhouettes génériques : aucune ne reproduit un modèle existant. */
const SILHOUETTES={
  h:['M9 66L11 55Q13 48 32 46L69 42Q88 25 106 22L140 21Q161 22 183 41L215 44Q228 46 230 55L231 66Z',['M78 41Q93 28 108 26L121 26V41Z','M126 26L140 25.5Q155 26 173 40L126 41Z'],[52,188]],
  e:['M9 66L10 56Q13 49 33 46Q70 22 112 19Q160 17 197 39Q224 43 230 53L231 66Z',['M70 42Q92 26 118 24V41Z','M124 23.5Q155 22 186 40L124 41Z'],[52,186]],
  v:['M9 66L10 50Q13 43 34 39L60 15Q64 11 74 11L214 11Q225 12 227 23L231 66Z',['M48 38L66 19Q69 17 75 17L88 17V38Z','M94 17H142V38H94Z','M148 17H212Q218 18 219 24L221 38H148Z'],[50,190]],
  p:['M9 66L10 48Q13 41 32 37L54 9Q58 4 68 4L206 4Q217 5 219 16L221 66Z',['M46 36L62 14Q65 11 71 11L86 11V36Z','M92 11H136V36H92Z'],[50,182]]
};
function silhouette(k){
  const [caisse,vitres,roues]=SILHOUETTES[k], trait=(d,c,l)=>`<path d="${d}" fill="none" stroke="${c||'var(--gold)'}" stroke-width="${l||1.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  let s=`<path d="${caisse}" fill="var(--caisse)" stroke="var(--gold)" stroke-width="1.6" stroke-linejoin="round"/>`+vitres.map(d=>`<path d="${d}" fill="var(--vitre)" opacity=".75"/>`).join('');
  if(k==='v'||k==='p') s+=trait('M90 42V64M144 42V64M98 47H112');
  if(k==='p') s+=trait('M221 64L238 78',null,3)+trait('M221 30V64')+'<rect x="152" y="13" width="30" height="30" rx="4" fill="#1d5fb4"/><circle cx="166" cy="19" r="2.3" fill="#fff"/>'+trait('M166 23V31H173L176 38M166 27H172M163 28A6 6 0 1 0 171 35.5','#fff',2);
  if(k==='e') s+=trait('M206 47l-5 7h5l-3 7','var(--grn)',2);
  return `<svg aria-hidden="true" viewBox="0 0 240 82">${s}${roues.map(x=>`<circle cx="${x}" cy="66" r="13" fill="#111316" stroke="var(--gold)" stroke-width="1.4"/><circle cx="${x}" cy="66" r="6.5" fill="none" stroke="var(--bord)" stroke-width="2"/>`).join('')}</svg>`;
}
/* Une voiture « prévue » n'est pas un bouton : elle ne doit pas sembler utilisable. */
const GARAGE=[['h','Berline hybride','La voiture du chauffeur, celle des cours.',true],['e','Berline électrique','Autonomie, recharge et récupération au freinage.'],['v','Van 7 places','Groupes et bagages : chargement et gabarit.'],['p','Véhicule adapté PMR','Rampe, ancrage du fauteuil, accompagnement.']];
function prendreBerline(){ S.auto='hybride'; save(); go('conduite'); }

VIEWS.accueil=function(){
  const st=steps(), theoOK=!!S.admiss, pratOK=S.prat.some(x=>x.admis), carteOK=!!S.cp||CARTE_STEPS.every(x=>S.carte[x.id]);
  const A=[['formation','Cours','La formation, fiche par fiche','46 fiches en trois étapes : comprendre, voir, essayer.'],['panneaux','Code de la route','Panneaux et situations','124 panneaux dessinés et 14 situations au volant.'],['examens','Examens','Les sept épreuves théoriques','Une épreuve à la fois ou l’examen blanc entier, copie corrigée.'],['calculs','Métier','Gérer son activité','Neuf ateliers de calcul : prix, marge, trésorerie.']];
  $('#app').innerHTML=`<div class="acc">
  <div class="hero"><div><p class="kick">Bienvenue sur VTC SIMULATOR</p><h1>Le métier de chauffeur VTC, du code à la course</h1><p class="lead">Apprenez, entraînez-vous et conduisez, à votre rythme.</p><p class="cta"><button onclick="courseGuidee()">Faire la course guidée</button><button class="sec" onclick="go('formation')">Ouvrir les cours</button></p></div><button class="ecran vis" onclick="courseGuidee()" aria-label="Lancer la course guidée"><img src="${IMG_HERO}" alt="Poste de conduite en 3D"><span class="leg"><span>Le poste de conduite, dans votre navigateur</span> <b>Prendre le volant</b></span></button></div>
  <h2>Une course, six étapes</h2>
  <div class="route"><ol>${ETAPES_COURSE.map(([t,d],i)=>`<li><i>${i+1}</i><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol></div>
  <h2>Choisir sa voiture</h2>
  <div class="grid quatre">${GARAGE.map(([k,t,d,dispo])=>`<div class="card veh${dispo?' click" onclick="prendreBerline()':' prevue'}">${silhouette(k)}<div class="veht"><h3>${dispo?`<a href="#conduite" onclick="S.auto='hybride';save()">${t}</a>`:t}</h3><span class="etat${dispo?' ok':''}">${dispo?'Disponible':'Prévu'}</span></div><p class="muted">${d}</p></div>`).join('')}</div>
  <p class="small"><a href="#conduite">La citadine électrique et les voitures du mode fantaisiste se choisissent dans le simulateur.</a></p>
  <h2>Apprendre et s’entraîner</h2>
  <div class="grid quatre">${A.map(([v,k,t,d])=>`<div class="card click" onclick="go('${v}')"><p class="rub">${k}</p><h3><a href="#${v}">${t}</a></h3><p class="muted">${d}</p></div>`).join('')}</div>
  <h2>Votre parcours</h2>
  <div class="card"><label for="nom">Votre prénom</label><input id="nom" value="${esc(S.nom)}" autocomplete="given-name"><p class="small muted">Suivez les étapes dans l’ordre, ou choisissez librement.</p></div>
  <div class="grid" style="margin-top:12px">
   ${card('1. Formation','Parcours VTC en 46 fiches, panneaux, calculs et préparation des 7 épreuves.',st[0].v,'formation','Continuer la formation')}
   ${card('2. Examen théorique','7 épreuves écrites chronométrées (QCM et QRC), bilan d’admissibilité.',st[1].v,'theorique',theoOK?'Revoir mes résultats':'Passer l’examen')}
   ${card('3. Examen pratique','Course VTC simulée : préparation, conduite ≥ 20 min, relation client, facturation.',st[2].v,'pratique',theoOK?'Passer l’épreuve':'Accessible après l’admissibilité',!theoOK)}
   ${card('4. Carte professionnelle','Visite médicale, préfecture, création de l’entreprise, registre VTC.',st[3].v,'carte',pratOK?'Faire les démarches':'Accessible après l’admission',!pratOK)}
   ${card('5. Activité de chauffeur','Courses, clients, revenus et gestion de votre activité.',st[4].v,'chauffeur',carteOK?'Prendre le volant':'Accessible après la carte pro',!carteOK)}
   ${card('Conduite libre','Entraînez-vous sur toutes les routes, de jour, de nuit, sous la pluie, ou sur le parcours de tous les panneaux.',null,'conduite','Conduire')}
  </div>
  <h2>À propos du site</h2>
  <div class="grid quatre intro"><div class="card"><h3>C’est quoi, ce site ?</h3><p>Un simulateur gratuit pour préparer l’examen de chauffeur VTC en France et découvrir le métier : des cours, des examens d’entraînement et une voiture à conduire en 3D.</p></div>
  <div class="card"><h3>Pourquoi a-t-il été fait ?</h3><p>Un élève en formation VTC l’a créé pour réviser autrement : comprendre avant de retenir, et essayer sans danger ce qui est difficile sur la route. Il le partage avec sa promotion.</p></div>
  <div class="card"><h3>Pour qui ?</h3><p>Pour les candidats à l’examen, les chauffeurs qui débutent et les curieux. Aucun compte n’est obligatoire.</p></div>
  <div class="card"><h3>Ce qu’il ne fait pas</h3><p>Il ne remplace ni une formation agréée, ni les textes officiels. Les questions sont créées pour s’entraîner et les personnages sont inventés.</p></div></div>
  <p class="avert" role="note">Simulateur pédagogique : il ne remplace ni une auto-école, ni une formation agréée, ni l’examen officiel.</p>
  <p class="small muted" style="margin-top:14px">Contenus établis d’après l’arrêté du 6 avril 2017 modifié et le règlement d’examen de CMA France ; durées et coefficients à revérifier avant l’examen. Questions créées pour l’entraînement, non officielles. Ce simulateur est un outil d’entraînement : il ne remplace ni la formation en centre agréé ni les textes officiels.</p>
  <p class="small"><a href="#limites">Sources et limites de la simulation</a></p>
  <div class="row"><button class="sec sm" onclick="confirmer('Effacer toute la progression ?','Fiches, notes, scores et gestion seront perdus. Exportez une sauvegarde avant si vous voulez les garder.','Tout effacer',()=>{S=DEFAULT_STATE();save();route();})">Réinitialiser la progression</button><button class="sec sm" onclick="unlockAll()">Mode formateur : tout déverrouiller</button></div></div>`;
  $('#nom').oninput=e=>{S.nom=e.target.value; save();};
};
