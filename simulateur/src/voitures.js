/* VTC SIMULATOR : voitures au choix. Cinq voitures inventées, puis les modèles de marque de donnees/marques.js, avec leurs valeurs publiées.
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
const g=9.81;
/* ---------- Modèles de marque ---------- */
const ENERGIES={e:'Électrique',d:'Diesel',h:'Hybride',g:'GPL',x:'Exception'}, GENRE={tri:'Berline',fast:'Berline',break:'Break',mono:'Monospace',suv:'SUV',suvc:'SUV',van:'Van',hyper:'Hypercar'};
const PEINTURE=[0x1d2024,0xe4e7ea,0x5b6167,0x22395f,0x8b9298,0x7c1f1f,0x2f4a3c];
/* Rayon d'une roue d'après la taille inscrite sur le pneu, par exemple 225/55R17 [CALCULÉ] */
const rayon=t=>{ const [,l,h,j]=t.match(/(\d+)\/(\d+)R(\d+)/).map(Number); return j*.0127+l*h/1e5; };
MARQUES_REELLES.split('\n').forEach((ligne,i)=>{ const [id,marque,modele,gen,an,en,forme,...r]=ligne.split('|'),[lo,la,ha,emp,po,m,ch,vm,t100,cx,places,portes]=r.slice(0,12).map(Number),[motrices,pneus,src,est]=r.slice(12);
  const x=en==='x',hyper=forme==='hyper',elec=en==='e'||id==='cayenne',type=elec?'electrique':en==='h'?'hybridation':'thermique',mu=hyper?1.3:1,mot=motrices==='4'?1:motrices==='ar'?.64:.60,vmax=vm/3.6;
  const v={id,marque,modele,gen,an:+an,en,forme,dim:{L:lo/1e3,W:la/1e3,H:ha/1e3,emp:emp/1e3,po:po/1e3,R:rayon(pneus)},pneus,ch,t100,cx,places,portes,motrices,est:est?est.split(', '):[],src:src.startsWith('http')?src:'https://www.auto-data.net/en/'+src,
    n:marque+' '+modele,generique:GENRE[forme]+' '+ENERGIES[elec?'e':en].toLowerCase().replace('gpl','GPL').replace('exception','').trim(),d:ch+' ch, '+(lo/1e3).toFixed(2).replace('.',',')+' m, '+places+' places',
    type,rapide:hyper?1:0,col:PEINTURE[i%PEINTURE.length],m,P:Math.round(ch*735.5),mu,mot,app:hyper?.6:0,lat:hyper?12.5:8,vmax,cad:vm<=180?180:vm<=265?270:540,cyl:hyper?(id==='chiron'?16:8):4,
    SCx:id==='cayenne'?cx*2.85:cx*.85*la*ha/1e6}; // surface frontale : 85 % du rectangle largeur × hauteur [ESTIMÉ], sauf Cayenne (2,85 m², Porsche)
  if(type==='thermique'){ v.rouge=hyper?(id==='chiron'?6700:id==='jesko'?8500:8200):en==='d'?4600:6000; v.rap=(hyper?[.25,.38,.52,.66,.82,.96,1.05]:[.17,.27,.40,.54,.70,.88,1.08]).map(k=>Math.round(k*vm)); } // étagement [ESTIMÉ]
  /* Poste de conduite propre au modèle (donnees/postes.js). Avec un nombre de rapports publié, les vitesses maxi suivent une progression régulière [ESTIMÉ]. */
  const p=v.poste=POSTES[id]||null,q1=p&&(p.bvm||hyper)?.24:.15; if(p&&p.rap){ v.rouge=v.rouge||6500; v.rap=Array.from({length:p.rap},(_,k)=>Math.round(vm*q1*Math.pow(1.12/q1,k/(p.rap-1)))); }
  /* Effort de démarrage : celui qui donne le 0 à 100 km/h publié, dans la limite de l'adhérence. Calculé au premier usage. */
  let F=0; Object.defineProperty(v,'F',{enumerable:true,get(){ if(F) return F; let a=1500,b=mu*m*g*1.05; for(let k=0;k<18;k++){ F=(a+b)/2; let u=0,t=0; while(u<27.78&&t<30){ const f=V.forces(v,{throttle:1,brake:0},u); u+=(f.Fd-f.drag-.011*m*g)/m*.02; t+=.02; } if(t>t100) a=F; else b=F; } return F=(a+b)/2; }});
  L.push(v); });
