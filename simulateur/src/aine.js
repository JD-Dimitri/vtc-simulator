/* VTC SIMULATOR : un client âgé qui marche lentement. Le fait se voit d'abord, la phrase vient ensuite. Bras proposé et accepté : le chauffeur sort et l'accompagne jusqu'à la portière.
   Soupir : le client vient seul, plus lentement, et la faute d'égards est comptée. Mêmes étapes et mêmes gestes que accompagner.js.
   Principe : ne pas presser, proposer son aide (guide pour les chauffeurs de taxi, IRU, cité dans donnees/catalogue.js). Allures : [ESTIMÉ]. */
(function(){
'use strict';
const A=ACCOMPAGNER,O=A.outils,{E,vite,chemin}=O,LENT=.45,PI=Math.PI,M=()=>MONTEE.outils,occ=(st,i)=>st.occ&&st.occ[i],dire=(st,t,k)=>st.api.toast(st,t,k||'info'),nom=st=>st.opts.clientName||'Votre client';
Object.assign(A.NOMS,{age:'Client âgé'});
const marcher=(st,o,z,dt)=>{ const g=o.g,L=z-g.position.z,p=Math.min(Math.abs(L),LENT*dt)*Math.sign(L); g.position.z+=p; O.marcheO(st,o,Math.abs(L)>.02?LENT:0); g.rotation.y=O.tourne(g.rotation.y,PI,3*dt); };
function depart(st){ const D=st.acp,p=st.bord.L.find(q=>q.i===4),o=occ(st,4),zE=M().entree(4);
  const bras=()=>[...O.sortir(st),chemin(st,O.parDevant(st,[2.15,-.2],[2.05,1.2],[1.66,zE+.66]),'Vous rejoignez '+nom(st)),O.ouvrir(st,3),vite(()=>{ D.garde=1; }),E(dt=>{ const [x,z]=O.aCote(o); return O.vaA(st,D.chf,x,z,dt); },'Vous allez vers lui'),
    E((dt,t)=>{ const c=D.chf; c.cap=O.tourne(c.cap,Math.atan2(1.98-c.x,zE+.62-c.z),2*dt); O.placer(st,c); O.anim(c,'Idle_Loop'); D.bras=1; O.suivre(st,o,dt,.6); return t>1.4; },nom(st)+' prend votre bras'),O.guider(st,o,[[1.98,zE+.62]],'Vous marchez à son pas',.52),
    E(dt=>{ D.bras=0; O.face(st,D.chf,1,1.1,dt); return O.pasA(st,o,1.26,zE+.50,-PI/2-.35,dt); },'Il s’approche du siège'),vite(()=>{ p.k='seuil'; p.t=0; o.allure=.5; D.tient=0; }),chemin(st,[[2.02,zE+1.0]],nom(st)+' s’installe'),E(dt=>{ O.face(st,D.chf,.8,1,dt); return p.k==='assis'||p.k==='boucle'; },nom(st)+' s’installe'),
    E((dt,t)=>{ D.garde=0; st.eq.porteBut[3]=0; O.anim(D.chf,'Interact'); return t>.9; },'Vous fermez la porte'),...O.rentrer(st)];
  const seul=()=>[vite(()=>{ D.tient=0; o.allure=LENT/1.25; p.k='approche'; p.t=0; dire(st,nom(st)+' vient seul, à son rythme','info'); })];
  return [E((dt,t)=>{ marcher(st,o,3.35,dt); return t>2.4; },nom(st)+' marche lentement'),
    E((dt,t)=>{ marcher(st,o,D.dit?o.g.position.z:3.35,dt); if(!D.dit){ if(st.dialog) return t>20; D.dit=1; ECHANGES.dire(st,CATALOGUE.find(d=>d.id==='age'),4); return false; } return !st.dialog; },'Votre réponse'),
    vite(()=>{ D.plan.push(...(D.acc===1?bras():seul())); })]; }
A.SCENES.age={ genre:'m',place:[2.55,4.45],
  prevoir(st,L){ st.opts.bagages='Aucun'; ACCESSOIRES.etat(st).n=0; Object.assign(L[4],{cheveux:0xcfd0ce,haut:0x5a5f52,bas:0x3a3732}); },
  preparer(st,D,o,x,z){ o.g.position.set(x,M().sol(st,x),z); o.g.rotation.y=Math.atan2(-x,-z); },
  monte(st,p){ const D=st.acp; if(p.k==='attend'&&!D.plan){ D.plan=depart(st); D.i=0; D.t=0; D.mot=nom(st)+' marche lentement'; } return !!D.tient; },
  descend(st){ const o=occ(st,4); if(o) o.allure=.5; return false; },
  repondre(st,id,pts){ if(id!=='age') return; st.acp.acc=pts; if(pts===0) st.fauter('Client âgé pressé : laissez-lui le temps et proposez votre bras',1,'egards'); },
  bras(st,D,c,L){ if(D.bras) L.l=O.loc(c.x,c.y,c.z,c.cap,.16,1.06,.24); },
  poser(st,D,o,H,L){ if(D.bras&&D.chf){ L.r=O.os(D.chf.h,'lowerarm_l').getWorldPosition(new THREE.Vector3()); L.r.y+=.045; } },
  immediat(st,D){ if(D.dit&&st.dialog&&/^(age|reponse)$/.test(st.dialog.id)) st.api.dialogue(st,null); },
  silhouette(){} };
})();
