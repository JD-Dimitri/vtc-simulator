/* VTC SIMULATOR : téléphones des passagers et vue depuis une personne.
   Chaque passager tient son propre téléphone dans la main droite. Il montre la réservation simulée du client, avec la position lue par GEO.position,
   la même que le téléphone du chauffeur et l'écran de la voiture. Aucune donnée de compte n'y arrive : seulement la course fictive.
   Voir depuis une personne ne change ni le compte connecté, ni la course : seule la caméra bouge. */
(function(){
'use strict';
const T3=THREE,R={},C="'Barlow Condensed',sans-serif",v=()=>new T3.Vector3(),q=()=>new T3.Quaternion(),PRENOMS=['Camille','Sacha','Lou','Noa','','Alix','Charlie','Eden','Morgan'];
const os=(h,n)=>{ const B=h.osR||(h.osR={}); if(!(n in B)){ B[n]=null; h.obj.traverse(o=>{ if(!B[n]&&o.isBone&&o.name.toLowerCase()===n) B[n]=o; }); } return B[n]; };
const client=i=>+i===4;
R.nom=(st,i)=>+i===0?'Chauffeur':ENFANTS.place(st)===+i?ENFANTS.nom(st):client(i)&&AIDES.avecClient(st)?st.opts.clientName:PRENOMS[i-1]+' (passager fictif)';
/* ---------- Écran du passager ---------- */
R.dessiner=function(st,i,t){ const g=t.cv.getContext('2d'),W=t.cv.width,H=t.cv.height,p=GEO.position(st),L=(y,a,b)=>{ g.fillStyle='#5a6570'; g.font='600 20px '+C; g.fillText(a,20,y); g.fillStyle='#14181c'; g.font='600 29px '+C; g.fillText(b,20,y+31,W-40); };
  g.fillStyle='#f3f1ec'; g.fillRect(0,0,W,H); g.textBaseline='alphabetic'; g.textAlign='left'; g.fillStyle='#14181c'; g.font='600 27px '+C; g.fillText(client(i)?'Ma réservation':'Trajet partagé',20,38); g.textAlign='right'; g.fillText(HABITACLE.heure(st),W-20,38); g.textAlign='left';
  t.plan=TELEPHONE.plan(g,st.T,0,54,W,270,{s:st.car.s,fin:st.endS,pos:p,prise:HALTES.point(st),arrivee:st.iti?st.iti.s:null});
  g.fillStyle='#0b4f63'; g.font='600 46px '+C; g.fillText(p.jusque<40?st.halte?HALTES.titre(st):'Vous êtes arrivé':'Encore '+TELEPHONE.km(p.jusque),20,376,W-40);
  L(414,'DESTINATION',st.opts.arrivee||'Hôtel du Parc'); L(482,'VÉHICULE',VEHICULES.nom(st.voiture)); if(client(i)&&st.opts.prix) L(550,'PRIX CONVENU',st.opts.prix.toFixed(2).replace('.',',')+' €');
  const n=p.jusque<300?'Arrivée dans un instant : pensez à vos affaires':Math.floor(st.t/14)%2?'Réservation simulée, aucun paiement réel':'Ceinture bouclée ? Bon trajet'; g.fillStyle='#dfe9ec'; g.fillRect(12,H-62,W-24,48); g.fillStyle='#14181c'; g.font='600 21px '+C; g.fillText(n,24,H-31,W-48); t.tex.needsUpdate=true; };
function objet(st,i){ const cv=document.createElement('canvas'); cv.width=330; cv.height=680; const tex=new T3.CanvasTexture(cv),g=new T3.Group(),b=new T3.Mesh(new T3.BoxGeometry(.074,.152,.009),new T3.MeshPhongMaterial({color:[0x23272c,0x2c3a4a,0x4a2c30,0x34322e][i%4],shininess:60})),e=new T3.Mesh(new T3.PlaneGeometry(.068,.140),new T3.MeshBasicMaterial({map:tex})); e.position.z=.0051; g.add(b,e);
  const z=new T3.Mesh(new T3.BoxGeometry(.10,.18,.04),new T3.MeshBasicMaterial({colorWrite:false,depthWrite:false})); z.userData.nom='Téléphone : '+R.nom(st,i); z.userData.act=()=>R.choisir(st,+i); g.add(z); st.zones.push(z); st.sc2.add(g);
  const x=new T3.Mesh(new T3.BoxGeometry(.24,.30,.24),z.material); x.userData.nom='Choisir : '+R.nom(st,i); x.userData.act=()=>R.choisir(st,+i); x.position.y=-50; st.zones.push(x); st.sc2.add(x); return {g,cv,tex,tete:x}; }
/* ---------- Geste : main droite devant la poitrine, doigts repliés sur le dos de l'appareil ---------- */
const DOIGTS=['index','middle','ring','pinky'],MOI=v(),TETE=v(),A=v(),B=v(),Q1=q(),Q2=q(),Q3=q(),M=new T3.Matrix4(),HAUT=v(),DR=v(),AV=v();
function monde(o,Q){ o.parent.getWorldQuaternion(Q2); o.quaternion.copy(Q2.invert()).multiply(Q); o.updateMatrixWorld(true); }
/* Main droite refermée derrière un objet tenu en MOI ; HAUT, DR et AV sont ses axes, AV vers le visage. Sert au téléphone, et aux objets de gestes.js. */
R.saisir=function(o,MOI,HAUT,DR,AV){ const h=o.h,m=os(h,'hand_r'),k1=os(h,'middle_01_r'),k2=os(h,'index_01_r'),k3=os(h,'pinky_01_r'); if(!m||!k1||!k2||!k3) return false;
  // poignet : en bas à droite, derrière l'appareil ; la paume le porte, les doigts partent vers le bord gauche
  const F=HAUT.clone().multiplyScalar(.62).addScaledVector(DR,-.78).normalize(),Lx=DR.clone().multiplyScalar(.62).addScaledVector(HAUT,.78).normalize(),plie=v().crossVectors(F,AV).normalize(); A.copy(MOI).addScaledVector(F,-.092).addScaledVector(HAUT,-.012).addScaledVector(AV,-.040); VIE.bras(h,'r',A);
  for(let n=0;n<2;n++){ m.updateMatrixWorld(true); m.getWorldPosition(A); k1.getWorldPosition(B); const f=B.clone().sub(A).normalize(),l=k2.getWorldPosition(v()).sub(k3.getWorldPosition(v())); l.addScaledVector(f,-l.dot(f)).normalize(); const nM=new T3.Matrix4().makeBasis(l,f,v().crossVectors(l,f)),nV=new T3.Matrix4().makeBasis(Lx,F,v().crossVectors(Lx,F)); Q1.setFromRotationMatrix(nV).multiply(Q3.setFromRotationMatrix(nM).invert()); m.getWorldQuaternion(Q2); monde(m,Q1.clone().multiply(Q2.clone())); }
  // doigts : chacun repart de sa pose de repos, puis se replie vers l'écran ; aucune rotation ne s'accumule
  const base=o.doigts||(o.doigts={}); DOIGTS.forEach((d,n)=>[1,2,3].forEach(j=>{ const x=os(h,d+'_0'+j+'_r'); if(!x) return; if(!base[x.name]) base[x.name]=x.quaternion.clone(); x.quaternion.copy(base[x.name]); x.updateMatrixWorld(true); x.getWorldQuaternion(Q2); Q1.setFromAxisAngle(plie,[.12,.75,.70][j-1]*(1+.06*n)); monde(x,Q1.clone().multiply(Q2.clone())); })); return true; };
function tenir(st,i,o,t){ const h=o.h,H=os(h,'head'); if(!H) return false; o.g.updateMatrixWorld(true); H.getWorldPosition(TETE); const S=HABITACLE.SIEGES[i],b=st.t+i*1.7;
  // place de l'appareil : sous les yeux, à une quarantaine de centimètres, avec un léger mouvement de respiration
  MOI.set(TETE.x+.045+Math.sin(b*.45)*.008,TETE.y-.190+Math.sin(b*.9)*.006,PLACES.fond(i)?Math.max(TETE.z-.335,HABITACLE.SIEGES[4].dos+.28):TETE.z-.335+Math.sin(b*.31)*.006); // au troisième rang, l'appareil reste derrière le dossier de devant
  AV.copy(TETE); AV.y+=.09; AV.sub(MOI).normalize(); DR.set(1,0,0).addScaledVector(AV,-AV.x).normalize(); HAUT.crossVectors(AV,DR).normalize(); M.makeBasis(DR,HAUT,AV); t.g.quaternion.setFromRotationMatrix(M); t.g.position.copy(MOI);
  if(!R.saisir(o,MOI,HAUT,DR,AV)) return false;
  // regard : la tête se penche vers l'écran, et se relève de temps en temps
  const u=Math.sin(b*.23)>.72?.15:1; o.pen=(o.pen||0)+(u-(o.pen||0))*.06; if(!o.tete0) o.tete0=q(); if(o.teteA&&H.quaternion.equals(o.teteA)) H.quaternion.copy(o.tete0); o.tete0.copy(H.quaternion); H.updateMatrixWorld(true); H.getWorldQuaternion(Q2); monde(H,Q1.setFromAxisAngle(A.set(1,0,0),-.34*o.pen).multiply(Q2.clone())); (o.teteA||(o.teteA=q())).copy(H.quaternion); return true; }
/* ---------- À chaque image ---------- */
R.maj=function(st){ if(!st.sc2||!st.occ) return; const L=st.telP||(st.telP={}); st._nr=(st._nr||0)+1;
  for(const i in st.occ){ if(i==='0') continue; const o=st.occ[i]; if(!o.h) continue; const t=L[i]||(L[i]=objet(st,i)),occupe=o.bouge||!o.ceint||MONTEE.actif(st)||(st.dialog&&(st.dialog.siege!=null?+i===st.dialog.siege:client(i)))||o.mire>.15||GESTES.occupe(o)||o.enfant||ENFANTS.tient(st,i)||st.opts.scenario||st.rejeu||st.choc||!o.g.visible; t.g.visible=!occupe&&tenir(st,i,o,t); { const H=os(o.h,'head'),la=H&&o.g.visible&&+i!==st.siege; if(la){ H.getWorldPosition(A); t.tete.position.set(A.x,A.y+.08,A.z); } else t.tete.position.y=-50; } if(!t.g.visible) t.g.position.y=-50; else if((st._nr+ +i)%12===0||!t.plan) R.dessiner(st,i,t); }
  // la tête de la personne dont on prend les yeux ne cache pas la vue ; ses mains et son téléphone restent visibles
  for(const i in st.occ){ const o=st.occ[i],H=o.h&&os(o.h,'head'); if(!H) continue; const moi=+i===st.siege&&i!=='0'&&!st.dehors&&!st.temoin; H.scale.setScalar(moi?.001:1); if(i!=='0'&&o.ceint) o.ceint.visible=o.g.visible&&!moi; } }; // sa propre ceinture passerait devant l'œil
/* Hauteur réelle des yeux de la personne assise */
R.yeux=function(st,i){ const o=st.occ&&st.occ[i]; if(!o||!o.h||o.bouge||!+i) return null; if(!o.oeil){ const H=os(o.h,'head'); if(!H) return null; o.g.updateMatrixWorld(true); H.getWorldPosition(A); o.oeil={x:A.x,y:A.y+.085,z:A.z-.10}; } return o.oeil; };
/* ---------- Choisir une personne, puis voir depuis ses yeux ---------- */
R.panneau=function(st,E,croix){ const p=E('section','p-qui vis','<b></b><p></p><div class="row"><button type="button" data-q="voir">Voir depuis ce personnage</button><button type="button" data-q="parler">Lui parler</button><button type="button" class="ghost" data-q="non">Annuler</button></div>'); p.hidden=true; p.setAttribute('aria-label','Personnage choisi'); st.pQui=p;
  const r=E('button','p-revenir vis','Revenir au chauffeur'); r.type='button'; r.hidden=true; r.onclick=()=>R.revenir(st); st.bRev=r; p.onclick=e=>{ const b=e.target.closest('[data-q]'); if(!b) return; const c=st.qui; p.hidden=true; st.qui=null; if(b.dataset.q==='voir'&&c) R.voir(st,c); if(b.dataset.q==='parler'&&c) ECHANGES.parler(st,c); }; };
R.choisir=function(st,c){ if(c===st.siege&&!st.dehors) return; st.qui=c; const pie=typeof c==='object',n=pie?(c.foot?'Coureur':'Passant'):R.nom(st,c); st.pQui.querySelector('b').textContent=n; st.pQui.querySelector('p').textContent=pie?'Personne fictive, sur le trottoir. La voiture continue sans vous.':'Place : '+HABITACLE.SIEGES[c].n+'. Votre compte et la course ne changent pas.'; st.pQui.hidden=false; };
R.voir=function(st,c){ if(c==null) return; st.avant=st.avant||{siege:st.siege,dehors:!!st.dehors,y:st.vue.y,p:st.vue.p}; st.oeil=null; if(typeof c==='object'){ st.oeil=c; st.siege=0; st.dehors=true; st.vue.y=0; st.vue.p=0; st.vue.but=null; st.api.toast(st,'Vue depuis cette personne. Glissez pour regarder autour','info'); } else { HABITACLE.asseoir(st,c); st.vue.p=-.56; } st.bRev.hidden=false; };
R.revenir=function(st){ const a=st.avant||{siege:0,dehors:false,y:0,p:0}; st.oeil=null; st.avant=null; HABITACLE.asseoir(st,a.dehors?5:a.siege); st.vue.y=a.y; st.vue.p=a.p; st.bRev.hidden=true; };
/* Caméra d'un passant, dans le repère de la voiture : position et sens de la marche réels */
R.camera=function(st,phi,b){ const c=st.oeil; if(!c) return null; if(!(st.passants||[]).includes(c)){ st.api.toast(st,'Cette personne est trop loin : retour au chauffeur','info'); R.revenir(st); return null; } const H=os(c.g.userData.h,'head'),fx=Math.sin(phi),fz=Math.cos(phi),rx=-Math.cos(phi),rz=Math.sin(phi); if(!H) return null; H.getWorldPosition(A); const cap=c.cap||0; A.x+=Math.sin(cap)*.14; A.z+=Math.cos(cap)*.14; A.y+=.08; const X=A.x-b[0],Z=A.z-b[2]; return {x:X*rx+Z*rz,y:A.y-b[1],z:-(X*fx+Z*fz),ry:cap-phi}; };
/* Clic sur une personne de la rue : rayon contre un volume à sa taille */
const ray=new T3.Raycaster(),pt=new T3.Vector2(),bo=new T3.Box3();
R.viser=function(st,x,y){ if(st.vue.mode!=='3d') return null; const r=st.renderer.domElement.getBoundingClientRect(); pt.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1); if(!st.dehors){ st.cam2.updateMatrixWorld(); ray.setFromCamera(pt,st.cam2); const L=[]; st.sc2.traverseVisible(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.userData.act&&!(o.material&&o.material.transparent)) L.push(o); }); if(ray.intersectObjects(L,false).length) return null; } // caché par la carrosserie
  ray.setFromCamera(pt,st.cam); let m=null,d=45; (st.passants||[]).forEach(q=>{ if(!q.g.userData.h||q===st.oeil) return; const g=q.g.position; bo.min.set(g.x-.35,g.y,g.z-.35); bo.max.set(g.x+.35,g.y+1.85,g.z+.35); const h=ray.ray.intersectBox(bo,A); if(h){ const e=h.distanceTo(ray.ray.origin); if(e<d){ d=e; m=q; } } }); return m; };
window.REGARDS=R;
})();
