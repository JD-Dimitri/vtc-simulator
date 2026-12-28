/* Examens : une épreuve choisie, ou les sept. La copie en cours et la dernière copie rendue sont conservées. */
const CLE_EX='vtc-exam-v1';
let EX=null, exTimer=null;
try{ EX=JSON.parse(localStorage.getItem(CLE_EX))||null; if(EX&&(!Array.isArray(EX.eps)||EX.eps.some(p=>!EPS.some(e=>e.id===p.e.id)))) EX=null; }catch(e){ EX=null; }
function gardeEX(){ try{ EX?localStorage.setItem(CLE_EX,JSON.stringify(EX)):localStorage.removeItem(CLE_EX); }catch(e){} }
function stopExamTimer(){ if(exTimer){ clearInterval(exTimer); exTimer=null; gardeEX(); } }
const exEnCours=()=>!!EX&&!EX.rendu;
const nbRep=ep=>ep.qs.filter((q,i)=>q.t!=='text'&&ep.answers[i]&&((ep.answers[i].sel||[]).length||String(ep.answers[i].given||'').trim())).length;
const nbQ=ep=>ep.qs.filter(q=>q.t!=='text').length;
const duree=s=>`${Math.floor(Math.max(0,s)/60)}:${String(Math.floor(Math.max(0,s)%60)).padStart(2,'0')}`;

