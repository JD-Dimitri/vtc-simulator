/* Parcours VTC : 46 fiches, trois étapes « Compris » par fiche, exercice séparé, notes, révisions, cartes mémoire. */
const GROUPES={
 A:{n:'T3P',t:'Transport public particulier de personnes',d:'Qui peut transporter des clients, avec quels titres et quels contrôles.',ep:[['A','Épreuve : réglementation T3P']]},
 B:{n:'VTC',t:'Réglementation VTC',d:'Véhicule, réservation, tarif, registre et carte professionnelle.',ep:[['G','Épreuve : réglementation VTC']]},
 C:{n:'Route',t:'Sécurité routière',d:'Code, conduite souple, entretien, accident, sanctions et tests de panneaux.',ep:[['C','Épreuve : sécurité routière'],['CODE','Panneaux et règles']]},
 D:{n:'Gestion',t:'Gestion',d:'Charges, coût de revient, seuil, amortissement, TVA, marge et prix de vente.',ep:[['B','Épreuve : gestion'],['CALC','Exercices chiffrés']]}};
const ETAPES_FICHE=['Comprendre','Raisonner','Appliquer'];
const fiche=id=>FICHES.find(l=>l.id===id);
const fichesDe=g=>FICHES.filter(l=>l.group===g);
const nomFiche=l=>GROUPES[l.group].n+' '+(fichesDe(l.group).indexOf(l)+1);
function etatFiches(){ const f=S.fi=S.fi||{}; ['vu','ok','ans','notes','rev'].forEach(k=>{ f[k]=f[k]||{}; }); return f; }
function nbFiche(k,l){ return Object.keys(etatFiches()[k][l.id]||{}).length; }
function comptesFiches(L){ const n=k=>L.reduce((s,l)=>s+nbFiche(k,l),0), f=etatFiches(); const rep=L.filter(l=>f.ans[l.id]!=null); return {tot:L.length*3,vu:n('vu'),ok:n('ok'),rep:rep.length,just:rep.filter(l=>f.ans[l.id]===l.answer).length,n:L.length}; }
function indicFiches(L){ const c=comptesFiches(L); return `<div class="pbar" role="progressbar" aria-label="Compréhension déclarée" aria-valuemin="0" aria-valuemax="${c.tot}" aria-valuenow="${c.ok}"><i style="width:${c.ok/c.tot*100}%"></i></div><dl class="ind"><div><dt>Parcouru</dt><dd>${c.vu} / ${c.tot}</dd></div><div><dt>Compris</dt><dd>${c.ok} / ${c.tot}</dd></div><div><dt>Exercices justes</dt><dd>${c.just} / ${c.n}</dd></div></dl>`; }
function etiquette(l){ const f=etatFiches(); return nbFiche('ok',l)===3?['ok','Compris']:f.rev[l.id]?['warn','À revoir']:nbFiche('vu',l)?['','En cours']:['','À découvrir']; }
function ligneFiche(l){ const e=etiquette(l), a=etatFiches().ans[l.id]; return `<a class="lf" href="#fiche-${l.id}"><small>${nomFiche(l)}</small><span>${esc(l.title)}<i>${a==null?'Exercice à faire':a===l.answer?'Exercice juste':'Exercice à reprendre'}</i></span><b class="tag ${e[0]}">${e[1]}</b></a>`; }
function aRevoir(){ const f=etatFiches(); return FICHES.filter(l=>f.rev[l.id]||(f.ans[l.id]!=null&&f.ans[l.id]!==l.answer)); }

