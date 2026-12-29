/* PERSONNAGES : gestes d'Hiroshima sur les corps de Cockpit School.
   Les gestes (projet « Atomic Reaction » de l'auteur) donnent des angles d'articulation ; ici, chaque os du modèle réaliste
   (Quaternius, CC0) est orienté dans la direction que demandent ces angles. Le visage, les vêtements et les mains ne changent pas. */
(function(){
'use strict';
const T3=THREE, PO={}, ob=()=>({x:0,y:0,z:0});
const J={hips:{position:{y:.82},rotation:ob()},torso:{rotation:ob()},headX:0,headY:0,legs:[0,0].map(()=>({rotation:ob()})),knees:[0,0].map(()=>({rotation:ob()})),ankles:[0,0].map(()=>({rotation:ob()})),arms:[0,0].map(()=>({rotation:ob()})),elbows:[0,0].map(()=>({rotation:ob()}))};
function zero(){ J.hips.position.y=.82; J.headX=J.headY=0; [J.hips,J.torso,...J.legs,...J.knees,...J.ankles,...J.arms,...J.elbows].forEach(o=>{ o.rotation.x=o.rotation.y=o.rotation.z=0; }); }
function debout(f=.04){ J.legs.forEach(l=>l.rotation.x=-f); J.knees.forEach(k=>k.rotation.x=f*2); J.ankles.forEach(a=>a.rotation.x=-f); J.hips.position.y=.82-f*.05; }
const bras=(i,x,z,c)=>{ J.arms[i].rotation.x=x; J.arms[i].rotation.z=z; J.elbows[i].rotation.x=c; };
/* s, c : sinus et cosinus de la phase ; a : avancement du geste de 0 à 1. Renvoie l'inclinaison du buste. */
const G=PO.gestes={
 salut(s,c,a){ debout(); bras(0,.04,.07,-.12); bras(1,-.05*a,-.07,-.1); J.headX=.15*a; return a*.55; },                       // salut japonais
 parle(s,c){ debout(); bras(0,.04,.07,-.15); bras(1,-.55+.25*s,-.1,-1-.2*s); J.headY=.12*c; return .03; },
 ecoute(s,c){ debout(); bras(0,-.25,-.12,-1.5); bras(1,-.25,.12,-1.5); J.headX=.06+.05*s; return .02; },
 signe(s,c,a){ debout(); bras(0,.04,.07,-.12); bras(1,-2.75*a,-.25-.22*s*a,-.35-.35*a+.25*s*a); return -.03; },               // fait signe de la main
 course(s,c){ J.legs[0].rotation.x=-.8*s-.1; J.legs[1].rotation.x=.8*s-.1; J.knees[0].rotation.x=.25+1.3*Math.max(0,c); J.knees[1].rotation.x=.25+1.3*Math.max(0,-c); J.ankles[0].rotation.x=.25*s; J.ankles[1].rotation.x=-.25*s; bras(0,.7*s,.1,-1.35); bras(1,-.7*s,-.1,-1.35); J.hips.position.y=.79+.025*Math.abs(s); J.torso.rotation.y=.12*s; return .16; },
 velo(s,c){ [s,-s].forEach((k,i)=>{ J.legs[i].rotation.x=-1.08-.38*k; J.legs[i].rotation.z=i?-.04:.04; J.knees[i].rotation.x=1.22+.50*k; J.ankles[i].rotation.x=-.05-.12*k; }); bras(0,-1.15,.05,-.25); bras(1,-1.15,-.05,-.25); J.headX=-.42; return .52; },
 moto(){ [0,1].forEach(i=>{ J.legs[i].rotation.x=-1.12; J.legs[i].rotation.z=i?-.24:.24; J.knees[i].rotation.x=1.30; J.ankles[i].rotation.x=-.15; }); bras(0,-1.05,.12,-.5); bras(1,-1.05,-.12,-.5); J.headX=-.18; return .22; },
 accordeon(s){ debout(); bras(0,-.75,.35,-1.05); bras(1,-.75,-.35,-1.05); J.headX=.12; J.headY=.10*s; return .02; },
 porte(s,c){ debout(); bras(0,-.62,-.10,-.95); bras(1,-.62,.10,-.95); return -.05; },
 guidon(){ debout(.12); bras(0,-.80,.02,-.62); bras(1,-.80,-.02,-.62); return .06; },
 photo(s,c,a){ debout(); bras(0,-1.25*a,-.22,-1.45*a); bras(1,-1.25*a,.22,-1.45*a); J.headX=-.10*a; return -.03*a; },
 montre(s,c,a){ debout(); bras(0,.04,.07,-.12); bras(1,-1.45*a,-.15,-.12); J.headY=-.2*a; return .02; },
 surpris(s,c,a){ debout(.1); bras(0,-1.9*a,-.25,-1.7*a); bras(1,-1.9*a,.25,-1.7*a); J.headX=-.12*a; return -.08*a; }};
/* repos : jambes [x,y,z], genoux, chevilles, bras [x,z], coudes, hauteur du bassin, inclinaison, tête */
const REPOS={
 accroupi:{legs:[[-2.05,0,.32],[-2.05,0,-.32]],knees:[2.55,2.55],ankles:[-.45,-.45],arms:[[-.95,-.25],[-.95,.25]],elbows:[-.75,-.75],h:.30,lean:.55,tete:-.35},
 lacet:{legs:[[-1.5,0,0],[.05,0,0]],knees:[1.5,1.6],ankles:[0,-.9],arms:[[-1.05,-.1],[-1.15,.1]],elbows:[-.3,-.25],h:.47,lean:.55,tete:.25},
 tailleur:{legs:[[-1.45,.25,.85],[-1.45,-.25,-.85]],knees:[2.35,2.35],ankles:[-.3,-.3],arms:[[-.55,-.2],[-.55,.2]],elbows:[-.9,-.9],h:.12,lean:.12,tete:-.08},
 sol:{legs:[[-2.3,0,.13],[-2.3,0,-.13]],knees:[1.58,1.58],ankles:[.72,.72],arms:[[-.85,-.12],[-.85,.12]],elbows:[-.55,-.55],h:.12,lean:.10,tete:.12},
 seiza:{legs:[[-1.5,0,0],[-1.5,0,0]],knees:[2.9,2.9],ankles:[-1.35,-1.35],arms:[[-.35,-.15],[-.35,.15]],elbows:[-.6,-.6],h:.36,lean:.05}};
for(const k in REPOS) G[k]=(s,c,a)=>{ const T=REPOS[k],L=(x,y)=>x+(y-x)*a; for(let i=0;i<2;i++){ const g=T.legs[i]; Object.assign(J.legs[i].rotation,{x:L(-.04,g[0]),y:L(0,g[1]),z:L(0,g[2])}); J.knees[i].rotation.x=L(.08,T.knees[i]); J.ankles[i].rotation.x=L(-.04,T.ankles[i]); bras(i,L(.04,T.arms[i][0]),L(i?-.07:.07,T.arms[i][1]),L(-.12,T.elbows[i])); } J.hips.position.y=L(.818,T.h); J.headX=L(0,T.tete||0); return L(0,T.lean); };
/* ---------- Application aux os ---------- */
const v=()=>new T3.Vector3(),q=()=>new T3.Quaternion(),a0=v(),b0=v(),d0=v(),d1=v(),qa=q(),qb=q(),qc=q(),qp=q(),E=new T3.Euler(),BAS=new T3.Vector3(0,-1,0),PIED=new T3.Vector3(0,-.38,.925),X=new T3.Vector3(1,0,0);
function os(h){ if(h.squel) return h.squel; const B={}; h.obj.traverse(o=>{ if(o.isBone) B[o.name]=o; }); h.y0=h.obj.position.y; return h.squel=B; }
/* oriente l'os vers une direction du monde, en gardant sa torsion ; w mélange avec l'animation d'origine */
function viser(o,bout,dir,w){ if(!o||!bout) return; o.updateWorldMatrix(true,false); bout.updateWorldMatrix(false,false); o.getWorldPosition(a0); bout.getWorldPosition(b0); b0.sub(a0).normalize(); qa.setFromUnitVectors(b0,dir); o.getWorldQuaternion(qb); o.parent.getWorldQuaternion(qp); qc.copy(qp.invert()).multiply(qa.multiply(qb)); if(w<1) o.quaternion.slerp(qc,w); else o.quaternion.copy(qc); o.updateMatrixWorld(true); }
function incliner(o,Q,ang,axe,w){ if(!o||!ang) return; o.updateWorldMatrix(true,false); d0.copy(axe).applyQuaternion(Q); qa.setFromAxisAngle(d0,ang*w); o.getWorldQuaternion(qb); o.parent.getWorldQuaternion(qp); o.quaternion.copy(qp.invert()).multiply(qa.multiply(qb)); o.updateMatrixWorld(true); }
const Q=q(),R1=q(),R2=q(),Y=new T3.Vector3(0,1,0),L_=['l','r'];
/* Un geste s'ajoute à l'animation. Or la bibliothèque 3D ne réécrit un os que si sa valeur animée a changé depuis l'image d'avant :
   un os immobile gardait le geste précédent, le suivant s'y ajoutait, et le buste tournait sur lui-même comme une roue.
   Chaque os retrouve donc d'abord sa pose animée ; la rotation ne peut plus s'accumuler, même en pause. */
const TOUCHES=['spine_01','spine_02','Head','head'].concat(...L_.map(c=>['thigh_','calf_','foot_','upperarm_','lowerarm_'].map(n=>n+c)));
function rendre(h,B){ const S=h.sources; if(S) for(const n in S) if(B[n].quaternion.equals(S[n].apres)) B[n].quaternion.copy(S[n].avant); }
function noter(h,B,k){ const S=h.sources||(h.sources={}); TOUCHES.forEach(n=>{ if(B[n]) (S[n]||(S[n]={avant:q(),apres:q()}))[k].copy(B[n].quaternion); }); }
PO.appliquer=function(h,nom,phase,avance,w){ const B=os(h); if(!G[nom]||!B.pelvis) return false; rendre(h,B); noter(h,B,'avant'); zero(); const lean=G[nom](Math.sin(phase),Math.cos(phase),avance==null?1:avance)||0; w=w==null?1:w;
  h.obj.position.y=h.y0; h.obj.updateMatrixWorld(true); h.obj.getWorldQuaternion(Q); if(!h.hb){ B.pelvis.getWorldPosition(a0); h.obj.getWorldPosition(b0); h.hb=Math.max(.6,a0.y-b0.y); }
  incliner(B.spine_01,Q,lean*.5,X,w); incliner(B.spine_02,Q,lean*.5,X,w); incliner(B.spine_02,Q,J.torso.rotation.y,Y,w); incliner(B.Head||B.head,Q,J.headX,X,w); incliner(B.Head||B.head,Q,J.headY,Y,w);
  for(let i=0;i<2;i++){ const c=L_[i],g=J.legs[i].rotation,m=J.arms[i].rotation;
    R1.setFromEuler(E.set(g.x,g.y,g.z)); d1.copy(BAS).applyQuaternion(R1).applyQuaternion(Q); viser(B['thigh_'+c],B['calf_'+c],d1.clone(),w);
    R2.setFromAxisAngle(X,J.knees[i].rotation.x); R1.multiply(R2); d1.copy(BAS).applyQuaternion(R1).applyQuaternion(Q); viser(B['calf_'+c],B['foot_'+c],d1.clone(),w);
    R2.setFromAxisAngle(X,J.ankles[i].rotation.x); R1.multiply(R2); d1.copy(PIED).applyQuaternion(R1).applyQuaternion(Q); viser(B['foot_'+c],B['ball_'+c],d1.clone(),w);
    R1.setFromAxisAngle(X,lean).multiply(R2.setFromEuler(E.set(m.x,0,m.z))); d1.copy(BAS).applyQuaternion(R1).applyQuaternion(Q); viser(B['upperarm_'+c],B['lowerarm_'+c],d1.clone(),w);
    R1.multiply(R2.setFromAxisAngle(X,J.elbows[i].rotation.x)); d1.copy(BAS).applyQuaternion(R1).applyQuaternion(Q); viser(B['lowerarm_'+c],B['hand_'+c],d1.clone(),w); }
  // le pied le plus bas reste posé sur le sol, quelle que soit la taille de la personne
  h.obj.getWorldPosition(b0); let bas=1e9; ['foot_l','foot_r','ball_l','ball_r','calf_l','calf_r','pelvis'].forEach((n,k)=>{ const o=B[n]; if(!o) return; o.getWorldPosition(a0); bas=Math.min(bas,a0.y-b0.y-[.085,.085,.03,.03,.06,.06,.10][k]); }); const vol=nom==='course'?.05*Math.abs(Math.cos(phase)):0; h.obj.position.y=h.y0+(-bas+vol)*w; noter(h,B,'apres'); h.obj.updateMatrixWorld(true); return true; };
PO.lacher=h=>{ if(!h||!h.squel) return; if(h.sources){ rendre(h,h.squel); h.sources=null; } if(h.obj.position.y!==h.y0) h.obj.position.y=h.y0; };
window.POSTURES=PO;
})();
