/* VTC SIMULATOR : personnages animés dans la rue et dans la voiture.
   Modèles et animations repris de Cockpit School (src/personnages, licence CC0 1.0). */
(function(){
'use strict';
const T3=THREE, V={pret:false}, P=()=>window.__PS_HUMAN__;
V.charger=function(){ if(!P()||V.dem) return; V.dem=true; P().onReady(()=>{ V.pret=P().ready(); }); };
const LEGER=()=>P()&&P().LOWMEM;
/* ---------- Création ---------- */
const matS={};
function accessoire(h,role){ // sac de courses ou casque : accroché à l'os, il suit le geste
  const os=n=>{ let b=null; h.obj.traverse(o=>{ if(!b&&o.isBone&&o.name===n) b=o; }); return b; };
  if(role==='courses'){ const m=os('hand_r'); if(!m) return; const g=new T3.Group(), c=[0xb98b52,0x2f6f4f,0xb3362e,0x3d5f8f][(Math.random()*4)|0];
    const s=new T3.Mesh(new T3.BoxGeometry(.13,.34,.30),matS[c]||(matS[c]=new T3.MeshLambertMaterial({color:c}))); s.position.y=-.36; g.add(s);
    [-.08,.08].forEach(z=>{ const a=new T3.Mesh(new T3.BoxGeometry(.012,.22,.012),matS.anse||(matS.anse=new T3.MeshLambertMaterial({color:0x3a2b1c}))); a.position.set(0,-.10,z); g.add(a); });
    h.sac={g,m}; h.monde=true; }
}
V.creer=function(o){ if(!V.pret) return null; o=o||{}; const h=P().make({sex:o.sexe||(Math.random()<.5?'f':'m'),seed:o.graine!=null?o.graine:Math.random(),top:o.haut,pants:o.bas,hairStyle:o.coupe,hair:o.cheveux,child:!!o.enfant}); if(!h) return null; h.role=o.role||'marche'; accessoire(h,h.role); return h; };
/* ---------- Piétons ---------- */
let gr=Math.random(),tour=0; const suite=()=>gr=(gr+.61803398875)%1; // tirages bien répartis : deux passants voisins n'ont pas la même apparence
V.pieton=function(st,ancien){ // remplace la silhouette simple dès que les modèles sont chargés
  const r=Math.random(), role=r<.28?'courses':'marche', h=V.creer({role,graine:suite(),sexe:(tour++%2)?'m':'f'}); if(!h) return ancien; const g=new T3.Group(); g.add(h.obj); if(h.sac) g.add(h.sac.g); g.userData.h=h; st.scene.add(g); return g; };
const allure={}; // vitesse réelle de chaque pas : le pied ne doit pas glisser
/* Que fait un passant quand il s'arrête : durée (s), animation de fond, geste, sans sac */
const PAUSES={lacet:[5.5,'Idle_Loop','lacet'],repos:[9,'Idle_Loop','accroupi'],phone:[9,'Idle_TalkingPhone_Loop'],bras:[7,'Idle_FoldArms_Loop'],regarde:[5,'Idle_LookAround_Loop'],montre:[3.4,'Idle_Loop','montre'],signe:[3,'Idle_Loop','signe'],salut:[3.2,'Idle_Loop','salut'],parle:[11,'Idle_Talking_Loop','parle'],ecoute:[11,'Idle_Loop','ecoute'],surpris:[4,'Idle_Loop','surpris']}; V.PAUSES=PAUSES;
const cl1=(x,m)=>Math.max(-m,Math.min(m,x));
const lisse=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
V.pause=(q,k)=>{ q.act={k,t:0,d:PAUSES[k][0]*(.85+Math.random()*.3)}; };
/* Sol en pente : l'animation est faite pour un sol plat. Chaque cheville monte ou descend avec la rue, le genou suit, le pied s'incline ; le buste reste vertical.
   Les os touchés retrouvent leur pose avant chaque nouveau calcul : rien ne s'accumule. */
const PB=['l','r'].flatMap(c=>['thigh_','calf_','foot_'].map(n=>n+c));
V.redresser=h=>{ const P=h.pente; if(!P) return; PB.forEach(n=>{ const b=h.osP[n]; if(b.quaternion.equals(P[n].apres)) b.quaternion.copy(P[n].avant); }); if(h.obj.position.y===P.y1) h.obj.position.y=P.y0; h.pente=null; };
V.incliner=function(h,g,cap,pente){ if(!h||Math.abs(pente)<.004) return; const B=h.osP||(h.osP={}); if(!B.foot_r) h.obj.traverse(o=>{ if(o.isBone&&PB.includes(o.name)) B[o.name]=o; }); if(PB.some(n=>!B[n])) return;
  const p=cl1(pente,.2),F=new T3.Vector3(Math.sin(cap),0,Math.cos(cap)),X=F.clone().cross(new T3.Vector3(0,1,0)),qi=new T3.Quaternion().setFromAxisAngle(X,Math.atan(p)),R={y0:h.obj.position.y},pos=o=>o.getWorldPosition(new T3.Vector3()); PB.forEach(n=>{ R[n]={avant:B[n].quaternion.clone(),apres:new T3.Quaternion()}; });
  g.updateMatrixWorld(true); const but=['l','r'].map(c=>{ const m=pos(B['foot_'+c]); m.y+=p*((m.x-g.position.x)*F.x+(m.z-g.position.z)*F.z); return m; });
  let baisse=0; ['l','r'].forEach((c,i)=>{ const T=pos(B['thigh_'+c]),K=pos(B['calf_'+c]),M=pos(B['foot_'+c]),l=(T.distanceTo(K)+K.distanceTo(M))*.998,h2=(but[i].x-T.x)**2+(but[i].z-T.z)**2; baisse=Math.max(baisse,(T.y-but[i].y)-Math.sqrt(Math.max(0,l*l-h2))); }); // le bassin descend juste assez pour que la jambe la plus basse touche
  h.obj.position.y-=baisse/(g.getWorldScale(new T3.Vector3()).y||1); R.y1=h.obj.position.y; g.updateMatrixWorld(true);
  ['l','r'].forEach((c,i)=>{ const t=B['thigh_'+c],k=B['calf_'+c],m=B['foot_'+c],T=pos(t),K=pos(k),M=pos(m),a=T.distanceTo(K),b=K.distanceTo(M),qm=m.getWorldQuaternion(new T3.Quaternion()),D=but[i].clone().sub(T),d=Math.min(D.length(),(a+b)*.999); D.normalize(); const x=(a*a-b*b+d*d)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x)),G=K.clone().sub(T); G.addScaledVector(D,-G.dot(D)); if(G.lengthSq()<1e-5||G.dot(F)<0&&y>.12) G.copy(F).addScaledVector(D,-F.dot(D)); G.normalize();
    viser(t,k,T.clone().addScaledVector(D,x).addScaledVector(G,y)); viser(k,m,T.clone().addScaledVector(D,d)); m.quaternion.copy(m.parent.getWorldQuaternion(new T3.Quaternion()).invert()).multiply(qi.clone().multiply(qm)); m.updateMatrixWorld(true); });
  PB.forEach(n=>R[n].apres.copy(B[n].quaternion)); h.pente=R; };