const V={liste:L,ENERGIES,trouver:id=>L.find(x=>x.id===id)||L[0]};
/* Critères d'une voiture de VTC (service-public.gouv.fr, F31027, vérifié le 12/08/2026). Ils ne s'appliquent ni aux hybrides ni aux électriques, sauf le nombre de places, gardé ici par prudence.
   L'âge (7 ans au plus) dépend de l'exemplaire, pas du modèle : il est rappelé à l'écran, pas calculé. */
V.vtc=v=>{ const non=[]; if(!v.dim) return {ok:true,non}; if(v.places<4||v.places>9) non.push('de 4 à 9 places'); if(v.portes<4) non.push('4 portes au moins'); const exempt=v.type!=='thermique'; if(!exempt){ if(v.dim.L<4.5) non.push('4,50 m de long'); if(v.dim.W<1.7) non.push('1,70 m de large'); if(v.P<84000) non.push('84 kW'); } return {ok:!non.length,non,exempt}; };
/* Voiture utilisée pour les courses : le modèle choisi s'il remplit les critères, sinon la berline hybride des cours. */
V.service=(id,clients)=>{ const v=V.trouver(id); return v.marque&&V.vtc(v).ok&&PLACES.clients(v)>=(clients||1)?v.id:'hybride'; };
/* Forces d'une voiture autre que l'hybride : adhérence, puissance, air, freins. Tout le reste (compteur, son, scène) lit la même vitesse. */
V.forces=(v,c,vit,pluie)=>{ const a=Math.abs(vit),mu=v.mu*(pluie?.62:1),N=v.m*g+.6*v.app*a*a, moteur=a>=v.vmax?0:c.throttle*Math.min(v.F,mu*N*v.mot,.9*v.P/Math.max(a,3)); return {Fd:moteur,Fb:c.brake*mu*N*.95,drag:.6*v.SCx*vit*a,lat:v.lat*(pluie?.62:1)*(1+.6*v.app*a*a/(v.m*g))}; };
/* Échelle de la batterie, en kWh : la jauge va de 0,15 à 0,82. Sans donnée propre au modèle : 38 kWh pour une électrique, 1,3 kWh pour une hybride [ESTIMÉ]. */
V.batterie=v=>v.poste&&v.poste.bat?v.poste.bat/.67:v.type==='electrique'?38:1.3;
/* Avec un nombre de rapports publié, la boîte monte tôt à faible charge et tard pied au plancher ; en programme S, plus tard encore [ESTIMÉ]. */
V.boite=(v,vit,gaz,sport)=>{ const k=Math.abs(vit)*3.6,q=v.poste&&v.poste.rap?(sport?.62+.35*(gaz||0):.42+.55*(gaz||0)):.97,i=v.rap?Math.max(0,v.rap.findIndex(x=>k<x*q)):0,r=k>=v.rap[v.rap.length-1]*q?v.rap.length-1:i; return {rapport:r+1,regime:Math.max(900,v.rouge*k/v.rap[r])}; };
/* Mesures affichées en mode fantaisiste : temps depuis l'arrêt et distance de freinage réellement parcourue. */
V.mesurer=(st,dt)=>{ const c=st.car,k=c.v*3.6,m=st.mes||(st.mes={t:0,max:0,p:{},fr:null}); if(k<1){ m.t=0; m.part=1; } else if(m.part){ m.t+=dt; for(const x of [100,200,300,400]) if(k>=x&&m.p[x]==null) m.p[x]=m.t; } m.max=Math.max(m.max,k);
  if(c.brake>.3&&k>60){ if(!m.f0) m.f0={v:k,s:c.dist}; } else if(m.f0&&c.brake<.1&&k>5) m.f0=null; if(m.f0&&k<1){ m.fr={v:m.f0.v,d:c.dist-m.f0.s}; m.f0=null; } };
window.VOITURES=V;
})();
