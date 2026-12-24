/* VTC SIMULATOR : voitures au choix. Noms inventés ; masse, puissance et traînée dans l'ordre de grandeur de voitures existantes.
   m masse (kg), P puissance (W), F effort maxi au démarrage (N), SCx (m²), mu adhérence, mot part du poids sur les roues motrices,
   app appui aérodynamique (m²), vmax (m/s), rap vitesses maxi de chaque rapport (km/h). */
(function(){
'use strict';
const L=[
 {id:'hybride',n:'Berline hybride',d:'La voiture du chauffeur, celle des cours.',type:'hybride',col:0x23272d,m:1420,P:90000,F:4900,SCx:.528,lat:7.5,vmax:50,cad:180,cyl:4},
 {id:'citadine',n:'Citadine électrique',d:'Légère et silencieuse, pour la ville.',type:'electrique',col:0x2f7f8f,m:1250,P:70000,F:3900,SCx:.62,mu:.95,mot:.6,app:0,lat:7.2,vmax:140/3.6,cad:180,cyl:4},
 {id:'gt',n:'GT huit cylindres',d:'Grand tourisme de 610 ch, 1 600 kg.',type:'thermique',rapide:1,col:0x9c1f1a,m:1600,P:450000,F:13500,SCx:.66,mu:1.15,mot:.62,app:.25,lat:10.5,vmax:320/3.6,cad:360,cyl:8,rouge:7800,rap:[72,118,164,214,268,325]},
 {id:'seize',n:'Hypercar seize cylindres',d:'1 500 ch, 2 000 kg, quatre roues motrices, bridée à 420 km/h.',type:'thermique',rapide:1,col:0x1b3f7d,m:2000,P:1103000,F:24000,SCx:.74,mu:1.25,mot:1,app:.7,lat:12.5,vmax:420/3.6,cad:540,cyl:16,rouge:6700,rap:[104,158,212,272,336,398,440]},
 {id:'plume',n:'Hypercar ultralégère',d:'1 600 ch pour 1 420 kg, roues arrière motrices. Vitesse maximale théorique.',type:'thermique',rapide:1,col:0xc7862a,m:1420,P:1177000,F:17500,SCx:.62,mu:1.28,mot:.66,app:.6,lat:13,vmax:500/3.6,cad:540,cyl:8,rouge:8500,rap:[118,178,240,304,372,440,505]}
];
const V={liste:L,trouver:id=>L.find(x=>x.id===id)||L[0]}, g=9.81;
/* Forces d'une voiture autre que l'hybride : adhérence, puissance, air, freins. Tout le reste (compteur, son, scène) lit la même vitesse. */
V.forces=(v,c,vit,pluie)=>{ const a=Math.abs(vit),mu=v.mu*(pluie?.62:1),N=v.m*g+.6*v.app*a*a, moteur=a>=v.vmax?0:c.throttle*Math.min(v.F,mu*N*v.mot,.9*v.P/Math.max(a,3)); return {Fd:moteur,Fb:c.brake*mu*N*.95,drag:.6*v.SCx*vit*a,lat:v.lat*(pluie?.62:1)*(1+.6*v.app*a*a/(v.m*g))}; };
V.boite=(v,vit)=>{ const k=Math.abs(vit)*3.6,i=v.rap?Math.max(0,v.rap.findIndex(x=>k<x*.97)):0,r=k>=v.rap[v.rap.length-1]*.97?v.rap.length-1:i; return {rapport:r+1,regime:Math.max(900,v.rouge*k/v.rap[r])}; };
/* Mesures affichées en mode fantaisiste : temps depuis l'arrêt et distance de freinage réellement parcourue. */
V.mesurer=(st,dt)=>{ const c=st.car,k=c.v*3.6,m=st.mes||(st.mes={t:0,max:0,p:{},fr:null}); if(k<1){ m.t=0; m.part=1; } else if(m.part){ m.t+=dt; for(const x of [100,200,300,400]) if(k>=x&&m.p[x]==null) m.p[x]=m.t; } m.max=Math.max(m.max,k);
  if(c.brake>.3&&k>60){ if(!m.f0) m.f0={v:k,s:c.dist}; } else if(m.f0&&c.brake<.1&&k>5) m.f0=null; if(m.f0&&k<1){ m.fr={v:m.f0.v,d:c.dist-m.f0.s}; m.f0=null; } };
window.VOITURES=V;
})();