/* Après l'animation du modèle réaliste, le geste articulé s'y ajoute en douceur. */
V.gestes=function(q,dt,st){ const h=q.g.userData.h; if(!h||!window.POSTURES) return; V.redresser(h); geste(q,dt,st,h); if(st&&st.T&&st.T.SL&&q.cap!=null){ const th=st.api.pose(st.T,q.s).th; V.incliner(h,q.g,q.cap,(st.T.SL[q.s|0]||0)*Math.cos(q.cap-th)); } };
function geste(q,dt,st,h){ const A=q.act;
  if(A){ A.t+=dt; const D=PAUSES[A.k],w=Math.min(lisse(A.t/.8),lisse((A.d-A.t)/.8)); if(q.va<.12){ if(h.nom!==D[1]){ h.play(D[1],.35); h.nom=D[1]; } if(D[2]) POSTURES.appliquer(h,D[2],A.t*(A.k==='signe'?9:A.k==='parle'?3.4:2),w,w); } if(A.t>=A.d){ q.act=null; q.repos=8+Math.random()*22; POSTURES.lacher(h); } return; }
  if(q.foot&&q.va>.6){ q.ph=(q.ph||0)+q.va*dt/2.05*6.283; POSTURES.appliquer(h,'course',q.ph,1,Math.min(1,(q.va-.6)/1.2)); } else POSTURES.lacher(h); }