function blocParcours(){
  const f=etatFiches(), d=fiche(f.last)||FICHES[0];
  return `<h2>Parcours VTC</h2><p class="muted">${FICHES.length} fiches reliées par une même histoire : Christophe Delmas, chauffeur fictif, et sa berline hybride. Chaque fiche se lit en trois étapes.</p>
  <div class="card"><div class="row" style="justify-content:space-between"><b>Compréhension du parcours</b><button onclick="go('fiche-${d.id}')">${f.last?'Reprendre':'Commencer'} : ${nomFiche(d)}</button></div>${indicFiches(FICHES)}</div>
  <div class="grid gp">${Object.keys(GROUPES).map(g=>`<div class="card click" onclick="go('parcours-${g}')"><h3><a href="#parcours-${g}">${GROUPES[g].t}</a></h3><p class="small muted">${GROUPES[g].d}</p><p class="small"><b>${fichesDe(g).length} fiches</b></p>${indicFiches(fichesDe(g))}</div>`).join('')}</div>
  <div class="row outils"><button class="sec" onclick="go('calculs')">Ateliers de calcul</button><button class="sec" onclick="go('panneaux')">Tests de panneaux</button><button class="sec" onclick="go('cartes')">Cartes mémoire</button><button class="sec" onclick="go('revisions')">Mes révisions (${aRevoir().length+panErreurs().length})</button></div>
  <div class="card"><label for="chf">Chercher une notion dans les fiches</label><input id="chf" type="search" placeholder="Exemple : amortissement, registre, constat" autocomplete="off"><div id="rchf" class="lfs" aria-live="polite"></div></div>`;
}
function brancherRecherche(){ const i=$('#chf'); if(!i) return; i.oninput=()=>{ const q=norm(i.value.trim()); if(q.length<2){ $('#rchf').innerHTML=''; return; } const L=FICHES.filter(l=>norm([l.title,l.idea,l.body,l.example,l.trap].join(' ')).includes(q)); $('#rchf').innerHTML=L.length?L.slice(0,12).map(ligneFiche).join(''):'<p class="muted small">Aucune fiche ne contient ce mot. Essayez un terme plus court.</p>'; }; }

VIEWS.parcours=function(g){
  if(!GROUPES[g]) return go('formation'); const G=GROUPES[g], plan=(window.PRIVE&&PRIVE.plan||{})[g];
  $('#app').innerHTML=`<p><a href="#formation">← Cours</a></p><h1>${G.t}</h1><p class="lead">${G.d}</p><div class="card">${indicFiches(fichesDe(g))}</div>
  ${g==='C'?`<div class="card" style="margin-top:14px"><h3>Tests de panneaux</h3><p class="muted">Reconnaître le panneau, puis décider quoi faire au volant.</p>${indicPanneaux()}<div class="row" style="margin-top:12px"><button onclick="go('panneaux-entrainement')">S’entraîner</button><button class="sec" onclick="go('panneaux-situations')">Situations de conduite</button><button class="sec" onclick="go('panneaux-examen')">Examen blanc</button></div></div>`:''}
  <h2>Les fiches</h2><div class="lfs">${fichesDe(g).map(ligneFiche).join('')}</div>
  <div class="row outils">${G.ep.map(([m,t])=>`<button class="sec" onclick="go('formation-${m}')">${t}</button>`).join('')}</div>
  ${plan?`<details class="lesson"><summary><span>Sommaire du cours suivi</span></summary><div class="body"><ul>${plan.map(([t,ids])=>`<li>${esc(t)} : ${ids.map(i=>`<a href="#fiche-${i}">${nomFiche(fiche(i))}</a>`).join(', ')}</li>`).join('')}</ul></div></details>`:''}`;
};

