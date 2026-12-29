/* ============================================================
   VTC SIMULATEUR — Application (parcours, examens, gestion)
   ============================================================ */
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const eur=v=>(isFinite(v)?v:0).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const num=(v,d=2)=>(isFinite(v)?v:0).toLocaleString('fr-FR',{minimumFractionDigits:d,maximumFractionDigits:d});
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const shuffle=a=>{a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]];} return a;};
const pick=a=>a[Math.random()*a.length|0];
const r2=v=>Math.round(v*100)/100;
const EPS=window.EPREUVES, ENV=window.DRIVE_ENV;

/* ---------------- État et sauvegarde ---------------- */
const migrer=s=>{ if(!s.vu) s.vu={}; [['read','ok'],['vu','vu']].forEach(([a,b])=>{ if(s[a]&&s[a].CALC&&s[a].CALC[5]){ s.fi=s.fi||{}; s.fi[b]=s.fi[b]||{}; s.fi[b].D17=Object.assign({2:1},s.fi[b].D17); delete s[a].CALC[5]; } }); return s; }; // l’étape « marge » est passée dans la fiche Gestion
const repriseGuide=()=>{ try{ const j=localStorage.getItem('dimitri-vtc-guide-progress-v1'); if(j&&!S.fi){ importerGuide(JSON.parse(j)); save(); } }catch(e){} };
const DEFAULT_STATE=()=>({v:1,nom:'',vu:{},read:{},quiz:{},theo:[],admiss:null,prat:[],carte:{},
  ent:{statut:'micro',franchise:false,raison:'',siren:'',registre:'',adresse:'',immat:'GH-482-VT'},
  params:{priseEnCharge:5,parKm:1.9,parMin:0.45,minimum:12,commission:25,carburant:1.85,conso:4.4,assuranceAn:2400,locationMois:520,telephoneMois:30,comptableMois:60,tauxCotis:21.2,vl:false},
  courses:[],recettes:[],charges:[],day:1,points:12,updated:0});
let S=DEFAULT_STATE();
const LS_KEY='vtc-sim-state-v1';
function loadLocal(){ try{ const j=localStorage.getItem(LS_KEY); if(j){ S=Object.assign(DEFAULT_STATE(),JSON.parse(j)); } }catch(e){} }
function save(){ S.updated=Date.now(); try{ localStorage.setItem(LS_KEY,JSON.stringify(S)); }catch(e){} renderGauge(); }
async function offerFile(filename,data){
  try{ const blob=new Blob([data]); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; a.click(); }catch(e){}
  modal(`<h3>${esc(filename)}</h3><p class="small muted">Si le téléchargement ne démarre pas, copiez le contenu ci-dessous.</p><textarea style="height:240px">${esc(data)}</textarea><div class="row" style="margin-top:8px"><button onclick="navigator.clipboard&&navigator.clipboard.writeText(this.parentNode.previousElementSibling.value)">Copier</button><button class="sec" onclick="closeModal()">Fermer</button></div>`);
}
function modal(html){ $('#modal').innerHTML=`<div class="modal" ><div class="box"><button type="button" class="croix" aria-label="Fermer">×</button>${html}</div></div>`; const f=$('#modal .modal'); f.onclick=e=>{ if(e.target===f) closeModal(); }; f.querySelector('.croix').onclick=()=>f.onclick({target:f}); }
function closeModal(){ $('#modal').innerHTML=''; }
/* Fenêtres dans la page : celles du navigateur sont bloquées dans certains aperçus de téléphone. */
function confirmer(titre,texte,oui,cb,non){ modal(`<h3>${titre}</h3><p>${texte}</p><div class="row"><button id="mOui">${oui}</button><button class="sec" id="mNon">Annuler</button></div>`); $('#mOui').onclick=()=>{ closeModal(); cb(); }; $('#mNon').onclick=()=>{ closeModal(); non&&non(); }; const f=$('#modal .modal'); f.onclick=e=>{ if(e.target===f) $('#mNon').click(); }; $('#mOui').focus(); }
function informer(titre,texte){ modal(`<h3>${titre}</h3><p>${texte}</p><button onclick="closeModal()">D’accord</button>`); }
window.CONFIRMER=confirmer;

/* ---------------- Contenus complémentaires ---------------- */
COURS.CALC={titre:'Calculs de l’activité VTC',chapitres:[
 {t:'TVA, HT et TTC',h:`<ul><li>TTC = HT × (1 + taux) ; transport de voyageurs : <b>10 %</b> → TTC = HT × 1,10.</li><li>HT = TTC ÷ 1,10 ; TVA = TTC − HT = TTC × 10/110.</li><li>TVA à reverser = TVA collectée − TVA déductible (carburant, entretien, matériel…).</li></ul><p class="note">Exemple : course de 77 € TTC → 70 € HT, TVA 7 €.</p>`},
 {t:'Prix d’une course et commission',h:`<ul><li>Prix = prise en charge + (prix au km × km) + (prix à la minute × minutes), avec un éventuel <b>minimum de course</b>, des majorations (nuit, bagages) et les péages.</li><li>Commission de plateforme : net chauffeur = prix × (1 − taux de commission). Ex. 40 € avec 25 % → 30 €.</li><li>Recette réelle par km = net perçu ÷ (km en charge + km à vide).</li></ul>`},
 {t:'Coût de revient et seuil de rentabilité',h:`<ul><li><b>Coût de revient kilométrique</b> = (charges fixes + charges variables) ÷ km parcourus.</li><li>Charges variables au km = carburant (conso L/100 ÷ 100 × prix du litre) + entretien + pneus.</li><li><b>Marge sur coûts variables</b> = CA HT − charges variables ; <b>taux de MCV</b> = MCV ÷ CA.</li><li><b>Seuil de rentabilité</b> = charges fixes ÷ taux de MCV. <b>Point mort</b> (en jours) = seuil ÷ CA annuel × 365 (ou × jours travaillés).</li></ul>`},
 {t:'Amortissement, marge et cotisations',h:`<ul><li><b>Amortissement linéaire</b> : annuité = valeur d’origine ÷ durée ; la 1re année est calculée au prorata (jours d’utilisation ÷ 360).</li><li><b>Taux de marge</b> = (PV HT − coût) ÷ coût ; <b>taux de marque</b> = (PV HT − coût) ÷ PV HT.</li><li><b>Micro-entreprise</b> : cotisations sociales = CA encaissé × taux (prestations de services BIC ; vérifiez le taux en vigueur sur urssaf.fr). Option versement libératoire de l’impôt : + 1,7 % du CA.</li></ul>`},
 {t:'Sécurité : distances',h:`<ul><li>Distance de réaction (1 s) ≈ vitesse en km/h × 0,28 (ou ≈ chiffre des dizaines × 3).</li><li>Freinage sur sol sec ≈ (V/10)² ; mouillé ≈ (V/10)² × 1,5.</li><li>Distance d’arrêt = réaction + freinage. À 50 km/h sec : 14 + 25 ≈ 39 m.</li></ul>`}
]};
const FORM_MODULES=['A','B','C','D','E','F','G','CODE','CALC','PRAT'];
const PRAT_QB=[
{t:'q',q:'L’épreuve pratique d’admission dure au plus :',o:['20 minutes','45 minutes','1 h 30','2 heures'],a:[1],ex:'Dont au moins 20 minutes de conduite.'},
{t:'q',q:'La note minimale pour réussir l’épreuve pratique est :',o:['10/20','12/20','14/20','15/20'],a:[1]},
{t:'q',q:'Combien de fois un candidat admissible peut-il se présenter à l’épreuve pratique ?',o:['1 fois','2 fois','3 fois dans un délai d’un an','Sans limite'],a:[2]},
{t:'q',q:'Sur 20 points, la conduite compte pour :',o:['3 points','5 points','10 points','15 points'],a:[2]},
{t:'q',q:'La relation client est notée sur :',o:['2 points','3 points','5 points','10 points'],a:[2]},
{t:'q',q:'Le client vous demande d’accélérer car il est en retard :',o:['Je dépasse un peu les limitations','Je reste dans les limitations et je l’informe calmement du temps estimé','Je prends une voie de bus','Je l’ignore'],a:[1]},
{t:'q',q:'Que vérifier avant de prendre en charge le client ?',o:['Propreté du véhicule','Signalétique VTC apposée','Justificatif de réservation','Coffre rempli d’affaires personnelles'],a:[0,1,2]},
{t:'q',q:'En fin de course, je remets au client :',o:['Une note (facture) avec les mentions obligatoires','Rien, la plateforme s’en charge toujours','Mon numéro personnel','Un ticket de taximètre'],a:[0]}
];

/* ---------------- Progression / jauge ---------------- */
function modProgress(id){
  const ch=(COURS[id]||{chapitres:[]}).chapitres.length||1;
  return Math.min(1,Object.keys(S.read[id]||{}).length/ch); // étapes cochées « Compris », rien d'autre
}
function nbEt(id,k){ const n=COURS[id].chapitres.length; return Math.min(n,Object.keys((S[k]||{})[id]||{}).length)+' / '+n; }
function comprisGlobal(){ let a=0,b=0; FORM_MODULES.forEach(m=>{ const n=COURS[m].chapitres.length; b+=n; a+=Math.min(n,Object.keys(S.read[m]||{}).length); }); const f=comptesFiches(FICHES); a+=f.ok; b+=f.tot; return {a,b,v:a/b}; }
function indic(m){ return `<dl class="ind"><div><dt>Parcouru</dt><dd>${nbEt(m,'vu')}</dd></div><div><dt>Compris</dt><dd>${nbEt(m,'read')}</dd></div><div><dt>Exercices</dt><dd>${S.quiz[m]!=null?num(S.quiz[m],1)+' / 20':'à faire'}</dd></div></dl>`; }
function steps(){
  const f=comprisGlobal().v;
  const bestT=S.theo.reduce((a,x)=>Math.max(a,x.moyenne||0),0);
  const t=S.admiss?1:Math.min(0.9,bestT/10*0.8);
  const bestP=S.prat.reduce((a,x)=>Math.max(a,x.note||0),0);
  const p=S.prat.some(x=>x.admis)?1:Math.min(0.9,bestP/12*0.7);
  const cs=CARTE_STEPS.length; const c=CARTE_STEPS.filter(x=>S.carte[x.id]).length/cs;
  const a=Math.min(1,S.courses.length/10);
  return [{n:'Compris',v:f},{n:'Théorique',v:t},{n:'Pratique',v:p},{n:'Carte pro',v:c},{n:'Activité',v:a}];
}
function renderGauge(){
  const st=steps(); const w=[0.3,0.2,0.2,0.1,0.2];
  const g=st.reduce((s,x,i)=>s+x.v*w[i],0);
  $('#gfill').style.width=(g*100).toFixed(1)+'%';
  let cur=st.findIndex(x=>x.v<1); if(cur<0) cur=st.length;
  $('#gsteps').innerHTML=st.map((x,i)=>`<span class="${x.v>=1?'done':i===cur?'cur':''}">${x.v>=1?'✓ ':''}<em>${x.n}</em> ${Math.round(x.v*100)}%</span>`).join('')+`<span class="cur"><em>Total</em> ${Math.round(g*100)}%</span>`;
  $('#who').textContent=S.nom?('· '+S.nom):'';
}

