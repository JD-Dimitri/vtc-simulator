/* VTC SIMULATOR : application du chauffeur, dans son téléphone.
   Elle n'a pas de logique à elle : demandes, prix, course, notes et compte viennent des mêmes fonctions que les pages du simulateur.
   L'état vit ici, hors de la scène 3D : changer de place, de vue ou fermer le téléphone ne l'efface pas.
   Application fictive : elle n'imite aucune plateforme existante. Courses, paiements et clients sont simulés. */
const TEL_COURSES=['Proposition','Acceptation','Approche','Prise en charge','Trajet','Arrivée','Clôture'];
const APPLI=window.APPLI={vue:'courses',pile:[],info:'',derniere:null};
APPLI.va=(v,retour)=>{ if(!retour&&v!==APPLI.vue) APPLI.pile.push(APPLI.vue); APPLI.vue=v; const st=Drive.getState(); if(st&&st.pTel&&!st.pTel.hidden) APPLI.dessine(st); };
/* Peut-on recevoir une course ? Mêmes conditions que la page « Activité de chauffeur ». */
APPLI.blocage=st=>!(S.cp||CARTE_STEPS.every(x=>S.carte[x.id]))?'Carte professionnelle et inscription au registre d’abord : page Outils VTC.':S.points<=0?'Permis invalidé : votre solde de points est nul.':AIDES.avecClient(st)?'Une course est en cours. Les demandes reviennent après la dépose.':!st.opts.service&&st.opts.clientName!=='Sans client'?'Terminez d’abord cet exercice.':'';
/* Dans le monde réel, les demandes partent de vraies adresses autour de la voiture (coursesMonde, dans app.js). */
APPLI.monde=st=>st&&st.T.reseau||null;
APPLI.liste=st=>APPLI.monde(st)?st.T.reseau.offres||[]:OFFERS;
APPLI.offres=st=>{ if(APPLI.monde(st)) return APPLI.liste(st); if(!OFFERS) OFFERS=genOffers(); OFFERS.forEach(avecApproche); return OFFERS; };
APPLI.refuser=(i,st)=>{ const L=APPLI.liste(st),o=L[i]; L.splice(i,1); if(APPLI.monde(st)) coursesMonde(st); else OFFERS.push(avecApproche(genOffers()[0])); APPLI.info='Demande refusée : '+o.nom+'.'; };
/* Avancement : de 1 à 7, déduit de la course réelle, jamais compté à part */
APPLI.etape=st=>!AIDES.avecClient(st)?1:st.ended?7:st.prise!=null?3:st.halte?5:st.arrivalZone||st.bord&&['descend','fini'].includes(st.bord.etat)?6:st.bord&&st.bord.etat!=='assis'?4:5;

