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
V.creer=function(o){ if(!V.pret) return null; o=o||{}; const h=P().make({sex:o.sexe||(Math.random()<.5?'f':'m'),seed:o.graine!=null?o.graine:Math.random(),top:o.haut,pants:o.bas}); if(!h) return null; h.role=o.role||'marche'; accessoire(h,h.role); return h; };
/* ---------- Piétons ---------- */
V.pieton=function(st,ancien){ // remplace la silhouette simple dès que les modèles sont chargés
  const r=Math.random(), role=r<.28?'courses':'marche', h=V.creer({role}); if(!h) return ancien; const g=new T3.Group(); g.add(h.obj); if(h.sac) g.add(h.sac.g); g.userData.h=h; st.scene.add(g); return g; };
const allure={}; // vitesse réelle de chaque pas : le pied ne doit pas glisser
/* Que fait un passant quand il s'arrête : durée (s), animation de fond, geste, sans sac */
const PAUSES={lacet:[5.5,'Idle_Loop','lacet'],repos:[9,'Idle_Loop','accroupi'],phone:[9,'Idle_TalkingPhone_Loop'],bras:[7,'Idle_FoldArms_Loop'],regarde:[5,'Idle_LookAround_Loop'],montre:[3.4,'Idle_Loop','montre'],signe:[3,'Idle_Loop','signe'],salut:[3.2,'Idle_Loop','salut'],parle:[11,'Idle_Talking_Loop','parle'],ecoute:[11,'Idle_Loop','ecoute']}; V.PAUSES=PAUSES;
const lisse=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
V.pause=(q,k)=>{ q.act={k,t:0,d:PAUSES[k][0]*(.85+Math.random()*.3)}; };
/* Après l'animation du modèle réaliste, le geste articulé s'y ajoute en douceur. */
V.gestes=function(q,dt,st){ const h=q.g.userData.h; if(!h||!window.POSTURES) return; const A=q.act;
  if(A){ A.t+=dt; const D=PAUSES[A.k],w=Math.min(lisse(A.t/.8),lisse((A.d-A.t)/.8)); if(q.va<.12){ if(h.nom!==D[1]){ h.play(D[1],.35); h.nom=D[1]; } if(D[2]) POSTURES.appliquer(h,D[2],A.t*(A.k==='signe'?9:A.k==='parle'?3.4:2),w,w); } if(A.t>=A.d){ q.act=null; q.repos=8+Math.random()*22; POSTURES.lacher(h); } return; }
  if(q.foot&&q.va>.6){ q.ph=(q.ph||0)+q.va*dt/2.05*6.283; POSTURES.appliquer(h,'course',q.ph,1,Math.min(1,(q.va-.6)/1.2)); } else POSTURES.lacher(h); };
V.anime=function(g,v){ const h=g.userData.h; if(!h) return false; const n=v<.15?'Idle_LookAround_Loop':'Walk_Loop'; if(h.nom!==n){ h.play(n,.25); h.nom=n; } h.mixer.timeScale=v<.15?1:Math.max(.6,v/1.35);
  if(h.sac){ const p=new T3.Vector3(); h.sac.m.getWorldPosition(p); g.worldToLocal(p); h.sac.g.position.copy(p); } return true; };