V.anime=function(g,v){ const h=g.userData.h; if(!h) return false; const n=v<.15?'Idle_LookAround_Loop':'Walk_Loop'; if(h.nom!==n){ h.play(n,.25); h.nom=n; } h.mixer.timeScale=v<.15?1:Math.max(.6,v/1.35);
  if(h.sac){ const p=new T3.Vector3(); h.sac.m.getWorldPosition(p); g.worldToLocal(p); h.sac.g.position.copy(p); } return true; };
/* Aucun personnage ne traverse un objet : arbres, lampadaires, panneaux, voitures et autres personnes le repoussent. */
V.gene=function(st,s,ray,sauf){ const L=[]; st.chunks.forEach(ch=>(ch&&ch.obst||[]).forEach(o=>{ if(o.k==='poteau'&&Math.abs(o.s-s)<ray) L.push([o.s,o.d,o.r]); })); if(st.bord&&!['assis','fini'].includes(st.bord.etat)) for(const i in st.occ||{}){ const o=st.occ[i]; if(o!==sauf&&o.bouge&&o.g.position.x>1) L.push([st.car.s-o.g.position.z,st.car.d+o.g.position.x,.26]); } if(st.police&&st.police.g&&st.police.pos) L.push([...st.police.pos,.26]); SCENETTES.genent(st).concat(GESTES.genent(st),ACCOMPAGNER.genent(st),RENCONTRE.genent(st)).forEach(o=>L.push(o)); return L.filter(o=>Math.abs(o[0]-s)<ray); };
V.degager=function(st,s,d,r,sauf){ for(let n=0;n<3;n++) for(const o of V.gene(st,s,3,sauf)){ let a=s-o[0],b=d-o[1],L=Math.hypot(a,b),R=r+o[2]; if(L>=R) continue; if(L<.01){ a=0; b=1; L=1; } s=o[0]+a/L*R; d=o[1]+b/L*R; }
  const boite=(x,y,a,hl,hw)=>{ const c=Math.cos(a),q=Math.sin(a),u=(s-x)*c+(d-y)*q,v=-(s-x)*q+(d-y)*c,U=hl+r-Math.abs(u),W=hw+r-Math.abs(v); if(U<=0||W<=0) return; let nu=u,nv=v; if(W<U) nv=Math.sign(v||1)*(hw+r); else nu=Math.sign(u||1)*(hl+r); s=x+nu*c-nv*q; d=y+nu*q+nv*c; }; if(!sauf) boite(st.car.s,st.car.d,-st.car.psi,2.75,.95); st.ai.forEach(o=>{ if(Math.abs(o.s-s)<9) boite(o.s,o.d,o.ang||0,o.len/2,o.truck?1.25:.92); }); return [s,d]; };