/* ---------- Pages ---------- */
const TEL_PAGES={
  courses(st,z){ const b=APPLI.blocage(st),R=APPLI.monde(st); if(R&&!b) coursesMonde(st); z.innerHTML=`<h2>Demandes de course</h2>${APPLI.info?`<p class="msg ok" role="status">${esc(APPLI.info)}</p>`:''}${b?`<p class="enc">${b}</p>`:R&&!(R.offres||[]).length?`<p role="status">${R.sansCourse?'Aucune course possible autour de vous pour l’instant. Roulez un peu, puis revenez ici.':'Recherche de courses entre de vraies adresses, autour de vous…'}</p>`:APPLI.offres(st).map((o,i)=>`<article class="demande"><canvas width="300" height="150" data-tplan="${i}" role="img" aria-label="Trajet : départ, client et arrivée"></canvas><b>${esc(o.nom)}</b>${o.lieu||o.reel?` <small class="vraie">${o.reel?'vraies adresses':'route réelle'}</small>`:''}<p>${esc(o.client)} · ${(o.pers||1)>1?o.pers+' passagers':'1 passager'} · bagages : ${o.bagages.toLowerCase()}</p><p>Client à ${TELEPHONE.km(o.prise)} · course ${num(o.km,1)} km, ${Math.round(o.min)} min</p><p class="prix">${eur(o.prix)} <small>${o.direct?'client direct':eur(o.net)+' après commission'}</small></p><div class="deux"><button type="button" class="sec" data-refus="${i}">Refuser</button><button type="button" data-accepte="${i}">Accepter</button></div></article>`).join('')}`;
    APPLI.info=''; z.querySelectorAll('[data-tplan]').forEach(c=>TELEPHONE.apercu(c,APPLI.liste(st)[+c.dataset.tplan])); },
  trajet(st,z){ z.innerHTML='<div class="plan"></div><ol class="cycle"></ol><div class="actions"></div>'; z.querySelector('.plan').append(st.cvT); APPLI.cycle(st); if(st.T.reseau&&!AIDES.avecClient(st)) z.insertBefore(APPLI.destination(st),z.firstChild); if(st.T.reseau&&st.T.reseau.opts.loin) z.append(APPLI.zone(st)); },
  activite(st,z){ const k=kpi(),L=S.courses.slice(-8).reverse(); z.innerHTML=`<h2>Mon activité</h2><dl class="ind"><div><dt>Recettes du jour</dt><dd>${eur(k.caJour)}</dd></div><div><dt>Courses du jour</dt><dd>${k.nbJour}</dd></div><div><dt>Note moyenne</dt><dd>${k.note?num(k.note,2):'–'}</dd></div><div><dt>Points de permis</dt><dd>${S.points}/12</dd></div></dl><h3>Dernières courses</h3>${L.length?`<ul class="liste">${L.map(c=>`<li><b>${esc(c.nom)}</b><span>${esc(c.client)} · ${c.arrived?eur(c.prix):'interrompue'} · note ${num(c.note,1)}</span></li>`).join('')}</ul>`:'<p>Aucune course pour l’instant.</p>'}<div class="actions"><button type="button" class="sec" data-page="gestion">Gestion</button><button type="button" class="sec" data-page="carte">Carte professionnelle</button><button type="button" class="sec" data-page="formation">Cours</button></div><p class="small">Ces pages s’ouvrent hors de la voiture : la conduite s’arrête.</p>`; },
  compte(st,z){ APPLI.compte(z); }
};
/* Même compte que le site : mot de passe puis code. Le serveur décide de ce que chacun peut voir ; rien n'est gardé dans la page. */
APPLI.compte=async function(z){ z.innerHTML='<p>Vérification du compte…</p>'; await API.voir(); if(!z.isConnected||APPLI.vue!=='compte') return; const m=API.etat&&API.etat.moi; if(m){ cx={}; vueMoi(z,m); } else { // une saisie de code en cours est gardée ; après une session, on repart de la connexion
    if(!['code','canal','nouveau'].includes(cx.e)) cx={e:'entrer'}; dessCx(z); } const st=Drive.getState(); if(st) TELEPHONE.maj(st); };