const SCHEMA_MARGE=`<div class="flux"><div class="fx-e on"><small>Coût de revient</small><b>40 €</b></div><span class="fx-f" aria-hidden="true"></span><div class="fx-e on"><small>+ marge</small><b>10 €</b></div><span class="fx-f" aria-hidden="true"></span><div class="fx-e on"><small>= prix HT</small><b>50 €</b></div><span class="fx-f" aria-hidden="true"></span><div class="fx-e on"><small>+ TVA</small><b>5 €</b></div><span class="fx-f" aria-hidden="true"></span><div class="fx-e on"><small>= prix client TTC</small><b>55 €</b></div></div><p class="small muted">Exemple fictif : coût 40 €, taux de marge sur coût 25 %, TVA 10 %. Même marge, deux pourcentages : 10 ÷ 40 = 25 % du coût, 10 ÷ 50 = 20 % du prix.</p>`;
let animFiche=null;
VIEWS.fiche=function(id){
  const l=fiche(id); if(!l) return go('formation'); clearInterval(animFiche); const f=etatFiches(); f.last=id; save();
  const i=FICHES.indexOf(l), G=GROUPES[l.group], L=fichesDe(l.group), ok=f.ok[id]||{}, vu=f.vu[id]||{}, arch=(window.PRIVE&&PRIVE.archives||{})[id];
  const corps=[
   `<p>${esc(l.body)}</p>${l.update?`<p class="note"><b>Repère vérifié le 23/12/2026.</b> ${esc(l.update)}</p>`:''}${l.status==='partiel'?'<p class="note"><b>Fiche incomplète.</b> Le détail du cours n’a pas été retrouvé : complétez avec votre formation avant l’examen.</p>':''}${arch?`<details><summary>Extrait de l’ancien support (usage personnel)</summary><p class="small muted">Texte de septembre 2026, non revérifié. Il ne remplace pas les règles actuelles.</p><pre class="archive">${esc(arch)}</pre></details>`:''}`,
   `<div class="flux" id="flux">${l.steps.map((s,k)=>`<div class="fx-e" data-k="${k}"><small>${k+1}</small>${esc(s)}</div>`).join('<span class="fx-f" aria-hidden="true"></span>')}</div><div class="row"><button class="sec" data-fx="-1">← Reculer</button><button data-fx="1">Avancer →</button><button class="sec" data-fx="play">Animer</button></div><p id="fxt" class="small muted" aria-live="polite">Avancez pour voir comment chaque étape mène à la suivante.</p><p class="fx"><b>À retenir :</b> ${esc(l.idea)}</p>${id==='D17'?SCHEMA_MARGE:''}`,
   `<div class="calc"><b>Avec Christophe (exemple fictif)</b><p>${esc(l.example)}</p></div><p class="note"><b>L’erreur fréquente :</b> ${esc(l.trap)}</p>${l.lab?ATELIERS.html(l.lab):''}`];
  $('#app').innerHTML=`<p><a href="#parcours-${l.group}">← ${G.t}</a></p><p class="kick">${nomFiche(l)} sur ${L.length}${id==='D17'?' · point d’arrêt actuel du cours':''}</p><h1>${esc(l.title)}</h1><p class="lead">${esc(l.idea)}</p>
  <div class="card" id="jf" style="margin-bottom:14px"></div>
  ${corps.map((c,k)=>`<details class="lesson" data-et="${k}"><summary><span><small>Étape ${k+1} sur 3</small>${ETAPES_FICHE[k]}</span><span class="tag ${ok[k]?'ok':''}">${ok[k]?'Compris':vu[k]?'Parcouru':'À découvrir'}</span></summary><div class="body">${c}<p><label class="row small"><input type="checkbox" data-ok="${k}" ${ok[k]?'checked':''}> <b>Compris</b> : je saurais l’expliquer</label></p></div></details>`).join('')}
  <h2>Exercice</h2><form class="q" id="exo"><div class="qt">${esc(l.q)}</div>${l.options.map((o,k)=>`<label class="opt"><input type="radio" name="ex" value="${k}" ${f.ans[id]===k?'checked':''}> <span>${esc(o)}</span></label>`).join('')}<div class="row"><button type="submit">Vérifier ma réponse</button></div><div id="exr" aria-live="polite"></div></form>
  <h2>Mes notes</h2><div class="card"><label for="nt">Avec mes mots, mon exemple, ma question</label><textarea id="nt" rows="4" maxlength="20000">${esc(f.notes[id]||'')}</textarea><p class="small"><label class="row"><input type="checkbox" id="rv" ${f.rev[id]?'checked':''}> Remettre cette fiche dans mes révisions</label></p></div>
  <div class="row pages"><button class="sec" ${i?'':'disabled'} onclick="go('fiche-${(FICHES[i-1]||l).id}')">← Précédente</button><button onclick="go('${FICHES[i+1]?'fiche-'+FICHES[i+1].id:'formation'}')">${FICHES[i+1]?'Suivante →':'Retour aux cours'}</button></div>`;
  const jauge=()=>{ $('#jf').innerHTML='<b>Compréhension de la fiche</b>'+indicFiches([l]); renderGauge(); }; jauge();
  $$('#app details[data-et]').forEach(d=>d.ontoggle=()=>{ if(!d.open) return; const k=d.dataset.et; f.vu[id]=f.vu[id]||{}; if(!f.vu[id][k]){ f.vu[id][k]=1; save(); jauge(); } const t=d.querySelector(':scope>summary .tag'); if(!t.classList.contains('ok')) t.textContent='Parcouru'; });
  $$('#app [data-ok]').forEach(c=>c.onchange=()=>{ const k=c.dataset.ok; f.ok[id]=f.ok[id]||{}; if(c.checked) f.ok[id][k]=1; else delete f.ok[id][k]; save(); jauge(); const t=c.closest('.lesson').querySelector('summary .tag'); t.className='tag '+(c.checked?'ok':''); t.textContent=c.checked?'Compris':'Parcouru'; });
  let k=-1; const peint=()=>{ $$('#flux .fx-e').forEach((e,n)=>{ e.classList.toggle('on',n<=k); e.classList.toggle('ici',n===k); }); $('#fxt').textContent=k<0?'Avancez pour voir comment chaque étape mène à la suivante.':`Étape ${k+1} sur ${l.steps.length} : ${l.steps[k]}.`+(k===l.steps.length-1?' Redites maintenant tout l’enchaînement avec vos mots.':''); };
  $$('#app [data-fx]').forEach(b=>b.onclick=()=>{ clearInterval(animFiche); if(b.dataset.fx==='play'){ k=-1; peint(); animFiche=setInterval(()=>{ if(!$('#flux')){ clearInterval(animFiche); return; } k++; peint(); if(k>=l.steps.length-1) clearInterval(animFiche); },1300); } else { k=Math.max(-1,Math.min(l.steps.length-1,k+ +b.dataset.fx)); peint(); } });
  const corrige=()=>{ const a=f.ans[id]; if(a==null) return; const juste=a===l.answer; $$('#exo .opt').forEach((o,n)=>{ o.classList.toggle('good',n===l.answer); o.classList.toggle('bad',n===a&&!juste); }); $('#exr').innerHTML=`<p><span class="tag ${juste?'ok':'ko'}">${juste?'Juste':'À reprendre'}</span> ${juste?'':`Vous avez répondu « ${esc(l.options[a])} ». La réponse est « ${esc(l.options[l.answer])} ». `}${esc(l.why)}</p>${juste?'<p class="small muted">Une bonne réponse ne coche pas « Compris » : à vous de juger si vous sauriez l’expliquer.</p>':'<p class="small muted">Relisez l’étape 2, puis réessayez. La fiche reste dans vos révisions en attendant.</p>'}`; };
  $('#exo').onsubmit=e=>{ e.preventDefault(); const c=$('#exo input:checked'); if(!c){ $('#exr').innerHTML='<p>Choisissez une réponse avant de vérifier.</p>'; return; } f.ans[id]=+c.value; save(); jauge(); corrige(); }; corrige();
  $('#nt').oninput=e=>{ if(e.target.value) f.notes[id]=e.target.value; else delete f.notes[id]; save(); }; $('#rv').onchange=e=>{ if(e.target.checked) f.rev[id]=1; else delete f.rev[id]; save(); };
  if(l.lab) ATELIERS.brancher(l.lab); $('#app details[data-et="0"]').open=true;
};