V.demiTour=q=>{ q.sens=-q.sens; q.va=0; q.tourne=true; q.o0=q.sens>0?1.75:2.45; q.repos=10+Math.random()*20; q.act=null; q.face=null; };
/* Passants : ils marchent sur le trottoir, attendent aux rues transversales et ne se traversent pas. */
V.passants=function(st,dt,A){
  if(!V.pret||st.T.zones==null) return; const T=st.T,c=st.car,L=st.passants||(st.passants=[]), max=LEGER()||st.opts.qualite==='eco'?4:st.opts.qualite==='haute'?14:9;
  const ville=s=>s>5&&s<T.N-5&&T.EN[s|0]===A.ENV.VILLE;
  if(L.length<max&&(st._tp=(st._tp||0)-dt)<=0){ st._tp=.35; const debut=L.length<max/2&&st.t<4, s=c.s+(debut?12+Math.random()*90:70+Math.random()*50), cote=Math.random()<.5?1:-1, sens=Math.random()<.5?1:-1, foot=Math.random()<.18;
    if(ville(s)&&!T.inters.some(i=>Math.abs(i.s-s)<14)){ const g=V.pieton(st,null); if(g){ if(foot){ const h=g.userData.h; if(h.sac){ g.remove(h.sac.g); h.sac=null; } } const q={g,s,cote,sens,v:foot?2.7:1.1+Math.random()*.45,o:foot?1.05:sens>0?1.75:2.45,foot,va:0}; if(!L.some(x=>x.cote===cote&&Math.abs(x.s-s)<3)) L.push(q); else V.oter(st,g); } } }
  // de temps en temps, une vraie raison de s'arrêter ; deux personnes qui se croisent peuvent se parler
  for(const q of L){ if(q.act||q.foot) continue; q.repos=(q.repos==null?3+Math.random()*14:q.repos)-dt; if(q.repos>0||T.inters.some(i=>Math.abs(i.s-q.s)<11)) continue; if(Math.random()<.12){ V.demiTour(q); continue; }
    const ami=L.find(x=>x!==q&&!x.act&&!x.foot&&x.cote===q.cote&&Math.abs(x.s-q.s)<2.6); if(ami){ V.pause(q,'parle'); V.pause(ami,'ecoute'); ami.act.d=q.act.d; q.face=ami; ami.face=q; continue; }
    const sac=q.g.userData.h&&q.g.userData.h.sac, pres=Math.abs(q.s-c.s)<22&&Math.abs(c.v)<1.5, ch=pres&&Math.random()<.45?(st.paysage==='japon'?['salut']:['signe']):sac?['regarde','montre']:['phone','bras','regarde','lacet','montre','repos']; V.pause(q,ch[(Math.random()*ch.length)|0]); q.face=null; }
  for(const q of L){ let but=q.act||q.tourne?0:q.v; /* on pivote d'abord, on repart ensuite */ const av=q.s+q.sens*1.2;
    const it=T.inters.find(i=>i.sides.indexOf(q.cote)>=0&&Math.abs(i.s-q.s)<9); // rue transversale : je regarde avant de traverser
    if(it&&Math.abs(it.s-q.s)>5.2&&(it.s-q.s)*q.sens>0&&it.crossers.some(x=>Math.abs(x.p)<26&&x.v>.5)) but=0;
    if(L.some(x=>x!==q&&x.cote===q.cote&&Math.abs(x.o-q.o)<.5&&(x.s-q.s)*q.sens>0&&(x.s-q.s)*q.sens<1.3)) { if(q.foot) q.o0=q.o<1.5?2.1:1.05; else but=Math.min(but,.0); }
    if(st.peds.some(p=>p.state==='wait'&&Math.sign(p.d)===q.cote&&Math.abs(p.s-av)<.9)) but=Math.min(but,.6);
    // contourner à temps ce qui barre le passage, du côté où il y a la place
    if(!q.act){ const e0=A.edgeR(T.A[q.s|0]||0); q.o0=q.o0==null?q.o:q.o0; let vise=q.o0; for(const o of V.gene(st,q.s+q.sens*1.4,2.6)){ if((o[0]-q.s)*q.sens<-.4||Math.sign(o[1])!==q.cote) continue; const oo=Math.abs(o[1])-e0,R=o[2]+.36; if(Math.abs(oo-vise)<R) vise=oo-R>.45&&(oo+R>2.85||vise<oo)?oo-R:oo+R; } q.o=Math.max(.4,Math.min(2.9,vise)); const dv=(q.s-c.s)*-q.sens; if(dv>2.6&&dv<4.4&&Math.abs(c.d-q.cote*(e0+q.o))<1.3) but=0; }
    q.va+=(but-q.va)*Math.min(1,dt*4); q.s+=q.va*q.sens*dt; q.oa=q.oa==null?q.o:q.oa+cl1(q.o-q.oa,.9*dt*Math.min(1,q.va/.6)); { const e=A.edgeR(T.A[q.s|0]||0),z=V.degager(st,q.s,q.cote*(e+q.oa),.26); q.s=z[0]; q.oa=Math.abs(z[1])-e; }
    const e=A.edgeR(T.A[q.s|0]||0), enRue=it&&Math.abs(it.s-q.s)<5, w=A.wpos(T,q.s,q.cote*(e+q.oa),enRue?0:.15), th=A.pose(T,q.s).th; q.g.position.set(w[0],w[1],w[2]); let cap=th+(q.sens>0?0:Math.PI); if(q.act){ if(q.face&&q.face.act) cap=Math.atan2(q.face.g.position.x-w[0],q.face.g.position.z-w[2]); else if(q.act.voiture||q.act.k==='signe'||q.act.k==='salut'){ const v=A.wpos(T,c.s,c.d,0); cap=Math.atan2(v[0]-w[0],v[2]-w[2]); } }
    if(q.cap==null) q.cap=cap; let dc=cap-q.cap; dc=Math.atan2(Math.sin(dc),Math.cos(dc)); q.cap+=cl1(dc*Math.min(1,dt*4.5),2.6*dt); q.tourne=Math.abs(dc)>.5; /* 150° par seconde au plus */ q.g.rotation.y=q.cap; if(!q.act||q.va>=.12) V.anime(q.g,q.va); q.g.updateMatrixWorld(true); }
  st.passants=L.filter(q=>{ const ok=ville(q.s)&&q.s>c.s-45&&q.s<c.s+135; if(!ok) V.oter(st,q.g); return ok; });
};
V.poser=function(st,dt){ (st.passants||[]).forEach(q=>V.gestes(q,dt,st)); SCENES.poser(st,dt); };
V.oter=function(st,g){ const h=g.userData.h; st.scene.remove(g); if(h) P().drop(h); };
V.fin=function(st){ SCENES.fin(st); if(window.HALTES) HALTES.fin(st); GESTES.fin(st); ENFANTS.fin(st); ACCOMPAGNER.fin(st); RENCONTRE.fin(st); [st.police,st.attente].forEach(x=>{ if(x&&x.g){ V.oter(st,x.g); x.g=null; } }); (st.passants||[]).forEach(q=>V.oter(st,q.g)); st.passants=[]; Object.values(st.occ||{}).forEach(o=>o.h&&P()&&P().drop(o.h)); (st.pedPool||[]).forEach(g=>g.userData.h&&P().drop(g.userData.h)); };
/* ---------- Occupants de la voiture ---------- */
const _a=new T3.Vector3(),_b=new T3.Vector3(),_c=new T3.Vector3(),_q=new T3.Quaternion(),_p=new T3.Quaternion(),_e=new T3.Quaternion();
function viser(os,bout,cible){ os.getWorldPosition(_a); bout.getWorldPosition(_b); _q.setFromUnitVectors(_b.sub(_a).normalize(),_c.copy(cible).sub(_a).normalize()); os.parent.getWorldQuaternion(_p); os.getWorldQuaternion(_e); os.quaternion.copy(_p.invert().multiply(_q.multiply(_e))); os.updateMatrixWorld(true); }
/* Les corps ne se traversent pas : chaque main est repoussée hors des cuisses, autant que nécessaire et pas plus. */
const CUISSE=.088,DOIGTS=['hand','thumb_03','index_01','index_03','middle_01','middle_03','ring_03','pinky_01','pinky_03'];
V.dansCuisse=function(h){ const B=h.os||(h.os={}),o=n=>B[n]||(h.obj.traverse(x=>{ if(!B[n]&&x.isBone&&x.name===n) B[n]=x; }),B[n]),r={}; ['l','r'].forEach(c=>{ let pire=0; DOIGTS.forEach(d=>{ const b=o(d+'_'+c); if(!b) return; b.getWorldPosition(_a); ['l','r'].forEach(k=>{ const t=o('thigh_'+k),g=o('calf_'+k); if(!t||!g) return; t.getWorldPosition(_b); g.getWorldPosition(_c); _c.sub(_b); const u=Math.max(0,Math.min(1,_a.clone().sub(_b).dot(_c)/_c.lengthSq())),p=_b.clone().addScaledVector(_c,u),dx=Math.hypot(_a.x-p.x,_a.z-p.z),R=CUISSE+(d==='hand'?.03:.012); if(u<=0||u>=1&&_a.distanceTo(p)>R||dx>=R) return; const e=Math.sqrt(R*R-dx*dx)-(_a.y-p.y); if(e>0&&_a.y-p.y>-.16) pire=Math.max(pire,e); }); }); r[c]=pire; }); return r; };
function repousser(h){ for(let n=0;n<3;n++){ h.obj.updateMatrixWorld(true); const e=V.dansCuisse(h); let fini=true; ['l','r'].forEach(c=>{ if(e[c]>.003){ fini=false; const p=h.os['hand_'+c].getWorldPosition(new T3.Vector3()); p.y+=e[c]; const q=h.os['hand_'+c].getWorldQuaternion(new T3.Quaternion()); bras(h,c,p); const pr=h.os['hand_'+c].parent.getWorldQuaternion(new T3.Quaternion()).invert(); h.os['hand_'+c].quaternion.copy(pr.multiply(q)); } }); if(fini) return; } h.obj.updateMatrixWorld(true); }
function bras(h,cote,cible){ // coude calculé pour que la main tienne le volant
  const B=h.os||(h.os={}), o=n=>B[n]||(h.obj.traverse(x=>{ if(!B[n]&&x.isBone&&x.name===n) B[n]=x; }),B[n]); const u=o('upperarm_'+cote),l=o('lowerarm_'+cote),m=o('hand_'+cote); if(!u||!l||!m) return;
  const S=u.getWorldPosition(new T3.Vector3()),C=l.getWorldPosition(new T3.Vector3()),M=m.getWorldPosition(new T3.Vector3()),a=S.distanceTo(C),b=C.distanceTo(M),D=cible.clone().sub(S),d=Math.min(D.length(),(a+b)*.995); D.normalize();
  const x=(a*a-b*b+d*d)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x)),pole=new T3.Vector3(cote==='l'?-.55:.55,-1,.15); pole.addScaledVector(D,-pole.dot(D)).normalize();
  viser(u,l,S.clone().addScaledVector(D,x).addScaledVector(pole,y)); viser(l,m,S.clone().addScaledVector(D,d)); }