/* ---------------- Routeur ---------------- */
const VIEWS={};
function go(v){ if(location.hash==='#'+v) route(); else location.hash=v; }
/* Page vers onglet. Les anciennes adresses (outils, histoire, conduite…) restent valables. */
const ESPACE={fiche:'formation',parcours:'formation',cartes:'formation',revisions:'formation',panneaux:'formation',infractions:'formation',conduite:'outils',chauffeur:'outils',passagers:'outils',dialogues:'outils',planete:'outils',simulateur:'outils',metier:'outils',theorique:'examens',pratique:'examens',carte:'outils',gestion:'outils',calculs:'outils',limites:'accueil',admin:'connexion'};
const SOUS={formation:[['formation','Formation'],['panneaux','Code de la route']],examens:[['theorique','Théorique'],['pratique','Pratique']],outils:[['carte','Carte pro'],['chauffeur','Courses'],['gestion','Gestion'],['conduite','Conduite']]};
const SOUS_DE={calculs:'gestion',passagers:'conduite',dialogues:'conduite',planete:'conduite'}; // pages rangées sous une rubrique, sans entrée propre dans le menu
function sousMenu(tv,v){ const n=$('#sous'), L=SOUS[tv]; n.hidden=!L; n.innerHTML=L?L.map(([k,t])=>`<a href="#${k}" ${k===(SOUS_DE[v]||v)?'aria-current="page"':''}>${t}</a>`).join(''):''; }
function route(){
  if(window.Drive && Drive.isRunning()) return;
  stopExamTimer();
  const h=(location.hash||'#accueil').slice(1); const [v,arg]=h.split('-');
  const tv=ESPACE[v]||v; if(typeof arreterP==='function') arreterP();
  $$('#tabs a').forEach(a=>a.dataset.v===tv?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')); $('#tabs').classList.remove('open'); $('.back').hidden=v==='accueil'; document.body.dataset.page=v; document.title=($('#tabs a[aria-current]')||{textContent:'VTC'}).textContent+' · VTC SIMULATOR';
  const fn=VIEWS[v]||VIEWS.accueil; $('#app').innerHTML=''; fn(arg); langPage(v); sousMenu(tv,v); window.scrollTo(0,0); renderGauge();
}
window.addEventListener('hashchange',route);

/* ---------------- Accueil / parcours ---------------- */
function card(t,d,v,to,btn,dis){ return `<div class="card"><h3>${t}</h3><p class="small muted">${d}</p>${v!=null?`<div class="pbar"><i style="width:${Math.round(v*100)}%;background:${v>=1?'var(--ok)':'var(--cy)'}"></i></div><p class="small muted">${Math.round(v*100)} %</p>`:''}<button ${dis?'disabled':''} onclick="go('${to}')">${btn}</button></div>`; }
function unlockAll(){ if(!S.admiss) S.admiss={date:Date.now(),formateur:true,tentatives:0}; if(!S.prat.some(x=>x.admis)) S.prat.push({date:Date.now(),note:12,admis:true,formateur:true}); CARTE_STEPS.forEach(x=>S.carte[x.id]=true); save(); route(); }

/* ---------------- Formation ---------------- */
VIEWS.formation=function(arg){
  if(arg) return moduleView(arg);
  $('#app').innerHTML=`<h1>La formation VTC et ses modules</h1><p class="lead">Avancez étape par étape. Cochez « Compris » quand vous sauriez l’expliquer à quelqu’un : c’est vous qui décidez, un bon score ne coche rien à votre place.</p><div class="card" style="margin-bottom:14px"><b>Compréhension déclarée, tous cours réunis : ${comprisGlobal().a} étapes sur ${comprisGlobal().b}</b><div class="pbar"><i style="width:${comprisGlobal().v*100}%"></i></div></div>
  ${blocParcours()}`;
  brancherRecherche();
};
const carteModule=m=>{ const c=COURS[m], p=modProgress(m), ep=EPS.find(e=>e.id===m); return `<div class="card click" onclick="go('formation-${m}')"><h3><a href="#formation-${m}">${esc(c.titre)}</a></h3><p class="small muted">${ep?`Épreuve ${m} · ${ep.duree} min · coef. ${ep.coef} · éliminatoire &lt; ${ep.elim}/20`:m==='CODE'?'Panneaux et règles de circulation':m==='CALC'?'Rattaché au module B : formules et exercices chiffrés':'Déroulement et grille de notation'}</p><div class="pbar"><i style="width:${Math.round(p*100)}%;background:${p>=1?'var(--ok)':'var(--cy)'}"></i></div>${indic(m)}</div>`; };
function moduleView(m){
  const c=COURS[m]; if(!c) return go('formation');
  const rd=S.read[m]||{};
  $('#app').innerHTML=`<p><a href="#formation">← La formation</a></p><h1>${esc(c.titre)}</h1><div class="card" id="jm" style="margin-bottom:14px"></div>
  ${c.chapitres.map((ch,i)=>`<details class="lesson" data-et="${i}"><summary><span><small>Étape ${i+1}</small>${esc(ch.t)}</span><span class="tag ${rd[i]?'ok':''}">${rd[i]?'Compris':((S.vu||{})[m]||{})[i]?'Parcouru':'À découvrir'}</span></summary><div class="body">${ch.h}<p><label class="row small"><input type="checkbox" data-ch="${i}" ${rd[i]?'checked':''}> <b>Compris</b> : je saurais l’expliquer</label></p></div></details>`).join('')}
  ${m==='CODE'?`<div class="row"><button onclick="go('panneaux')">Tests de panneaux</button><button class="sec" onclick="go('panneaux-situations')">Situations de conduite</button><button class="sec" onclick="go('infractions')">Infractions et sanctions</button><button class="sec" onclick="startFree({signTrack:true})">Rouler sur le parcours de tous les panneaux</button></div>`:''}
  ${m==='CALC'||m==='B'?`<section class="card" style="margin-top:16px"><h3>Calculs de l’activité VTC</h3><p class="muted">Les mêmes ateliers servent dans les fiches de gestion et dans la gestion de votre activité.</p><div class="subtabs">${Object.entries(ATELIERS.labs).map(([k,t])=>`<button onclick="go('calculs-${k}')">${t}</button>`).join('')}</div><div class="row"><button onclick="go('${m==='B'?'formation-CALC':'calculs'}')">${m==='B'?'Exercices chiffrés notés':'Tous les calculateurs'}</button>${m==='CALC'?'<button class="sec" onclick="go(\'formation-B\')">Module B, Gestion</button>':''}</div></section>`:''}
  <h2>Quiz d’entraînement</h2><div id="quiz"></div>`;
  const jm=()=>{ $('#jm').innerHTML='<b>Compréhension du chapitre</b><div class="pbar"><i style="width:'+modProgress(m)*100+'%"></i></div>'+indic(m); }; jm();
  $$('#app details[data-et]').forEach(d=>d.ontoggle=()=>{ if(!d.open) return; const i=d.dataset.et; S.vu=S.vu||{}; S.vu[m]=S.vu[m]||{}; if(!S.vu[m][i]){ S.vu[m][i]=1; save(); jm(); const t=d.querySelector('.tag'); if(!t.classList.contains('ok')) t.textContent='Parcouru'; } });
  $$('#app input[data-ch]').forEach(cb=>cb.onchange=()=>{ S.read[m]=S.read[m]||{}; if(cb.checked) S.read[m][cb.dataset.ch]=1; else delete S.read[m][cb.dataset.ch]; save(); cb.closest('details').querySelector('.tag').className='tag '+(cb.checked?'ok':''); cb.closest('details').querySelector('.tag').textContent=cb.checked?'Compris':'Parcouru'; jm(); });
  const qs=moduleQuestions(m);
  renderQuiz($('#quiz'),qs,{onScore:(n)=>{ S.quiz[m]=Math.max(S.quiz[m]||0,n); save(); jm(); }});
}
function moduleQuestions(m){
  if(m==='D'){ const t=pick(QB.D); return [{t:'text',titre:t.titre,texte:t.texte}].concat(t.qs); }
  if(m==='CODE') return signQuestions(12).concat(shuffle(QB.C).slice(0,4));
  if(m==='CALC') return calcExercises(8);
  if(m==='PRAT') return shuffle(PRAT_QB);
  const b=QB[m]; return shuffle(b.filter(q=>q.t==='q')).slice(0,8).concat(shuffle(b.filter(q=>q.t==='r')).slice(0,2));
}
function signQuestions(n){
  const L=SIGNS.list; return shuffle(L.map((_,i)=>i)).slice(0,n).map(i=>{ const q=questionPanneau(i), s=L[i]; return {t:'q',sign:i,q:'Que signifie ce panneau ?',o:q.o.map(k=>L[k].name),a:[q.a],pan:q.o,ex:(s.code?s.code+' : ':'')+s.name+'. '+(s.meaning||FORME[s.cat]||'')}; });
}
function calcExercises(n){
  const R=(a,b,st=1)=>Math.round((a+Math.random()*(b-a))/st)*st;
  const gens=[
    ()=>{const t=R(22,140); return {t:'n',q:`Une course est facturée ${t} € TTC (TVA 10 %). Quel est le montant HT ?`,ans:t/1.1,tol:0.02,unit:'€',ex:`${t} ÷ 1,10 = ${num(t/1.1)} €`};},
    ()=>{const t=R(22,140); return {t:'n',q:`Quelle TVA contient une course de ${t} € TTC ?`,ans:t-t/1.1,tol:0.02,unit:'€',ex:`${t} − ${num(t/1.1)} = ${num(t-t/1.1)} €`};},
    ()=>{const p=R(20,90), c=pick([20,25,30]); return {t:'n',q:`Une course rapporte ${p} € et la plateforme prélève ${c} %. Combien perçoit le chauffeur ?`,ans:p*(1-c/100),tol:0.02,unit:'€',ex:`${p} × ${1-c/100} = ${num(p*(1-c/100))} €`};},
    ()=>{const pc=R(4,6), k=R(1.6,2.2,0.1), km=R(5,30), mn=R(10,45), pm=R(0.3,0.6,0.05); const v=pc+k*km+pm*mn; return {t:'n',q:`Tarif : prise en charge ${num(pc)} €, ${num(k)} €/km, ${num(pm)} €/min. Prix d’une course de ${km} km en ${mn} min ?`,ans:v,tol:0.02,unit:'€',ex:`${num(pc)} + ${num(k)}×${km} + ${num(pm)}×${mn} = ${num(v)} €`};},
    ()=>{const cf=R(12000,24000,500), cv=R(9000,20000,500), km=R(40000,70000,1000); return {t:'n',q:`Charges fixes ${cf} €, charges variables ${cv} €, ${km} km parcourus. Coût de revient au km ?`,ans:(cf+cv)/km,tol:0.01,unit:'€/km',ex:`(${cf} + ${cv}) ÷ ${km} = ${num((cf+cv)/km,3)} €/km`};},
    ()=>{const cf=R(15000,30000,500), t=R(40,70); return {t:'n',q:`Charges fixes ${cf} €, taux de marge sur coûts variables ${t} %. Seuil de rentabilité ?`,ans:cf/(t/100),tol:1,unit:'€',ex:`${cf} ÷ ${t/100} = ${num(cf/(t/100))} €`};},
    ()=>{const v=R(20000,40000,1000), d=pick([4,5,6]); return {t:'n',q:`Véhicule de ${v} € HT amorti linéairement sur ${d} ans. Annuité ?`,ans:v/d,tol:0.5,unit:'€',ex:`${v} ÷ ${d} = ${num(v/d)} €`};},
    ()=>{const v=pick([50,70,90,110,130]); return {t:'n',q:`Distance d’arrêt approximative à ${v} km/h sur sol sec (réaction 1 s) ?`,ans:v*0.28+(v/10)**2,tol:3,unit:'m',ex:`${num(v*0.28,0)} m de réaction + ${(v/10)**2} m de freinage ≈ ${num(v*0.28+(v/10)**2,0)} m`};},
    ()=>{const km=R(100,400,10), c=R(3.8,5,0.1), p=R(1.7,2,0.01); return {t:'n',q:`La berline hybride consomme ${num(c,1)} L/100 km. Coût du carburant pour ${km} km à ${num(p)} €/L ?`,ans:km*c/100*p,tol:0.05,unit:'€',ex:`${km} × ${num(c,1)} ÷ 100 × ${num(p)} = ${num(km*c/100*p)} €`};},
    ()=>{const ca=R(3000,8000,100), tx=21.2; return {t:'n',q:`Micro-entrepreneur, CA mensuel encaissé ${ca} €, taux de cotisations ${num(tx,1)} %. Cotisations dues ?`,ans:ca*tx/100,tol:0.5,unit:'€',ex:`${ca} × ${num(tx,1)} % = ${num(ca*tx/100)} €`};},
    ()=>{const pv=R(40,80), co=R(20,35); return {t:'n',q:`Prix de vente HT ${pv} €, coût de revient ${co} €. Taux de marge (en %) ?`,ans:(pv-co)/co*100,tol:0.2,unit:'%',ex:`(${pv} − ${co}) ÷ ${co} × 100 = ${num((pv-co)/co*100,1)} %`};}
  ];
  return shuffle(gens).slice(0,n).map(g=>g());
}

/* ---------------- Moteur de quiz (entraînement) ---------------- */
function qHTML(q,i,name){
  if(q.t==='text') return `<div class="q"><h3>${esc(q.titre)}</h3>${q.texte}</div>`;
  let h=`<div class="q" data-i="${i}"><div class="qt">${q.num?q.num+'. ':''}${esc(q.q)}</div>`;
  if(q.sign!=null) h+=`<canvas class="sgq" data-sign="${q.sign}" width="256" height="256" style="width:110px;height:110px;display:block;margin:4px 0 8px"></canvas>`;
  if(q.t==='q'){ const multi=q.a.length>1; h+=`<div class="small muted">${'Une ou plusieurs réponses possibles'}</div>`+q.o.map((o,k)=>`<label class="opt"><input type="checkbox" name="${name}${i}" value="${k}"> <span>${esc(o)}</span></label>`).join(''); }
  else if(q.t==='r') h+=`<input type="text" class="qrc" placeholder="Réponse courte">`;
  else if(q.t==='n') h+=`<div class="row"><input type="text" inputmode="decimal" class="qn" style="max-width:180px" placeholder="Réponse"> <span class="muted">${q.unit||''}</span></div>`;
  h+=`<div class="corr"></div></div>`; return h;
}
function drawSignCanvases(root){ root.querySelectorAll('canvas[data-sign]').forEach(cv=>{ const src=SIGNS.canvas(+cv.dataset.sign); cv.getContext('2d').drawImage(src,0,0); }); }
function bindOptToggles(root){ root.querySelectorAll('.opt input').forEach(inp=>inp.onchange=()=>inp.closest('.opt').classList.toggle('sel',inp.checked)); }
function gradeQ(q,el){
  if(q.t==='q'){ const sel=[...el.querySelectorAll('input:checked')].map(x=>+x.value).sort(); const ok=sel.length===q.a.length && q.a.slice().sort().every((v,k)=>v===sel[k]); return {ok,given:sel.map(k=>q.o[k]).join(' ; ')}; }
  if(q.t==='r'){ const v=el.querySelector('.qrc').value; return {ok:qrcOK(q,v),given:v}; }
  if(q.t==='n'){ const v=parseFloat(String(el.querySelector('.qn').value).replace(',','.').replace(/\s/g,'')); return {ok:isFinite(v)&&Math.abs(v-q.ans)<=Math.max(q.tol,Math.abs(q.ans)*0.005),given:isFinite(v)?num(v):''}; }
  return {ok:false};
}
function qrcOK(q,v){ const n=norm(v); if(!n) return false; return q.k.every(g=>g.some(w=>n.includes(norm(w)))); }
function pourquoiFaux(q,el){
  if(q.t!=='q') return ''; const sel=[...el.querySelectorAll('input:checked')].map(x=>+x.value); if(!sel.length) return '<p class="small muted">Aucune réponse cochée.</p>'; const trop=sel.filter(k=>!q.a.includes(k)), manque=q.a.filter(k=>!sel.includes(k));
  if(q.pan) return trop.map(k=>`<div class="cmp"><canvas data-sign="${q.pan[k]}" width="256" height="256"></canvas><p class="small">« ${esc(q.o[k])} » correspond à ce panneau.</p></div>`).join('');
  return `<ul class="small">${trop.map(k=>`<li>À ne pas cocher : ${esc(q.o[k])}</li>`).join('')}${manque.map(k=>`<li>Il manquait : ${esc(q.o[k])}</li>`).join('')}</ul>`; }
function renderQuiz(root,qs,opts){
  let k=0; qs.forEach(q=>{ if(q.t!=='text'){ k++; q.num=k; } });
  root.innerHTML=qs.map((q,i)=>qHTML(q,i,'qz')).join('')+`<div class="row"><button id="qzGo">Corriger</button><button class="sec" id="qzNew">Nouveau quiz</button></div><div id="qzRes"></div>`;
  drawSignCanvases(root); bindOptToggles(root);
  root.querySelector('#qzNew').onclick=()=>route();
  root.querySelector('#qzGo').onclick=()=>{
    let good=0,tot=0;
    qs.forEach((q,i)=>{ if(q.t==='text') return; tot++; const el=root.querySelector(`.q[data-i="${i}"]`); const r=gradeQ(q,el); if(r.ok) good++;
      if(q.t==='q') el.querySelectorAll('.opt').forEach((o,j)=>{ const isA=q.a.includes(j); if(isA) o.classList.add('good'); else if(o.querySelector('input').checked) o.classList.add('bad'); });
      el.querySelector('.corr').innerHTML=`<p class="small ${r.ok?'':'muted'}"><span class="tag ${r.ok?'ok':'ko'}">${r.ok?'Juste':'Faux'}</span> ${q.t==='r'?'Réponse attendue : '+esc(q.r):q.t==='n'?'Réponse : '+num(q.ans)+' '+(q.unit||'')+'. Calcul : '+esc(q.ex||''):esc(q.ex||'')}</p>${r.ok?'':pourquoiFaux(q,el)}`; drawSignCanvases(el.querySelector('.corr')); });
    const note=tot?good/tot*20:0;
    root.querySelector('#qzRes').innerHTML=`<div class="verdict ${note>=12?'ok':'ko'}"><div class="big">${num(note,1)}/20</div><div>${good} bonne(s) réponse(s) sur ${tot} · ${note>=12?'Objectif de 12/20 atteint':'Objectif : 12/20. Relisez les corrections, puis réessayez.'}</div></div>`;
    opts.onScore&&opts.onScore(note);
  };
}

/* ---------------- Atelier panneaux ---------------- */
/* ---------------- Calculateurs ---------------- */
const CALCS=[
 {id:'tva',t:'TVA : HT ↔ TTC',in:[['montant','Montant (€)',55],['taux','Taux de TVA (%)',10],['sens','Le montant saisi est (1 = TTC, 0 = HT)',1]],f:v=>{ const ttc=v.sens?v.montant:v.montant*(1+v.taux/100); const ht=ttc/(1+v.taux/100); return `HT : <b>${eur(ht)}</b> · TVA : <b>${eur(ttc-ht)}</b> · TTC : <b>${eur(ttc)}</b>`; }},
 {id:'prix',t:'Prix d’une course',in:[['pec','Prise en charge (€)',5],['km','Distance (km)',12],['pkm','Prix au km (€)',1.9],['min','Durée (min)',22],['pmin','Prix à la minute (€)',0.45],['mini','Minimum de course (€)',12],['maj','Majoration (nuit, bagages…) %',0],['peage','Péages (€)',0],['com','Commission plateforme (%)',25]],f:v=>{ let p=v.pec+v.km*v.pkm+v.min*v.pmin; p=Math.max(p,v.mini)*(1+v.maj/100)+v.peage; const ht=p/1.1; const net=p*(1-v.com/100); return `Prix client TTC : <b>${eur(p)}</b> (HT ${eur(ht)}, TVA ${eur(p-ht)})<br>Commission : ${eur(p-net)} · Reversé au chauffeur, TTC : <b>${eur(net)}</b>, soit ${eur(net/Math.max(v.km,0.1))} par km en charge`; }},
 {id:'crk',t:'Coût de revient kilométrique',in:[['ass','Assurance annuelle (€)',2400],['loc','Location / crédit annuel (€)',6240],['div','Autres charges fixes annuelles (téléphone, comptable…) (€)',1500],['km','Km parcourus par an',55000],['conso','Consommation (L/100 km)',4.4],['carb','Prix du carburant (€/L)',1.85],['ent','Entretien + pneus (€/km)',0.05]],f:v=>{ const cf=v.ass+v.loc+v.div; const cvkm=v.conso/100*v.carb+v.ent; const tot=cf+cvkm*v.km; return `Charges fixes : <b>${eur(cf)}</b> · Variables : ${eur(cvkm*v.km)} (${num(cvkm,3)} €/km)<br>Coût total : <b>${eur(tot)}</b> · <b>Coût de revient : ${num(tot/Math.max(1,v.km),3)} €/km</b>`; }},
 {id:'micro',t:'Micro-entreprise : cotisations et revenu',in:[['ca','CA encaissé sur la période (€)',5000],['tx','Taux de cotisations sociales (%)',21.2],['vl','Versement libératoire 1,7 % (1 = oui)',0],['ch','Dépenses réelles de la période (€)',1600]],f:v=>{ const c=v.ca*v.tx/100, i=v.vl?v.ca*0.017:0; return `Cotisations : <b>${eur(c)}</b>${v.vl?` · Impôt (VL) : <b>${eur(i)}</b>`:''}<br>Revenu après cotisations et dépenses : <b>${eur(v.ca-c-i-v.ch)}</b><br><span class="muted small">Vérifiez le taux en vigueur sur urssaf.fr (prestations de services BIC).</span>`; }},
 {id:'conso',t:'Carburant et part électrique',in:[['km','Distance (km)',180],['conso','Consommation (L/100 km)',4.4],['prix','Prix du litre (€)',1.85]],f:v=>{ const l=v.km*v.conso/100; return `Carburant : <b>${num(l,2)} L</b> · Coût : <b>${eur(l*v.prix)}</b> · ${num(v.conso/100*v.prix,3)} €/km`; }},
 {id:'arret',t:'Distance d’arrêt',in:[['v','Vitesse (km/h)',90],['tr','Temps de réaction (s)',1],['mouille','Chaussée mouillée (1 = oui)',0]],f:v=>{ const r=v.v/3.6*v.tr, f=(v.v/10)**2*(v.mouille?1.5:1); return `Réaction : <b>${num(r,0)} m</b> · Freinage : <b>${num(f,0)} m</b> · <b>Arrêt : ${num(r+f,0)} m</b> · Distance de sécurité (2 s) : ${num(v.v/3.6*2,0)} m`; }},
 {id:'renta',t:'Rentabilité d’une journée',in:[['ca','CA TTC de la journée (€)',260],['com','Commission (%)',25],['h','Heures connectées',9],['kmc','Km en charge',140],['kmv','Km à vide',60],['carb','Coût carburant (€)',16]],f:v=>{ const net=v.ca*(1-v.com/100); return `Encaissé après commission : <b>${eur(net)}</b> TTC<br>Par heure connectée : <b>${eur(net/Math.max(0.1,v.h))}</b> · Par km parcouru : <b>${eur(net/Math.max(1,v.kmc+v.kmv))}</b> · km à vide : <b>${num(v.kmv/Math.max(1,v.kmc+v.kmv)*100,0)} %</b><br>Après carburant : <b>${eur(net-v.carb)}</b>`; }},
 {id:'exces',t:'Excès de vitesse : barème',in:[['mes','Vitesse mesurée (km/h)',96],['lim','Vitesse autorisée (km/h)',80],['agglo','En agglomération (1 = oui)',0]],f:v=>{ const ret=v.mes<=100?v.mes-5:v.mes*0.95; const ex=ret-v.lim; if(ex<=0) return 'Pas d’infraction après déduction de la marge technique.'; const pts=ex<5?0:ex<20?1:ex<30?2:ex<40?3:ex<50?4:6; const am=ex<20?(v.agglo?135:68):ex<50?135:300; return `Vitesse retenue : <b>${num(ret,0)} km/h</b> (marge de 5 km/h ou 5 %) · Excès : <b>${num(ex,0)} km/h</b><br>Retrait : <b>${pts} point(s)</b> · Amende forfaitaire : <b>${eur(am)}</b>${ex>=50?' · <b>Délit</b> depuis le 29/12/2025 : jusqu’à 3 mois de prison':ex>=40?' · Suspension du permis possible':''}`; }}
];
const HYP={tva:'Une seule opération. 10 % : transport de voyageurs.',prix:'Une course, montants TTC. Ce qui reste après commission n’est pas un revenu : il faut encore payer TVA, carburant, charges et cotisations.',crk:'Période : un an, montants HT. Kilomètres en charge et à vide réunis.',micro:'Période au choix, la même partout. Avant impôt sur le revenu si le versement libératoire est à 0.',conso:'Un trajet, à consommation constante.',arret:'Formules du Code, sol plat, pneus en bon état. Ordre de grandeur.',renta:'Une journée, encaissements TTC. C’est de la trésorerie, pas un bénéfice.',exces:'Barème des radars, contrôle isolé, sans récidive.'};
VIEWS.calculs=function(arg){
  const at=ATELIERS.labs[arg]?arg:'marge';
  $('#app').innerHTML=`<p><a href="#formation-B">← Module B, Gestion</a> · <a href="#gestion">Gestion de mon activité</a></p><h1>Calculs de l’activité VTC</h1><p class="lead">Changez une valeur, prévoyez le résultat, puis vérifiez la formule et les unités.</p><p class="note">Toutes les valeurs proposées sont fictives. Remplacez-les par les vôtres, et gardez la même période partout.</p><h2>Ateliers du parcours</h2><div class="subtabs">${Object.entries(ATELIERS.labs).map(([k,t])=>`<button class="${k===at?'on':''}" onclick="go('calculs-${k}')">${t}</button>`).join('')}</div><div class="card">${ATELIERS.html(at)}</div><h2>Calculateurs rapides</h2><p class="muted">Exercices notés : <a href="#formation-CALC">Cours, Calculs</a>.</p><div class="grid" id="cg" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))"></div>`;
  $('#cg').innerHTML=CALCS.map(c=>`<div class="card" id="c_${c.id}"><h3>${c.t}</h3><p class="small muted">${HYP[c.id]||''}</p><div class="calcx">${c.in.map(([k,l,v])=>`<div><label>${l}</label><input type="text" inputmode="decimal" data-k="${k}" value="${String(v).replace('.',',')}"></div>`).join('')}</div><div class="res"></div></div>`).join('');
  CALCS.forEach(c=>{ const el=$('#c_'+c.id); const upd=()=>{ const v={}; el.querySelectorAll('input').forEach(i=>v[i.dataset.k]=parseFloat(i.value.replace(',','.'))||0); el.querySelector('.res').innerHTML=c.f(v); }; el.querySelectorAll('input').forEach(i=>i.oninput=upd); upd(); });
  ATELIERS.brancher(at);
};

/* ---------------- Examen pratique ---------------- */
let PR=null;
VIEWS.pratique=function(){
  if(!S.admiss){ $('#app').innerHTML=`<h1>Examen pratique</h1><div class="card"><p>Vous devez d’abord être <b>admissible</b> à l’examen théorique.</p><button onclick="go('theorique')">Passer l’examen théorique</button> <button class="sec" onclick="go('formation-PRAT')">Lire le module « Épreuve pratique »</button></div>`; return; }
  const used=S.admiss.tentatives||0; const admis=S.prat.some(x=>x.admis);
  $('#app').innerHTML=`<h1>Épreuve pratique d’admission</h1>
  <div class="card"><p>Mise en situation de réalisation d’une course VTC, à bord d’une <b>berline hybride</b> à double commande. L’examinateur évalue :</p><p class="small">Avant de passer l’épreuve, entraînez votre relation client avec les <a href="#passagers">passagers difficiles</a>.</p>
  <table class="tbl"><tr><th>Compétence</th><th>Points</th></tr><tr><td>Préparation et choix de l’itinéraire</td><td>3</td></tr><tr><td>Conduite en sécurité, souple et économique (≥ 20 min)</td><td>10</td></tr><tr><td>Relation client</td><td>5</td></tr><tr><td>Facturation et paiement</td><td>2</td></tr></table>
  <p class="small muted">Admis à partir de 12/20. Une intervention de l’examinateur (feu rouge, stop, refus de priorité, collision, grand excès de vitesse) est éliminatoire. Tentatives utilisées : <b>${used}/3</b>${admis?' · <span class="tag ok">Déjà admis</span>':''}</p>
  <div class="row"><label class="small">Durée de conduite :</label><select id="plen" style="max-width:300px"><option value="long">Réaliste (≈ 20 min)</option><option value="court">Entraînement court (≈ 8 min)</option></select></div>
  <div class="row" style="margin-top:10px"><button ${used>=3&&!admis?'disabled':''} onclick="startPratique(document.getElementById('plen').value)">Commencer l’épreuve</button>${used>=3&&!admis?'<span class="tag ko">3 tentatives épuisées : repassez l’admissibilité</span> <button class="sec sm" onclick="S.admiss=null;save();go(\'theorique\')">Repasser le théorique</button>':''}</div></div>
  ${S.prat.length?`<h2>Historique</h2><table class="tbl"><tr><th>Date</th><th>Note</th><th>Résultat</th></tr>${S.prat.slice().reverse().map(x=>`<tr><td>${new Date(x.date).toLocaleString('fr-FR')}</td><td>${num(x.note,1)}/20</td><td>${x.admis?'<span class="tag ok">Admis</span>':'<span class="tag ko">Ajourné</span>'}${x.elim?' — '+esc(x.elim):''}</td></tr>`).join('')}</table>`:''}`;
};
const CLIENTS=['Mme Laurent','M. Benali','Mme Nguyen','M. Dupuis','Mme Rossi','M. Okafor','Mme Martin','M. Lefèvre','Mrs Thompson','Mr Schmidt'];
function startPratique(len){
  PR={len,step:0,client:pick(CLIENTS.slice(0,8)),prep:0,accueil:0,accueilMax:0,conge:0,fact:0,drive:null,forfait:pick([44,55,66,77,88])};
  pratStep();
}
function pratWizard(title,html,onNext,btn){ $('#app').innerHTML=`<p class="muted small">Épreuve pratique · ${esc(PR.client)}</p><h1>${title}</h1>${html}<div class="row" style="margin-top:12px"><button id="pnext">${btn||'Valider et continuer'}</button></div>`; $('#pnext').onclick=onNext; bindOptToggles($('#app')); }
function checkSet(name){ return [...$$(`input[name="${name}"]:checked`)].map(x=>+x.value); }
function eqSet(a,b){ a=a.slice().sort(); b=b.slice().sort(); return a.length===b.length&&a.every((v,i)=>v===b[i]); }
function optList(name,opts,type){ return opts.map((o,i)=>`<label class="opt"><input type="${type||'checkbox'}" name="${name}" value="${i}"> <span>${esc(o)}</span></label>`).join(''); }
function pratStep(){
  const c=PR.client;
  if(PR.step===0){
    pratWizard('1. Préparation de la course',`<div class="card"><h3>Bon de réservation</h3><p>Client : <b>${esc(c)}</b> · Prise en charge : <b>Gare centrale, parvis sud</b> à 9 h 30 · Destination : <b>Hôtel du Parc, quartier d’affaires</b> · Contrainte : arrivée impérative avant <b>10 h 05</b> · 2 valises · Prix convenu : <b>${PR.forfait} € TTC</b>.</p></div>
    <div class="q"><div class="qt">a) Quels documents devez-vous pouvoir présenter lors d’un contrôle ?</div>${optList('p1',['Carte professionnelle VTC','Justificatif de réservation préalable','Attestation d’assurance couvrant le transport de personnes','Votre diplôme de fin d’études','Certificat d’immatriculation du véhicule'])}</div>
    <div class="q"><div class="qt">b) Quel itinéraire choisissez-vous ?</div>${optList('p2',['A — Par le centre-ville : 9 km, 26 min (travaux annoncés sur le boulevard)','B — Par la rocade et la voie rapide : 12 km, 17 min, fluide','C — Par l’autoroute payante : 21 km, 24 min, péage de 4,20 € non prévu au prix'],'radio')}</div>
    <div class="q"><div class="qt">c) Que vérifiez-vous avant de partir ?</div>${optList('p3',['Propreté intérieure et extérieure du véhicule','Signalétique VTC apposée et visible','Niveau de carburant et état des pneus','Eau et chargeur à disposition du client','Arriver à la gare 2 heures en avance et attendre devant la station de taxis'])}</div>`,()=>{
      let p=0; if(eqSet(checkSet('p1'),[0,1,2,4])) p++; if(eqSet(checkSet('p2'),[1])) p++; if(eqSet(checkSet('p3'),[0,1,2,3])) p++;
      PR.prep=p; PR.step=1; pratStep(); });
  } else if(PR.step===1){
    pratWizard('2. Accueil du client',`<p class="muted">Vous êtes au point de rendez-vous (stationnement autorisé, hors chaussée). ${esc(c)} arrive avec deux valises.</p>
    <div class="q"><div class="qt">Comment l’accueillez-vous ?</div>${optList('a1',['« Bonjour Madame/Monsieur, je suis votre chauffeur. Puis-je vous aider avec vos bagages ? »','« Montez, c’est ouvert. »','Je reste au volant et je klaxonne pour me signaler'],'radio')}</div>
    <div class="q"><div class="qt">Le client hésite sur sa place :</div>${optList('a2',['Je lui laisse le choix et je lui ouvre la porte arrière','Je lui impose de s’asseoir à l’avant','Je ne dis rien'],'radio')}</div>
    <div class="q"><div class="qt">Avant de démarrer :</div>${optList('a3',['Je confirme la destination et l’heure d’arrivée estimée','Je rappelle le port de la ceinture','Je propose de régler la température et la musique','Je demande au client sa situation familiale'])}</div>`,()=>{
      let s=0; if(eqSet(checkSet('a1'),[0])) s+=1; if(eqSet(checkSet('a2'),[0])) s+=0.5; if(eqSet(checkSet('a3'),[0,1,2])) s+=0.5; PR.accueil=s; PR.step=2; pratStep(); },'Démarrer la conduite');
  } else if(PR.step===2){
    const long=PR.len==='long';
    const zones=long?[{env:ENV.VILLE,len:2600,name:'Villebourg'},{env:ENV.PERI,len:1100},{env:ENV.AUTO,len:4200},{env:ENV.VILLE,len:1700,name:'Quartier d’affaires'}]:[{env:ENV.VILLE,len:1300,name:'Villebourg'},{env:ENV.PERI,len:500},{env:ENV.AUTO,len:1800},{env:ENV.VILLE,len:800,name:'Quartier d’affaires'}];
    const events=[
      {at:0.12,who:c,text:'Excusez-moi, je suis très en retard. Vous pouvez rouler plus vite ?',choices:[{t:'Je comprends. Je respecte les limitations, mais nous devrions arriver vers 10 h. Je prends l’itinéraire le plus fluide.',pts:1,fb:'Calme et professionnel'},{t:'Pas de souci, je vais pousser un peu !',pts:0,fb:'Vous ne devez jamais promettre d’enfreindre le Code de la route'},{t:'Ce n’est pas mon problème.',pts:0,fb:'Réponse discourtoise'}]},
      {at:0.42,who:c,text:'Ça vous dérange si je fume une cigarette ? J’ouvrirai la fenêtre.',choices:[{t:'Je suis désolé, il est interdit de fumer dans le véhicule. Nous pourrons faire une pause à l’arrivée si besoin.',pts:1,fb:'Refus poli et argumenté'},{t:'Allez-y, ouvrez bien la fenêtre.',pts:0,fb:'Il est interdit de fumer dans un véhicule de transport de personnes'},{t:'Non. (silence)',pts:0.3,fb:'Correct sur le fond, mais sec'}]},
      {at:0.66,who:c,text:'My colleague is joining me. Is it far from the hotel to the conference centre?',choices:[{t:'It is about five minutes by car. I can take you there later if you book a ride.',pts:1,fb:'Bonne réponse en anglais'},{t:'Yes, I am.',pts:0,fb:'Réponse incohérente'},{t:'Je ne parle pas anglais.',pts:0,fb:'L’anglais de base (niveau A2) est attendu'}]},
      {at:0.85,who:c,text:'Pourriez-vous me déposer devant l’entrée principale plutôt qu’au parking ?',choices:[{t:'Bien sûr, je vous dépose devant l’entrée, à un endroit où l’arrêt est autorisé.',pts:1,fb:'Service et respect des règles'},{t:'Je m’arrête en double file, ce sera plus rapide.',pts:0,fb:'L’arrêt doit être autorisé et sans danger'}]}
    ];
    $('#app').innerHTML=`<div class="card"><h3>3. Conduite</h3><p>Conduisez jusqu’à la destination et arrêtez-vous sur la droite au point de dépose. Pensez aux limitations, aux priorités, aux piétons, aux clignotants et à la souplesse de conduite (confort du client).</p><p class="small muted">Clavier : ↑ ↓ ← →, A/E clignotants, Échap pause. Sur mobile, tenez le téléphone à l’horizontale.</p><button id="go">Prendre le volant</button></div>`;
    $('#go').onclick=()=>{ $('#drive').style.display=''; Drive.start({root:$('#drive'),montee:true,mode:'exam',zones,events,clientName:c,depart:'Gare centrale',arrivee:'Hôtel du Parc',bagages:'1 valise',signHints:false,weather:'sec',clockStart:9.5,onEnd:res=>{ PR.drive=res; PR.step=res.elim?5:3; route(); pratStep(); }}); };
  } else if(PR.step===3){
    const ttc=PR.forfait, ht=ttc/1.1;
    pratWizard('4. Arrivée et facturation',`<p class="muted">Vous êtes arrivé. ${esc(c)} règle par carte bancaire le prix convenu de <b>${ttc} € TTC</b> et demande une note.</p>
    <div class="q"><div class="qt">a) Calculez le montant HT et la TVA (10 %).</div><div class="row"><div style="flex:1"><label class="small muted">HT (€)</label><input id="fht" inputmode="decimal"></div><div style="flex:1"><label class="small muted">TVA (€)</label><input id="ftva" inputmode="decimal"></div></div></div>
    <div class="q"><div class="qt">b) Quelles mentions doivent figurer sur la note ?</div>${optList('f2',['Date de la course','Nom ou raison sociale et adresse du prestataire (et n° SIREN)','Détail de la prestation (lieu de départ et d’arrivée)','Prix HT, taux et montant de TVA, prix TTC','Le numéro de téléphone personnel du client','Nom du client s’il le demande'])}</div>`,()=>{
      const h=parseFloat(($('#fht').value||'').replace(',','.')), t=parseFloat(($('#ftva').value||'').replace(',','.'));
      let f=0; if(Math.abs(h-ht)<0.02 && Math.abs(t-(ttc-ht))<0.02) f+=1; if(eqSet(checkSet('f2'),[0,1,2,3,5])) f+=1; PR.fact=f; PR.factDetail={ht,ttc}; PR.step=4; pratStep(); });
  } else if(PR.step===4){
    pratWizard('5. Prise de congé',`<div class="q"><div class="qt">Le client descend :</div>${optList('c1',['Je l’aide avec ses valises, je le remercie et je lui souhaite une bonne journée','Je lui rappelle de vérifier qu’il n’oublie rien','Je redémarre aussitôt le client descendu, sans un mot','Je lui demande une note de 5 étoiles en échange d’une remise'])}</div>`,()=>{ PR.conge=eqSet(checkSet('c1'),[0,1])?0.5:0; PR.step=5; pratStep(); },'Voir le résultat');
  } else if(PR.step===5){
    const d=PR.drive||{conduite:0,faults:[],dialogs:[],harsh:0};
    const dlg=d.dialogs||[]; const dlgPts=dlg.reduce((s,x)=>s+x.pts,0), dlgMax=Math.max(4,dlg.length);
    const confort=Math.max(0,0.5-0.1*(d.harsh||0));
    const rel=Math.min(5,PR.accueil+dlgPts/dlgMax*2+confort+PR.conge);
    const conduite=d.elim?0:Math.max(0,d.conduite);
    const note=Math.round((PR.prep+conduite+rel+PR.fact)*10)/10;
    const admis=!d.elim && note>=12;
    S.admiss.tentatives=(S.admiss.tentatives||0)+1;
    S.prat.push({date:Date.now(),note,admis,elim:d.elim||null,detail:{prep:PR.prep,conduite,rel,fact:PR.fact}});
    save();
    $('#app').innerHTML=`<h1>Résultat de l’épreuve pratique</h1>
    <div class="verdict ${admis?'ok':'ko'}"><div class="big">${admis?'ADMIS':'AJOURNÉ'}</div><div>Note : <b>${num(note,1)}/20</b>${d.elim?' · Faute éliminatoire : '+esc(d.elim):''}</div>${admis?'<p>Félicitations ! Vous pouvez demander votre carte professionnelle.</p><button onclick="go(\'carte\')">Démarches de carte professionnelle</button>':'<p>Tentatives utilisées : '+S.admiss.tentatives+'/3.</p><button onclick="go(\'pratique\')">Retour</button>'}</div>
    <table class="tbl"><tr><th>Compétence</th><th>Note</th></tr><tr><td>Préparation et itinéraire</td><td>${num(PR.prep,1)} / 3</td></tr><tr><td>Conduite</td><td>${num(conduite,1)} / 10</td></tr><tr><td>Relation client</td><td>${num(rel,1)} / 5</td></tr><tr><td>Facturation</td><td>${num(PR.fact,1)} / 2</td></tr></table>
    <h2>Observations de l’examinateur</h2>${(d.faults||[]).length?`<table class="tbl"><tr><th>Temps</th><th>Observation</th><th>Pénalité</th></tr>${d.faults.map(f=>`<tr><td>${Math.floor(f.t/60)}:${String(Math.floor(f.t%60)).padStart(2,'0')}</td><td>${esc(f.txt)}</td><td>${f.elim?'<span class="tag ko">Éliminatoire</span>':'−'+f.pts}</td></tr>`).join('')}</table>`:'<p class="muted">Aucune faute de conduite relevée. Bravo !</p>'}
    ${INFRACTIONS.bilan(d.infr)}
    <p class="small muted">Temps de conduite : ${Math.floor((d.time||0)/60)} min · Distance : ${num((d.dist||0)/1000,1)} km · Consommation : ${d.l100?num(d.l100,1)+' L/100 km':'—'} · Part en mode électrique : ${num((d.evPct||0)*100,0)} %</p>
    ${dlg.length?`<h3>Échanges avec le client</h3><ul>${dlg.map(x=>`<li><i>${esc(x.text)}</i><br>→ ${esc(x.choice)} <span class="tag ${x.pts>0.5?'ok':'ko'}">${esc(x.fb||'')}</span></li>`).join('')}</ul>`:''}`;
  }
}

/* ---------------- Carte professionnelle et création ---------------- */
const CARTE_STEPS=[
 {id:'medical',t:'Visite médicale chez un médecin agréé',d:'Le contrôle médical d’aptitude est réalisé par un médecin agréé par la préfecture. Il sera ensuite renouvelé périodiquement.',q:'Jusqu’à 60 ans, la visite médicale est renouvelée tous les :',o:['ans','2 ans','5 ans','10 ans'],a:2},
 {id:'psc1',t:'Premiers secours (conseillé)',d:'Le brevet de secourisme n’est plus obligatoire, mais il reste utile pour un métier où l’on transporte des personnes.',q:'Le brevet de secourisme est :',o:['Obligatoire','Conseillé'],a:1},
 {id:'dossier',t:'Dossier de demande de carte en préfecture',d:'Pièces : identité, justificatif de domicile, permis B hors période probatoire, attestation de réussite à l’examen, certificat médical, photo. Dépôt en ligne auprès de la préfecture du département de résidence.',q:'Qui délivre la carte professionnelle ?',o:['La CMA','Le préfet','La mairie','L’URSSAF'],a:1},
 {id:'statut',t:'Choix du statut juridique',d:'Micro-entreprise (EI) : simple, cotisations proportionnelles au CA, pas de déduction des charges. SASU : président assimilé salarié, charges déductibles, comptabilité complète. EURL : gérant TNS.',q:'Le président d’une SASU relève du régime :',o:['Des TNS','Des assimilés salariés','Agricole','Aucun'],a:1},
 {id:'immat',t:'Immatriculation de l’entreprise (guichet unique INPI)',d:'L’entreprise reçoit un numéro SIREN (9 chiffres) et un SIRET (14 chiffres) par établissement.',q:'Combien de chiffres compte un SIREN ?',o:['9','11','14','16'],a:0},
 {id:'registre',t:'Inscription au registre des VTC',d:'Inscription valable 5 ans. Justifier de la carte pro, de l’assurance et de la capacité financière (1 500 € par véhicule, sauf véhicule détenu en propriété ou loué plus de 6 mois).',q:'L’inscription au registre VTC est valable :',o:['1 an','3 ans','5 ans','10 ans'],a:2},
 {id:'assurance',t:'Assurances',d:'RC circulation couvrant le transport de personnes à titre onéreux, et RC professionnelle.',q:'L’assurance obligatoire doit couvrir :',o:['Le transport de personnes à titre onéreux','Uniquement le trajet domicile-travail','Rien de spécifique'],a:0},
 {id:'vehicule',t:'Véhicule : berline hybride',d:'Hybride : dispensée des conditions d’âge (7 ans), de dimensions (4,50 × 1,70 m) et de puissance (84 kW). 5 places, 4 portes : conforme. Contrôle technique annuel.',q:'Une berline hybride en VTC est :',o:['Dispensée des conditions d’âge, de dimensions et de puissance','Limitée à 3 ans d’ancienneté','Interdite'],a:0},
 {id:'vignette',t:'Signalétique VTC',d:'Vignette sécurisée délivrée par l’Imprimerie nationale, avec le numéro au registre et l’immatriculation, visible à l’avant et à l’arrière.',q:'La signalétique VTC est délivrée par :',o:['L’Imprimerie nationale','La plateforme','Le garage'],a:0}
];
VIEWS.carte=function(){
  const pratOK=S.prat.some(x=>x.admis);
  $('#app').innerHTML=`<h1>Carte professionnelle et installation</h1>${pratOK?'':'<div class="card"><p>Ces démarches suivent la réussite à l’examen pratique. Vous pouvez les consulter dès maintenant.</p></div>'}
  <p class="muted">Validez chaque étape en répondant à la question de contrôle.</p>
  ${CARTE_STEPS.map((s,i)=>`<div class="card" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${i+1}. ${esc(s.t)}</h3>${S.carte[s.id]?'<span class="tag ok">Fait</span>':'<span class="tag">À faire</span>'}</div><p class="small muted">${esc(s.d)}</p>${S.carte[s.id]?'':`<div class="small"><b>${esc(s.q)}</b></div><div class="row" style="margin-top:6px">${s.o.map((o,k)=>`<button class="sec sm" onclick="carteAns('${s.id}',${k})">${esc(o)}</button>`).join('')}</div>`}</div>`).join('')}
  <div class="card"><h3>Votre carte et votre entreprise</h3>
  <fieldset class="cas"><legend>Ma situation</legend><label><input type="radio" name="cas" value="reel" ${S.cp&&S.cp.cas==='reel'?'checked':''}> <span><b>Cas réel</b> : j’ai obtenu ma carte professionnelle</span></label><label><input type="radio" name="cas" value="fictif" ${!S.cp||S.cp.cas!=='reel'?'checked':''}> <span><b>Cas fictif</b> : je m’entraîne avec un numéro inventé</span></label></fieldset>
  <label for="e_c">Numéro de carte professionnelle</label><div class="row"><input id="e_c" style="flex:1;min-width:190px" value="${esc(S.cp?S.cp.num:'')}" placeholder="XX-XXXXHE11338" autocomplete="off" autocapitalize="characters" maxlength="24"><button type="button" class="sec" id="e_x">Numéro inventé</button></div><p class="small muted">Exemple de forme : XX-XXXXHE11338. Recopiez le vôtre tel qu’il est écrit sur votre carte.</p><p class="small" id="e_t"></p><div class="calcx">
  <div><label>Raison sociale / nom commercial</label><input id="e_r" value="${esc(S.ent.raison||(S.nom?S.nom+' VTC':''))}"></div>
  <div><label>Statut</label><select id="e_s">${[['micro','Micro-entreprise (EI)'],['sasu','SASU'],['eurl','EURL']].map(([v,l])=>`<option value="${v}" ${S.ent.statut===v?'selected':''}>${l}</option>`).join('')}</select></div>
  <div><label>SIREN</label><input id="e_n" value="${esc(S.ent.siren||'9'+String(Math.random()).slice(2,10))}"></div>
  <div><label>N° registre VTC</label><input id="e_g" value="${esc(S.ent.registre||'EVTC0'+String(Math.random()).slice(2,10))}"></div>
  <div class="full"><label>Adresse</label><input id="e_a" value="${esc(S.ent.adresse||'12 rue des Lilas, 75000 Villebourg')}"></div>
  <div><label>Immatriculation du véhicule</label><input id="e_i" value="${esc(S.ent.immat)}"></div>
  <div><label>Franchise en base de TVA (micro)</label><select id="e_f"><option value="0" ${!S.ent.franchise?'selected':''}>Non, je facture la TVA à 10 %</option><option value="1" ${S.ent.franchise?'selected':''}>Oui (TVA non applicable, art. 293 B du CGI)</option></select></div>
  </div><button style="margin-top:10px" onclick="saveEnt()">Enregistrer</button> <button style="margin-top:10px" id="e_l">Enregistrer et lancer mon parcours</button></div>
  ${CARTE_STEPS.every(x=>S.carte[x.id])?'<div class="verdict ok"><div class="big">Carte professionnelle obtenue 🎉</div><p>Votre activité peut démarrer.</p><button onclick="go(\'chauffeur\')">Prendre le volant</button></div>':''}`;
  const cas=()=>document.querySelector('[name=cas]:checked').value, aide=()=>{ $('#e_x').hidden=cas()==='reel'; $('#e_t').textContent=cas()==='reel'?'Votre vrai numéro reste sur cet appareil : il n’est ni vérifié, ni copié sur votre compte en ligne.':'Ce numéro ne correspond à aucune vraie carte.'; }; $$('[name=cas]').forEach(r=>r.onchange=()=>{ $('#e_c').value=S.cp&&S.cp.cas===cas()?S.cp.num:''; aide(); }); aide();
  $('#e_x').onclick=()=>{ const c=n=>Array.from({length:n},()=>'0123456789'[Math.random()*10|0]).join(''); $('#e_c').value='XX-'+c(4)+'HE'+c(5); };
  $('#e_l').onclick=()=>{ if(!saveEnt(true)) return; go('chauffeur'); };
};
function carteAns(id,k){ const s=CARTE_STEPS.find(x=>x.id===id); if(k===s.a){ S.carte[id]=true; save(); route(); } else informer('Ce n’est pas la bonne réponse','Relisez l’explication au-dessus de la question, puis réessayez.'); }
function saveEnt(lancer){ const n=$('#e_c').value.trim().toUpperCase(),cas=document.querySelector('[name=cas]:checked').value; if((lancer||n)&&!/^[A-Z0-9][A-Z0-9 .\/-]{4,23}$/.test(n)){ informer('Numéro de carte à compléter',cas==='reel'?'Recopiez le numéro écrit sur votre carte professionnelle.':'Écrivez un numéro inventé, par exemple XX-1234HE11338, ou touchez « Numéro inventé ».'); return false; } if(n) S.cp={cas,num:n};
  Object.assign(S.ent,{raison:$('#e_r').value,statut:$('#e_s').value,siren:$('#e_n').value,registre:$('#e_g').value,adresse:$('#e_a').value,immat:$('#e_i').value,franchise:$('#e_f').value==='1'}); save(); if(!lancer) informer('Entreprise enregistrée','Vos notes et vos factures utiliseront ces informations.'); return true; }

/* ---------------- Mode chauffeur ---------------- */
const RIDES=[
 {k:'ville',nom:'Gare centrale → Centre historique',zones:()=>[{env:ENV.VILLE,len:2200+Math.random()*1200,name:'Villebourg'}],speed:25},
 {k:'aero',nom:'Hôtel des Arts → Aéroport',zones:()=>[{env:ENV.VILLE,len:1100,name:'Villebourg'},{env:ENV.PERI,len:700},{env:ENV.AUTO,len:4500+Math.random()*2500}],speed:60},
 {k:'village',nom:'Gare TGV → Village de Saint-Aubin',zones:()=>[{env:ENV.PERI,len:800},{env:ENV.CAMP,len:3500+Math.random()*2000},{env:ENV.VILLE,len:700,name:'Saint-Aubin'}],speed:55},
 {k:'ski',nom:'Gare de la vallée → Station des Neiges',zones:()=>[{env:ENV.CAMP,len:1500},{env:ENV.MONT,len:3500+Math.random()*1500},{env:ENV.VILLE,len:500,name:'Station des Neiges'}],speed:45},
 {k:'affaires',nom:'Quartier d’affaires → Technopôle',zones:()=>[{env:ENV.VILLE,len:900,name:'Villebourg'},{env:ENV.AUTO,len:3500+Math.random()*2000},{env:ENV.PERI,len:900},{env:ENV.VILLE,len:600,name:'Technopôle'}],speed:55},
 {k:'nuit',nom:'Restaurant Le Quai → Résidence des Pins',zones:()=>[{env:ENV.VILLE,len:1800,name:'Villebourg'},{env:ENV.PERI,len:1200}],speed:35,night:true}
];
let OFFERS=null, SHIFT={meteo:'sec',nuit:false,hiver:false};
VIEWS.chauffeur=function(){
  const carteOK=!!S.cp||CARTE_STEPS.every(x=>S.carte[x.id]);
  if(!carteOK){ $('#app').innerHTML=`<h1>Activité de chauffeur</h1><div class="card"><p>Il vous faut la carte professionnelle et une entreprise inscrite au registre VTC.</p><button onclick="go('carte')">Démarches</button></div>`; return; }
  if(S.points<=0){ $('#app').innerHTML=`<h1>Permis invalidé</h1><div class="verdict ko"><p>Votre solde de points est nul : le permis est invalidé et la carte professionnelle ne peut plus être utilisée.</p><button onclick="S.points=12;save();route()">Recommencer (12 points)</button></div>`; return; }
  if(!OFFERS) OFFERS=genOffers();
  const k=kpi();
  $('#app').innerHTML=`<h1>Jour ${S.day} · Activité VTC</h1>
  <div class="kpis"><div class="kpi"><div class="l">CA du jour (TTC)</div><div class="v">${eur(k.caJour)}</div></div><div class="kpi"><div class="l">Courses du jour</div><div class="v">${k.nbJour}</div></div><div class="kpi"><div class="l">Note moyenne</div><div class="v"><span class="stars">★</span> ${k.note?num(k.note,2):'—'}</div></div><div class="kpi"><div class="l">Points de permis</div><div class="v">${S.points}/12</div></div></div>
  <div class="card" style="margin-top:12px"><div class="row"><b>Conditions :</b>
   <select id="sm" style="max-width:140px"><option value="sec">Temps sec</option><option value="pluie" ${SHIFT.meteo==='pluie'?'selected':''}>Pluie</option></select>
   <label class="row small"><input type="checkbox" id="sn" ${SHIFT.nuit?'checked':''}> Nuit</label><label class="row small"><input type="checkbox" id="sh" ${SHIFT.hiver?'checked':''}> Hiver (loi Montagne)</label>
   ${VEHICULES.bouton()}<button class="sm" onclick="prendreService()">Attendre une course au volant</button><button class="sec sm" onclick="OFFERS=genOffers();route()">Actualiser les demandes</button><button class="sec sm" onclick="S.day++;OFFERS=null;save();route()">Terminer la journée</button></div></div>
  <h2>Demandes de course</h2>
  ${OFFERS.map((o,i)=>`<div class="card offer" style="margin-bottom:10px"><canvas class="plan" width="300" height="200" data-plan="${i}" role="img" aria-label="Trajet de la course, du départ en vert à l’arrivée en rouge"></canvas><div><b>${esc(o.nom)}</b> ${o.direct?'<span class="tag ok">Client direct (sans commission)</span>':'<span class="tag">Plateforme · '+S.params.commission+' %</span>'}${o.night?' <span class="tag warn">Nuit</span>':''}<br><span class="small muted">${esc(o.client)} · <span class="stars">★</span> ${num(o.rating,1)} · approche ${num(o.approche,1)} km à vide · course ≈ ${num(o.km,1)} km, ${Math.round(o.min)} min · ${(o.pers||1)>1?o.pers+' passagers':'1 passager'} · bagages : ${o.bagages.toLowerCase()}</span></div><div style="text-align:right"><div class="big" style="font-size:22px">${eur(o.prix)}</div><div class="small muted">${o.direct?'sans commission':eur(o.net)+' après commission'}</div><button class="sm" onclick="acceptOffer(${i})">Accepter</button></div></div>`).join('')}
  <p class="small muted">Chaque course alimente automatiquement la <a href="#gestion">plateforme de gestion</a> : livre des recettes, charges, tableau de bord et notes.</p>`;
  $$('[data-plan]').forEach(c=>TELEPHONE.apercu(c,OFFERS[+c.dataset.plan]));
  $('#sm').onchange=e=>SHIFT.meteo=e.target.value; $('#sn').onchange=e=>SHIFT.nuit=e.target.checked; $('#sh').onchange=e=>{ SHIFT.hiver=e.target.checked; OFFERS=genOffers(); route(); }; // l'hiver change la route : nouvelles demandes
};
function priceFor(km,min){ const p=S.params; return r2(Math.max(p.minimum,p.priseEnCharge+p.parKm*km+p.parMin*min)); }
/* Une course reçue au volant commence par un vrai trajet d'approche : 300 m de route, puis le client. La route complète est calculée une seule fois, avec la demande. */
const APPROCHE=300;
/* Course sur une route réelle : tracé, relief et bâtiments de src/monde/lieux. Le client attend au premier village. */
function offreReelle(){ const L=LIEUX_REELS['cote-des-blancs'],v=L.zones.filter(z=>z[3]<=50),prise=v[0][0]+260,fin=(L.y.length-1)*L.pas,km=(fin-prise)/1000,min=km/50*60+2,prix=priceFor(km,min);
  return {pers:2,bagages:'1 valise',k:'reel',lieu:'cote-des-blancs',nom:v[0][2]+' → '+v[v.length-1][2],zones:[],graine:20261228,hiver:false,km,min,prix,net:prix*(1-S.params.commission/100),direct:false,night:SHIFT.nuit,client:pick(CLIENTS),rating:4.8,approche:prise/1000,prise}; }
function avecApproche(o){ if(!o.prise){ const z=o.zones[0]; o.zones=[Object.assign({},z,{len:APPROCHE}),...o.zones]; o.prise=APPROCHE; o.trace=null; } return o; }
function genOffers(){
  return shuffle(RIDES).slice(0,3).map(r=>{ const zones=r.zones(), graine=1+(Math.random()*1e9|0); const len=zones.reduce((s,z)=>s+z.len,0); const km=len/1000; const min=km/r.speed*60+2; const direct=Math.random()<0.2;
    const prix=direct?Math.ceil(priceFor(km,min)*1.1):priceFor(km,min); const net=direct?prix:prix*(1-S.params.commission/100);
    return PLACES.demande(VOITURES.trouver(VOITURES.service(S.auto)),{pers:pick(r.k==='aero'||r.k==='ski'?[1,2,2,3,4]:[1,1,1,2,2,3]),bagages:r.k==='aero'||r.k==='ski'?pick(['2 valises','3 valises']):r.k==='village'?'1 valise':'Aucun',k:r.k,nom:r.nom,zones,graine,hiver:SHIFT.hiver,km,min,prix,net,direct,night:!!r.night||SHIFT.nuit,client:pick(CLIENTS),rating:4.2+Math.random()*0.8,approche:0.5+Math.random()*4}); });
}
function acceptOffer(i){
  const o=APPLI.liste(Drive.getState())[i]; o.volant=Drive.isRunning(); const night=o.night, rain=SHIFT.meteo==='pluie';
  const english=o.client.startsWith('Mr')||o.client.startsWith('Mrs');
  modal(`<h3>Prise en charge : ${esc(o.client)}</h3><p class="small muted">${esc(o.nom)} · ${eur(o.prix)}</p>
  <div class="q"><div class="qt">Accueil</div>${optList('w1',[english?'« Good '+(night?'evening':'morning')+', I’m your driver. '+(o.bagages==='Aucun'?'Where are we going? »':'May I help you with your luggage? »'):o.bagages==='Aucun'?'« Bonjour, je suis votre chauffeur. Vous avez bien réservé pour '+o.nom.split(' → ')[1]+' ? »':'« Bonjour, je suis votre chauffeur. Puis-je vous aider avec vos bagages ? »','Je fais signe au client de monter, sans descendre'],'radio')}</div>
  <div class="q"><div class="qt">Avant de démarrer</div>${optList('w2',['Je vérifie la destination','Je rappelle la ceinture','Je propose température et musique'])}</div>
  <button id="wgo">Démarrer la course</button>`); bindOptToggles($('#modal'));
  $('#wgo').onclick=()=>{ const acc=(eqSet(checkSet('w1'),[0])?1:0)+(eqSet(checkSet('w2'),[0,1,2])?1:0); closeModal();
    const auto=VOITURES.trouver(VOITURES.service(S.auto,o.pers)), evPool=[
      {who:o.client,text:english?'Could you turn the air conditioning down, please?':'Il fait un peu chaud, vous pouvez baisser la climatisation ?',choices:[{t:english?'Of course, is this better?':'Bien sûr, est-ce mieux ainsi ?',pts:1,fb:'Client satisfait'},{t:english?'No.':'Non, ça va comme ça.',pts:0,fb:'Le confort du client prime'}]},
      {who:o.client,text:'Vous pouvez passer par la petite rue à droite ? C’est un raccourci.',choices:[{t:'Volontiers si c’est autorisé ; sinon je vous explique pourquoi je reste sur cet itinéraire.',pts:1,fb:'Écoute et respect des règles'},{t:'Non, c’est moi qui décide.',pts:0,fb:'Ton inadapté'}]},
      {who:o.client,text:'Vous pourriez m’attendre 20 minutes sur le trottoir à l’arrivée ?',choices:[{t:'Je peux vous attendre sur une place de stationnement autorisée ; l’attente sera facturée selon le tarif convenu.',pts:1,fb:'Réponse réglementaire et commerciale'},{t:'Oui, je me mets sur le trottoir.',pts:0,fb:'Stationnement interdit'}]},
      {who:o.client,text:'Vous avez une carte de visite ? Je réserverai directement la prochaine fois.',choices:[{t:'Avec plaisir, voici ma carte. Vous pouvez réserver par téléphone ou sur mon site.',pts:1,fb:'Fidélisation d’un client direct'},{t:'Non, passez par l’application.',pts:0.3,fb:'Occasion de fidélisation manquée'}]},
      auto.type==='thermique'?{who:o.client,text:'C’est une '+auto.marque+' ? On est bien installé.',choices:[{t:'Oui, merci. Dites-moi si vous voulez plus d’air ou de chauffage.',pts:1,fb:'Échange agréable'},{t:'(Vous ne répondez pas.)',pts:0,fb:'Manque de courtoisie'}]}:{who:o.client,text:auto.type==='electrique'?'C’est une électrique ? Elle est vraiment silencieuse !':'C’est une hybride ? Elle est vraiment silencieuse !',choices:[{t:auto.type==='electrique'?'Oui, elle est entièrement électrique : aucun moteur thermique à bord.':'Oui, c’est une hybride : en ville, elle roule souvent en électrique.',pts:1,fb:'Échange agréable'},{t:'(Vous ne répondez pas.)',pts:0,fb:'Manque de courtoisie'}]}
    ];
    const events=shuffle(evPool).slice(0,2).map((e,k)=>Object.assign({at:0.25+k*0.35},e));
    if(o.reel) return courseMonde(o,{events,acc,night,auto});
    APPLI.va('trajet'); $('#drive').style.display=''; Drive.start({root:$('#drive'),montee:true,enfants:true,mode:'work',direct:!!o.direct,voiture:auto.id,prise:o.prise,lieu:o.lieu,zones:o.zones,seed:o.graine,prix:o.prix,events,clientName:o.client,passagers:o.pers||1,bagages:o.bagages,depart:o.nom.split(' → ')[0],arrivee:o.nom.split(' → ')[1],signHints:false,weather:SHIFT.meteo,night,winter:o.hiver,clockStart:night?22.6:(8+Math.random()*9),temp:SHIFT.hiver?-2:14,onEnd:res=>finishRide(o,res,acc)});
  };
}
function finishRide(o,res,acc){
  const p=S.params;
  const kmV=o.prise?Math.min(res.dist,o.prise)/1000:o.approche, kmC=Math.max(0,res.dist/1000-(o.prise?kmV:0)); // l'approche roulée est à vide
  // Énergie selon la voiture. Prix de l'électricité (0,25 €/kWh) et du GPL (1,00 €/L), consommation à vide (17 kWh/100 km ; GPL et diesel × 1,3) [SIMULÉ]
  const auto=VOITURES.trouver(res.voiture),elec=auto.type==='electrique',conso=p.conso*(auto.type==='thermique'?1.3:1),kWh=elec?res.kWh+(o.prise?0:kmV*.17):0,fuelL=elec?0:res.fuelL+(o.prise?0:kmV*conso/100),gpl=auto.en!=='g'?0:fuelL-res.fuelL+(res.gplL==null?res.fuelL:res.gplL),prixF=gpl+(fuelL-gpl)*p.carburant,energie=elec?num(kWh,2)+' kWh':gpl&&fuelL-gpl>.005?num(gpl,2)+' L de GPL et '+num(fuelL-gpl,2)+' L d’essence':num(fuelL,2)+' L';
  const done=res.arrived;
  let note=5; note-=Math.min(2,res.harsh*0.3); note-=Math.min(2,res.faults.filter(f=>!f.elim).length*0.15); note-=res.faults.filter(f=>f.elim).length*0.8;
  const dl=res.dialogs||[]; note-=dl.filter(x=>x.pts<0.5).length*0.4; note+=(acc-1)*0.3; note=Math.max(1,Math.min(5,Math.round(note*10)/10));
  const impaye=APRES.impaye(res.fdc),du=res.prix!=null?res.prix:o.prix,prix=done&&!impaye?du:0; if(res.modif&&res.modif.vers) o.nom=o.nom.split(' → ')[0]+' → '+res.modif.vers; const com=o.direct?0:r2(prix*p.commission/100);
  const fines=res.fines.slice();
  res.faults.filter(f=>f.elim).forEach(f=>{ if(/Collision/i.test(f.txt)) fines.push({type:'Sinistre : franchise d’assurance',amende:500,points:0}); });
  const pts=fines.reduce((s,f)=>s+(f.points||0),0); S.points=Math.max(0,S.points-pts);
  const id=Date.now().toString(36);
  const course={id,day:S.day,date:new Date().toISOString(),client:o.client,nom:o.nom,direct:o.direct,kmC:r2(kmC),kmV:r2(kmV),min:Math.round((res.time+(res.attente||0))/60),prix,com,fuelL:r2(fuelL),fuelCost:r2(elec?kWh*.25:prixF),kWh:r2(kWh),voiture:VEHICULES.nom(auto),note,arrived:done,faults:res.faults.length,fines,evPct:res.evPct};
  S.courses.push(course);
  if(done&&!impaye){ S.recettes.push({id,date:dateSim(),libelle:o.nom+' — '+o.client,mode:o.direct?'CB (client direct)':'Plateforme',ttc:prix,taux:S.ent.franchise?0:10});
    if(com>0) S.charges.push({id:id+'c',date:dateSim(),cat:'Commission plateforme',libelle:'Commission course '+o.nom,ttc:com,taux:20,ded:true}); }
  S.charges.push({id:id+'f',date:dateSim(),cat:'Carburant',libelle:energie+' — '+o.nom,ttc:course.fuelCost,taux:20,ded:true});
  fines.forEach((f,k)=>S.charges.push({id:id+'a'+k,date:dateSim(),cat:f.points?'Amende (non déductible)':'Sinistre',libelle:f.type,ttc:f.amende,taux:0,ded:false}));
  OFFERS=null; save();
  $('#drive').style.display='';
  modal(`<h3>${done?'Course terminée':'Course interrompue'}</h3>
  <p>${esc(o.client)} vous attribue <span class="stars">${'★'.repeat(Math.round(note))}${'☆'.repeat(5-Math.round(note))}</span> (${num(note,1)})</p>
  <table class="tbl">${GESTES.bilan()?`<tr><td colspan="2">Avant le prochain client, il reste ${esc(GESTES.bilan())}</td></tr>`:''}${RENCONTRE.bilan(res.reason,o.client).concat(APRES.bilan(res.fdc,du)).map(x=>`<tr><td colspan="2">${esc(x)}</td></tr>`).join('')}${res.modif?`<tr><td colspan="2">${esc(HALTES.bilan(res.modif))}</td></tr>`:''}<tr><td>Prix payé par le client, TTC</td><td>${eur(prix)}</td></tr><tr><td>Chiffre d’affaires HT</td><td>${eur(hx(prix,S.ent.franchise?0:10))}</td></tr><tr><td>Commission${S.ent.franchise?'':' HT'}</td><td>− ${eur(hx(com,S.ent.franchise?0:20))}</td></tr><tr><td>${elec?'Électricité':'Carburant'}${S.ent.franchise?'':' HT'} (${energie}, ${num(kmC+kmV,1)} km dont ${num(kmV,1)} à vide)</td><td>− ${eur(hx(course.fuelCost,S.ent.franchise?0:20))}</td></tr><tr><th>Marge de la course sur ses coûts variables</th><th>${eur(hx(prix,S.ent.franchise?0:10)-hx(com,S.ent.franchise?0:20)-hx(course.fuelCost,S.ent.franchise?0:20))}</th></tr>${fines.map(f=>`<tr><td>${esc(f.type)}${f.points?' (−'+f.points+' pt)':''}</td><td>− ${eur(f.amende)}</td></tr>`).join('')}</table><p class="small muted">Ce n’est pas encore votre bénéfice : cette marge doit payer l’assurance, le véhicule, le téléphone et les cotisations. Tarifs et contrôles simulés.</p>
  ${INFRACTIONS.bilan(res.infr)}
  ${res.faults.length?`<details><summary class="small">Fautes relevées (${res.faults.length})</summary><ul class="small">${res.faults.map(f=>`<li>${esc(f.txt)}</li>`).join('')}</ul></details>`:''}
  <div class="row" style="margin-top:10px"><button onclick="closeModal();go('chauffeur')">Course suivante</button>${o.reel&&res.point?'<button class="sec" id="suiteMonde">Continuer à rouler ici</button>':o.volant?'<button class="sec" onclick="closeModal();prendreService()">Reprendre le volant</button>':''}${done&&!impaye?`<button class="sec" onclick="closeModal();showInvoice('${id}')">Éditer la note</button>`:''}</div>`);
  route(); if($('#suiteMonde')) $('#suiteMonde').onclick=()=>{ closeModal(); demarrerMonde(o.R,res.point,Object.assign({},o.monde,{vers:''})); };
}
function dateSim(){ const d=new Date(); d.setDate(d.getDate()-(30-S.day%30)); return d.toISOString().slice(0,10); }

/* ---------------- Plateforme de gestion ---------------- */
const hx=(m,t)=>m/(1+t/100);
function ht(r){ return r.taux?r.ttc/(1+r.taux/100):r.ttc; }
function kpi(){
  const rec=S.recettes, ch=S.charges, co=S.courses;
  const caTTC=rec.reduce((s,r)=>s+(+r.ttc||0),0), caHT=rec.reduce((s,r)=>s+ht(r),0);
  const tvaC=caTTC-caHT;
  const chDed=ch.filter(c=>c.ded); const chHT=chDed.reduce((s,c)=>s+(S.ent.franchise?(+c.ttc||0):ht(c)),0); const tvaD=S.ent.franchise?0:chDed.reduce((s,c)=>s+(+c.ttc||0)-ht(c),0);
  const chND=ch.filter(c=>!c.ded).reduce((s,c)=>s+(+c.ttc||0),0);
  const FIXES={'Assurance':1,'Location / crédit véhicule':1,'Téléphone':1,'Comptable':1}, hc=c=>S.ent.franchise?(+c.ttc||0):ht(c);
  const cv=chDed.filter(c=>!FIXES[c.cat]).reduce((s,c)=>s+hc(c),0), cfSaisies=chHT-cv, reelle=c=>ch.some(x=>x.cat===c);
  const kmC=co.reduce((s,c)=>s+c.kmC,0), kmV=co.reduce((s,c)=>s+c.kmV,0), mins=co.reduce((s,c)=>s+c.min,0), fuel=co.reduce((s,c)=>s+c.fuelL,0);
  const p=S.params, days=Math.max(1,S.day), an=(c,m)=>reelle(c)?0:m; // une facture saisie remplace l'estimation
  const fixesProrata=(an('Assurance',p.assuranceAn)+12*(an('Location / crédit véhicule',p.locationMois)+an('Téléphone',p.telephoneMois)+an('Comptable',p.comptableMois)))/365*days;
  const mcv=caHT-cv, cotis=S.ent.statut==='micro'?caHT*p.tauxCotis/100:0, resultat=mcv-cfSaisies-fixesProrata;
  const entrees=caTTC, sorties=ch.reduce((s,c)=>s+(+c.ttc||0),0)+fixesProrata, tresor=entrees-sorties;
  const jour=co.filter(c=>c.day===S.day);
  return {caTTC,caHT,cv,mcv,fixes:cfSaisies+fixesProrata,entrees,sorties,tresor,tvaC,tvaD,tvaR:tvaC-tvaD,chHT,chND,kmC,kmV,mins,fuel,cotis,fixesProrata,resultat,net:resultat-cotis-chND,
    note:co.length?co.reduce((s,c)=>s+c.note,0)/co.length:0,nb:co.length,caJour:jour.reduce((s,c)=>s+c.prix,0),nbJour:jour.length,
    prixKm:kmC?caHT/kmC:0,coutKm:(kmC+kmV)?(chHT+fixesProrata)/(kmC+kmV):0,caH:mins?caHT/(mins/60):0,l100:(kmC+kmV)?fuel/(kmC+kmV)*100:0,vide:(kmC+kmV)?kmV/(kmC+kmV):0};
}
let GTAB='dash';
VIEWS.gestion=function(arg){
  if(arg) GTAB=arg;
  $('#app').innerHTML=`<h1>Plateforme de gestion de l’activité</h1>
  <p class="muted small">${esc(S.ent.raison||'Mon entreprise VTC')} · ${S.ent.statut==='micro'?'Micro-entreprise':S.ent.statut.toUpperCase()} · SIREN ${esc(S.ent.siren||'—')} · ${S.ent.franchise?'Franchise en base de TVA':'TVA 10 % sur les courses'}</p>
  <div class="subtabs">${[['dash','Tableau de bord'],['recettes','Livre des recettes'],['charges','Charges'],['courses','Courses'],['notes','Notes / factures'],['params','Paramètres'],['export','Exporter / importer']].map(([k,l])=>`<button class="${GTAB===k?'on':''}" onclick="GTAB='${k}';route()">${l}</button>`).join('')}<button onclick="go('calculs')">Calculateurs</button></div><div id="gt"></div>`;
  ({dash:gDash,recettes:gRec,charges:gCh,courses:gCourses,notes:gNotes,params:gParams,export:gExport})[GTAB]();
};
function gDash(){
  const k=kpi();
  const du=Math.max(0,k.tvaR)+k.cotis, bloc=(t,d,L)=>`<section class="card bg"><h3>${t}</h3><p class="small muted">${d}</p><dl class="cpt">${L.map(([a,b,c])=>`<div class="${c||''}"><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`;
  $('#gt').innerHTML=`<p class="note"><b>Période : du jour 1 au jour ${S.day}.</b> Données fictives issues de vos courses simulées et de vos paramètres.</p><div class="grid gb">
  ${bloc('1. Chiffre d’affaires','Ce que vous avez vendu, avant toute dépense.',[['Payé par les clients, TTC',eur(k.caTTC)],['TVA collectée',S.ent.franchise?'non applicable':'− '+eur(k.tvaC)],['Chiffre d’affaires HT',eur(k.caHT),'tot'],['Par km en charge',eur(k.prixKm)],['Par heure de course',eur(k.caH)]])}
  ${bloc('2. Marge sur coûts variables','Ce qui reste après les dépenses de chaque course.',[['Chiffre d’affaires HT',eur(k.caHT)],['Commission, carburant, péages, entretien','− '+eur(k.cv)],['Marge sur coûts variables',eur(k.mcv),'tot'],['Taux',k.caHT?num(k.mcv/k.caHT*100,0)+' % du CA':'aucune vente']])}
  ${bloc('3. Résultat','L’activité gagne-t-elle de l’argent, charges fixes comprises ?',[['Marge sur coûts variables',eur(k.mcv)],['Charges fixes ('+S.day+' j)','− '+eur(k.fixes)],['Résultat avant cotisations et impôt',eur(k.resultat),'tot'],[S.ent.statut==='micro'?'Cotisations, '+num(S.params.tauxCotis,1)+' % du CA':'Cotisations','− '+eur(k.cotis)+(S.ent.statut==='micro'?'':' (à demander au comptable)')],['Amendes et sinistres','− '+eur(k.chND)],['Reste avant impôt',eur(k.net),'tot']])}
  ${bloc('4. Trésorerie','L’argent réellement sur le compte. Ce n’est pas le résultat.',[['Encaissé, TTC',eur(k.entrees)],['Payé, TTC','− '+eur(k.sorties)],['Solde',eur(k.tresor),'tot'],['TVA et cotisations encore à payer','− '+eur(du)],['Vraiment disponible',eur(k.tresor-du),'tot']])}</div>
  <h2>Activité</h2><div class="kpis">${[['Courses',k.nb],['Km en charge',num(k.kmC,1)+' km'],['Km à vide',num(k.kmV,1)+' km ('+num(k.vide*100,0)+' %)'],['Coût de revient par km',eur(k.coutKm)],['Consommation',num(k.l100,2)+' L/100'],['Note moyenne',k.note?num(k.note,2)+' / 5':'—'],['Points de permis',S.points+' / 12']].map(([l,v])=>`<div class="kpi"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
  <div class="card" style="margin-top:12px"><h3>CA HT par jour</h3><canvas id="chart" height="220" style="width:100%"></canvas></div>
  <p class="small muted">Hypothèses : charges fixes annuelles réparties sur 365 jours et supposées payées au fil des jours ; TVA de 10 % sur les courses et de 20 % sur la commission et le carburant, supposée récupérable. En micro-entreprise, les charges ne réduisent pas l’impôt : les cotisations se calculent sur le chiffre d’affaires.</p>`;
  drawChart();
}
function drawChart(){
  const cv=$('#chart'); if(!cv) return; const dpr=window.devicePixelRatio||1; const W=cv.clientWidth, H=220; cv.width=W*dpr; cv.height=H*dpr; const g=cv.getContext('2d'); g.scale(dpr,dpr);
  const days={}; S.courses.forEach(c=>{ days[c.day]=(days[c.day]||0)+c.prix/(S.ent.franchise?1:1.1); });
  const keys=Object.keys(days).map(Number).sort((a,b)=>a-b).slice(-20); const max=Math.max(50,...keys.map(k=>days[k]));
  g.fillStyle='#a39a8a'; g.font='11px system-ui'; g.strokeStyle='#3a352c';
  for(let i=0;i<=4;i++){ const y=H-24-(H-40)*i/4; g.beginPath(); g.moveTo(40,y); g.lineTo(W-8,y); g.stroke(); g.fillText(Math.round(max*i/4)+' €',2,y+4); }
  if(!keys.length){ g.fillText('Aucune course pour l’instant',W/2-70,H/2); return; }
  const bw=Math.min(40,(W-60)/keys.length-6);
  keys.forEach((k,i)=>{ const x=48+i*(bw+6), h=(H-40)*days[k]/max; g.fillStyle='#5fd0e6'; g.fillRect(x,H-24-h,bw,h); g.fillStyle='#a39a8a'; g.fillText('J'+k,x+2,H-8); });
}
function edTable(list,cols,kind){
  return `<div class="tblwrap"><table class="tbl edt"><tr>${cols.map(c=>`<th>${c.l}</th>`).join('')}<th></th></tr>${list.map((r,i)=>`<tr>${cols.map(c=>`<td>${c.calc?c.calc(r):c.opts?`<select data-k="${c.k}" data-i="${i}">${c.opts.map(o=>`<option ${r[c.k]==o?'selected':''}>${o}</option>`).join('')}</select>`:c.bool?`<input type="checkbox" data-k="${c.k}" data-i="${i}" ${r[c.k]?'checked':''}>`:`<input data-k="${c.k}" data-i="${i}" value="${esc(c.num?String(r[c.k]).replace('.',','):r[c.k])}" ${c.num?'inputmode="decimal"':''}>`}</td>`).join('')}<td><button class="ko sm" data-del="${i}">✕</button></td></tr>`).join('')}</table></div>`;
}
function bindEd(list,cols,rerender){
  $$('#gt [data-k]').forEach(inp=>{ inp.onchange=()=>{ const r=list[+inp.dataset.i], c=cols.find(x=>x.k===inp.dataset.k); r[c.k]=c.bool?inp.checked:c.num?(parseFloat(inp.value.replace(',','.'))||0):inp.value; save(); rerender(); }; });
  $$('#gt [data-del]').forEach(b=>b.onclick=()=>{ confirmer('Supprimer cette ligne ?','Elle disparaît aussi du tableau de bord.','Supprimer',()=>{ list.splice(+b.dataset.del,1); save(); rerender(); }); });
}
const REC_COLS=[{k:'date',l:'Date'},{k:'libelle',l:'Libellé'},{k:'mode',l:'Encaissement',opts:['Plateforme','CB (client direct)','Espèces','Virement','Chèque']},{k:'ttc',l:'Montant TTC',num:1},{k:'taux',l:'TVA %',num:1},{l:'HT',calc:r=>eur(ht(r))},{l:'TVA',calc:r=>eur(r.ttc-ht(r))}];
function gRec(){ const t=S.recettes.reduce((s,r)=>s+(+r.ttc||0),0);
  $('#gt').innerHTML=`<p class="small muted">Le livre des recettes est obligatoire en micro-entreprise : il recense chronologiquement les encaissements. Les courses s’y inscrivent automatiquement ; vous pouvez modifier chaque cellule ou ajouter une ligne.</p>${edTable(S.recettes,REC_COLS)}<div class="row"><button onclick="S.recettes.push({id:Date.now().toString(36),date:new Date().toISOString().slice(0,10),libelle:'Course',mode:'Espèces',ttc:0,taux:S.ent.franchise?0:10});save();route()">+ Ajouter une recette</button><b>Total TTC : ${eur(t)}</b></div>`;
  bindEd(S.recettes,REC_COLS,gRec); }
const CH_COLS=[{k:'date',l:'Date'},{k:'cat',l:'Catégorie',opts:['Carburant','Commission plateforme','Assurance','Location / crédit véhicule','Entretien','Péages','Téléphone','Comptable','Lavage','Amende (non déductible)','Sinistre','Autre']},{k:'libelle',l:'Libellé'},{k:'ttc',l:'Montant TTC',num:1},{k:'taux',l:'TVA %',num:1},{k:'ded',l:'Déductible',bool:1},{l:'HT',calc:r=>eur(ht(r))}];
function gCh(){ const t=S.charges.reduce((s,r)=>s+(+r.ttc||0),0);
  $('#gt').innerHTML=`<p class="small muted">Registre des achats et charges. Les amendes ne sont jamais déductibles. Les charges fixes sont estimées par jour. Si vous saisissez ici une vraie facture (assurance, location, téléphone, comptable), elle remplace l’estimation de cette catégorie.</p>${edTable(S.charges,CH_COLS)}<div class="row"><button onclick="S.charges.push({id:Date.now().toString(36),date:new Date().toISOString().slice(0,10),cat:'Autre',libelle:'',ttc:0,taux:20,ded:true});save();route()">+ Ajouter une charge</button><b>Total TTC : ${eur(t)}</b></div>`;
  bindEd(S.charges,CH_COLS,gCh); }
function gCourses(){
  $('#gt').innerHTML=S.courses.length?`<div class="tblwrap"><table class="tbl"><tr><th>Jour</th><th>Course</th><th>Client</th><th>Km charge / vide</th><th>Durée</th><th>Prix TTC</th><th>Commission</th><th>Carburant</th><th>Note</th><th>Fautes</th></tr>${S.courses.slice().reverse().map(c=>`<tr><td>J${c.day}</td><td>${esc(c.nom)}${c.direct?' <span class="tag ok">direct</span>':''}${c.arrived?'':' <span class="tag ko">interrompue</span>'}</td><td>${esc(c.client)}</td><td>${num(c.kmC,1)} / ${num(c.kmV,1)}</td><td>${c.min} min</td><td>${eur(c.prix)}</td><td>${eur(c.com)}</td><td>${num(c.fuelL,2)} L · ${eur(c.fuelCost)}</td><td>${num(c.note,1)}</td><td>${c.faults}</td></tr>`).join('')}</table></div>`:'<p class="muted">Aucune course. Rendez-vous dans <a href="#chauffeur">Chauffeur</a>.</p>';
}
function gNotes(){
  $('#gt').innerHTML=S.recettes.length?`<p class="small muted">Sélectionnez une recette pour éditer la note (facture) avec les mentions obligatoires.</p><div class="tblwrap"><table class="tbl"><tr><th>Date</th><th>Libellé</th><th>TTC</th><th></th></tr>${S.recettes.slice().reverse().map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.libelle)}</td><td>${eur(r.ttc)}</td><td><button class="sm" onclick="showInvoice('${r.id}')">Note</button></td></tr>`).join('')}</table></div>`:'<p class="muted">Aucune recette enregistrée.</p>';
}
function invoiceHTML(r,n){
  const e=S.ent, h=ht(r);
  return `<div class="invoice"><table style="border:0"><tr><td style="border:0;vertical-align:top"><b style="font-size:16px">${esc(e.raison||'Entreprise VTC')}</b><br>${esc(e.adresse)}<br>SIREN ${esc(e.siren)}<br>Registre VTC n° ${esc(e.registre)}<br>Véhicule ${esc(e.immat)}</td><td style="border:0;text-align:right;vertical-align:top"><b style="font-size:18px">NOTE N° ${esc(n)}</b><br>Date : ${esc(r.date)}</td></tr></table><br>
  <p>Client : ${esc((r.libelle.split('—')[1]||'').trim()||'—')}</p>
  <table><tr><th>Désignation</th><th>HT</th><th>TVA</th><th>TTC</th></tr><tr><td>Transport de personnes : ${esc(r.libelle.split('—')[0])}</td><td>${eur(h)}</td><td>${r.taux?num(r.taux,0)+' % — '+eur(r.ttc-h):'—'}</td><td>${eur(r.ttc)}</td></tr></table>
  <p><b>Total TTC : ${eur(r.ttc)}</b> · Réglé par : ${esc(r.mode)}</p>${r.taux?'':'<p>TVA non applicable, art. 293 B du CGI</p>'}<p style="font-size:11px;color:#555">Note établie conformément aux règles de délivrance des notes pour les prestations de service.</p></div>`;
}
function showInvoice(id){
  const i=S.recettes.findIndex(r=>r.id===id); const r=S.recettes[i]; if(!r) return informer('Recette introuvable','Elle a peut-être été supprimée du livre des recettes.');
  const n=new Date().getFullYear()+'-'+String(i+1).padStart(4,'0'); const inner=invoiceHTML(r,n);
  modal(`${inner}<div class="row" style="margin-top:10px"><button id="invdl">Télécharger (HTML)</button><button class="sec" onclick="closeModal()">Fermer</button></div>`);
  $('#invdl').onclick=()=>offerFile('note-'+n+'.html',`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Note ${n}</title><style>body{font-family:Arial;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px}</style>${inner}</html>`);
}
function gParams(){
  const p=S.params; const F=[['priseEnCharge','Prise en charge (€)'],['parKm','Prix au km (€)'],['parMin','Prix à la minute (€)'],['minimum','Minimum de course (€)'],['commission','Commission plateforme (%)'],['carburant','Prix du carburant (€/L)'],['conso','Consommation de référence (L/100)'],['assuranceAn','Assurance annuelle (€)'],['locationMois','Location / crédit véhicule (€/mois)'],['telephoneMois','Téléphone (€/mois)'],['comptableMois','Comptable (€/mois)'],['tauxCotis','Taux de cotisations micro (%)']];
  $('#gt').innerHTML=`<div class="card"><div class="calcx">${F.map(([k,l])=>`<div><label>${l}</label><input data-p="${k}" inputmode="decimal" value="${String(p[k]).replace('.',',')}"></div>`).join('')}</div><p class="small muted">Le taux de cotisations micro-entrepreneur (prestations de services BIC) est à vérifier sur urssaf.fr.</p></div>`;
  $$('#gt [data-p]').forEach(i=>i.onchange=()=>{ p[i.dataset.p]=parseFloat(i.value.replace(',','.'))||0; save(); });
}
function csv(rows){ return rows.map(r=>r.map(v=>{ const s=typeof v==='number'?String(r2(v)).replace('.',','):String(v==null?'':v); return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; }).join(';')).join('\n'); }
function gExport(){
  $('#gt').innerHTML=`<div class="grid">
  <div class="card"><h3>Livre des recettes (CSV)</h3><p class="small muted">S’ouvre dans Excel, LibreOffice ou Google Sheets.</p><button onclick="offerFile('livre-recettes.csv','\\ufeff'+csv([['Date','Libellé','Encaissement','TTC','TVA %','HT','TVA']].concat(S.recettes.map(r=>[r.date,r.libelle,r.mode,r.ttc,r.taux,ht(r),r.ttc-ht(r)]))))">Exporter</button></div>
  <div class="card"><h3>Registre des charges (CSV)</h3><button onclick="offerFile('charges.csv','\\ufeff'+csv([['Date','Catégorie','Libellé','TTC','TVA %','HT','Déductible']].concat(S.charges.map(r=>[r.date,r.cat,r.libelle,r.ttc,r.taux,ht(r),r.ded?'oui':'non']))))">Exporter</button></div>
  <div class="card"><h3>Courses (CSV)</h3><button onclick="offerFile('courses.csv','\\ufeff'+csv([['Jour','Course','Client','Km charge','Km vide','Minutes','Prix TTC','Commission','Litres','Carburant €','Note']].concat(S.courses.map(c=>[c.day,c.nom,c.client,c.kmC,c.kmV,c.min,c.prix,c.com,c.fuelL,c.fuelCost,c.note]))))">Exporter</button></div>
  <div class="card"><h3>Rapport de gestion (HTML)</h3><p class="small muted">Document complet : indicateurs, recettes et charges.</p><button onclick="exportReport()">Exporter</button></div>
  <div class="card"><h3>Sauvegarde complète (JSON)</h3><p class="small muted">Toute votre progression et votre activité.</p><button onclick="offerFile('vtc-simulateur-sauvegarde.json',JSON.stringify(S,null,1))">Exporter</button></div>
  <div class="card"><h3>Importer une sauvegarde</h3><p class="small muted">Sauvegarde de ce simulateur, ou progression exportée depuis le guide VTC.</p><input type="file" id="imp" accept=".json,application/json"></div></div>`;
  $('#imp').onchange=e=>{ const f=e.target.files[0]; if(!f) return; const rd=new FileReader(); rd.onload=()=>{ try{ const j=JSON.parse(rd.result), n=importerGuide(j); if(n){ save(); route(); return informer('Progression du guide reprise',(n-1)+' fiche(s) mises à jour.'); } if(!j||typeof j!=='object'||!('quiz' in j)) throw 0; S=migrer(Object.assign(DEFAULT_STATE(),j)); save(); route(); informer('Sauvegarde importée','Votre progression est à jour.'); }catch(err){ informer('Fichier non reconnu','Choisissez une sauvegarde .json exportée depuis ce simulateur ou depuis le guide VTC.'); } }; rd.readAsText(f); };
}
function exportReport(){
  const k=kpi();
  const html=`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>Rapport de gestion VTC</title><style>body{font-family:Arial;padding:24px;color:#111}table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border:1px solid #ccc;padding:5px;font-size:13px}h1{font-size:20px}</style>
  <h1>Rapport de gestion — ${esc(S.ent.raison||'Entreprise VTC')}</h1><p>Établi le ${new Date().toLocaleDateString('fr-FR')} · ${S.day} jour(s) d’activité · ${k.nb} course(s)</p>
  <table>${[['CA TTC',eur(k.caTTC)],['CA HT',eur(k.caHT)],['TVA collectée',eur(k.tvaC)],['TVA déductible',eur(k.tvaD)],['TVA à reverser',eur(k.tvaR)],['Charges HT déductibles',eur(k.chHT)],['Charges fixes (prorata)',eur(k.fixesProrata)],['Marge sur coûts variables',eur(k.mcv)],['Résultat avant cotisations et impôt',eur(k.resultat)],['Cotisations estimées',eur(k.cotis)],['Amendes et sinistres',eur(k.chND)],['Reste après cotisations, amendes et sinistres',eur(k.net)],['Trésorerie : encaissé',eur(k.entrees)],['Trésorerie : payé',eur(k.sorties)],['Solde de trésorerie',eur(k.tresor)],['Km en charge / à vide',num(k.kmC,1)+' / '+num(k.kmV,1)],['CA HT / km',eur(k.prixKm)],['Coût de revient / km',eur(k.coutKm)],['Consommation moyenne',num(k.l100,2)+' L/100']].map(([a,b])=>`<tr><th style="text-align:left">${a}</th><td>${b}</td></tr>`).join('')}</table>
  <h2>Livre des recettes</h2><table><tr><th>Date</th><th>Libellé</th><th>Mode</th><th>TTC</th><th>HT</th><th>TVA</th></tr>${S.recettes.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.libelle)}</td><td>${esc(r.mode)}</td><td>${eur(r.ttc)}</td><td>${eur(ht(r))}</td><td>${eur(r.ttc-ht(r))}</td></tr>`).join('')}</table>
  <h2>Charges</h2><table><tr><th>Date</th><th>Catégorie</th><th>Libellé</th><th>TTC</th><th>Déductible</th></tr>${S.charges.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.cat)}</td><td>${esc(r.libelle)}</td><td>${eur(r.ttc)}</td><td>${r.ded?'oui':'non'}</td></tr>`).join('')}</table></html>`;
  offerFile('rapport-gestion-vtc.html',html);
}

/* ---------------- Conduite libre ---------------- */
/* Choix de la voiture : modèles de marque rangés par énergie, puis voitures inventées pour le jeu. Rien d'affiché comme publié qui ne le soit. */
let ENERGIE='';
function carteVoiture(v,auto){ const r=v.dim?VEHICULES.profil(v).repere:null,X=z=>(60-(z-(r.av+r.ar)/2)*20).toFixed(1),Y=y=>(40-y*20).toFixed(1),m=r&&VEHICULES.profil(v); // silhouette tracée d'après la carrosserie 3D du modèle
  const d=v.dim?'M'+X(r.ar)+' '+Y(m.bas+.12)+'L'+m.toit.map(q=>X(q[0])+' '+Y(q[1])).join('L')+'L'+X(r.av)+' '+Y(m.bas+.12)+'z':v.id==='citadine'?'M14 32V20l8-3L36 6h38l16 12 12 3v11z':v.rapide?'M4 32v-8l22-4 22-10h24l20 9 22 4v9z':'M6 32v-9l16-4L42 8h34l18 10 20 4v10z';
  const roues=v.dim?m.essieux.map(z=>`<circle cx="${X(z)}" cy="${Y(m.R)}" r="${(m.R*20-1).toFixed(1)}"/>`).join(''):'<circle cx="30" cy="32" r="8"/><circle cx="92" cy="32" r="8"/>';
  return `<button type="button" role="radio" class="auto" data-auto="${v.id}" aria-checked="${v.id===auto.id}"><svg viewBox="0 0 120 42" aria-hidden="true"><path fill="#${v.col.toString(16).padStart(6,'0')}" stroke="#c8a45a" d="${d}"/>${roues}</svg><b data-nomauto="${v.id}">${VEHICULES.nom(v)}</b><span>${v.d}</span></button>`; }
const RAPPEL_VITESSE={chiron:'Vitesse bridée à 420 km/h.',jesko:'Le constructeur annonce 531 km/h (330 mph) d’après une simulation, jamais mesurés. Ici, 500 km/h : c’est la valeur donnée par notre calcul.',venom:'Meilleure vitesse vérifiée : 437 km/h (271,6 mph). Le constructeur annonce 549 km/h (341 mph).'};
function ficheVoiture(v){ if(!v.dim) return ''; const D=v.dim,c=VOITURES.vtc(v),e=k=>v.est.some(x=>x.toLowerCase().includes(k))?' <span class="tag">estimé</span>':'',mm=x=>num(x,x<3?3:2)+' m',L=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`;
  return `<div class="card fauto" id="fiche-auto"><h3 data-nomauto="${v.id}">${VEHICULES.nom(v)}</h3><p class="small muted">${esc(v.gen)}, produite depuis ${v.an} · ${esc(v.generique)}</p>
  <p>${c.ok?`<span class="tag ok">Critères VTC remplis</span> ${c.exempt&&v.type!=='thermique'?'Hybride ou électrique : dimensions, puissance et âge ne sont pas limités.':'Reste à vérifier sur l’exemplaire : 7 ans au plus.'}`:`<span class="tag">Pas une voiture de VTC</span> Il manque : ${c.non.join(', ')}. Ce modèle se conduit en mode libre ou fantaisiste.`}</p>
  <div class="tblwrap"><table class="tbl">${L('Longueur, largeur, hauteur',[D.L,D.W,D.H].map(x=>num(x,2)).join(' × ')+' m'+e('dimensions'))}${L('Empattement',mm(D.emp)+e('empattement'))}${L('Masse à vide',num(v.m,0)+' kg'+e('masse'))}${L('Puissance',v.ch+' ch')}${L('0 à 100 km/h',num(v.t100,1)+' s'+e('0 à 100'))}${L('Vitesse maximale',num(v.vmax*3.6,0)+' km/h'+e('vitesse'))}${L('Résistance à l’air (Cx)',num(v.cx,2)+e('cx'))}${L('Places et portes',v.places+' places'+e('places')+', '+v.portes+' portes')}${L('Pneus',v.pneus+e('pneus'))}</table></div>
  ${RAPPEL_VITESSE[v.id]?`<p>${RAPPEL_VITESSE[v.id]}</p>`:''}<p class="note"><b>Modèle approximatif.</b> Dimensions, roues, masse et performances suivent la fiche technique. Les détails de style sont simplifiés, sans logo. L’intérieur est le même pour toutes les voitures : ce n’est pas celui de ce modèle.</p>${v.poste?`<p class="small"><b>Poste de conduite.</b> ${PALETTES.resume(v)}</p>`:''}<p class="small">Source : <a href="${v.src}" target="_blank" rel="noopener">fiche technique</a>, relevée le 28/12/2026.</p></div>`; }
