/* VTC SIMULATOR : places réellement présentes dans la voiture choisie, d'après le nombre de places et de portes de sa fiche.
   Deux places : pas de banquette, pas de portes ni de vitres arrière, une cloison derrière les sièges. Quatre places : pas de place centrale à l'arrière.
   Formes et cotes de la cloison et de la console arrière : [ESTIMÉ]. 
   Sept à neuf places : un troisième rang, et une place centrale à l'avant pour neuf places. Disposition des rangs [RÉFÉRENCÉ], sources dans donnees/postes.js :
     jogger 2+3+2, siège du deuxième rang qui se rabat puis se relève, troisième rang rabattable ; v220d 2+3+3 ; proace 3+3+3, banquettes repliables et relevables 2/3 - 1/3.
   Cotes des sièges, côté du siège relevable et arrière de l'habitacle : [ESTIMÉ]. */
(function(){
'use strict';
const P={},T3=typeof THREE==='undefined'?null:THREE,li=x=>{ x=x<0?0:x>1?1:x; return x*x*(3-2*x); };
/* r2, r3 : position du dossier des deuxième et troisième rangs ; x3 : places du troisième rang ; av : siège avant droit avancé ; rabat : troisième rang rabattable */
const RANGS={jogger:{r2:1.06,r3:1.84,x3:[-.34,null,.34],av:-.10,rabat:1},v220d:{r2:1.30,r3:2.16,x3:[-.44,0,.44]},proace:{r2:1.30,r3:2.22,x3:[-.44,0,.44],trois:1}};
P.rangs=v=>v&&RANGS[v.id]||null;
P.deux=v=>v.places===2;
/* Indices des places de HABITACLE.SIEGES : 0 conducteur, 1 avant droit, 2 arrière gauche, 3 arrière milieu, 4 arrière droit, 6 à 8 troisième rang, 9 avant milieu ; 5 désigne la vue de dehors */
P.liste=v=>{ const r=P.rangs(v); if(r) return [0].concat(r.trois?[9]:[],[1,2,3,4,6],r.x3[1]==null?[]:[7],[8]); return P.deux(v)?[0,1]:v.places===4?[0,1,2,4]:[0,1,2,3,4]; };
P.avant=i=>+i<2||+i===9;
P.fond=i=>+i>5&&+i<9; // troisième rang
/* Ordre dans lequel les clients occupent les places. Dans la Jogger, la place avant passe avant le troisième rang, qui prend celle des bagages. */
P.ordre=v=>{ const r=P.rangs(v); return (r&&!r.rabat?[4,2,3,6,8,7,1,9]:[4,2,3,1,6,8]).filter(i=>P.liste(v).includes(i)); };
/* Portes arrière coulissantes des deux grands modèles à cinq portes « van ». assist : porte motorisée, qui repart en arrière devant un obstacle ; demi : trappe à carburant ouverte, la porte gauche s'arrête à mi-course [RÉFÉRENCÉ, donnees/postes.js].
   t : durée d'ouverture (s), écart de 20 cm vers l'extérieur et recul de 1,10 m : [ESTIMÉ]. */
const GLISSE={v220d:{assist:1,t:2.4},proace:{t:1.5}};
P.glisse=(v,i)=>v&&(i==null||i>1)&&GLISSE[v.id]||null;
/* Trajet : la porte se décolle de la caisse, puis recule le long du flanc */
P.course=q=>[.20*li(q/.14),1.10*li((q-.08)/.92)];
/* Quelqu'un passe-t-il par cette porte ? */
P.passage=(st,i)=>i===3&&MONTEE.actif(st)&&(st.bord.L||[]).some(p=>!PLACES.avant(p.i)&&['ouvre','seuil','baisse','tourne','leve','marche'].includes(p.k));
P.portes=v=>v.portes&&v.portes<4?2:4;
/* Clients transportables : les places de la voiture, moins le conducteur */
P.clients=v=>P.liste(v).length-1;
/* Nombre de clients et bagages d'une demande : jusqu'à la capacité ; troisième rang de la Jogger occupé, il ne reste pas de place pour une valise */
P.demande=(v,o)=>{ const n=P.clients(v); if(n>4&&o.pers>2&&Math.random()<.5) o.pers+=Math.ceil(Math.random()*(n-o.pers)); o.pers=Math.min(o.pers,n); if(v.id==='jogger'&&o.pers>4) o.bagages='Aucun'; return o; };
/* Chaque voiture replace les sièges avant que l'habitacle se construise. Une seule voiture est conduite à la fois. */
let base=null;
P.placer=v=>{ const S=HABITACLE.SIEGES; if(!base) base=S.map(s=>Object.assign({},s)); S.forEach((s,i)=>Object.assign(s,base[i])); const r=P.rangs(v); if(!r) return;
  [2,3,4].forEach(i=>{ S[i].dos+=r.r2-1.30; S[i].z+=r.r2-1.30; }); [6,7,8].forEach((i,k)=>{ S[i].dos=r.r3; S[i].z=r.r3-.32; if(r.x3[k]!=null) S[i].x=r.x3[k]; });
  if(r.av){ S[1].dos+=r.av; S[1].z+=r.av; } if(r.trois){ S[1].x=.54; Object.assign(S[9],{x:.12,z:.11,dos:.45}); } };
P.amenager=(st,o)=>{ const v=st.voiture,{G,m,nappe,serie,arrondi,add,poutre}=o,oter=q=>{ if(q&&q.parent) q.parent.remove(q); };
  if(P.rangs(v)) return rangees(st,o,oter);
  if(P.liste(v).length===4){ st.banquette.filter(q=>q.position.x===0&&Math.abs(q.position.z-1.475)<.002).forEach(oter); add(arrondi(.26,.18,.46,.05,.03),m.cuir,0,.60,1.06); add(arrondi(.22,.10,.30,.04,.03),m.cuirB,0,.74,1.12); }
  if(!P.deux(v)) return;
  st.banquette.forEach(oter); [2,3].forEach(i=>{ const g=st.ouv.porte[i].g; st.zones=st.zones.filter(z=>{ let q=z; while(q&&q!==g) q=q.parent; return !q; }); oter(g); });
  // flancs fermés derrière les portes, puis cloison percée d'une lunette
  [-1,1].forEach(k=>add(nappe(serie(.335,.84,4),z=>[[k*.62,1.42,z],[k*.82,1.06,z],[k*.85,.90,z],[k*.83,.55,z],[k*.83,.21,z]]),m.cuir));
  const pan=(w,h,x,y,mt)=>add(new T3.BoxGeometry(w,h,.05),mt||m.cuir,x,y,.84); pan(1.66,.86,0,.63); pan(1.30,.12,0,1.40); [-1,1].forEach(k=>pan(.30,.30,k*.56,1.20)); add(new T3.PlaneGeometry(.84,.28),st.verre,0,1.20,.84); };
/* ---------- Sept à neuf places ---------- */
function rangees(st,o,oter){ const v=st.voiture,r=P.rangs(v),{G,m,nappe,serie,arrondi,add,poutre}=o,zb=-(v.dim?1.25+({mono:.36,van:.30}[v.forme])+v.dim.po-v.dim.L:-2.1)-.07; st.rang={r,zb};
  const M=(p,g,mt,x,y,z,rx)=>{ const q=new T3.Mesh(g,mt); q.position.set(x,y,z); q.rotation.x=rx||0; p.add(q); return q; },zone=(p,w,h,l,x,y,z,nom,f)=>{ const q=M(p,new T3.BoxGeometry(w,h,l),st.invisible,x,y,z); q.userData={nom,act:f}; st.zones.push(q); return q; };
  st.banquette.concat(st.arriere,st.montantsAr,[st.pavillon]).forEach(oter);
  /* Un siège ou une banquette : assise, puis dossier et appuie-tête sur une charnière au bas du dossier. L'ensemble pivote sur le bord avant de l'assise. */
  const siege=(x,w,dos,tetes,h)=>{ const B=new T3.Group(),D=new T3.Group(),y0=.45,z0=dos-.38,H=h||.60; B.position.set(x,y0,z0); G.add(B); M(B,arrondi(w,.14,.40,.06,.04),m.cuirB,0,.04,dos-.17-z0,.08); D.position.set(0,.10,dos+.005-z0); B.add(D); M(D,arrondi(w-.02,H,.13,.09,.045),m.cuirB,0,H/2-.01,.075,.24); tetes.forEach(t=>M(D,arrondi(.24,.14,.08,.05,.03),m.cuirB,t-x,H+.055,.075+(H/2+.06)*.245,.16)); return {B,D}; };
  const g2=siege(-.25,.94,r.r2,[-.44,0]),a=st.rang.acces=siege(.485,.46,r.r2,[.44]); zone(a.D,.40,.16,.14,0,.60,.20,'Siège arrière droit : accès au troisième rang',()=>EQUIP.actions.acces(st));
  const L3=r.x3.filter(x=>x!=null); st.rang.deux=[g2,a]; st.rang.fond=r.rabat?L3.map(x=>siege(x,.50,r.r3,[x],.52)):[siege(0,1.40,r.r3,L3)]; if(r.rabat) st.rang.fond.forEach(q=>zone(q.D,.30,.24,.26,0,.56,.16,'Troisième rang : rabattre ou relever',()=>EQUIP.actions.rang3(st)));
  if(r.av) st.siegeP.forEach(q=>{ q.position.z+=r.av; }); // la couture est un tube posé à l'origine : elle suit aussi
  // ceintures rangées contre les montants
  st.sangles={}; [[2,-1,r.r2],[4,1,r.r2],[6,-1,r.r3],[8,1,r.r3]].forEach(([i,k,d])=>{ st.sangles[i]=add(nappe(serie(0,1,8),t=>[[k*(.76-t*.02),1.16-t*.58,d+.14-t*.10],[k*(.735-t*.02),1.16-t*.58,d+.135-t*.10]]),m.noir); });
  // plancher, pavillon, flancs, vitres fixes et hayon jusqu'à l'arrière réel du modèle
  add(new T3.PlaneGeometry(1.72,zb-1.5),m.noir,0,.209,(zb+1.5)/2,-Math.PI/2);
  add(nappe(serie(-.62,.62,20),x=>[[-.215,.0],[-.20,.018],[0,.03],[.5,.036],[1.0,.03],[1.35,.028],[zb-.3,.024],[zb,.01]].map(p=>[x,1.425+p[1]*(1.4-Math.pow(Math.abs(x)/.62,2)),p[0]])),m.tissu);
  [-1,1].forEach(k=>{ poutre([k*.60,1.44,.98],[k*.60,1.435,zb],.07,.05,m.tissu,G); const bande=(z0,z1,mt)=>add(nappe(serie(z0,z1,4),z=>[[k*.62,1.43,z],[k*.74,1.19,z],[k*.862,.935,z]]),mt);
    bande(1.32,1.46,m.tissu); bande(1.46,zb-.17,st.verre); bande(zb-.17,zb,m.tissu); add(nappe(serie(1.60,zb,6),z=>[[k*.865,.945,z],[k*.825,.93,z],[k*.79,.78,z],[k*.78,.70,z],[k*.82,.55,z],[k*.80,.20,z]]),m.cuir); });
  const h=st.ouv.coffre=new T3.Group(); h.position.set(0,1.43,zb); G.add(h); M(h,new T3.BoxGeometry(1.62,.74,.04),m.tissu,0,-.86,0); M(h,new T3.BoxGeometry(1.24,.07,.04),m.tissu,0,-.03,0); [-1,1].forEach(k=>poutre([k*.60,-.03,0],[k*.78,-.50,0],.12,.04,m.tissu,h)); M(h,new T3.PlaneGeometry(1.40,.46),st.verre,0,-.28,.01);
  if(r.trois){ // banquette avant à trois places : siège droit resserré, siège central, console raccourcie sous les jambes, plus d'accoudoir central
    st.siegeP.forEach(oter); st.siegeP=[]; [[.54,.42,.40],[.12,.42,.45]].forEach(([x,w,d])=>{ const q=siege(x,w,d,[x]); st.siegeP.push(q.B); }); st.console.concat(st.accB).forEach(oter); st.zones=st.zones.filter(z=>z.userData.nom!=='Accoudoir : rangement');
    const c=[[.70,-.735],[.665,-.66],[.625,-.50],[.604,-.36],[.60,-.25]]; add(nappe(serie(-.135,.135,10),x=>c.map(p=>[x,p[0]-.02*Math.pow(Math.abs(x)/.135,4),p[1]])),m.tole); [-1,1].forEach(k=>add(nappe(serie(0,1,3),t=>c.map(p=>[k*(.135+t*.012),p[0]-.02-t*.45,p[1]])),m.cuir)); add(new T3.BoxGeometry(.28,.40,.012),m.cuir,0,.385,-.25); } }
/* ---------- Commandes ---------- */
const non=(st,t)=>{ EQUIP.bruit(st,'refus'); st.api.toast(st,t,'warn'); return false; },arrete=st=>Math.abs(st.car.v)<.3,assis=(st,f)=>Object.keys(st.occ||{}).some(i=>f(+i)&&!st.occ[i].bouge);
/* Un siège relevé ou un dossier à plat ne reçoit personne */
P.replie=(st,i)=>{ const e=st.eq||{}; return !!P.rangs(st.voiture)&&(i===4&&!!e.accesBut||P.fond(i)&&!!e.rang3But); };
P.valises=st=>ACCESSOIRES.etat(st).val.some(v=>v.ou==='coffre');
P.brancher=()=>Object.assign(EQUIP.actions,{
  acces(st){ const e=st.eq; if(!P.rangs(st.voiture)) return non(st,'Pas de troisième rang sur ce modèle'); if(!arrete(st)) return non(st,'Basculez ce siège à l’arrêt'); if(MONTEE.actif(st)) return non(st,'Vos passagers se servent déjà de ce siège'); if(!e.accesBut&&assis(st,i=>i===4)) return non(st,'Quelqu’un est assis sur ce siège'); if(!e.accesBut&&st.siege===4&&!st.dehors) return non(st,'Changez d’abord de place : vous êtes assis sur ce siège'); e.accesBut=e.accesBut?0:1; EQUIP.bruit(st,'clic'); st.api.toast(st,e.accesBut?'Dossier rabattu, puis siège relevé : le troisième rang est accessible':'Siège du deuxième rang remis en place','info'); },
  rang3(st){ const e=st.eq,r=P.rangs(st.voiture); if(!r||!r.rabat) return non(st,'Le troisième rang ne se rabat pas ici'); if(!arrete(st)) return non(st,'Rabattez le troisième rang à l’arrêt'); if(!e.rang3But&&(assis(st,P.fond)||P.fond(st.siege)&&!st.dehors)) return non(st,'Quelqu’un est assis au troisième rang'); if(e.rang3But&&P.valises(st)) return non(st,'Des valises sont posées sur le troisième rang'); e.rang3But=e.rang3But?0:1; EQUIP.bruit(st,'clic'); st.api.toast(st,e.rang3But?'Troisième rang rabattu : place pour les valises':'Troisième rang relevé','info'); }
});
P.section=(st,B)=>{ const r=P.rangs(st.voiture); return r?B('acces','Accès au troisième rang')+(r.rabat?B('rang3','Rabattre le troisième rang'):''):''; };
P.maj=(st,on)=>{ if(P.rangs(st.voiture)){ on('acces',st.eq.accesBut); on('rang3',st.eq.rang3But); } };
/* Refus de charger une valise, ou texte vide */
P.coffrePlein=st=>{ const r=P.rangs(st.voiture); return r&&r.rabat&&(st.eq.rang3||0)<.98?'Rabattez d’abord le troisième rang : il ne reste pas de place derrière lui':''; };
P.valise=(st,i)=>{ const q=st.rang; return !q?null:q.r.rabat?[-.46+i*.46,.72,1.64]:[-.46+i*.46,.215,q.zb-.125]; };
P.temps=(st,dt)=>{ const e=st.eq,r=P.rangs(st.voiture); if(!r) return; if(e.rang3But==null) e.rang3=e.rang3But=r.rabat&&ACCESSOIRES.etat(st).n&&!Object.keys(VIE.equipage(st,true)).some(P.fond)?1:0; e.acces=e.acces||0; e.accesBut=e.accesBut||0;
  [['acces','accesBut',1.3],['rang3','rang3But',1]].forEach(([k,b,t])=>{ const d=e[b]-e[k]; if(d) e[k]+=Math.sign(d)*Math.min(Math.abs(d),dt/t); });
  if(e.acces>.05&&Math.abs(st.car.v)>1.4){ if(!e._acc){ e._acc=1; st.fauter&&st.fauter(assis(st,P.fond)?'Conduite avec un siège relevé devant un passager du troisième rang':'Conduite avec un siège relevé, non verrouillé',1,'siege'); } } else if(e.acces<.02) e._acc=0; };
P.rendu=st=>{ const q=st.rang,e=st.eq; if(!q) return; const a=e.acces||0; q.acces.D.rotation.x=-li(a*2)*1.72; q.acces.B.rotation.x=-li(a*2-1)*1.38; q.fond.forEach(f=>{ f.D.rotation.x=-li(e.rang3||0)*1.72; }); };
window.PLACES=P;
})();