/* Qui est à bord : le conducteur, puis les passagers annoncés, de l'arrière droit vers l'avant. */
const ORDRE=[4,2,3,1,6,8,7,9]; // toutes les places de clients ; l'ordre propre à chaque voiture est dans places.js
/* À bord, deux personnes du même sexe n'ont ni la même silhouette ni presque la même apparence. */
function varier(L){ const A=window.__PS_APPEAR__; if(!A) return; const vus={}; ORDRE.forEach(i=>{ const o=L[i]; if(!o) return; const V1=vus[o.sexe]||(vus[o.sexe]=[]); for(let n=0;n<24&&V1.some(x=>x.p===A.profileFor(o.sexe,o.graine)||Math.abs(x.g-o.graine)<.08);n++) o.graine=(o.graine+.0917)%1; V1.push({p:A.profileFor(o.sexe,o.graine),g:o.graine}); }); }
V.equipage=function(st,tous){ if(st.aBord) return st.prise!=null&&!tous?{0:st.aBord[0]}:st.aBord; // pendant l'approche, le chauffeur est seul à bord
  const o=st.opts,c=o.clientName&&o.clientName!=='Sans client'?o.clientName:null,O=PLACES.ordre(st.voiture),n=Math.max(0,Math.min(O.length,o.passagers!=null?o.passagers:c?1:0)),L={0:{sexe:'m',graine:.31,haut:0x1d2430,bas:0x15181d}},b=c?.12+(c.length*.137)%.8:.27; for(let i=0;i<n;i++) L[O[i]]=i===0&&c?{sexe:/^(Mme|Mrs|Ms)/.test(c)?'f':'m',graine:b}:{sexe:(i+(c&&/^(Mme|Mrs|Ms)/.test(c)?1:0))%2?'m':'f',graine:(b+i*.213)%1}; varier(L); st.aBord=L; return V.equipage(st,tous); };