VIEWS.examens=function(){
  const b=S.theo.filter(x=>!x.partiel).reduce((a,x)=>Math.max(a,x.moyenne),0), pr=S.prat.reduce((a,x)=>Math.max(a,x.note||0),0);
  $('#app').innerHTML=`<h1>Examens</h1><p class="lead">Ici, vous êtes évalué. Pour apprendre, passez par les cours ; pour pratiquer, par le simulateur.</p><div class="grid">
  <div class="card"><h3>Examen théorique</h3><p class="muted">Sept épreuves écrites. Passez-en une seule, ou toutes à la suite.</p><dl class="ind"><div><dt>Meilleure moyenne</dt><dd>${S.theo.some(x=>!x.partiel)?num(b,2)+' / 20':'à faire'}</dd></div><div><dt>Admissible</dt><dd>${S.admiss?'oui':'pas encore'}</dd></div></dl><button style="margin-top:12px" onclick="go('theorique')">${exEnCours()?'Reprendre ma copie':'Ouvrir le théorique'}</button></div>
  <div class="card"><h3>Examen pratique d’admission</h3><p class="muted">Préparation, conduite, relation client et facturation, notées sur 20.</p><dl class="ind"><div><dt>Meilleure note</dt><dd>${S.prat.length?num(pr,1)+' / 20':'à faire'}</dd></div><div><dt>Admis</dt><dd>${S.prat.some(x=>x.admis)?'oui':'pas encore'}</dd></div></dl><div class="row" style="margin-top:12px"><button onclick="go('pratique')">Ouvrir la pratique</button><button class="sec" onclick="go('formation-PRAT')">Déroulement et critères</button></div></div></div>`;
};
const cartesEspace=L=>`<div class="grid">${L.map(([r,t,d,i])=>`<div class="card click" onclick="go('${r}')"><h3><a href="#${r}">${t}</a></h3><p class="muted">${d}</p>${i&&i.length?`<dl class="ind">${i.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}</div>`).join('')}</div>`;
/* Quatre outils de la directive, puis les pages qui en dépendent. #simulateur et #metier sont d'anciennes adresses. */
VIEWS.outils=function(){
  const k=kpi(), c=CARTE_STEPS.filter(x=>S.carte[x.id]).length;
  $('#app').innerHTML=`<h1>Outils VTC numériques interactifs</h1><p class="lead">Prenez le volant, faites des courses et gérez votre activité, sans danger.</p><p class="cta"><button onclick="courseGuidee()">Faire la course guidée</button>${VEHICULES.bouton()}</p><p class="small muted">Marques fictives : les voitures portent les emblèmes J3DS et Velocity VTC Coopt, deux marques inventées pour le jeu. Sinon, une partie d’entre elles portent le nom de leur vrai modèle.</p>${cartesEspace([['carte','Carte pro','Les démarches, de la visite médicale à la vignette.',[['Étapes faites',c+' / '+CARTE_STEPS.length]]],['chauffeur','Courses','Acceptez une demande, conduisez le client, éditez la note.',[['Courses faites',k.nb],['Points de permis',S.points+' / 12']]],['gestion','Gestion','Chiffre d’affaires, marge, résultat et trésorerie de vos courses.',[['CA HT',eur(k.caHT)],['Résultat avant impôt',eur(k.net)]]],['conduite','Conduite','Course guidée, conduite libre et exposition des panneaux.']])}<h2>Pour aller plus loin</h2>${cartesEspace([['calculs','Calculs','Neuf ateliers et huit calculateurs : prix, marge, trésorerie.'],['passagers','Passagers','Des situations difficiles avec un client, au volant ou en texte.'],['planete','Planète','Choisissez un lieu sur le globe et conduisez dans son paysage.']])}`;
};
VIEWS.simulateur=VIEWS.metier=VIEWS.outils;
VIEWS.theorique=function(arg){
  if(arg==='bilan') return bilanView();
  const meill=id=>S.theo.reduce((m,x)=>x.notes&&x.notes[id]!=null?Math.max(m,x.notes[id]):m,-1);
  $('#app').innerHTML=`<h1>Examen théorique</h1>
  ${exEnCours()?`<div class="card enc"><h3>Copie en cours</h3><p>${EX.only?'Épreuve '+EX.only+' : '+esc(EX.eps[0].e.nom):EX.eps.filter(p=>p.fini).length+' épreuve(s) validée(s) sur '+EX.eps.length}</p><div class="row"><button id="repr">Reprendre</button><button class="sec" id="aband">Abandonner cette copie</button></div></div>`:''}
  <div class="card"><label class="row small"><input type="checkbox" id="fast"> Mode entraînement : durées divisées par 3</label></div>
  <h2>Une seule épreuve</h2><p class="muted">Vous rendez votre copie et recevez votre note tout de suite.</p>
  <div class="lfs">${EPS.map(e=>`<div class="lf ep"><small>Épreuve ${e.id}</small><span>${esc(e.nom)}<i>${e.nQCM} QCM${e.nQRC?' et '+e.nQRC+' réponses courtes':''} · ${e.duree} min · coef. ${e.coef} · éliminatoire sous ${e.elim}/20${meill(e.id)>=0?' · meilleure note '+num(meill(e.id),2)+'/20':''}</i></span><button data-ep="${e.id}">Passer</button></div>`).join('')}</div>
  <h2>Toutes les épreuves</h2><div class="card"><p>Les sept épreuves à la suite, environ 3 h 50. Vous validez chaque épreuve ; à la fin, vous rendez toutes les copies et recevez toutes vos notes.</p><p class="small muted">Admissible à partir de 10/20 de moyenne (total des coefficients : 17), sans note éliminatoire.</p><button id="tout">Passer toutes les épreuves</button></div>
  ${S.theo.length?`<h2>Mes notes</h2><div class="tblwrap"><table class="tbl"><tr><th>Date</th><th>Copie</th><th>Note</th><th>Résultat</th></tr>${S.theo.slice().reverse().map(x=>`<tr><td>${new Date(x.date).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}</td><td>${x.partiel?'Épreuve '+x.partiel:'Toutes les épreuves'}</td><td>${num(x.partiel?x.notes[x.partiel]:x.moyenne,2)}/20</td><td>${x.partiel?(x.notes[x.partiel]>=10?'<span class="tag ok">Validée</span>':'<span class="tag warn">À retravailler</span>'):x.admissible?'<span class="tag ok">Admissible</span>':'<span class="tag ko">Non admissible</span>'}</td></tr>`).join('')}</table></div>`:''}
  ${EX&&EX.rendu?`<button class="sec" onclick="go('theorique-bilan')">Revoir ma dernière copie corrigée</button>`:''}`;
  const lance=id=>{ const f=$('#fast').checked, d=()=>startExam(f,id); exEnCours()?confirmer('Une copie est déjà en cours','La commencer à nouveau efface vos réponses non rendues.','Commencer une nouvelle copie',d):d(); };
  $$('[data-ep]').forEach(b=>b.onclick=()=>lance(b.dataset.ep)); $('#tout').onclick=()=>lance();
  if(exEnCours()){ $('#repr').onclick=reprendre; $('#aband').onclick=()=>confirmer('Abandonner cette copie ?','Vos réponses non rendues seront effacées. Vos notes déjà reçues restent.','Abandonner',()=>{ EX=null; gardeEX(); route(); }); }
};
function reprendre(){ EX.eps[EX.cur]?renderEpreuve():recapExam(); window.scrollTo(0,0); }
function startExam(fast,only){
  const eps=(only?EPS.filter(e=>e.id===only):EPS).map(e=>{
    let qs;
    if(e.id==='D'){ const t=pick(QB.D); qs=[{t:'text',titre:t.titre,texte:t.texte}].concat(t.qs.map(q=>Object.assign({},q))); }
    else { const b=QB[e.id]; qs=shuffle(b.filter(q=>q.t==='q')).slice(0,e.nQCM).concat(shuffle(b.filter(q=>q.t==='r')).slice(0,e.nQRC)).map(q=>Object.assign({},q)); }
    let k=0; qs.forEach(q=>{ if(q.t!=='text') q.num=++k; });
    return {e,qs,time:e.duree*60/(fast?3:1),answers:{},override:{},fini:false};
  });
  EX={eps,cur:0,fast:!!fast,only:only||null,start:Date.now(),rendu:false}; gardeEX(); renderEpreuve(); window.scrollTo(0,0);
}
function renderEpreuve(){
  stopExamTimer(); const ep=EX.eps[EX.cur], e=ep.e, seule=!!EX.only, fin=EX.cur===EX.eps.length-1, lib=seule?'Rendre ma copie':'Valider cette épreuve';
  $('#app').innerHTML=`<div class="exbar"><div><b>Épreuve ${e.id}</b> <span class="muted small">${seule?'':(EX.cur+1)+' sur '+EX.eps.length+' · '}${esc(e.nom)}</span></div><div class="timer" id="tm"></div><button id="rendre">${lib}</button></div>
  <p class="small muted">QCM : ${e.ptQCM} point${e.ptQCM>1?'s':''} si la réponse est complète et exacte${e.nQRC?' ; réponse courte : '+e.ptQRC+' points':''}. Note sur 20, éliminatoire sous ${e.elim}. Vos réponses sont gardées si vous quittez la page.</p>
  <div id="eq">${ep.qs.map((q,i)=>qHTML(q,i,'ex')).join('')}</div><p id="cpt" class="small"></p><button id="rendre2">${lib}</button>`;
  drawSignCanvases($('#eq')); bindOptToggles($('#eq'));
  ep.qs.forEach((q,i)=>{ const a=ep.answers[i], el=$(`#eq .q[data-i="${i}"]`); if(!a||!el) return; (a.sel||[]).forEach(k=>{ const c=el.querySelectorAll('input')[k]; if(c){ c.checked=true; c.closest('.opt').classList.add('sel'); } }); if(q.t==='r') el.querySelector('.qrc').value=a.given||''; });
  const lit=()=>{ ep.qs.forEach((q,i)=>{ if(q.t==='text') return; const el=$(`#eq .q[data-i="${i}"]`); if(!el) return; ep.answers[i]=gradeQ(q,el); if(q.t==='q') ep.answers[i].sel=[...el.querySelectorAll('input:checked')].map(x=>+x.value); }); $('#cpt').textContent=`${nbRep(ep)} réponse(s) sur ${nbQ(ep)}`; };
  lit(); $('#eq').addEventListener('change',()=>{ lit(); gardeEX(); }); $('#eq').addEventListener('input',lit);
  const clore=temps=>{ if(ep.fini||exTimer==null) return; lit(); ep.fini=true; stopExamTimer(); EX.cur++; gardeEX(); if(seule) return rendreCopies(temps); if(EX.eps[EX.cur]){ renderEpreuve(); if(temps) informer('Temps écoulé','L’épreuve '+e.id+' a été validée avec vos réponses. La suivante commence.'); } else { recapExam(); if(temps) informer('Temps écoulé','L’épreuve '+e.id+' a été validée avec vos réponses.'); } window.scrollTo(0,0); };
  const demande=()=>{ lit(); const v=nbQ(ep)-nbRep(ep), m=v?`Il reste ${v} question(s) sans réponse.`:'Vous avez répondu à toutes les questions.'; confirmer(seule?'Rendre votre copie ?':`Valider l’épreuve ${e.id} ?`,m+(seule?' Votre note s’affiche juste après.':fin?' C’est la dernière : vous pourrez ensuite rendre toutes les copies.':' Vous ne pourrez plus la modifier.'),lib,()=>clore(false)); };
  $('#rendre').onclick=$('#rendre2').onclick=demande;
  const aff=()=>{ const el=$('#tm'); if(!el) return stopExamTimer(); el.textContent=duree(ep.time); el.classList.toggle('low',ep.time<120); };
  let n=0; exTimer=setInterval(()=>{ ep.time--; aff(); if(exTimer&&++n%5===0) gardeEX(); if(exTimer&&ep.time<=0) clore(true); },1000); aff();
}
function recapExam(){ // toutes les épreuves validées : dernière étape avant les notes
  stopExamTimer(); $('#app').innerHTML=`<h1>Toutes les épreuves sont validées</h1><p class="lead">Rendez vos copies pour recevoir vos ${EX.eps.length} notes et votre moyenne.</p><div class="lfs">${EX.eps.map(ep=>`<div class="lf"><small>Épreuve ${ep.e.id}</small><span>${esc(ep.e.nom)}</span><b>${nbRep(ep)} / ${nbQ(ep)} réponses</b></div>`).join('')}</div><button id="toutrendre" style="margin-top:16px">Rendre toutes les copies</button>`; $('#toutrendre').onclick=()=>rendreCopies(false);
}
function noteOf(ep){ const e=ep.e; let n=0; ep.qs.forEach((q,i)=>{ if(q.t==='text') return; const a=ep.answers[i]; const ok=ep.override[i]!=null?ep.override[i]:(a&&a.ok); if(ok) n+= q.t==='q'?e.ptQCM:e.ptQRC; }); return Math.min(20,n); }
function computeResult(){
  const notes={}; let sum=0,coef=0,elim=[];
  EX.eps.forEach(ep=>{ const n=noteOf(ep); notes[ep.e.id]=n; sum+=n*ep.e.coef; coef+=ep.e.coef; if(n<ep.e.elim) elim.push(ep.e.id); });
  const moy=Math.round(sum/coef*100)/100;
  return {notes,moyenne:moy,elim,admissible:!EX.only && moy>=10 && !elim.length};
}
function rendreCopies(temps){
  if(EX.rendu) return; const r=computeResult(); EX.rendu=true; EX.date=Date.now(); EX.temps=!!temps;
  S.theo.push({date:EX.date,notes:r.notes,moyenne:r.moyenne,elim:r.elim,admissible:r.admissible,partiel:EX.only||null});
  if(r.admissible && !S.admiss) S.admiss={date:Date.now(),tentatives:0};
  gardeEX(); save(); go('theorique-bilan');
}
function bilanView(){
  if(!EX||!EX.rendu){ $('#app').innerHTML=`<h1>Aucune copie rendue</h1><p>${exEnCours()?'Votre copie est encore en cours.':'Passez une épreuve pour recevoir une note.'}</p><button onclick="go('theorique')">Aller au théorique</button>`; return; }
  const r=computeResult(), e1=EX.eps[0].e, n1=r.notes[e1.id];
  $('#app').innerHTML=`<h1>${EX.only?'Votre note':'Vos notes'}</h1>${EX.temps?'<p class="note">Temps écoulé : la copie a été rendue avec les réponses déjà données.</p>':''}
  ${EX.only?`<div class="verdict ${n1>=10?'ok':'ko'}" id="note"><div class="big">${num(n1,2)} / 20</div><div>Épreuve ${e1.id} : ${esc(e1.nom)}</div><p>${n1<e1.elim?'Note éliminatoire : il faut au moins '+e1.elim+'/20.':n1>=10?'Épreuve validée.':'Au-dessus de la note éliminatoire, mais sous la moyenne.'}</p><div class="row" style="justify-content:center"><button onclick="go('theorique')">Passer une autre épreuve</button><button class="sec" onclick="go('formation-${e1.id}')">Revoir ce module</button></div></div>`
  :`<div class="verdict ${r.admissible?'ok':'ko'}" id="note"><div class="big">${num(r.moyenne,2)} / 20</div><div><b>${r.admissible?'Admissible':'Non admissible'}</b>${r.elim.length?' · note éliminatoire en '+r.elim.join(', '):''}</div>${r.admissible?'<p>Vous pouvez vous présenter à l’épreuve pratique d’admission (3 tentatives en un an).</p><button onclick="go(\'pratique\')">Aller à l’examen pratique</button>':'<p>Revoyez les modules concernés, puis représentez-vous.</p><button onclick="go(\'formation\')">Revenir à la formation</button>'}</div>`}
  <div class="tblwrap"><table class="tbl"><tr><th>Épreuve</th><th>Note /20</th><th>Coef.</th><th>Statut</th></tr>${EX.eps.map(ep=>{ const n=r.notes[ep.e.id]; return `<tr><td><b>${ep.e.id}</b> ${esc(ep.e.nom)}</td><td>${num(n,2)}</td><td>${ep.e.coef}</td><td>${n<ep.e.elim?'<span class="tag ko">Éliminatoire</span>':n>=10?'<span class="tag ok">Validée</span>':'<span class="tag warn">Insuffisante</span>'}</td></tr>`; }).join('')}</table></div>
  <h2>Copie corrigée</h2><p class="small muted">Les réponses courtes sont corrigées par mots-clés. Si la vôtre est juste mais formulée autrement, cochez « Compter juste » : la note est recalculée.</p>
  ${EX.eps.map((ep,ei)=>`<details class="lesson" ${EX.only?'open':''}><summary><span>Épreuve ${ep.e.id} : ${num(r.notes[ep.e.id],2)}/20</span></summary><div class="body">${ep.qs.map((q,i)=>{ if(q.t==='text') return ''; const a=ep.answers[i]||{}; const ok=ep.override[i]!=null?ep.override[i]:a.ok;
    return `<div class="q"><div class="qt">${q.num}. ${esc(q.q)} <span class="tag ${ok?'ok':'ko'}">${ok?'Juste':'Faux'}</span></div>${q.t==='q'?q.o.map((o,j)=>`<div class="opt ${q.a.includes(j)?'good':(a.sel||[]).includes(j)?'bad':''}">${(a.sel||[]).includes(j)?'☑':'☐'} ${esc(o)}</div>`).join(''):`<p class="small">Votre réponse : <i>${esc(a.given||'aucune')}</i><br>Réponse attendue : <b>${esc(q.r)}</b></p><label class="row small"><input type="checkbox" data-ov="${ei}:${i}" ${ep.override[i]?'checked':''}> Compter juste</label>`}${q.ex?`<p class="small muted">${esc(q.ex)}</p>`:''}</div>`; }).join('')}</div></details>`).join('')}`;
  $$('#app input[data-ov]').forEach(cb=>cb.onchange=()=>{ const [ei,i]=cb.dataset.ov.split(':').map(Number); EX.eps[ei].override[i]=cb.checked?true:null; const z=computeResult(), x=S.theo.find(t=>t.date===EX.date); if(x){ Object.assign(x,{notes:z.notes,moyenne:z.moyenne,elim:z.elim,admissible:z.admissible}); if(z.admissible&&!S.admiss) S.admiss={date:Date.now(),tentatives:0}; } gardeEX(); save(); const y=scrollY; bilanView(); $$('#app details')[ei].open=true; window.scrollTo(0,y); });
}