let carteN=0, carteVue=false;
VIEWS.cartes=function(){
  const l=FICHES[carteN];
  $('#app').innerHTML=`<p><a href="#formation">← Cours</a></p><h1>Cartes mémoire</h1><p class="lead">Répondez à voix haute avant de retourner la carte.</p><button class="memo" id="memo" aria-live="polite"><small>${nomFiche(l)} · carte ${carteN+1} sur ${FICHES.length}</small><strong>${esc(l.title)}</strong><span>${carteVue?esc(l.idea):'Quel est le principe essentiel ?'}</span></button>
  <div class="row"><button class="sec" id="cp">← Précédente</button><button id="cr">${carteVue?'Masquer la réponse':'Retourner la carte'}</button><button class="sec" id="cs">Suivante →</button><a href="#fiche-${l.id}">Ouvrir la fiche</a></div>`;
  const va=(d,v)=>{ carteN=(carteN+d+FICHES.length)%FICHES.length; carteVue=v; VIEWS.cartes(); }; $('#cp').onclick=()=>va(-1,false); $('#cs').onclick=()=>va(1,false); $('#cr').onclick=$('#memo').onclick=()=>va(0,!carteVue);
};
VIEWS.revisions=function(){
  const L=aRevoir(), P=panErreurs();
  $('#app').innerHTML=`<p><a href="#formation">← Cours</a></p><h1>Mes révisions</h1><p class="lead">Les exercices à reprendre et les fiches que vous avez mises de côté.</p><h2>Fiches (${L.length})</h2>${L.length?`<div class="lfs">${L.map(ligneFiche).join('')}</div>`:'<p class="muted">Aucune fiche à revoir pour l’instant.</p>'}<h2>Panneaux (${P.length})</h2>${P.length?`<p>${P.length} panneau(x) à consolider.</p><button onclick="go('panneaux-revision')">Réviser ces panneaux</button>`:'<p class="muted">Aucun panneau à revoir pour l’instant.</p>'}`;
};