/* Silhouette simple : visible tout de suite, et gardée si le téléphone ne peut pas afficher les modèles réalistes. */
function simple(d,S){ const g=new T3.Group(),t=[0x3d5f8f,0xb3362e,0x2f6f4f,0xb98b52,0x5b4a7a][(d.graine*50|0)%5],M=c=>new T3.MeshLambertMaterial({color:c}),p=M([0xc99a78,0x8a5a3c,0xe0b898][(d.graine*30|0)%3]),h=M(d.haut||t),b=M(d.bas||0x2a3442),k=M(0x2b211b),A=(ge,m,x,y,z,rx,sx,sy,sz)=>{ const o=new T3.Mesh(ge,m); o.position.set(x,y,z); o.rotation.x=rx||0; if(sx) o.scale.set(sx,sy,sz); g.add(o); },sp=new T3.SphereGeometry(1,20,14),cy=new T3.CylinderGeometry(1,1,1,14);
  A(sp,h,0,.30,.02,0,.165,.31,.115); A(sp,p,0,.70,0,0,.088,.118,.10); A(sp,k,0,.745,.022,0,.096,.10,.105); A(cy,p,0,.585,.01,0,.045,.10,.045); [-1,1].forEach(q=>{ A(cy,h,q*.185,.33,-.03,.35,.045,.30,.045); A(cy,p,q*.165,.17,-.20,1.35,.034,.26,.034); A(cy,b,q*.10,.02,-.24,1.5,.072,.46,.072); A(cy,b,q*.10,-.22,-.47,.08,.052,.42,.052); A(sp,k,q*.10,-.44,-.52,0,.05,.045,.12); }); g.position.set(S.x,S.assise+.10,S.dos-.13); return g; }