/* Carte de toute la zone légère, redessinée toutes les 3 s tant que la page est ouverte */
APPLI.zone=function(st){ const f=document.createElement('div'); f.className='dest'; f.innerHTML='<h3>Zone de 300 km : <span></span></h3><canvas class="zone" width="600" height="600" role="img" aria-label="Carte de la zone de 300 km : grandes routes, villes et trajet"></canvas><p class="small">Petit cercle : détail sur 20 km. Au-delà, carte simplifiée.</p>'; const p=()=>{ if(!f.isConnected||st.ended) return; LOIN.carte(f.querySelector('canvas'),st); f.querySelector('span').textContent=LOIN.etat(st.T.reseau); setTimeout(p,3000); }; setTimeout(p,0); return f; };
/* Monde réel, sans client : où aller ? L'adresse est cherchée sur la carte chargée ; elle ne quitte pas l'appareil. */
APPLI.dest={texte:'',res:null,info:''};
APPLI.destination=function(st){ const f=document.createElement('form'),D=APPLI.dest; f.className='dest'; const dess=()=>{ const it=st.iti; f.innerHTML=`${it?`<p><b>${esc(it.but.nom)}</b>${it.but.ville?', '+esc(it.but.ville):''}</p><button type="button" class="sec" data-stop>Arrêter le guidage</button>`:''}<label>Adresse d’arrivée<input name="q" autocomplete="off" enterkeyhint="search" placeholder="12 rue Pasteur, Avize" value="${esc(D.texte)}"></label><button type="submit">Chercher</button><p role="status">${esc(D.info)}</p>${(D.res||[]).map((r,i)=>`<button type="button" class="sec adr" data-r="${i}"><b>${esc(r.nom)}</b><span>${r.ville?esc(r.ville)+' · ':''}à ${ITI.km(r.d)} à vol d’oiseau${r.loin?' · grand trajet, prolongé en roulant':''}${r.demande&&!r.exact?' · numéro absent de la carte, milieu de la rue':''}</span></button>`).join('')}`; }; dess();
  f.onsubmit=async e=>{ e.preventDefault(); D.texte=f.q.value.trim(); D.res=null; if(ITI.lire(D.texte).rue.length<2){ D.info='Écrivez au moins deux lettres du nom de la rue.'; dess(); return; } D.info='Recherche…'; dess(); const p=GEO.position(st); try{ D.res=await ITI.chercher(st.T.reseau,D.texte,p.x,p.z); const V=LOIN.villes(st.T.reseau,D.texte); if(V.length){ const f=!D.res.length||D.res.ailleurs; D.res=f?[...V,...D.res]:[...D.res,...V]; } D.info=D.res.ailleurs?'Aucune rue de ce nom trouvée dans cette commune. Les plus proches, ailleurs :':D.res.length?'':'Ni rue de ce nom à moins de '+RESEAU.rayon(st.T.reseau)+', ni grande ville de ce nom dans la zone. Essayez la grande ville la plus proche.'; } catch(x){ D.info='Recherche impossible pour le moment. Réessayez.'; } dess(); };
  f.onclick=e=>{ const b=e.target.closest('button'); if(!b||b.type==='submit') return; if(b.dataset.stop!=null){ ITI.annuler(st); dess(); TELEPHONE.dessiner(st); return; } const r=D.res&&D.res[+b.dataset.r]; if(!r) return; ITI.vers(st,r); D.res=null; D.texte=''; D.info='Itinéraire en cours de calcul : vous pouvez démarrer.'; dess(); TELEPHONE.dessiner(st); }; return f; };

/* ---------- Cadre : état, page, onglets ---------- */
const TEL_ONGLETS=[['courses','Demandes'],['trajet','Course'],['activite','Activité'],['compte','Compte']];
APPLI.dessine=function(st){ const e=st.pTel.querySelector('.ecr'); if(st._app!==APPLI.vue||!['compte'].includes(APPLI.vue)){ st._app=APPLI.vue;
    e.innerHTML=`<header><button type="button" class="prec" aria-label="Page précédente" ${APPLI.pile.length?'':'disabled'}>‹</button><b></b><time></time></header><div class="page"></div><nav aria-label="Application du chauffeur">${TEL_ONGLETS.map(([k,t])=>`<button type="button" data-vue="${k}" aria-pressed="${k===APPLI.vue}">${t}</button>`).join('')}</nav>`;
    TEL_PAGES[APPLI.vue](st,e.querySelector('.page')); e.onclick=ev=>APPLI.clic(st,ev); }
  APPLI.maj(st); TELEPHONE.dessiner(st); };
APPLI.ouvrir=st=>{ st.api.resumeAudio(st); APPLI.dessine(st); };
APPLI.clic=function(st,ev){ const b=ev.target.closest('button'); if(!b||b.disabled) return; const d=b.dataset;
  if(b.classList.contains('prec')) APPLI.va(APPLI.pile.pop()||'courses',true); else if(d.vue) APPLI.va(d.vue);
  else if(d.refus!=null){ APPLI.refuser(+d.refus,st); APPLI.dessine(st); } else if(d.accepte!=null) acceptOffer(+d.accepte);
  else if(d.finir!=null) confirmer('Interrompre la course ?','Le client n’est pas conduit à destination : la course n’est pas payée et votre note baisse.','Interrompre',()=>st.api.endRun(st,'abandon'));
  else if(d.page) confirmer('Quitter la voiture ?','La conduite s’arrête et la page s’ouvre.','Ouvrir la page',()=>{ Drive.stop(true); $('#drive').style.display=''; closeModal(); go(d.page); }); };