function choixVoiture(auto){ const M=VOITURES.liste.filter(v=>v.dim); if(!ENERGIE) ENERGIE=auto.en||'e';
  return `<h2>Je choisis ma voiture</h2><p class="muted">Des modèles réels, rangés par motorisation. Ils servent aussi pour vos courses s’ils remplissent les critères des VTC.</p><div class="subtabs" role="group" aria-label="Motorisation">${Object.entries(VOITURES.ENERGIES).map(([k,t])=>`<button type="button" class="${k===ENERGIE?'on':''}" aria-pressed="${k===ENERGIE}" data-energie="${k}">${t} <span class="nbe">${M.filter(v=>v.en===k).length}</span></button>`).join('')}</div>
  <div role="radiogroup" aria-label="Je choisis ma voiture"><div class="autos">${M.filter(v=>v.en===ENERGIE).map(v=>carteVoiture(v,auto)).join('')}</div>${ENERGIE==='g'?'<p class="small muted">Seulement deux modèles : les autres voitures au GPL relevées sont trop courtes ou pas assez puissantes pour un VTC.</p>':''}${ficheVoiture(auto)}<h3 class="inv">Voitures inventées pour le jeu</h3><div class="autos">${VOITURES.liste.filter(v=>!v.dim).map(v=>carteVoiture(v,auto)).join('')}</div></div>`; }