V.occupants=function(st,SIEGES,dt){
  if(!st.sc2) return; const O=st.occ||(st.occ={}),veut=V.equipage(st);
  for(const i in veut){ const a=O[i]; if(a&&a.h) continue; const h=V.pret?V.creer(veut[i]):null; if(!h){ if(!a){ const g=simple(veut[i],SIEGES[i]); st.sc2.add(g); O[i]={g}; } continue; }
    if(a) st.sc2.remove(a.g); h.play('Sitting_Idle_Loop',0); h.mixer.update(0); const g=new T3.Group(); g.add(h.obj); st.sc2.add(g); h.obj.updateMatrixWorld(true); let b=null; h.obj.traverse(x=>{ if(x.isBone&&x.name==='pelvis') b=x; }); const p=b.getWorldPosition(new T3.Vector3()), S=SIEGES[i]; g.rotation.y=Math.PI; let t=null; h.obj.traverse(x=>{ if(x.isBone&&/^head$/i.test(x.name)) t=x; }); const ht=t?t.getWorldPosition(new T3.Vector3()).y-p.y+S.assise+.075+.235:0,k=ht>1.385?Math.max(.86,(1.385-S.assise-.075)/(ht-S.assise-.075)):1; g.scale.setScalar(k); g.position.set(S.x+p.x*k,S.assise+.075-p.y*k,S.dos-.10+p.z*k); O[i]={g,h,siege:{p,k,pos:g.position.clone()}}; GESTES.noterRepos(O[i]); if(veut[i].enfant){ ENFANTS.asseoir(st,O[i],S); g.position.copy(O[i].siege.pos); } } // une personne grande tient sous le pavillon
  // les passagers vivent : l'un parle, les autres écoutent ou regardent dehors
  const attend=st.bord&&st.bord.etat==='attend',P=Object.keys(O).filter(i=>i!=='0'&&O[i].h&&!O[i].bouge&&!attend&&!GESTES.dort(st,i)),cl=st.dialog||(st.opts.scenario&&st.opts.scenario.dit); if((st._to=(st._to||0)-(dt||.016))<=0||cl!==st._cl){ st._cl=cl; st._to=4+Math.random()*5; const qui=cl?String(cl.siege!=null?cl.siege:4):P.length>1?P[(Math.random()*P.length)|0]:null; P.forEach(i=>{ const n=i===qui?'Sitting_Talking_Loop':qui&&Math.random()<.5?'Sitting_Nodding_Loop':'Sitting_Idle_Loop'; if(O[i].nom!==n){ O[i].h.play(n,.5); O[i].nom=n; } }); }
  for(const i in O){ const o=O[i], moi=+i===st.siege; o.g.visible=(st.temoin!=='ar'||!PLACES.avant(i))&&(!moi||i!=='0'||!!st.temoin||!!st.dehors||!!o.bouge)&&!(attend&&i!=='0')&&!o.dehors; if(i==='0'){ const r=st.eq.siege; if(o.z0==null){ o.z0=o.g.position.z; o.y0=o.g.position.y; } o.g.position.z=o.z0+r.l; o.g.position.y=o.y0+r.h; } if(o.h&&o.g.visible&&i==='0'&&st.volant){ o.g.updateMatrixWorld(true); const vo=st.volant; vo.updateMatrixWorld(true); [['l',2.95],['r',.19]].forEach(k=>{ const p=new T3.Vector3(Math.cos(k[1])*.184,Math.sin(k[1])*.184,.055); bras(o.h,k[0],vo.localToWorld(p)); }); } }
  if(window.MONTEE) MONTEE.poser(st);
  for(const i in O){ const o=O[i]; if(i!=='0'&&o.h&&o.g.visible&&o.g.position.x<1.2&&!o.geste) repousser(o.h); }
  if(window.CHOCS) CHOCS.poser(st,dt||.016);
};
V.viser=viser; V.bras=bras; V.leger=()=>!!LEGER(); V.main=h=>{ let m=null; h.obj.traverse(x=>{ if(x.isBone&&x.name==='hand_r') m=x; }); return m; };
V.mainsVolant=function(st,o){ const vo=st.volant; if(!vo) return; vo.updateMatrixWorld(true); [['l',2.95],['r',.19]].forEach(k=>bras(o.h,k[0],vo.localToWorld(new T3.Vector3(Math.cos(k[1])*.184,Math.sin(k[1])*.184,.055)))); };
window.VIE=V;
})();