/* Passants : ils marchent sur le trottoir, attendent aux rues transversales et ne se traversent pas. */
V.passants=function(st,dt,A){
  if(!V.pret||st.T.zones==null) return; const T=st.T,c=st.car,L=st.passants||(st.passants=[]), max=LEGER()||st.opts.qualite==='eco'?4:st.opts.qualite==='haute'?14:9;
  const ville=s=>s>5&&s<T.N-5&&T.EN[s|0]===A.ENV.VILLE;
  if(L.length<max&&(st._tp=(st._tp||0)-dt)<=0){ st._tp=.35; const debut=L.length<max/2&&st.t<4, s=c.s+(debut?12+Math.random()*90:70+Math.random()*50), cote=Math.random()<.5?1:-1, sens=Math.random()<.5?1:-1, foot=Math.random()<.18;
    if(ville(s)&&!T.inters.some(i=>Math.abs(i.s-s)<14)){ const g=V.pieton(st,null); if(g){ if(foot){ const h=g.userData.h; if(h.sac){ g.remove(h.sac.g); h.sac=null; } } const q={g,s,cote,sens,v:foot?2.7:1.1+Math.random()*.45,o:foot?1.05:sens>0?1.75:2.45,foot,va:0}; if(!L.some(x=>x.cote===cote&&Math.abs(x.s-s)<3)) L.push(q); else V.oter(st,g); } } }
  // de temps en temps, une vraie raison de s'arrêter ; deux personnes qui se croisent peuvent se parler
  for(const q of L){ if(q.act||q.foot) continue; q.repos=(q.repos==null?3+Math.random()*14:q.repos)-dt; if(q.repos>0||T.inters.some(i=>Math.abs(i.s-q.s)<11)) continue;
    const ami=L.find(x=>x!==q&&!x.act&&!x.foot&&x.cote===q.cote&&Math.abs(x.s-q.s)<2.6); if(ami){ V.pause(q,'parle'); V.pause(ami,'ecoute'); ami.act.d=q.act.d; q.face=ami; ami.face=q; continue; }
    const sac=q.g.userData.h&&q.g.userData.h.sac, pres=Math.abs(q.s-c.s)<22&&Math.abs(c.v)<1.5, ch=pres&&Math.random()<.45?(st.paysage==='japon'?['salut']:['signe']):sac?['regarde','montre']:['phone','bras','regarde','lacet','montre','repos']; V.pause(q,ch[(Math.random()*ch.length)|0]); q.face=null; }
  for(const q of L){ let but=q.act?0:q.v; const av=q.s+q.sens*1.2;
    const it=T.inters.find(i=>i.sides.indexOf(q.cote)>=0&&Math.abs(i.s-q.s)<9); // rue transversale : je regarde avant de traverser
    if(it&&Math.abs(it.s-q.s)>5.2&&(it.s-q.s)*q.sens>0&&it.crossers.some(x=>Math.abs(x.p)<26&&x.v>.5)) but=0;
    if(L.some(x=>x!==q&&x.cote===q.cote&&Math.abs(x.o-q.o)<.5&&(x.s-q.s)*q.sens>0&&(x.s-q.s)*q.sens<1.3)) { if(q.foot) q.o=q.o<1.5?2.1:1.05; else but=Math.min(but,.0); }
    if(st.peds.some(p=>p.state==='wait'&&Math.sign(p.d)===q.cote&&Math.abs(p.s-av)<.9)) but=Math.min(but,.6);
    q.va+=(but-q.va)*Math.min(1,dt*4); q.s+=q.va*q.sens*dt; q.oa=q.oa==null?q.o:q.oa+(q.o-q.oa)*Math.min(1,dt*2);
    const e=A.edgeR(T.A[q.s|0]||0), enRue=it&&Math.abs(it.s-q.s)<5, w=A.wpos(T,q.s,q.cote*(e+q.oa),enRue?0:.15), th=A.pose(T,q.s).th; q.g.position.set(w[0],w[1],w[2]); let cap=th+(q.sens>0?0:Math.PI); if(q.act){ if(q.face&&q.face.act) cap=Math.atan2(q.face.g.position.x-w[0],q.face.g.position.z-w[2]); else if(q.act.k==='signe'||q.act.k==='salut'){ const v=A.wpos(T,c.s,c.d,0); cap=Math.atan2(v[0]-w[0],v[2]-w[2]); } }
    if(q.cap==null) q.cap=cap; let dc=cap-q.cap; dc=Math.atan2(Math.sin(dc),Math.cos(dc)); q.cap+=dc*Math.min(1,dt*4.5); q.g.rotation.y=q.cap; if(!q.act||q.va>=.12) V.anime(q.g,q.va); q.g.updateMatrixWorld(true); }
  st.passants=L.filter(q=>{ const ok=ville(q.s)&&q.s>c.s-45&&q.s<c.s+135; if(!ok) V.oter(st,q.g); return ok; });
};
V.poser=function(st,dt){ (st.passants||[]).forEach(q=>V.gestes(q,dt,st)); };
V.oter=function(st,g){ const h=g.userData.h; st.scene.remove(g); if(h) P().drop(h); };
V.fin=function(st){ (st.passants||[]).forEach(q=>V.oter(st,q.g)); st.passants=[]; Object.values(st.occ||{}).forEach(o=>P()&&P().drop(o.h)); (st.pedPool||[]).forEach(g=>g.userData.h&&P().drop(g.userData.h)); };
/* ---------- Occupants de la voiture ---------- */
const _a=new T3.Vector3(),_b=new T3.Vector3(),_c=new T3.Vector3(),_q=new T3.Quaternion(),_p=new T3.Quaternion(),_e=new T3.Quaternion();
function viser(os,bout,cible){ os.getWorldPosition(_a); bout.getWorldPosition(_b); _q.setFromUnitVectors(_b.sub(_a).normalize(),_c.copy(cible).sub(_a).normalize()); os.parent.getWorldQuaternion(_p); os.getWorldQuaternion(_e); os.quaternion.copy(_p.invert().multiply(_q.multiply(_e))); os.updateMatrixWorld(true); }
function bras(h,cote,cible){ // coude calculé pour que la main tienne le volant
  const B=h.os||(h.os={}), o=n=>B[n]||(h.obj.traverse(x=>{ if(!B[n]&&x.isBone&&x.name===n) B[n]=x; }),B[n]); const u=o('upperarm_'+cote),l=o('lowerarm_'+cote),m=o('hand_'+cote); if(!u||!l||!m) return;
  const S=u.getWorldPosition(new T3.Vector3()),C=l.getWorldPosition(new T3.Vector3()),M=m.getWorldPosition(new T3.Vector3()),a=S.distanceTo(C),b=C.distanceTo(M),D=cible.clone().sub(S),d=Math.min(D.length(),(a+b)*.995); D.normalize();
  const x=(a*a-b*b+d*d)/(2*d),y=Math.sqrt(Math.max(0,a*a-x*x)),pole=new T3.Vector3(cote==='l'?-.55:.55,-1,.15); pole.addScaledVector(D,-pole.dot(D)).normalize();
  viser(u,l,S.clone().addScaledVector(D,x).addScaledVector(pole,y)); viser(l,m,S.clone().addScaledVector(D,d)); }
