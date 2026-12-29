/* VTC SIMULATOR : la course change en route. Trois demandes du client, avec une suite réelle :
   un arrêt ajouté (une personne attend sur le trottoir et monte à l'avant), une nouvelle destination, une attente devant une boutique (le client descend, puis revient).
   Un changement enregistré dans la réservation modifie les écrans et le prix ; un changement non enregistré se fait, mais ni le prix ni l'adresse ne suivent.
   Durées et prix [SIMULÉ] : tarif au km et à la minute des réglages de l'élève. Routes dessinées seulement : le monde réel a son propre itinéraire. */
(function(){
'use strict';
const T3=THREE,H={},NOUVELLE='Restaurant La Treille',MONTEE_MIN=2,ATTENTE_MIN=5,REEL=30; // 5 minutes d'attente jouées en 30 s, l'horloge de bord avance d'autant
H.ENTREES={'arret-supplementaire':'arret','changement-destination':'destination','attendre-course':'attente'};
H.NOMS={arret:'Arrêt ajouté',destination:'Nouvelle destination',attente:'Attente du client'};
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),client=st=>st.opts.clientName||'Votre client',euros=x=>x.toFixed(2).replace('.',',')+' €';
/* Prochain point où la voiture doit s'arrêter avant la dépose, en mètres le long de la route */
H.point=st=>st.prise!=null?st.prise:st.halte?st.halte.s:null;
H.titre=st=>st.prise!=null?'Point de prise en charge':st.halte?st.halte.k==='arret'?'Arrêt ajouté':'Arrêt demandé':'';
const tarif=()=>typeof S!=='undefined'&&S.params||{parKm:0,parMin:0,minimum:0};
const siege=st=>{ const O=PLACES.ordre(st.voiture); return O.includes(1)&&st.aBord&&!st.aBord[1]&&st.occ&&!st.occ[1]?1:null; }; // place avant : seule place libre qu'on atteint sans faire bouger les autres
const place=(st,a,b)=>{ const c=st.car.s; for(const L of ['rue','route']){ const q=SCENETTES.lieu(st,L,a,Math.min(b,st.endS-c)); if(q) return q.s; } return null; };
/* La demande peut-elle avoir une suite, ici et maintenant ? Une seule modification par course. */
H.possible=function(st,k){ if(st.T.reseau||!AIDES.avecClient(st)||st.modif||st.halte||st.prise!=null||st.arrivalZone||!VIE.pret||st.opts.mode2==='guide'||st.opts.scenario||st.mode==='exam'||ENFANTS.seul(st)||k==='attente'&&(st.enf||st.acp)||st.bord&&st.bord.etat!=='assis') return false; const r=st.endS-st.car.s;
  if(k==='arret') return r>560&&siege(st)!=null&&place(st,130,r-230)!=null; if(k==='attente') return r>560&&place(st,130,r-230)!=null; return r>640&&place(st,300,r-190)!=null; };
/* Suite de la réponse : enregistrée ou non. Sans réponse, rien ne change. */
H.repondre=function(st,k,ok){ if(!H.possible(st,k)) return false; const c=st.car,r=st.endS-c.s,p=tarif(); st.modif={k,ok,plus:0};
  if(k==='destination'){ const s=place(st,300,r-190),avant=st.endS; st.endS=Math.round(s+15); st.opts.arrivee=ok?NOUVELLE:'Adresse non enregistrée'; st.modif.vers=ok?NOUVELLE:''; const d=(st.endS-avant)/1000; if(ok&&st.opts.prix!=null){ const x=Math.max(p.minimum,Math.round((st.opts.prix+d*p.parKm+d/30*60*p.parMin)*100)/100); st.modif.plus=x-st.opts.prix; st.opts.prix=x; }
    dire(st,ok?'Nouvelle destination enregistrée : '+NOUVELLE+(st.opts.prix!=null?'. Nouveau prix : '+euros(st.opts.prix):''):'Destination changée sans réservation : ni l’adresse ni le prix ne sont à jour',ok?'ok':'warn'); return true; }
  st.halte={k,ok,s:place(st,130,r-230),etat:'route',rate:0}; dire(st,(k==='arret'?'Arrêt ajouté':'Arrêt demandé')+' dans '+TELEPHONE.km(st.halte.s-c.s)+' : arrêtez-vous à droite',ok?'ok':'warn'); return true; };
/* À la demande de l'élève : le client pose la question tout de suite */
H.demander=function(st,k){ if(!H.possible(st,k)){ dire(st,st.T.reseau?'Les changements en route se jouent sur les routes dessinées, pas dans le monde réel':st.modif?'Cette course a déjà été modifiée une fois':'Pas possible ici : il faut un client à bord, de la place et assez de route devant','warn'); return false; } if(!ECHANGES.libre(st)){ dire(st,'Votre client parle déjà : répondez-lui d’abord','warn'); return false; } const P=ECHANGES.presents(st),d=CATALOGUE.find(x=>H.ENTREES[x.id]===k); ECHANGES.dire(st,d,P.includes(4)?4:P[0]); return true; };
function payer(st,min){ const p=tarif(); st.modif.min=min; if(!st.halte.ok||st.opts.prix==null) return ''; const x=Math.round(min*p.parMin*100)/100; st.modif.plus+=x; st.opts.prix=Math.round((st.opts.prix+x)*100)/100; return ' Prix : '+euros(st.opts.prix); }
function silhouette(st,h){ if(h.g||!VIE.pret) return; if(h.i==null){ h.i=siege(st); h.qui={sexe:'f',graine:.63,haut:0x7a3b52}; } const p=VIE.creer(h.qui); if(!p) return; h.g=new T3.Group(); h.g.add(p.obj); h.g.userData.h=p; p.play('Idle_Loop',0); st.scene.add(h.g); }
function finir(st){ const h=st.halte; if(h&&h.g){ VIE.oter(st,h.g); h.g=null; } st.halte=null; }
H.fin=finir;
/* Arrêt loin du trottoir : la porte s'ouvre au milieu de la file */
const loin=st=>st.api.edgeR(st.T.A[st.api.idx(st.T,st.car.s)])-st.car.d>1.3;
H.maj=function(st,dt){ const h=st.halte,c=st.car,A=st.api; if(!h) return;
  if(h.etat==='route'){ const ds=h.s-c.s;
    if(h.k==='arret'&&ds<200) silhouette(st,h); if(h.g){ const T=st.T,w=A.wpos(T,h.s,A.edgeR(T.A[A.idx(T,h.s)])+.8,.15),v=A.wpos(T,c.s,c.d,0),q=h.g.userData.h; h.g.position.set(w[0],w[1],w[2]); h.g.rotation.y=Math.atan2(v[0]-w[0],v[2]-w[2]); h.t=(h.t||0)+dt; if(ds<70) POSTURES.appliquer(q,'signe',h.t*9,1,Math.min(1,h.t/.8)); else h.t=0; }
    if(Math.abs(ds)<14&&Math.abs(c.v)<.3&&!st.dialog&&!st.accident&&!st.police){ if(loin(st)) st.fauter('Arrêt en double file : rangez-vous contre le trottoir',1,'doublefile'); h.etat='arrete';
      if(h.k==='arret'){ if(h.g){ VIE.oter(st,h.g); h.g=null; } st.aBord[h.i]=h.qui; if(MONTEE.rejoindre(st,[h.i],false)){ st.opts.passagers=(st.opts.passagers||1)+1; st._parti=true; dire(st,H.soeur(st)+' monte à l’avant','ok'); } else { delete st.aBord[h.i]; finir(st); } }
      else { st._parti=true; const P=ECHANGES.presents(st); h.i=P.includes(4)?4:P[0]; if(h.i==null||!MONTEE.sortir(st,[h.i],()=>{ h.etat='attend'; h.t=0; })) finir(st); } }
    else if(ds<-22){ const s=h.rate?null:place(st,70,300); if(s!=null&&s<st.endS-150){ h.s=s; h.rate=1; h.t=0; dire(st,'Arrêt dépassé : nouvel arrêt dans '+TELEPHONE.km(s-c.s),'warn'); } else { st.fauter('Arrêt demandé par le client manqué',1,'halte'); st.modif.manque=1; finir(st); } } return; }
  if(h.etat==='attend'){ h.t+=dt; if(st.opts.clockStart==null) st.opts.clockStart=14.5; const saut=dt*(ATTENTE_MIN*60/REEL-1); st.opts.clockStart+=saut/3600; st.attenteS=(st.attenteS||0)+saut; if(h.t>=REEL){ h.etat='arrete'; MONTEE.rejoindre(st,[h.i],true); } return; }
  if(h.etat==='arrete'&&st.bord&&st.bord.etat==='assis'){ const t=h.k==='arret'?payer(st,MONTEE_MIN):payer(st,ATTENTE_MIN); dire(st,(h.k==='arret'?'La course reprend.':'Attente terminée, la course reprend.')+(h.ok?t:' Rien n’est enregistré : le prix ne change pas.'),h.ok?'ok':'warn'); finir(st); } };
H.soeur=st=>'La sœur de votre '+(ECHANGES.cliente(st)?'cliente':'client');
/* Bouton Passer pendant l'attente : le temps restant est compté quand même */
H.passer=function(st){ const h=st.halte; if(!h||h.etat!=='attend') return false; const r=Math.max(0,REEL-h.t)*(ATTENTE_MIN*60/REEL); st.opts.clockStart=(st.opts.clockStart==null?14.5:st.opts.clockStart)+r/3600; st.attenteS=(st.attenteS||0)+r; h.t=REEL; return true; };
H.phrase=st=>{ const h=st.halte; return h&&h.etat==='attend'?client(st)+' revient dans '+Math.max(1,Math.ceil((REEL-h.t)*ATTENTE_MIN/REEL))+' min (temps accéléré)':''; };
/* Une ligne pour le bilan de fin de course */
H.bilan=m=>!m?'':H.NOMS[m.k]+(m.vers?' : '+m.vers:'')+(m.manque?', arrêt manqué':m.min?', '+m.min+' min':'')+(m.ok?m.plus?'. Prix '+(m.plus>0?'+ ':'− ')+euros(Math.abs(m.plus)):'':'. Non enregistré : prix inchangé et aucune preuve en cas de litige');
window.HALTES=H;
})();
