/* Passagers difficiles : scénarios décrits par des données. Ajouter un scénario = ajouter une entrée à PASSAGERS.
   Texte : {forme au féminin|forme au masculin}. Aucune scène de nu n'est affichée : tout passe par le dialogue.
   Un choix : [texte, qualité 2 bon / 1 à améliorer / 0 risqué, explication, suite]. */
const PASSAGERS=[{id:'tenue',t:'Un{e|} passag{ère|er} commence à se dévêtir',
  resume:'Votre {cliente|client} adulte retire ses vêtements à l’arrière. Vous restez professionnel, vous protégez tout le monde, et vous n’oubliez pas la possibilité d’un problème de santé.',
  variantes:{cesse:'S’arrête à la première demande',refuse:'Refuse de s’arrêter',malaise:'Paraît confus{e|}, malaise possible'},
  faits:{cesse:['{Elle|Il} dit avoir trop chaud.','Paroles claires, réponse adaptée à votre demande.'],refuse:['{Elle|Il} continue après une demande claire.','Paroles claires, aucun signe de malaise décrit.'],malaise:['Paroles confuses, sueurs, réponses sans rapport avec la question.','{Elle|Il} ne sait plus où {elle|il} va.']},
  n:{
   debut:{o:'Dans le rétroviseur, vous comprenez que votre {cliente|client} enlève son manteau, puis commence à déboutonner sa chemise.',d:{cesse:'Il fait vraiment trop chaud chez vous. Je me mets à l’aise.',refuse:'Je me mets à l’aise. Regardez donc la route.',malaise:'J’ai chaud… c’est encore loin, la plage ?'},c:[
     ['« {Madame|Monsieur}, je vous demande de rester habillé{e|}. Je peux baisser la température ou ouvrir une vitre. »',2,'Demande claire, polie, avec une solution. Vous gardez les yeux sur la route.',{cesse:'cesse',refuse:'refuse',malaise:'malaise'}],
     ['Ne rien dire et continuer comme si de rien n’était',1,'Se taire laisse la situation durer. Une demande calme, dès le début, est plus simple pour tout le monde.','insiste'],
     ['Plaisanter sur la situation',0,'Une plaisanterie peut passer pour un encouragement ou une moquerie. La relation reste professionnelle.','insiste'],
     ['Se retourner pour regarder',0,'Vous quittez la route des yeux, et ce regard est déplacé.','insiste']]},
   insiste:{o:'{Elle|Il} continue. Vous devez poser une limite.',c:[
     ['« {Madame|Monsieur}, arrêtez, s’il vous plaît, et remettez vos vêtements. Vous sentez-vous bien ? »',2,'Limite nette, sans humilier. La question sur l’état de santé apporte une information utile.',{cesse:'cesse',refuse:'refuse',malaise:'malaise'}],
     ['Crier et menacer',0,'Le ton monte et vous perdez le contrôle de l’échange, en conduisant.',{cesse:'cesse',refuse:'refuse',malaise:'malaise'}]]},
   cesse:{o:'{Elle|Il} referme sa chemise et remet son manteau sur ses genoux.',dit:'Pardon, je n’ai pas réfléchi.',c:[
     ['« Merci. Je baisse un peu le chauffage. » Puis reprendre la course normalement',2,'Le problème est réglé : inutile d’en rajouter.','fin_cesse'],
     ['Lui faire la leçon jusqu’à l’arrivée',1,'{Elle|Il} a déjà cessé. Insister relance la tension.','fin_cesse'],
     ['Prendre une photo comme preuve',0,'Ne photographiez pas une personne en partie dévêtue. Notez les faits par écrit.','fin_cesse']]},
   refuse:{o:'{Elle|Il} continue malgré votre demande.',dit:'C’est ma course, je fais ce que je veux.',c:[
     ['« Alors je vais m’arrêter dès que je peux le faire en sécurité. »',2,'Vous annoncez ce que vous allez faire, calmement, et vous le faites.','arret'],
     ['Filmer avec le téléphone tout en conduisant',0,'Danger immédiat au volant, et atteinte à l’intimité de la personne. Gardez les mains sur le volant.','arret'],
     ['Passer le bras derrière pour lui remettre son manteau',0,'Ne touchez pas la personne : le geste peut être mal compris, et vous lâchez la route.','arret'],
     ['Finir la course sans rien changer',1,'Vous avez posé une limite : si rien ne suit, elle ne vaut plus rien.','arret']]},
   malaise:{o:'{Elle|Il} transpire, parle lentement et ne répond pas à votre question.',dit:'Il faut que je rentre… on est quel jour ?',c:[
     ['Penser à un malaise : s’arrêter en lieu sûr pour vérifier et appeler les secours',2,'Confusion et sueurs peuvent venir d’un problème de santé. Vous ne posez pas de diagnostic : vous demandez de l’aide.','arret'],
     ['Conclure qu’{elle|il} a bu et accélérer vers la destination',0,'Vous ne pouvez pas le savoir. Un malaise peut ressembler à l’ivresse, et rouler vite retarde les secours.','arret'],
     ['{La|Le} faire descendre au prochain trottoir',0,'Une personne confuse, seule dans la rue, est en danger.','arret']]},
   arret:{but:'Arrêtez-vous en lieu sûr',o:'Ralentissez, serrez à droite, puis : arrêt complet, feux de détresse, sélecteur sur P.',s:{refuse:'arrete',malaise:'secours'}},
   arrete:{o:'La voiture est arrêtée, feux de détresse allumés. {Elle|Il} vous regarde sans se rhabiller.',c:[
     ['Rester à l’avant, lui demander de se rhabiller, expliquer que la course s’arrête ici si {elle|il} refuse, et proposer un lieu fréquenté',2,'Distance, explication, choix laissé à la personne, et sa sécurité prise en compte.','faits'],
     ['Ouvrir sa porte et {la|le} faire sortir de force',0,'Aucun contact physique. Si {elle|il} refuse de descendre, éloignez-vous et demandez de l’aide.','faits'],
     ['Repartir vers une rue déserte pour discuter',0,'S’isoler met les deux personnes en danger. Restez dans un lieu éclairé et fréquenté.','faits']]},
   secours:{o:'La voiture est arrêtée. {Elle|Il} est {consciente|conscient}, mais toujours {confuse|confus}.',c:[
     ['Appeler le 15 ou le 112, donner le lieu exact, rester près d’{elle|lui}, aérer et proposer son manteau',2,'Les secours évaluent, vous protégez. Dans la simulation, aucun appel réel n’est passé.','faits'],
     ['Attendre que ça passe',0,'L’état peut s’aggraver. Un avis médical se demande tout de suite.','faits'],
     ['Lui donner un médicament trouvé dans la boîte à gants',0,'Ne donnez jamais de médicament : seuls les secours peuvent vous guider.','faits']]},
   faits:{o:'La situation est stabilisée. Que gardez-vous comme trace ?',c:[
     ['Noter l’heure, le lieu, les paroles entendues et ce que vous avez fait, puis prévenir la plateforme',2,'Des faits datés, sans jugement, vous protègent et protègent la personne.','fin'],
     ['Raconter l’histoire avec le nom {de la cliente|du client} dans un groupe de chauffeurs',0,'Vous exposez la vie privée d’une personne reconnaissable.','fin'],
     ['Ne rien noter',1,'En cas de réclamation, il ne vous restera que des souvenirs.','fin']]},
   fin_cesse:{fin:1,o:'Tout est rentré dans l’ordre. Conduisez jusqu’à l’hôtel, ou terminez ici.'},
   fin:{fin:1,o:'Situation terminée.'}
  }}];