/* Reprise de la sauvegarde du guide autonome (« progression-vtc-….json »). */
function importerGuide(j){
  const g=j&&j.schema===1&&j.states?j:j&&[j.state,j.progress,j.progression,j.data].find(x=>x&&x.states); if(!g) return false; const f=etatFiches(); let n=0;
  FICHES.forEach(l=>{ const s=(g.states||{})[l.id], a=(g.answers||{})[l.id], t=(g.notes||{})[l.id]; if(s==='done'){ f.ok[l.id]={0:1,1:1,2:1}; f.vu[l.id]={0:1,1:1,2:1}; } if(s==='learning') f.vu[l.id]=Object.assign({0:1},f.vu[l.id]); if(s==='review') f.rev[l.id]=1; if(Number.isInteger(a)&&a>=0&&a<l.options.length) f.ans[l.id]=a; if(typeof t==='string'&&t&&!f.notes[l.id]) f.notes[l.id]=t.slice(0,20000); if(s||a!=null||t) n++; });
  if(fiche(g.last)) f.last=g.last; return n+1;
}

VIEWS.limites=function(){
  const T=(h,L)=>`<h2>${h}</h2><div class="card"><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul></div>`;
  $('#app').innerHTML=`<h1>Sources et limites</h1><p class="lead">Ce que le simulateur reproduit, ce qu’il simplifie, et ce qu’il ne fait pas.</p>
  ${T('Simulé et relié entre les écrans',['Vitesse, accélération, freinage, direction, pente et sélecteur P, R, D, B.','Limitations, panneaux, feux, stop, cédez le passage, priorité à droite, piétons et autres véhicules.','Clignotants, feux de croisement, klaxon et ceinture, avec leurs conséquences sur les observations de conduite.','Batterie, récupération au freinage et carburant. Les litres calculés pendant la course deviennent la dépense enregistrée en gestion.','Prix, commission, amendes, points de permis et temps de course, repris dans la gestion.'])}
  ${T('Simplifié',['L’adhérence sous la pluie est moins détaillée que dans la réalité ; la neige change le décor et la signalisation, pas la tenue de route.','Les autres conducteurs suivent la voie et les priorités, sans erreurs humaines ni deux-roues.','Les contrôles routiers et les réactions des clients comportent une part de hasard.','L’itinéraire suit une seule route : on ne choisit pas une autre rue à une intersection.','La note du client et la grille d’examen sont des estimations d’entraînement.','Les charges fixes sont réparties par jour ; l’impôt sur le revenu et la CFE ne sont pas calculés.'])}
  ${T('Non simulé',['Stationnement et créneaux, demi-tour, circulation dans un rond-point.','Frein de stationnement séparé, essuie-glaces, feux de route, antibrouillards, régulateur et limiteur de vitesse.','Pression des pneus, pannes, voyants d’alerte et recharge sur borne.','Sirènes, dépannage et constat après collision.','Pictogrammes du tableau de bord : dessinés d’après les symboles usuels, pas encore contrôlés sur la norme ISO 2575.'])}
  ${T('Panneaux',[SIGNS.list.length+' panneaux et signaux redessinés pour l’application, comparés un par un à des modèles officiels le 23/12/2026. Ce sont des dessins pédagogiques : proportions et polices simplifiées.','Les 572 images de l’ancien module ne sont pas reprises : leur droit de redistribution n’est pas établi.','Sur la route, seuls les panneaux compatibles avec le décor sont placés. Le parcours « tous les panneaux » est une exposition : ils n’y commandent rien.'])}
  ${T('Données fictives',['Christophe Delmas, CD Mobilité, les clients, les villes, les tarifs et les charges sont inventés. Aucun revenu n’est promis.','La berline hybride ne reproduit aucun modèle réel.'])}
  ${T('Sources officielles consultées',['<a href="https://entreprendre.service-public.gouv.fr/vosdroits/F31027" rel="noopener" target="_blank">Devenir chauffeur de VTC</a> : fiche vérifiée par l’administration le 12/08/2026, consultée le 23/12/2026.','<a href="https://www.impots.gouv.fr/professionnel/imposition-des-resultats" rel="noopener" target="_blank">Imposition des résultats</a>.','<a href="https://www.securite-routiere.gouv.fr/reglementation-liee-aux-risques/reglementation-de-la-vitesse-au-volant" rel="noopener" target="_blank">Réglementation de la vitesse</a>.','Durées, coefficients et seuils d’examen : d’après l’arrêté du 6 avril 2017 modifié et le règlement CMA France de décembre 2024. À revérifier avant l’inscription.'])}`;
};