VIEWS.conduite=function(){
  const auto=VOITURES.trouver(S.auto);
  $('#app').innerHTML=`<h1>Conduite</h1>${choixVoiture(auto)}<p>${VEHICULES.bouton()}</p>
  <div class="grid" style="margin:14px 0"><div class="card"><h3>Simulation fantaisiste — à ne pas reproduire</h3><p class="muted">Une route fictive très rapide, avec les vraies lois du mouvement : adhérence, puissance, résistance de l’air, freinage. Rien n’est noté dans votre progression.</p><label class="row"><input type="checkbox" id="fx1"> Ajouter du trafic</label><label class="row"><input type="checkbox" id="fx2" checked> Autoroute ouverte : limite de 130 km/h, la police intervient</label><p class="small muted">Décoché : circuit fermé, sans limite ni police.</p><button style="margin-top:10px" id="fanta">Conduire ${auto.rapide?'cette voiture':'l’hypercar seize cylindres'}</button></div></div><div class="card" style="margin-bottom:14px"><h3>Course guidée</h3><p class="muted">Cinq étapes, une consigne à la fois : s’attacher, annoncer le départ, démarrer, tenir l’allure, déposer le client.</p><button onclick="courseGuidee()">Commencer la course guidée</button></div><div class="card" style="margin-bottom:14px"><h3>Passagers difficiles</h3><p class="muted">Une situation délicate à l’arrière : gardez votre calme, posez une limite, arrêtez-vous en lieu sûr.</p><button onclick="go('passagers')">Ouvrir les situations</button> <button class="sec" onclick="go('dialogues')">Dialogues du métier</button></div><div class="card" style="margin-bottom:14px"><h3>La planète</h3><p class="muted">Tournez le globe en relief, zoomez sur un pays, puis conduisez dans son paysage.</p><button onclick="go('planete')">Ouvrir la planète</button></div><h2>Conduite libre</h2><p class="muted">Entraînez-vous sur tous les types de routes au volant de la voiture choisie. Le nom de chaque panneau croisé peut s’afficher.</p>
  <div class="card"><div class="calcx">
   <div><label>Itinéraire</label><select id="fz"><option value="mix">Tour complet : ville, campagne, montagne, autoroute</option><option value="ville">Ville</option><option value="peri">Zone périurbaine</option><option value="camp">Petites routes de campagne</option><option value="mont">Route de montagne</option><option value="auto">Autoroute</option><option value="mer">Route du bord de mer</option><option value="signs">Parcours de tous les panneaux</option></select></div>
   <div><label for="fq">Passagers à bord</label><select id="fq"><option value="0">Aucun</option>${Array.from({length:PLACES.clients(auto)},(_,i)=>`<option>${i+1}</option>`).join('')}</select></div>
   <div><label for="fp">Paysage</label><select id="fp">${Object.entries(NATURE.paysages).map(([k,p])=>`<option value="${k}">${p.n}</option>`).join('')}</select></div>
   <div><label>Météo</label><select id="fw"><option value="sec">Temps sec</option><option value="pluie">Pluie</option></select></div>
   <div><label class="row"><input type="checkbox" id="fn"> Nuit</label></div><div><label class="row"><input type="checkbox" id="fh"> Hiver (chaînes en montagne)</label></div>
   <div><label class="row"><input type="checkbox" id="fs" checked> Afficher le nom des panneaux croisés</label></div>
  </div><button style="margin-top:10px" onclick="startFree({paysage:$('#fp').value,pers:$('#fq').value,z:$('#fz').value,w:$('#fw').value,n:$('#fn').checked,h:$('#fh').checked,s:$('#fs').checked})">Démarrer</button></div>
  <div class="card" style="margin-top:12px" id="monde"><h3>Monde réel : 20 km en détail, 300 km simplifiés</h3><p>Choisissez une ville. Les vraies routes, le relief et les bâtiments se chargent sur 20 km autour de la voiture, puis avancent avec elle. Vous prenez la rue que vous voulez à chaque carrefour, ou vous donnez une adresse et le GPS calcule l’itinéraire. Avec votre carte professionnelle, des courses entre de vraies adresses arrivent sur le téléphone.</p>
   <div class="grid"><div><label for="mv">Ville de départ</label><input id="mv" list="mvl" value="Épernay" autocomplete="off"><datalist id="mvl"></datalist></div><div><label for="ma">Adresse d’arrivée, facultative</label><input id="ma" autocomplete="off" placeholder="12 rue Pasteur, Avize"></div><div><label for="mz">Zone</label><select id="mz"><option value="1">300 km : détail sur 20 km, le reste simplifié</option><option value=""${innerWidth<600?' selected':''}>20 km, plus léger</option></select></div><div><label for="mb">Bâtiments</label><select id="mb"><option value="20000">Sur 20 km</option><option value="5000"${innerWidth<600?' selected':''}>Sur 5 km, plus léger</option></select></div><div><label>Météo</label><select id="mw"><option value="sec">Temps sec</option><option value="pluie">Pluie</option></select></div><div><label class="row"><input type="checkbox" id="mn"> Nuit</label></div></div>
   <button style="margin-top:10px" id="mgo">Conduire ici</button><p class="small muted" id="mav" role="status"></p><p class="small muted">Internet est nécessaire. Seuls des numéros de carreaux de carte sont demandés aux dépôts publics d’Overture Maps et de Terrain Tiles, hébergés par Amazon. Poids reçu pour 20 km complets, bâtiments compris [OBSERVÉ] : 22 Mo près d’Épernay, 328 Mo à Paris. Avec les bâtiments sur 5 km : 15 Mo et 215 Mo. La zone de 300 km ajoute 15 à 29 Mo. Sur un téléphone, préférez le Wi-Fi. <a href="#limites">Sources et limites</a></p></div>
  <div class="card" style="margin-top:12px" id="reel"><h3>Route réelle : Côte des Blancs, Marne</h3><p>La D 10, de Cuis à Avize par Cramant : 6,6 km. Le tracé, les vitesses et l’emprise des bâtiments viennent de la carte OpenStreetMap ; les altitudes, du modèle européen Copernicus.</p><p class="small muted">Approximatif : largeur de la chaussée, hauteur et aspect des maisons, vignes, arbres, panneaux et priorités aux carrefours. <a href="#limites">Sources et limites</a></p><button onclick="conduireLieu('cote-des-blancs')">Conduire sur cette route</button><p class="small muted">Après Avize, la route continue sur 5 km dans un décor inventé. Un message et l’écran de la voiture le signalent.</p></div>
  <div class="card" style="margin-top:12px"><h3>Commandes</h3><p class="small">Clavier : <b>↑/Z</b> accélérer · <b>↓/S</b> freiner · <b>←/Q →/D</b> volant · <b>A / E</b> clignotants · <b>W</b> détresse · <b>L</b> feux · <b>H</b> klaxon · <b>R</b> marche arrière · <b>Maj+D</b> marche avant · <b>B</b> frein moteur · <b>Échap</b> pause.<br>Tactile : volant en bas à gauche, pédales à droite. Glissez sur l’image pour regarder autour de vous.</p></div>`;
  $$('[data-auto]').forEach(b=>b.onclick=()=>{ S.auto=b.dataset.auto; save(); const y=scrollY; VIEWS.conduite(); scrollTo(0,y); $(`[data-auto="${S.auto}"]`).focus(); }); $$('[data-energie]').forEach(b=>b.onclick=()=>{ ENERGIE=b.dataset.energie; const y=scrollY; VIEWS.conduite(); scrollTo(0,y); $(`[data-energie="${ENERGIE}"]`).focus(); }); { const mv=$('#mv'); mv.oninput=()=>{ const q=sansAccent(mv.value); $('#mvl').innerHTML=q.length<2?'':plVilles().filter(v=>sansAccent(v.n).startsWith(q)).sort((a,b)=>b.p-a.p).slice(0,12).map(v=>`<option value="${esc(v.n)}">${esc(v.r||'')} ${esc(v.c||'')}</option>`).join(''); }; $('#mgo').onclick=()=>{ const v=villeDe(mv.value); if(!v){ $('#mav').textContent='Ville introuvable dans la liste. Essayez une ville voisine plus grande.'; return; } conduireMonde({la:v.la,lo:v.lo,nom:v.n,vers:$('#ma').value.trim(),bat:+$('#mb').value,loin:!!$('#mz').value,w:$('#mw').value,n:$('#mn').checked}); }; } $('#fanta').onclick=()=>conduireVite(auto.rapide?auto.id:'seize',$('#fx1').checked,{code:$('#fx2').checked});
};
/* Circuit fictif et fermé : aucun effet sur les cours, les examens, les points ou la gestion. */
function conduireVite(id,trafic,o){
  o=o||{}; const v=VOITURES.trouver(id); Drive.start({root:$('#drive'),relancer:n=>conduireVite(id,trafic,{code:o.code,...n}),voiture:id,fantaisie:true,code:o.code!==false,sansTrafic:!trafic,mode:'free',zones:[{env:ENV.AUTO,len:26000,ferme:true,ouverte:o.code!==false}],seed:20261225,startS:30,weather:o.weather||'sec',night:!!o.night,qualite:o.qualite,vue:o.vue,clientName:'Sans client',depart:'Stand',arrivee:'Fin du circuit',
    onEnd:(res)=>{ const m=Drive.mes||{p:{},max:0},ch=Drive.choc,f=x=>num(x,1); go('conduite'); route(); modal(`<h3>${ch?ch.t+' à '+ch.v+' km/h':'Essai terminé'}</h3><p>${v.n} · vitesse maximale atteinte : <b>${num(m.max,0)} km/h</b></p><ul>${[100,200,300,400].filter(k=>m.p[k]!=null).map(k=>`<li>0 à ${k} km/h : ${f(m.p[k])} s</li>`).join('')}${m.fr?`<li>Freinage de ${num(m.fr.v,0)} km/h à l’arrêt : ${num(m.fr.d,0)} m</li>`:''}</ul>${ch?`<p>À ${ch.v} km/h, l’énergie est celle d’une chute de ${num(Math.pow(ch.v/3.6,2)/19.62,0)} m, et ${num(Math.pow(ch.v/50,2),0)} fois celle d’un choc à 50 km/h.</p>`:''}${INFRACTIONS.bilan(res&&res.infr)}<p class="small muted">Simulation fantaisiste sur route fictive. Les blessures ne sont pas calculées. Sur autoroute française, la limite est de 130 km/h.</p><div class="row"><button onclick="closeModal();conduireVite('${id}',${!!trafic},{code:${o.code!==false}})">Recommencer</button><button class="sec" onclick="closeModal()">Fermer</button></div>`); }});
}
function courseGuidee(o){
  o=o||{}; Drive.start({root:$('#drive'),montee:true,mode:'free',mode2:'guide',gear:'P',zones:[{env:ENV.VILLE,len:1640,name:'Villebourg'}],seed:20261223,startS:24,signHints:true,weather:o.weather||'sec',night:!!o.night,qualite:o.qualite,vue:o.vue,clockStart:o.night?21.5:14.25,clientName:'Mme Laurent',bagages:'2 valises',depart:'Gare centrale',arrivee:'Hôtel du Parc',relancer:courseGuidee,
    onEnd:res=>{ go('conduite'); const u=[...new Set(res.faults.map(f=>f.txt))]; modal(`<h3>${res.arrived?'Client déposé':'Course interrompue'}</h3><p>${num(res.dist/1000,1)} km en ${Math.max(1,Math.round(res.time/60))} min, dont ${num(res.evPct*100,0)} % en électrique [SIMULÉ].</p>${u.length?`<p><b>À retravailler :</b></p><ul>${u.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p>Aucune observation : conduite souple et règles respectées.</p>'}${INFRACTIONS.bilan(res.infr)}<div class="row"><button onclick="closeModal();courseGuidee()">Refaire la course</button><button class="sec" onclick="closeModal()">Fermer</button></div>`); }});
}
const sansAccent=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function villeDe(n){ const q=sansAccent(n),L=plVilles().filter(v=>sansAccent(v.n)===q).sort((a,b)=>(b.c==='FR')-(a.c==='FR')||b.p-a.p); return L[0]||(q==='epernay'?{n:'Épernay',la:49.0427,lo:3.9596,c:'FR'}:null); }
/* Monde réel : les alentours immédiats sont chargés d'abord, le reste du rayon arrive pendant la conduite. */
async function conduireMonde(o){
  const D=$('#drive'); D.style.display=''; D.classList.add('drive-on'); D.innerHTML=`<div class="p-charge" role="status"><h2>${esc(o.nom||'Monde réel')}</h2><p>Chargement des routes, du relief et des bâtiments autour du départ.</p><progress max="1" value="0"></progress><p class="small" data-m></p><button type="button">Annuler</button></div>`; let annule=false; const fin=t=>{ D.classList.remove('drive-on'); D.innerHTML=''; route(); if(t) modal(`<h3>Carte indisponible</h3><p>${t}</p><button onclick="closeModal()">Fermer</button>`); }; $('button',D).onclick=()=>{ annule=true; };
  let R; try{ R=await RESEAU.creer(o.la,o.lo,{bat:o.bat||20000,loin:!!o.loin}); } catch(e){ return fin('Les dépôts de cartes ne répondent pas. Vérifiez la connexion à internet. Les autres parcours fonctionnent sans connexion.'); }
  let maxi=1; const pret=()=>annule||RESEAU.proche(R,1500),bon=await RESEAU.attendre(R,pret,()=>{ let n=0; R.tu.forEach(c=>{ if(c.etat==='pret') n++; }); const p=$('progress',D),m=$('[data-m]',D); if(p) p.value=Math.min(.98,n/60); if(m) m.textContent=(TUILES.octets/1048576).toFixed(1).replace('.',',')+' Mo reçus'; maxi=n; }); if(annule){ R.fini=true; return fin(); } if(!bon){ R.fini=true; return fin('Le chargement n’a pas abouti. '+(R.derniere?'Détail : '+esc(R.derniere)+'.':'')); }
  const point=RESEAU.depart(R,o.la,o.lo); if(!point){ R.fini=true; return fin('Aucune route carrossable trouvée près de ce point.'); }
  demarrerMonde(R,point,o);
}
/* La carte R reste en mémoire d'une conduite à l'autre : une course commence et finit là où se trouve la voiture. */
function demarrerMonde(R,point,o){
  const D=$('#drive'); Drive.stop(true); if(R.fini) RESEAU.reprendre(R); D.style.display=''; D.classList.remove('drive-on'); R.monde=o; Drive.start({root:D,reseau:R,point,mode:'free',voiture:S.auto,clientName:'Sans client',depart:o.nom||'Départ',arrivee:'Conduite libre',gear:'P',signHints:true,weather:o.w||'sec',night:!!o.n,clockStart:o.n?21.5:14.5,qualite:o.q,vue:o.vue,relancer:n=>conduireMonde(Object.assign({},o,{w:n.weather,n:n.night,q:n.qualite,vue:n.vue})),onEnd:res=>{ route(); modal(`<h3>Fin de la conduite</h3><p>${num(res.dist/1000,1)} km parcourus dans le monde réel, ${num(TUILES.octets/1048576,0)} Mo de cartes reçus.</p>${INFRACTIONS.bilan(res.infr)}<button onclick="closeModal()">Fermer</button>`); }});
  const st=Drive.getState(); if(o.vers) ITI.viser(st,o.vers); coursesMonde(st);
}
/* Demandes de course autour de la voiture : trois au plus, entre de vraies adresses, trajet calculé avant d'être proposé */
async function coursesMonde(st){ const R=st.T.reseau; if(R.cherche===st||APPLI.blocage(st)) return; const p0=GEO.position(st); if(R.offres&&R.lieuOffres&&Math.hypot((p0.geo.lat-R.lieuOffres.lat)*111320,(p0.geo.lon-R.lieuOffres.lon)*111320*Math.cos(p0.geo.lat*Math.PI/180))>400) R.offres=[]; R.offres=R.offres||[]; if(R.offres.length>2) return; R.cherche=st; R.sansCourse=false; const fini=()=>R.fini||st.ended||Drive.getState()!==st;
  try{ while(!fini()&&R.manque!==0&&R.charge<8000) await new Promise(r=>setTimeout(r,1000));
    while(!fini()&&R.offres.length<3){ if(!R.offres.length) R.lieuOffres=GEO.position(st).geo; const C=await ITI.course(st); if(fini()) return; if(!C){ R.sansCourse=!R.offres.length; break; } const km=C.dist/1000,min=C.temps/60+2,direct=Math.random()<.2,prix=direct?Math.ceil(priceFor(km,min)*1.1):priceFor(km,min),ou=a=>a.nom+(a.ville?', '+a.ville:'');
      R.offres.push(PLACES.demande(VOITURES.trouver(VOITURES.service(S.auto)),{pers:pick([1,1,1,2,2,3]),bagages:pick(['Aucun','Aucun','1 valise','2 valises']),k:'monde',reel:C,R,monde:R.monde,nom:ou(C.pr)+' → '+ou(C.de),zones:[],km,min,prix,net:direct?prix:prix*(1-S.params.commission/100),direct,night:st.night,client:pick(CLIENTS),rating:4.2+Math.random()*.8,approche:C.prise/1000,prise:C.prise,trace:C.trace})); if(R.offres.length===1&&!R.annonce){ R.annonce=true; st.api.toast(st,'Demande de course entre deux vraies adresses, sur votre téléphone','info'); if(st.audio) st.audio.ding(); } if(st.pTel&&!st.pTel.hidden&&APPLI.vue==='courses') APPLI.dessine(st); } }
  catch(x){ R.sansCourse=!R.offres.length; }
  finally{ if(R.cherche===st) R.cherche=null; if(!fini()&&R.sansCourse&&st.pTel&&!st.pTel.hidden&&APPLI.vue==='courses') st.pTel.querySelector('.page p[role=status]').textContent='Aucune course possible autour de vous pour l’instant. Roulez un peu, puis revenez ici.'; } }
/* Course acceptée : même carte, même endroit. L'approche et la course suivent l'itinéraire calculé ; le prix convenu ne change pas. */
function courseMonde(o,x){ const av=Drive.getState(),point=RESEAU.ici(av),soc=av.car.soc,h=o.monde||{},R=o.R; Drive.stop(true); RESEAU.reprendre(R); R.offres=[]; R.annonce=false; APPLI.va('trajet'); $('#drive').style.display='';
  Drive.start({root:$('#drive'),reseau:R,point,montee:true,enfants:true,mode:'work',direct:!!o.direct,voiture:x.auto.id,prise:1e9,prix:o.prix,events:x.events,clientName:o.client,passagers:o.pers,bagages:o.bagages,depart:o.reel.pr.nom,arrivee:o.reel.de.nom,signHints:false,weather:h.w||'sec',night:x.night,clockStart:x.night?22.6:14.5,qualite:h.q,gear:'P',onEnd:res=>{ o.prise=res.distPrise==null?1e9:res.distPrise; finishRide(o,res,x.acc); }});
  const st=Drive.getState(); st.car.soc=soc; ITI.service(st,o.reel); }
/* Conduite libre sur une route réelle */
function conduireLieu(id,o){ const L=LIEUX_REELS[id]; o=o||{}; $('#drive').style.display=''; Drive.start({root:$('#drive'),lieu:id,suite:5000,mode:'free',voiture:S.auto,relancer:n=>conduireLieu(id,{w:n.weather,n:n.night,q:n.qualite,vue:n.vue}),qualite:o.q,vue:o.vue,weather:o.w||'sec',night:!!o.n,clientName:'Sans client',zones:[],signHints:true,depart:L.zones.find(z=>z[3]<=50)[2],arrivee:'Après '+L.zones[L.zones.length-1][2],clockStart:o.n?21.5:10.5,onEnd:res=>{ route(); modal(`<h3>Fin de la conduite</h3><p>${num(res.dist/1000,1)} km parcourus sur une route réelle.</p><button onclick="closeModal()">Fermer</button>`); }}); }
function startFree(o){
  o=o||{}; const Z={ville:[{env:ENV.VILLE,len:6000,name:'Villebourg'}],peri:[{env:ENV.PERI,len:6000}],camp:[{env:ENV.CAMP,len:9000}],mont:[{env:ENV.CAMP,len:600},{env:ENV.MONT,len:7000}],auto:[{env:ENV.PERI,len:500},{env:ENV.AUTO,len:12000}],mer:[{env:ENV.CAMP,len:9000,cote:true}],
    mix:[{env:ENV.VILLE,len:2500,name:'Villebourg'},{env:ENV.PERI,len:1000},{env:ENV.CAMP,len:3500},{env:ENV.MONT,len:3500},{env:ENV.CAMP,len:1200},{env:ENV.AUTO,len:5000},{env:ENV.VILLE,len:1500,name:'Bourg-Neuf'}]};
  if(o.geo){ const G=o.geo,L={mont:{env:ENV.MONT,len:5000},mer:{env:ENV.CAMP,len:5000,cote:true},camp:{env:ENV.CAMP,len:5000}}[o.env],nat=Object.assign(L,{name:G.region||G.pays}); Z.lieu=G.ville?[{env:ENV.VILLE,len:G.pop>5e5?4500:2500,name:G.ville},{env:ENV.PERI,len:900,name:G.region||G.ville},nat]:[nat]; if(G.vers) Z.lieu.push({env:ENV.PERI,len:700,name:G.region||G.vers},{env:ENV.VILLE,len:1600,name:G.vers}); }
  const signTrack=o.signTrack||o.z==='signs';
  Drive.start({root:$('#drive'),relancer:n=>startFree(Object.assign({},o,{n:n.night,w:n.weather,q:n.qualite,vue:n.vue})),qualite:o.q,vue:o.vue,voiture:S.auto,passagers:+o.pers||0,montee:+o.pers>0,clientName:'Sans client',geo:o.geo||null,depart:o.geo?o.geo.ville||o.geo.region||o.geo.pays:'Parcours libre',arrivee:signTrack?'Tous les panneaux':o.geo&&o.geo.vers||'Fin du parcours',paysage:o.paysage,mode:'free',zones:Z[o.z||'mix'],signTrack,signHints:o.s!==false||signTrack,weather:o.w||'sec',night:!!o.n,winter:!!o.h,onEnd:res=>{ route(); modal(`<h3>Fin de la conduite</h3><p>${num(res.dist/1000,1)} km en ${Math.floor(res.time/60)} min · ${res.signsSeen.length} panneau(x) croisé(s) · consommation ${res.l100?num(res.l100,1)+' L/100':'—'} · ${num(res.evPct*100,0)} % en électrique</p>${res.faults.length?`<p><b>${res.faults.length} faute(s) :</b></p><ul class="small">${res.faults.slice(0,30).map(f=>`<li>${esc(f.txt)}</li>`).join('')}</ul>`:'<p>Aucune faute relevée.</p>'}${INFRACTIONS.bilan(res.infr)}<button onclick="closeModal()">Fermer</button>`); }});
}

/* ---------------- Démarrage ---------------- */
const insec=n=>{ // espaces insécables avant ; : ? ! % € » et après «
  const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,{acceptNode:t=>t.parentNode&&t.parentNode.closest("textarea,script,style,pre,code")?2:1}); let t; while((t=w.nextNode())){ const v=t.nodeValue, x=v.replace(/ (?=[;:?!%€»])/g,'\u00a0').replace(/« /g,'«\u00a0'); if(x!==v) t.nodeValue=x; } };
new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&insec(n)))).observe(document.body,{childList:true,subtree:true});
loadLocal(); migrer(S); repriseGuide(); route();
{ let l='fr'; try{ l=localStorage.getItem('vtc-langue')||'fr'; }catch(e){} choisirLangue(l); $('#langue').onchange=e=>choisirLangue(e.target.value); API.voir(); }

/* ---------------- En-tête ---------------- */
const themeUi=c=>{ document.documentElement.dataset.ui=c?'clair':'sombre'; $$('.ui').forEach(b=>b.setAttribute('aria-checked',c)); try{localStorage.setItem('vtc-ui',c?'clair':'sombre')}catch(e){} };
$$('.ui').forEach(b=>b.onclick=e=>{ e.stopPropagation(); themeUi(document.documentElement.dataset.ui!=='clair'); }); let u0='';try{u0=localStorage.getItem('vtc-ui')}catch(e){} themeUi(u0==='clair');
$('#tabs .croix').onclick=()=>$('.burger').click();
$('.burger').onclick=e=>{ e.currentTarget.setAttribute('aria-expanded',$('#tabs').classList.toggle('open')); };
$('.back').onclick=()=>{ const [v,a]=location.hash.slice(1).split('-'); go(v==='fiche'?'parcours-'+(fiche(a)||{group:'A'}).group:['parcours','cartes','revisions'].includes(v)?'formation':['panneaux'].includes(v)&&!a?'fiche-C1':a?v:ESPACE[v]&&ESPACE[v]!==v?ESPACE[v]:'accueil'); };