APPLI.maj=function(st){ const h=st.pTel.querySelector('header'); if(!h) return; h.querySelector('b').textContent=TELEPHONE.etat(st); h.querySelector('time').textContent=HABITACLE.heure(st); if(APPLI.vue==='trajet') APPLI.cycle(st); };
APPLI.cycle=function(st){ const o=st.pTel.querySelector('.cycle'),a=st.pTel.querySelector('.actions'); if(!o||!a) return; const n=APPLI.etape(st),k=n+'|'+(st.prise!=null); if(o._k===k) return; o._k=k;
  o.innerHTML=TEL_COURSES.map((t,i)=>`<li class="${i+1<n?'fait':i+1===n?'ici':''}" ${i+1===n?'aria-current="step"':''}>${t}</li>`).join('');
  a.innerHTML=n===1?'<p>Aucune course en cours. Ouvrez Demandes pour en choisir une.</p>':`<p>${{3:'Rejoignez le client et arrêtez-vous à sa hauteur, à droite.',4:'Attendez que chacun soit assis et attaché.',5:'Suivez l’itinéraire, il est le même sur l’écran de la voiture.',6:'Arrêtez-vous à droite : la dépose commence dès que la voiture est immobile.',7:'Course terminée.'}[n]}</p>${n<6?'<button type="button" class="sec" data-finir>Interrompre la course</button>':''}`; };
/* Petit écran, sur le support : la page ouverte, en bref. Renvoie faux pour la page Course, dessinée par telephone.js. */
APPLI.ecran=function(st){ if(APPLI.vue==='trajet') return false; const g=st.cvT.getContext('2d'),W=480,H=980,F=n=>`600 ${n}px 'Barlow Condensed',sans-serif`,T=(t,x,y,n,c,w)=>{ g.font=F(n); g.fillStyle=c||'#f1ece2'; g.fillText(t,x,y,w||W-56); };
  g.textAlign='left'; g.textBaseline='alphabetic'; g.fillStyle='#14171a'; g.fillRect(0,0,W,H); T(TELEPHONE.etat(st),28,52,30,'#ff6a5e',330); g.textAlign='right'; T(HABITACLE.heure(st),W-28,52,32); g.textAlign='left';
  T(TEL_ONGLETS.find(x=>x[0]===APPLI.vue)[1],28,120,48);
  if(APPLI.vue==='courses'){ const b=APPLI.blocage(st); if(b) T('Aucune demande pour l’instant',28,180,30,'#a39a8a'); else APPLI.offres(st).forEach((o,i)=>{ const y=150+i*240; g.fillStyle='#20262b'; g.fillRect(20,y,W-40,220); T(o.nom.split(' → ')[0],40,y+48,34,null,400); T('→ '+o.nom.split(' → ')[1],40,y+90,34,null,400); T(o.client,40,y+134,28,'#a39a8a',400); T(eur(o.prix),40,y+190,46,'#5fd0e6',240); }); }
  else if(APPLI.vue==='activite'){ const k=kpi(); T(eur(k.caJour),28,220,64,'#5fd0e6'); T(k.nbJour+' course(s) aujourd’hui',28,270,32); }
  else { const m=API.etat&&API.etat.moi; T(m?m.prenom:'Non connecté',28,220,56,m?'#3ddc84':'#ffb300'); } // jamais d'adresse ni de code sur l'écran visible des passagers
  return true; };
/* ---------- Prise de service : au volant, disponible, sans client ---------- */
function prendreService(){ if(!OFFERS) OFFERS=genOffers(); if(!OFFERS.some(o=>o.lieu)) OFFERS=OFFERS.slice(0,2).concat(offreReelle()); // une course sur route réelle est toujours proposée au volant
  APPLI.va('courses'); APPLI.pile=[]; $('#drive').style.display='';
  Drive.start({root:$('#drive'),voiture:VOITURES.service(S.auto),service:true,mode:'free',clientName:'Sans client',depart:'En service',arrivee:'Fin du parcours',zones:[{env:ENV.VILLE,len:3200,name:'Villebourg'}],signHints:true,weather:SHIFT.meteo,night:SHIFT.nuit,winter:SHIFT.hiver,startS:24,gear:'P',clockStart:SHIFT.nuit?21.5:9.5,onEnd:()=>{ go('chauffeur'); route(); }});
  const st=Drive.getState(); setTimeout(()=>{ if(Drive.getState()!==st) return; st.api.toast(st,'Nouvelle demande de course sur votre téléphone','info'); if(st.audio) st.audio.ding(); },2500); }
