/* VTC SIMULATOR : palettes, levier + et −, niveaux de récupération. Données par modèle : donnees/postes.js.
   Un seul effet, mesurable sur la route : la décélération quand le pied quitte l'accélérateur, et pour une boîte, le rapport tenu.
   Forces des plages et des rapports, seuils de vitesse et durées : [ESTIMÉ]. */
(function(){
'use strict';
const P={},cl=(v,a,b)=>v<a?a:v>b?b:v,poste=st=>st.voiture.poste||{},kmh=st=>Math.abs(st.car.v)*3.6;
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),non=(st,t)=>{ if(st.audio) st.audio.tick(); setTimeout(()=>{ if(st.audio) st.audio.tick(); },140); dire(st,t,'warn'); return false; };
/* Vitesse maximale de chaque plage S1 à S6, en km/h */
const PLAGES=[35,60,90,125,155,999];
P.sorte=v=>(v.poste||{}).ou==='ecran'?null:(v.poste||{}).pal||null;
P.ecran=st=>poste(st).ou==='ecran';
P.nomNiveau=st=>{ const n=P.niveau(st); return n<0?'Auto':P.niveaux(st)[n][0]; };
P.niveaux=st=>poste(st).niv||[];
/* Niveau de récupération : -1 = D Auto */
P.niveau=st=>{ const c=st.car; return c.niv==null?(poste(st).dep||0):c.niv; };
P.manuel=st=>st.car.plage!=null;
P.marche=g=>g==='D'||g==='B'||g==='S'||g==='M';

/* Véhicule qui précède dans la même file, pour D Auto */
P.devant=st=>{ const c=st.car; let m=null; st.ai.forEach(a=>{ if(Math.abs(a.d-c.d)>1.7||a.dir===-1) return; const d=a.s-c.s-(a.len||4.4)/2-(c.dim?c.dim.av:2.3); if(d>0&&d<90&&(!m||d<m.d)) m={d,v:a.v||0}; }); return m; };
P.auto=st=>{ const m=P.devant(st),v=st.car.v; if(!m||v<=m.v+.2) return 0; return cl((v-m.v)*(v-m.v)/(2*Math.max(2,m.d-6)),0,poste(st).max||3); };

/* Conduite à une pédale : la récupération va jusqu'à l'arrêt, puis la voiture reste à l'arrêt */
P.arret=st=>{ const p=poste(st); return !!(p.arret||p.pal==='recup'&&P.niveau(st)>=0&&p.niv[P.niveau(st)][2]); };

const regimeA=(st,n)=>{ const v=st.voiture; return v.rouge*kmh(st)/v.rap[n-1]; };
/* Force de retenue au lever de pied, en newtons. m : masse avec le chargement. */
P.frein=(st,m)=>{ const c=st.car,v=Math.abs(c.v),p=poste(st),V=st.voiture,ar=P.arret(st); if(c.v<(ar?0:.5)||!P.marche(c.gear)) return 0;
  if(c.gear==='B'&&V.type!=='electrique') return c.throttle<.05&&v>2?900:0;
  if(!st.voiture.poste||AIDES.etat(st).mode==='reg') return 0;
  const pied=cl(1-c.throttle*8,0,1),bas=ar?1:cl(v/3,0,1); let a=0;
  if(c.gear==='B') a=2.2; else if(p.pal==='recup'){ const n=P.niveau(st); a=n<0?P.auto(st):p.niv[n][1]&&p.recS&&MODES.sport(st)?p.recS:p.niv[n][1]; } else if(c.gear==='S'&&p.sport) a=.25+.95*cl(regimeA(st,VOITURES.boite(V,c.v,0,true).rapport)/V.rouge,0,1); else if(p.boost) a=c.boost?p.boost:.6; else if(V.type==='electrique') a=p.fixe||.6;
  else if(c.plage!=null) a=p.pal==='plages'?(6-c.plage)*.28:.25+.95*cl(regimeA(st,c.plage)/V.rouge,0,1);
  return a*pied*bas*m*(p.bvm?MANUELLE.prise(st):1); };
/* Part de la puissance disponible sur le rapport tenu */
P.part=st=>{ const c=st.car,p=poste(st); return p.pal==='rapports'&&c.plage!=null&&P.marche(c.gear)?cl(regimeA(st,c.plage)/(.55*st.voiture.rouge),.25,1):1; };
/* Une plage basse répond plus fort à la même course de pédale */
P.gaz=(st,g)=>{ const c=st.car; return poste(st).pal==='plages'&&c.plage!=null&&g>0?Math.min(1,g*(1+(6-c.plage)*.14)):g; };

P.changer=(st,d)=>{ const c=st.car,p=poste(st),V=st.voiture; if(!p.pal) return non(st,'Pas de palettes sur ce modèle'); if(st.eq.contact<2) return non(st,'Démarrez pour utiliser les palettes');
  if(p.pal==='recup'){ if(c.gear!=='D') return non(st,'Les palettes règlent la récupération en position D'); const n=P.niveau(st),k=n<0?p.dep:cl(n-d,0,p.niv.length-1); if(k===n) return non(st,d<0?'Récupération déjà au plus fort':'Récupération déjà au plus faible'); c.niv=k; if(st.audio) st.audio.tick(); return dire(st,'Récupération '+p.niv[k][0]+' : '+(p.niv[k][1]?(p.niv[k][1]>=2?'forte':p.niv[k][1]>=1?'moyenne':'légère')+' décélération quand vous levez le pied':'la voiture roule librement quand vous levez le pied')); }
  const tenu=c.gear==='S'||c.gear==='M'; if(!tenu&&(c.gear!=='D'||p.ou==='levier')) return non(st,p.ou==='levier'?'Placez d’abord le sélecteur sur S':'Placez d’abord le sélecteur sur '+(p.pos.includes('M')?'D ou M':p.pos.includes('S')?'D ou S':'D'));
  const pl=p.pal==='plages',mx=pl?6:p.rap,cur=c.plage!=null?c.plage:pl?P.depart(st)+(d<0?1:0):VOITURES.boite(V,c.v,c.throttle).rapport,n=cur+d;
  if(n>mx){ if(pl&&!tenu&&c.plage!=null){ c.plage=null; return dire(st,'Retour au choix automatique'); } return non(st,'Déjà au plus haut : '+mx); } if(n<1) return non(st,'Déjà au plus bas');
  if(d<0&&(pl?kmh(st)>PLAGES[n-1]:regimeA(st,n)>V.rouge*.97)) return non(st,'Trop vite pour descendre à '+n+' : ralentissez d’abord');
  if(d>0&&!pl&&n>1&&regimeA(st,n)<V.rouge*.16) return non(st,'Pas assez vite pour monter à '+n);
  c.plage=n; c.plageT=st.t; if(st.audio) st.audio.tick(); };
P.depart=st=>kmh(st)>70?5:4; // S5 ou S4 selon la vitesse ; le seuil est estimé
P.autoBasculer=st=>{ const c=st.car,p=poste(st); if(!p.auto) return; if(c.gear!=='D') return non(st,'D Auto se choisit en position D'); c.niv=P.niveau(st)<0?(p.ou==='unique'?0:p.dep):-1; if(st.audio) st.audio.tick(); dire(st,c.niv<0?'D Auto : la voiture ralentit seule derrière un véhicule. Restez prêt à freiner.':'Récupération '+p.niv[c.niv][0]); };
/* Récupération choisie à l'écran central : Off, On, Auto, puis de nouveau Off */
P.recupEcran=st=>{ const c=st.car,p=poste(st),n=P.niveau(st); if(!st.eq.contact) return non(st,'Mettez le contact pour utiliser cette commande'); c.niv=n<0?0:n+1>=p.niv.length?-1:n+1; if(st.audio) st.audio.tick(); dire(st,c.niv<0?'Récupération Auto : la voiture ralentit seule derrière un véhicule. Restez prêt à freiner.':c.niv?'Récupération On : légère décélération quand vous levez le pied':'Récupération Off : la voiture roule librement quand vous levez le pied'); };
/* Second cran du levier : descend d'un coup au rapport le plus court que le régime permet, celui qui accélère le plus */
P.upod=st=>{ const c=st.car,p=poste(st),V=st.voiture; if(st.eq.contact<2) return non(st,'Démarrez pour utiliser le levier'); if(!P.marche(c.gear)) return non(st,'Placez d’abord le sélecteur sur D'); const cur=c.plage!=null?c.plage:VOITURES.boite(V,c.v,c.throttle).rapport; let n=1; while(n<p.rap&&regimeA(st,n)>V.rouge*.95) n+=1; if(n>=cur) return non(st,'Déjà sur le meilleur rapport : '+cur); c.plage=n; c.plageT=st.t; if(st.audio) st.audio.tick(); dire(st,'Du rapport '+cur+' au rapport '+n+' d’un seul coup'); };
P.boost=st=>{ const c=st.car; if(st.eq.contact<2) return non(st,'Démarrez pour utiliser cette commande'); c.boost=!c.boost; if(st.audio) st.audio.tick(); dire(st,c.boost?'Récupération renforcée : la voiture ralentit davantage quand vous levez le pied':'Récupération normale'); };

/* À chaque pas : entrée et sortie du mode manuel, passages imposés */
P.temps=st=>{ const c=st.car,p=poste(st),V=st.voiture; /* i-Pedal n'est pas gardé après P ou une coupure du contact */ if(p.pal==='recup'&&P.arret(st)&&(c.gear==='P'||st.eq.contact<2)) c.niv=p.dep; if(p.pal!=='plages'&&p.pal!=='rapports') return; const tenu=c.gear==='S'||c.gear==='M';
  if(c._gp!==c.gear){ c.plage=tenu?(p.pal==='plages'?P.depart(st):VOITURES.boite(V,c.v,c.throttle).rapport):null; c._gp=c.gear; } if(c.plage==null) return;
  if(p.pal==='plages'){ while(c.plage<5&&kmh(st)>PLAGES[c.plage-1]+4) c.plage+=1; if(!tenu&&(Math.abs(c.v)<.3&&st.t-c.plageT>1||c.throttle>.5&&st.t-c.plageT>4)) c.plage=null; }
  else { if(c.plage<p.rap&&regimeA(st,c.plage)>V.rouge*1.02) c.plage+=1; while(c.plage>1&&regimeA(st,c.plage)<V.rouge*.14) c.plage-=1; if(!tenu&&st.t-c.plageT>8) c.plage=null; } };
/* Lettre affichée au compteur pour la position choisie */
P.lettre=(st,g)=>{ const c=st.car,p=poste(st); if(c.gear!==g||p.bvm) return g; if(g==='D'&&P.ecran(st)){ const n=P.niveau(st); return n<0?'D Auto':n?'D':'D Off'; } if(g==='D'&&p.pal==='recup'){ const n=P.niveau(st); return n<0?'D Auto':p.niv[n][0]; } if(c.plage!=null&&P.marche(g)) return g+c.plage; if(g==='D'&&c.boost) return 'D ↓'; return g; };

/* Pièces : palettes derrière les branches du volant, touches du levier et bouton sur la console */
const signeDe=(toile,T3)=>(t,w,h)=>{ const q=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(toile(128,64,(g,a,b)=>{ g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#f1ece2'; g.font='600 '+(t.length>2?38:58)+"px 'Barlow Condensed','Arial Narrow',sans-serif"; g.fillText(t,a/2,b/2+2); })),transparent:true,depthWrite:false})); return q; };
/* Bouton de console : z le place d'avant en arrière */
P.touche=(st,o,z,t,nom,f)=>{ const {G,m,arrondi,zone,toile}=o,T3=THREE,b=new T3.Mesh(arrondi(.040,.012,.032,.005,.002),m.laque); b.position.set(-.035,.613,z); G.add(b); const q=signeDe(toile,T3)(t,.034,.017); q.rotation.x=-Math.PI/2; q.position.set(-.035,.6195,z); G.add(q); zone(G,.044,.03,.036,-.035,.615,z,nom,()=>{ b.position.y=.609; setTimeout(()=>{ b.position.y=.613; },160); f(); }); return b; };
P.construire=(st,o)=>{ const p=poste(st),{m,arrondi,zone,toile}=o,T3=THREE,signe=signeDe(toile,T3),touche=(z,t,nom,f)=>P.touche(st,o,z,t,nom,f); st.palettes=[];
  const lame=(x,y,h,t,nom,f)=>{ const g=new T3.Group(); g.position.set(x,y,-.012); st.volant.add(g); g.add(new T3.Mesh(arrondi(.040,h,.007,.006,.002),m.alu)); const q=signe(t,.034,.017); q.position.z=.0045; g.add(q); const z=zone(g,.042,h,.02,0,0,.004,nom,()=>{ g.rotation.x=.22; st.palettes.push([g,.22]); f(); }); return z; };
  if(p.ou==='volant'){ const r=p.pal==='recup'; lame(-.124,-.052,.050,'−','Palette gauche : '+(r?'plus de récupération':p.pal==='plages'?'plage inférieure':'rapport inférieur'),()=>P.changer(st,-1)); lame(.124,-.052,.050,'+','Palette droite : '+(r?'moins de récupération':p.pal==='plages'?'plage supérieure':'rapport supérieur'),()=>P.changer(st,1)); if(p.auto) lame(-.080,-.098,.024,'AUTO','Palettes : D Auto',()=>P.autoBasculer(st)); }
  if(p.ou==='unique'){ lame(.124,-.036,.022,'−','Palette : tirer, plus de récupération',()=>P.changer(st,-1)); lame(.124,-.060,.022,'AUTO','Palette : appuyer, D Auto',()=>P.autoBasculer(st)); lame(.124,-.084,.022,'+','Palette : pousser, moins de récupération',()=>P.changer(st,1)); }
  if(p.ou==='levier'){ touche(-.285,'+','Levier : plage supérieure',()=>P.changer(st,1)); touche(-.240,'−','Levier : plage inférieure',()=>P.changer(st,-1)); }
  if(p.upod){ touche(-.285,'+','Levier : rapport supérieur',()=>P.changer(st,1)); touche(-.240,'−','Levier : rapport inférieur',()=>P.changer(st,-1)); touche(-.195,'UPOD','Levier : second cran, meilleur rapport',()=>P.upod(st)); }
  if(p.boost) touche(-.270,'RÉCUP','Récupération renforcée',()=>P.boost(st)); };
P.rendu=(st,dt)=>{ st.palettes=(st.palettes||[]).filter(q=>{ q[0].rotation.x*=Math.max(0,1-dt*7); return Math.abs(q[0].rotation.x)>.004||(q[0].rotation.x=0); }); };
/* Boutons du panneau « Équipements », pour le clavier et le toucher */
P.section=(st,B)=>{ const p=poste(st); return (p.ou==='ecran'?B('recupEcran','Récupération : Off, On, Auto'):p.pal?B('palette:-1',p.pal==='recup'?'Plus de récupération':'Palette ou levier −')+B('palette:1',p.pal==='recup'?'Moins de récupération':'Palette ou levier +'):'')+(p.upod?B('upod','Levier : second cran'):'')+(p.auto&&p.ou!=='ecran'?B('palAuto','D Auto'):'')+(p.boost?B('palBoost','Récupération renforcée'):''); };
P.maj=(st,on)=>{ if(poste(st).auto) on('palAuto',P.niveau(st)<0); if(poste(st).boost) on('palBoost',st.car.boost); };
/* Résumé en une phrase pour la fiche du modèle */
P.resume=v=>{ const p=v.poste; if(!p) return ''; const cote={g:'à gauche',d:'à droite'}; return (p.bvm?'Levier ':'Sélecteur ')+p.pos.split('').join(' ')+(p.pal?' ; '+({recup:'récupération réglable',plages:'plages S1 à S6',rapports:p.rap+' rapports'}[p.pal])+(p.ou==='levier'?' au levier':p.ou==='ecran'?' à l’écran (Off, On, Auto)':' au volant')+(p.upod?' et au levier, avec un second cran vers le meilleur rapport':''):'')+(p.boost?' ; bouton de récupération renforcée':'')+(p.arret?' ; forte récupération, jusqu’à l’arrêt':'')+(p.bvm?' ; boîte manuelle à '+p.rap+' rapports':'')+(p.sport?' ; programme S':'')+(p.res?' ; réservoir '+(p.gpl?'d’essence ':'')+p.res+' L':'')+(p.gpl?', réservoir de GPL '+p.gpl+' L':'')+(p.bat?' ; batterie '+String(p.bat).replace('.',',')+' kWh':'')+(p.prise?', prise '+cote[p.prise[0]]+' à l’'+(p.prise[1]==='av'?'avant':'arrière'):'')+'.'+(p.est.length?' Estimé : '+p.est.join(', ')+'.':''); };
EQUIP.actions.palette=(st,d)=>P.changer(st,+d); EQUIP.actions.palAuto=st=>P.autoBasculer(st); EQUIP.actions.recupEcran=st=>P.recupEcran(st); EQUIP.actions.upod=st=>P.upod(st); EQUIP.actions.palBoost=st=>P.boost(st);
window.PALETTES=P;
})();