const PSG_QUAL=['Risqué','À améliorer','Bonne décision'];
const psgTxt=(t,g)=>String(t).replace(/\{([^|{}]*)\|([^{}]*)\}/g,(_,f,m)=>g==='f'?f:m);
const psgVal=(x,v)=>x&&typeof x==='object'&&!Array.isArray(x)?x[v]:x;
/* Une partie : même logique au volant et en version texte. */
function psgPartie(id,v,g){ const sc=PASSAGERS.find(x=>x.id===id),P={id,v,g,k:'debut',log:[],get n(){ return sc.n[P.k]; },get dit(){ return P.n.dit||psgVal(P.n.d,v)||''; },
  choisir(i){ const n=P.n,c=n.c[i]; P.log.push({k:P.k,i,q:c[1]}); const s=psgVal(c[3],v); P.k=s; return c; }, passer(){ P.k=psgVal(P.n.s,v); }}; return P; }
let psgBilan=null;
function psgFinir(P){ if(!P.n.fin) return false; psgBilan={id:P.id,v:P.v,g:P.g,d:new Date().toISOString(),log:P.log,arret:P.arret||null}; S.pas=(S.pas||[]).concat(psgBilan).slice(-20); save(); return true; }
function psgCarte(P,cible,h){ const t=x=>esc(psgTxt(x,P.g)),n=P.n; let r='';
  if(P.retour) r+=`<div class="psr q${P.retour[1]}" role="status"><b>${PSG_QUAL[P.retour[1]]}</b> ${t(P.retour[2])}</div>`;
  r+=`${n.but?`<b class="pst">${t(n.but)}</b>`:''}<p>${t(n.o)}</p>${P.dit?`<p class="psd">« ${t(P.dit)} »</p>`:''}`;
  const L=n.c?(P.ordre=P.ordre&&P.ordre.k===P.k?P.ordre:{k:P.k,o:shuffle(n.c.map((_,i)=>i))}).o:[]; r+=L.map(i=>`<button type="button" class="psc" data-p="${i}">${t(n.c[i][0])}</button>`).join('');
  if(n.but) r+=h.but||''; if(n.fin) r+='<button type="button" class="psf">Terminer et voir le bilan</button>';
  cible.innerHTML=r; cible.scrollTop=0; cible.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ P.retour=P.choisir(+b.dataset.p); h.suite(); }); const f=cible.querySelector('.psf'); if(f) f.onclick=h.fin; }

