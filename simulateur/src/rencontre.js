/* VTC SIMULATOR : au point de prise en charge, personne, ou pas la bonne personne. Trois débuts de course :
   client en retard (il appelle, puis arrive), client introuvable (il est plus loin et ne voit pas la voiture), une autre personne qui ouvre la porte.
   Partir sans le client met fin à la course : rien n'est encaissé, le bilan le dit. Appels et attente [SIMULÉ], durées et fréquence [ESTIMÉ].
   Avertisseur en agglomération : réservé au danger immédiat [OFFICIEL], code de la route, article R416-1. Contrôle de réservation avant de rouler : code des transports, article L3120-2. */
(function(){
'use strict';
let moi=null; const T3=THREE,R={prochain:null},ACC=10,MIN=2; // une minute d'attente jouée en six secondes, l'horloge de bord avance d'autant
R.NOMS={retard:'Client en retard',introuvable:'Client introuvable',autre:'Une autre personne'};
const ID={retard:'client-retard',introuvable:'client-introuvable',autre:'mauvais-client'},dire=(st,t,k)=>st.api.toast(st,t,k||'info'),nom=st=>st.opts.clientName||'Votre client',qui=st=>{ const L=VIE.equipage(st,true); return Object.keys(L).find(i=>i!=='0'); },femme=st=>(VIE.equipage(st,true)[qui(st)]||{}).sexe==='f';
R.k=st=>st.ren?st.ren.k:null; const vif=st=>!!(st.ren&&st.ren.e!=='fini');
/* Client pas encore à la voiture : ses bagages non plus */
R.SCENES={}; const SC=st=>st.ren?R.SCENES[st.ren.k]:null; R.ajouter=(k,s)=>{ R.SCENES[k]=s; R.NOMS[k]=s.nom; ID[k]=s.id; }; // surcharge.js
R.absent=st=>vif(st)&&!SC(st); R.cache=st=>!!st.ren&&!SC(st);
R.prevoir=function(st){ if(st.ren!==undefined) return; st.ren=null; let k=R.prochain; R.prochain=null; if(k==='aucun') return; const voulu=!!k; if(!AIDES.avecClient(st)||st.mode==='exam'||st.opts.mode2==='guide'||st.opts.scenario||st.opts.fantaisie||!st.opts.montee) return;
  const seul=Object.keys(VIE.equipage(st,true)).length===2,s=R.SCENES[k]; if(s){ const non=st.enf||st.acp?'Cette situation se joue sans enfant ni aide particulière':s.refus(st); if(non){ dire(st,non,'warn'); return; } st.ren={k,e:'debut',t:0}; s.prevoir(st); return; } if(!seul||st.enf||st.acp){ if(voulu) dire(st,'Cette situation se joue avec une seule personne à prendre, sans enfant ni aide particulière','warn'); return; }
  if(!k){ if(!st.opts.enfants||Math.random()>.10) return; k=Object.keys(ID)[(Math.random()*5)|0]; const x=R.SCENES[k]; if(x){ if(x.refus(st)) return; st.ren={k,e:'debut',t:0}; x.prevoir(st); return; } } st.ren={k,e:'debut',t:0}; };
R.demander=function(st,k){ R.prochain=k; dire(st,R.SCENES[k]?R.SCENES[k].annonce:{retard:'Au prochain départ, votre client ne sera pas encore là',introuvable:'Au prochain départ, votre client ne trouvera pas la voiture',autre:'Au prochain départ, une autre personne ouvrira votre porte'}[k]); return true; };
/* ---------- Personne sur le trottoir ---------- s et d le long de la route, comme les passants */
function creer(st,o,s,d){ const h=VIE.creer(o); if(!h) return null; const g=new T3.Group(); g.add(h.obj); g.userData.h=h; st.scene.add(g); const q={g,h,s,d,cap:null}; pose(st,q); return q; }
const bord=(st,s)=>st.api.edgeR(st.T.A[st.api.idx(st.T,s)]);
function pose(st,q,cap,dt){ const w=st.api.wpos(st.T,q.s,q.d,q.d>bord(st,q.s)+.05?.15:0),p=q.g.position; if(q.cap==null){ p.set(w[0],w[1],w[2]); } else { p.x=w[0]; p.z=w[2]; p.y+=(w[1]-p.y)*Math.min(1,(dt||.05)*9); } if(cap!=null){ q.cap=q.cap==null?cap:q.cap+Math.max(-5*dt,Math.min(5*dt,Math.atan2(Math.sin(cap-q.cap),Math.cos(cap-q.cap)))); q.g.rotation.y=q.cap; } }
const anim=(q,n,v)=>{ if(q.n!==n){ q.h.play(n,.25); q.n=n; } q.h.mixer.timeScale=v?v/1.35:1; };
const versPoint=(st,q,s,d)=>{ const a=st.api.wpos(st.T,q.s,q.d,0),b=st.api.wpos(st.T,s,d,0); return Math.atan2(b[0]-a[0],b[2]-a[2]); };
function marche(st,q,s,d,v,dt){ const a=s-q.s,b=d-q.d,L=Math.hypot(a,b),p=Math.min(L,v*dt); if(L<.04){ anim(q,'Idle_Loop'); return true; } const c=versPoint(st,q,q.s+a/L,q.d+b/L); q.s+=a/L*p; q.d+=b/L*p; if(L>1.2&&q.d>bord(st,q.s)+.1){ moi=q; const g=VIE.degager(st,q.s,q.d,.24); moi=null; if(Math.hypot(g[0]-q.s,g[1]-q.d)<.2){ q.s=g[0]; q.d=Math.max(g[1],bord(st,g[0])+.3); } } pose(st,q,c,dt); anim(q,'Walk_Loop',v); return L-p<.04; }
const attend=(st,q,n,dt)=>{ anim(q,n); pose(st,q,versPoint(st,q,st.car.s,st.car.d),dt); };
const oter=(st,q)=>{ if(q) VIE.oter(st,q.g); return null; };
const va=(D,e)=>{ D.e=e; D.t=0; };
/* ---------- Appel et question ---------- */
const appeler=(st,D)=>{ dire(st,'Votre téléphone sonne : '+nom(st)+' (appel simulé)'); if(st.audio) st.audio.ding(); va(D,'sonne'); };
const poser=(st,D)=>{ D.dit=1; ECHANGES.dire(st,CATALOGUE.find(d=>d.id===ID[D.k]),SC(st)?4:null,SC(st)?null:D.k==='autre'?'Une personne':nom(st)+', au téléphone'); };
R.repondre=function(st,id,pts){ const D=st.ren; if(!D||!vif(st)||id!==ID[D.k]) return; D.rep=pts; if(SC(st)){ SC(st).repondre(st,D,pts); return; }
  if(D.k==='introuvable'&&pts===0){ if(st.audio){ st.audio.horn(true); setTimeout(()=>{ if(st.audio) st.audio.horn(false); },1100); } st.fauter('Avertisseur utilisé sans danger immédiat, en agglomération',1,'klaxon'); }
  if(D.k==='autre'&&pts===0) st.fauter('Personne acceptée sans réservation à son nom',1,'reserve'); };
/* Le client est à la voiture : la montée ordinaire prend le relais, à l'endroit exact où il se tient */
function joindre(st){ const D=st.ren,q=D.c,c=st.car,i=qui(st),o=st.occ[i]; va(D,'fini'); st.eq.porteBut[3]=0; o.dehors=false; st.bord.s0=c.s; MONTEE.preparer(st); if(q){ o.g.position.x=q.d-c.d; o.g.position.z=c.s-q.s; D.c=oter(st,q); } }
/* Passer, ou départ forcé : tout de suite à la voiture */
R.immediat=st=>{ const D=st.ren; if(vif(st)&&SC(st)&&st.bord&&D.e!=='parti'){ if(D.dit&&st.dialog) st.api.dialogue(st,null); va(D,'fini'); if(st.eq) SC(st).passer(st,D); return; } if(!vif(st)||!st.bord||st.bord.etat!=='attend') return; const o=st.occ&&st.occ[qui(st)]; if(!o||!o.h||!o.siege||!st.eq){ /* personnages pas encore chargés : la montée se termine sans eux */ R.fin(st); va(D,'fini'); return; } if(D.dit&&st.dialog) st.api.dialogue(st,null); D.c=oter(st,D.c); D.x=oter(st,D.x); joindre(st); };
R.fin=st=>{ const D=st.ren; if(D){ D.c=oter(st,D.c); D.x=oter(st,D.x); if(SC(st)&&SC(st).fin) SC(st).fin(st,D); } };
function partir(st){ const D=st.ren; if(D.parti) return; D.parti=1; R.fin(st); va(D,'parti'); st.fauter('Départ sans prévenir le client : prévenez toujours, puis suivez la procédure d’annulation',1,'sansclient'); st.api.endRun(st,'sansclient'); }
const pres=st=>Math.abs(st.car.s-st.bord.s0)<25,temps=(st,D,dt)=>{ if(st.opts.clockStart==null) st.opts.clockStart=14.5; const x=dt*(ACC-1); st.opts.clockStart+=x/3600; st.attenteS=(st.attenteS||0)+x; };
const venir=(st,ds)=>{ const s=st.car.s+ds; return creer(st,VIE.equipage(st,true)[qui(st)],s,bord(st,s)+1.1); };
/* Vrai tant que la rencontre dure : la montée attend */
R.maj=function(st,dt){ const D=st.ren,b=st.bord,c=st.car; if(D&&SC(st)){ if(D.e==='fini'){ if(SC(st).apres) SC(st).apres(st,dt,D); return false; } if(!b||D.e==='parti') return true; D.t+=dt; return SC(st).maj(st,dt,D); } if(D&&D.x&&D.e==='fini'&&(D.t+=dt,marche(st,D.x,c.s-24,bord(st,c.s-24)+1.7,1.35,dt)||D.t>20||Math.abs(c.v)>1)) D.x=oter(st,D.x); /* l'autre personne finit de s'éloigner */ if(!vif(st)||!b||b.etat!=='attend') return false; const i=qui(st),o=st.occ&&st.occ[i]; if(!o||!o.h||!o.siege||!st.eq){ if(b.t>9){ va(D,'fini'); return false; } return true; } b.t=0; o.bouge=true; o.dehors=true; D.t+=dt;
  if(D.e==='parti') return true; if(!pres(st)&&D.e!=='debut'){ partir(st); return true; }
  if(D.e==='debut'){ if(D.t<.2) return true; if(!D.vu){ D.vu=1; b.s0=c.s; MONTEE.regarder(st,D.k==='introuvable'?'av':'trottoir'); if(D.k!=='autre') dire(st,'Vous êtes au point de prise en charge : '+nom(st)+' n’est pas là'); if(D.k==='introuvable') D.c=venir(st,34); if(D.k==='autre') D.x=creer(st,{sexe:femme(st)?'m':'f',graine:.27,haut:0x7c5a2e},c.s+10,bord(st,c.s+10)+1.0); }
    if(D.k==='introuvable'&&D.c) attend(st,D.c,'Idle_LookAround_Loop',dt); if(D.k==='autre'){ if(!D.x){ va(D,'client'); return true; } if(marche(st,D.x,c.s-1.62,c.d+1.70,1.35,dt)){ va(D,'porte'); st.eq.porteBut[3]=1; MONTEE.regarder(st,'porte'); } return true; } if(D.t>(D.k==='retard'?4:3)) appeler(st,D); return true; }
  if(D.e==='sonne'){ if(D.c) attend(st,D.c,'Idle_TalkingPhone_Loop',dt); if(!D.dit&&D.t>1&&!st.dialog) poser(st,D); else if(D.dit&&!st.dialog&&D.t>1.3){ if(D.k==='retard'&&D.rep===0){ partir(st); return true; } va(D,'attente'); if(D.k==='retard') dire(st,nom(st)+' arrive dans '+MIN+' min. Le temps est accéléré.'); } return true; }
  if(D.e==='attente'){ /* sans réponse, ou après un coup d'avertisseur, le client met plus longtemps à venir */ const long=D.rep==null||D.k==='introuvable'&&D.rep===0; if(D.c) attend(st,D.c,'Idle_LookAround_Loop',dt); if(D.k==='retard') temps(st,D,dt); if(D.t>(D.k==='retard'?(long?1.5:1)*MIN*60/ACC:long?9:1)){ if(!D.c) D.c=venir(st,15); va(D,'client'); dire(st,D.k==='introuvable'?nom(st)+' voit la voiture et vous rejoint':nom(st)+' arrive'); } return true; }
  if(D.e==='porte'){ const x=D.x; anim(x,'Interact'); pose(st,x,versPoint(st,x,c.s-1.2,c.d),dt); if(!D.dit&&D.t>1.1&&st.eq.porte[3]>.9&&!st.dialog){ anim(x,'Idle_Talking_Loop'); poser(st,D); } else if(D.dit) anim(x,'Idle_Talking_Loop'); if(D.dit&&!st.dialog&&D.t>1.5){ va(D,'client'); D.reste=D.rep===0; D.c=venir(st,D.reste?12:16); if(D.reste) dire(st,'« Excusez-moi, c’est ma réservation ! » '+nom(st)+' arrive','warn'); else dire(st,D.rep==null?'Sans réponse, la personne referme et s’en va':'La personne cherche sa voiture, plus loin'); } return true; }
  if(D.e==='client'){ const x=D.x; if(x){ if(!D.reste||D.t>5){ st.eq.porteBut[3]=0; if(!D.loin){ if(marche(st,x,c.s-3.4,bord(st,c.s-3.4)+1.7,1.3,dt)) D.loin=1; } else if(marche(st,x,c.s-24,bord(st,c.s-24)+1.7,1.35,dt)||D.t>24) D.x=oter(st,x); } else attend(st,x,'Idle_Loop',dt); }
    if(!D.c) D.c=venir(st,15); if(!D.c){ joindre(st); return true; } const s=c.s-1.25,d=Math.max(c.d+2.35,bord(st,s)+.35),pret=!D.x||D.x.s<c.s-7; if(!pret&&D.c.s-c.s<4){ attend(st,D.c,'Idle_Loop',dt); return true; } if(marche(st,D.c,s,d,D.k==='autre'?1.3:1.9,dt)&&Math.abs(c.v)<.3&&pret) joindre(st); else if(D.c.s-c.s<9) MONTEE.regarder(st,'trottoir'); return true; }
  return true; };
R.phrase=function(st){ const D=st.ren; if(vif(st)&&SC(st)) return SC(st).phrase(st,D); if(!vif(st)||!st.bord||st.bord.etat!=='attend') return ''; return {debut:D.k==='autre'?'Une personne s’approche':'Personne au point de prise en charge',sonne:'Appel simulé : '+nom(st),attente:D.k==='retard'?nom(st)+' arrive dans '+Math.max(1,Math.ceil(MIN-D.t*ACC/60))+' min (temps accéléré)':nom(st)+' vous cherche',porte:'Une personne ouvre votre porte',client:nom(st)+(D.k==='autre'&&D.x?' attend que la porte se libère':' arrive à pied'),parti:'Vous êtes parti sans votre client'}[D.e]||''; };
R.genent=st=>[st.ren&&st.ren.c,st.ren&&st.ren.x].filter(q=>q&&q!==moi).map(q=>[q.s,q.d,.26]);
R.bilan=(raison,n)=>raison==='sansclient'?['Vous êtes parti sans '+n+' : la course n’a pas eu lieu, rien n’est encaissé.']:R.FINS&&R.FINS[raison]?[R.FINS[raison]]:[]; R.FINS=null;
R.outils={va,dire,creer,bord,pose,anim,versPoint,marche,attend,oter,poser,partir,temps};
window.RENCONTRE=R;
})();