V.occupants=function(st,SIEGES){
  if(!V.pret||!st.sc2) return; const O=st.occ||(st.occ={});
  const veut={0:{sexe:'m',graine:.31,haut:0x1d2430,bas:0x15181d}}; if(st.opts.clientName&&st.opts.clientName!=='Sans client') veut[4]={sexe:/^(Mme|Mrs|Ms)/.test(st.opts.clientName)?'f':'m',graine:.12+(st.opts.clientName.length*.137)%.8};
  for(const i in veut) if(!O[i]){ const h=V.creer(veut[i]); if(!h) return; h.play('Sitting_Idle_Loop',0); h.mixer.update(0); const g=new T3.Group(); g.add(h.obj); st.sc2.add(g); h.obj.updateMatrixWorld(true); let b=null,t=null; h.obj.traverse(x=>{ if(x.isBone&&x.name==='pelvis') b=x; if(x.isBone&&/^head$/i.test(x.name)) t=x; }); const p=b.getWorldPosition(new T3.Vector3()), S=SIEGES[i]; g.rotation.y=Math.PI; g.position.set(S.x+p.x,S.assise+.075-p.y,S.dos-.10+p.z); O[i]={g,h}; }
  for(const i in O){ const o=O[i], moi=+i===st.siege; o.g.visible=!moi||!!st.dehors; if(i==='0'){ const r=st.eq.siege; if(o.z0==null){ o.z0=o.g.position.z; o.y0=o.g.position.y; } o.g.position.z=o.z0+r.l; o.g.position.y=o.y0+r.h; } if(o.g.visible&&i==='0'&&st.volant){ o.g.updateMatrixWorld(true); const vo=st.volant; vo.updateMatrixWorld(true); [['l',2.75],['r',.39]].forEach(k=>{ const p=new T3.Vector3(Math.cos(k[1])*.184,Math.sin(k[1])*.184,.055); bras(o.h,k[0],vo.localToWorld(p)); }); } }
};
window.VIE=V;
})();