VIEWS.passagers=function(a){
  if(a==='bilan'&&(psgBilan||(psgBilan=(S.pas||[]).slice(-1)[0]))) return psgPageBilan(psgBilan);
  const sc=PASSAGERS[0],L=S.pas||[];
  $('#app').innerHTML=`<h1>Passagers difficiles</h1><p class="lead">Entraînez-vous à réagir calmement. Aucune image choquante, aucun appel réel : les secours et la plateforme sont fictifs.</p>
  <div class="card"><h2 style="margin-top:0">${psgTxt(sc.t,'f')}</h2><p>${psgTxt(sc.resume,'f')}</p>
  <div class="calcx"><div><label for="psg">Personne</label><select id="psg"><option value="f">Une passagère</option><option value="m">Un passager</option></select></div><div><label for="psv">Réaction</label><select id="psv"><option value="">Surprise</option>${Object.entries(sc.variantes).map(([k,t])=>`<option value="${k}">${psgTxt(t,'f')}</option>`).join('')}</select></div></div>
  <div class="row" style="margin-top:12px"><button id="psv3">Jouer au volant</button><button class="sec" id="pst">Jouer en texte</button></div><p class="small muted">Vous pouvez arrêter à tout moment. Une bonne réponse ne coche jamais « Compris ».</p></div>
  <div class="card" id="psj" hidden aria-live="polite"></div>
  <div class="card"><h2 style="margin-top:0">Dialogues du métier</h2><p>Passagers, passants, conducteurs, police, secours : ${CATALOGUE.length} situations courtes, une réponse à choisir.</p><button class="sec" onclick="go('dialogues')">Ouvrir les dialogues</button></div>
  ${L.length?`<h2>Mes derniers essais</h2><div class="card"><ul>${L.slice(-5).reverse().map(x=>`<li>${new Date(x.d).toLocaleDateString('fr-FR')} : ${psgTxt(sc.variantes[x.v],x.g).toLowerCase()}, ${x.log.filter(y=>y.q===2).length} bonne(s) décision(s) sur ${x.log.length}</li>`).join('')}</ul><p class="small muted">Résultats gardés dans ce navigateur seulement.</p></div>`:''}`;
  const lire=()=>[$('#psv').value||pick(Object.keys(sc.variantes)),$('#psg').value];
  $('#psv3').onclick=()=>psgConduire(sc.id,...lire());
  $('#pst').onclick=()=>{ const P=psgPartie(sc.id,...lire()),z=$('#psj'); z.hidden=false; const dess=()=>{ psgCarte(P,z,{but:'<button type="button" class="psc" id="psa">Je suis arrêté, feux de détresse allumés, sélecteur sur P</button>',suite:dess,fin:()=>{ psgFinir(P); go('passagers-bilan'); }}); { const x=document.createElement('button'); x.type='button'; x.className='croix'; x.setAttribute('aria-label','Fermer'); x.textContent='×'; x.onclick=()=>{ z.hidden=true; }; z.prepend(x); } const b=$('#psa'); if(b) b.onclick=()=>{ P.retour=null; P.passer(); dess(); }; z.scrollIntoView({block:'nearest'}); }; dess(); };
};
function psgPageBilan(b){ const sc=PASSAGERS.find(x=>x.id===b.id),t=x=>esc(psgTxt(x,b.g)),ok=b.log.filter(x=>x.q===2).length;
  $('#app').innerHTML=`<h1 class="phrase">Bilan de la situation</h1><p class="lead">${ok} bonne${ok>1?'s':''} décision${ok>1?'s':''} sur ${b.log.length}. Réaction jouée : ${t(sc.variantes[b.v]).toLowerCase()}.</p>
  <h2>Ce qui était observable</h2><div class="card"><ul>${sc.faits[b.v].map(x=>`<li>${t(x)}</li>`).join('')}</ul></div>
  <h2>Vos décisions</h2>${b.log.map(x=>{ const n=sc.n[x.k],c=n.c[x.i],m=n.c.find(y=>y[1]===2); return `<div class="card psb"><p class="muted">${t(n.o)}</p><p><b>Vous :</b> ${t(c[0])}</p><div class="psr q${c[1]}"><b>${PSG_QUAL[c[1]]}</b> ${t(c[2])}</div>${c[1]<2?`<p><b>Mieux :</b> ${t(m[0])}. ${t(m[2])}</p>`:''}</div>`; }).join('')}
  <h2>À retenir</h2><div class="card"><ul><li>Les yeux sur la route, les mains sur le volant.</li><li>Une demande claire et polie, puis une suite annoncée et tenue.</li><li>Aucun contact physique, aucune photo, aucune vidéo.</li><li>Un malaise reste toujours possible : dans le doute, appelez le 15 ou le 112. Danger ou agression : 17 ou 112. Difficulté à parler ou à entendre : 114, par SMS.</li><li>Des faits notés, jamais de jugement.</li></ul><p class="small muted">Numéros vérifiés sur service-public.gouv.fr (fiche F33954) le 24/12/2026. Conseils pédagogiques, à compléter par les consignes de votre plateforme et de votre assureur.</p></div>
  <div class="row"><button onclick="go('passagers')">Rejouer</button><button class="sec" onclick="go('conduite')">Retour à la conduite</button></div>`; }
/* Au volant : la scène est en pause pendant le choix ; l'arrêt demandé est réellement contrôlé. */
function psgConduire(id,v,g){ const P=psgPartie(id,v,g); let iv=0,st=null,z=null,vu=false,attente=0;
  Drive.start({root:$('#drive'),montee:true,mode:'free',zones:[{env:ENV.VILLE,len:1640,name:'Villebourg'}],seed:20261224,startS:24,signHints:true,weather:'sec',clockStart:15,clientName:g==='f'?'Mme Morel':'M. Morel',depart:'Gare centrale',arrivee:'Hôtel du Parc',scenario:P,
    onEnd:()=>{ clearInterval(iv); if(P.n.fin){ if(!P.sauve) psgFinir(P); go('passagers-bilan'); if(location.hash==='#passagers-bilan') route(); } else { go('passagers'); route(); informer('Situation interrompue','Le scénario n’est pas terminé : rien n’a été enregistré.'); } }});
  const montrer=o=>{ z.hidden=!o; $('#drive').classList.toggle('guide',o); };
  const dess=()=>{ montrer(true); psgCarte(P,z,{but:'<ul class="psl"><li data-l="v">Voiture arrêtée</li><li data-l="w">Feux de détresse</li><li data-l="p">'+(st&&MANUELLE.oui(st)?'Point mort et frein de stationnement':'Sélecteur sur P')+'</li><li data-l="l">Assez loin d’un feu, d’un passage ou d’un carrefour</li></ul>',suite:dess,fin:()=>{ st.paused=false; st.api.endRun(st,'fin'); }}); if(P.n.c){ const r=document.createElement('figure'); r.className='retro'; r.innerHTML='<canvas role="img" aria-label="Rétroviseur intérieur : les passagers"></canvas><figcaption>Rétroviseur intérieur</figcaption>'; z.prepend(r); st.retroCv=r.firstChild; } st.croix(z,()=>$('#drive [data-a=retour]').click()); st.paused=!!P.n.c; z.classList.toggle('choix',!!P.n.c); };
  iv=setInterval(()=>{ const s=Drive.getState(); if(!s||s.opts.scenario!==P){ if(st) clearInterval(iv); return; } st=s;
    if(!z){ z=document.createElement('section'); z.className='p-cons p-pass vis'; z.setAttribute('role','region'); z.setAttribute('aria-label','Situation avec le passager'); z.hidden=true; $('#drive').appendChild(z); toastDebut(s); }
    if(!vu){ if(s.car.s>90){ vu=true; dess(); } return; }
    if(P.n.c&&!s.ended) s.paused=true; // la route attend la décision
    if(P.n.but&&!s.paused){ const c=s.car,pr=HABITACLE.prochaine(s)[0],e={v:Math.abs(c.v)<.3,w:c.blinkState==='W',p:MANUELLE.garee(s)}; e.l=!pr||pr.d>12; Object.keys(e).forEach(k=>{ const q=z.querySelector(`[data-l="${k}"]`); if(q) q.className=e[k]?'ok':''; }); attente=Object.values(e).every(Boolean)?attente+1:0; if(attente>4){ P.arret=true; P.retour=null; P.passer(); dess(); } }
  },200);
  const toastDebut=s=>s.api.toast(s,'Roulez normalement jusqu’à l’hôtel : restez attentif à l’arrière','info');
}
