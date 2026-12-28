/* VTC SIMULATOR : boîte manuelle avec embrayage, et moteur à deux carburants (essence et GPL).
   Modèles concernés : champs bvm et gpl de donnees/postes.js. Sources : notices en ligne Dacia Jogger et Bigster, citées dans ce fichier de données.
   Dans l'application, une voiture à boîte manuelle garde les états communs : c.gear vaut 'N', 'R' ou 'D', et c.plage donne le rapport engagé. Il n'y a pas de position P : c'est point mort et frein de stationnement.
   Couple par rapport, régimes de calage et durées : [ESTIMÉ]. */
(function(){
'use strict';
const M={},cl=(v,a,b)=>v<a?a:v>b?b:v,poste=st=>st.voiture.poste||{},kmh=st=>Math.abs(st.car.v)*3.6,RALENTI=900;
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),non=(st,t)=>{ EQUIP.bruit(st,'refus'); dire(st,t,'warn'); return false; };
M.oui=st=>!!poste(st).bvm;
M.aide=st=>st.eq.embrAuto!==false;
/* Nom de la position, telle qu'elle est gravée sur le levier */
M.position=st=>{ const c=st.car; return !M.oui(st)?c.gear:c.gear==='D'?String(c.plage||1):c.gear==='P'?'N':c.gear; };
/* Voiture laissée à l'arrêt : P, ou point mort et frein de stationnement */
M.garee=st=>{ const c=st.car; return c.gear==='P'||M.oui(st)&&c.gear==='N'&&!!c.park; };
/* Part du couple transmise : 0 pédale enfoncée, 1 pédale relâchée */
M.prise=st=>cl((.8-(st.car.embr||0))/.5,0,1);
const roue=(st,n)=>st.voiture.rouge*kmh(st)/st.voiture.rap[n-1];
/* Démarrer : point mort, ou pédale d'embrayage enfoncée. L'aide enfonce la pédale. */
M.demarrable=st=>st.car.gear==='P'||st.car.gear==='N'||M.oui(st)&&(M.aide(st)||(st.car.embr||0)>.7);

M.passer=(st,g)=>{ const c=st.car,v=st.voiture; g=String(g);
  if(g==='P'){ if(Math.abs(c.v)>1) return non(st,'Arrêtez-vous avant de serrer le frein de stationnement'); c.gear='N'; c.plage=null; c.park=true; st.ui&&st.ui.maj(); return true; }
  if(g==='D'){ if(c.gear==='D') return true; g='1'; }
  if(!COMMANDES.positions(v).includes(g)) return non(st,'Pas de position '+g+' sur le levier de cette voiture');
  if(g===M.position(st)) return true; const n=+g||0;
  if(g==='R'&&Math.abs(c.v)>.6||n&&c.gear==='R'&&c.v<-.5) return non(st,'Arrêtez-vous avant de changer de sens de marche');
  if(n&&roue(st,n)>v.rouge*.98) return non(st,'Trop vite pour la '+n+(n>1?'e':'re')+' : ralentissez d’abord');
  if(!M.aide(st)&&(c.embr||0)<.7) return non(st,'Enfoncez d’abord la pédale d’embrayage');
  if(M.aide(st)){ c.aideEmb=.35; c.embr=1; if(!st._aideE){ st._aideE=1; dire(st,'Le simulateur appuie sur l’embrayage à votre place. Pour le faire vous-même : Équipements, Poste de conduite.'); } }
  c.gear=n?'D':g; c.plage=n||null; if(g==='R') EQUIP.etat(st).camAuto=true; EQUIP.bruit(st,'clic'); st.ui&&st.ui.maj(); return true; };
/* Un cran : R, N, 1, 2… */
M.cran=(st,d)=>{ const P=COMMANDES.positions(st.voiture),i=P.indexOf(M.position(st))+d; if(i<0||i>=P.length) return non(st,d>0?'Déjà au dernier rapport':'Déjà en marche arrière'); return M.passer(st,P[i]); };

/* À chaque pas, avant les forces */
M.temps=(st,dt)=>{ const c=st.car,v=st.voiture,e=st.eq; if(!M.oui(st)) return;
  if(c.gear==='P'){ c.gear='N'; c.park=true; } if(c.gear!=='D') c.plage=null; else if(c.plage==null) c.plage=VOITURES.boite(v,c.v,c.throttle).rapport; // état P ou D posé par une situation commune à toutes les voitures
  if(c.aideEmb>0) c.aideEmb-=dt; const en=c.gear!=='N',w=en?roue(st,c.plage||1):0,aide=M.aide(st);
  const but=st.keys[' ']||st.touch.embr||c.aideEmb>0?1:aide&&en&&w<RALENTI*1.1?(c.throttle>.05?.4:1):0;
  c.embr=(c.embr||0)+cl(but-(c.embr||0),-dt*2.6,dt*9);
  const k=M.prise(st),marche=e.contact===2,libre=RALENTI+c.throttle*.5*(v.rouge-RALENTI);
  const r=!marche?0:!en||k<.05?libre:Math.max(w,k<1?Math.min(libre,RALENTI+c.throttle*1500):0,RALENTI*.6); c.tours=marche?(c.tours||RALENTI)+(r-(c.tours||RALENTI))*Math.min(1,dt*9):0;
  // calage : rapport engagé, embrayage relâché, roues trop lentes pour le moteur
  if(marche&&!aide&&en&&k>.9&&w<520&&(c.throttle<.12||(c.plage||1)>2||c.park||c.brake>.3)){ c._cale=(c._cale||0)+dt; if(c._cale>.3){ c._cale=0; c.cale=true; e.contact=1; c.tours=0; EQUIP.bruit(st,'clac'); dire(st,'Moteur calé : embrayage enfoncé, pied sur le frein, puis Démarrer','bad'); } } else { c._cale=0; if(marche) c.cale=false; }
  if(marche&&c.gear==='D'&&c.throttle>.5&&w>v.rouge*.99&&c.plage<poste(st).rap){ if(!(st.t-c._rup<6)){ c._rup=st.t; dire(st,'Régime maximal : passez la '+(c.plage+1)+'e','warn'); } } };
/* Part de la force disponible : elle baisse quand le rapport s'allonge ou que le moteur tourne trop lentement, et s'annule embrayage enfoncé ou au régime maximal */
M.part=st=>{ const c=st.car,v=st.voiture; if(!M.oui(st)) return 1; const k=M.prise(st); if(c.gear!=='D') return k; const n=c.plage||1,a=Math.abs(c.v),base=Math.min(v.F,.9*v.P/Math.max(a,3)); if(roue(st,n)>v.rouge) return 0; return k*(n>1?cl(roue(st,n)/1800,.25,1):1)*Math.min(1,.9*v.P/Math.max(a,.55*v.rap[n-1]/3.6)/base); };
/* Pédale enfoncée sans l'aide : rien ne retient plus la voiture dans une côte */
M.roule=st=>M.oui(st)&&!M.aide(st)&&M.prise(st)<.2;

/* ---------- Essence et GPL ----------
   D'après la notice : démarrage toujours à l'essence, passage au GPL à la première accélération, retour à l'essence pied levé ou réservoir de GPL vide, et pas de conduite sans essence. */
M.gpl=st=>!!poste(st).gpl;
M.reserveG=st=>M.gpl(st)?cl(1-((st.car.gplL||0)-(st.car.gplP||0))/poste(st).gpl,0,1):0;
M.carburant=st=>M.gpl(st)&&st.car.carb==='g'?'GPL':'Essence';
M.carbu=(st,dt)=>{ const c=st.car,e=st.eq; if(!M.gpl(st)) return; if(e.gplVeut==null) e.gplVeut=true;
  if(e.contact<2){ c.carb='e'; c._tc=0; return; } c._tc=(c._tc||0)+dt; const plein=M.reserveG(st)>0;
  if(c.carb==='g'&&!plein){ c.carb='e'; if(st.audio) st.audio.ding(); dire(st,'Réservoir de GPL vide : le moteur continue à l’essence. Refaites le plein de GPL.','warn'); }
  else if(c.carb!=='g'&&e.gplVeut&&plein&&c._tc>3&&c.throttle>.1){ c.carb='g'; dire(st,'Le moteur passe au GPL','ok'); } };
M.partCarb=st=>{ const v=st.voiture,p=poste(st); return M.gpl(st)&&p.pe&&st.car.carb!=='g'?p.pe/v.ch:1; };

Object.assign(EQUIP.actions,{
  cran(st,d){ M.cran(st,+d); }, embrayage(st){ st.car.aideEmb=.9; },
  embrAuto(st){ const e=st.eq; e.embrAuto=!M.aide(st); st.root.classList.toggle('embr',!e.embrAuto); EQUIP.bruit(st,'clic'); dire(st,e.embrAuto?'Aide à l’embrayage : le simulateur appuie sur la pédale':'Embrayage à vous : barre d’espace ou pédale « Embr. ». Relâchez doucement en accélérant.'); },
  carburant(st){ const c=st.car,e=st.eq; if(!M.gpl(st)) return non(st,'Un seul carburant sur ce modèle'); if(!e.contact) return non(st,'Mettez le contact pour choisir le carburant'); if(c.carb==='g'){ if(c.throttle>.1) return non(st,'Levez le pied de l’accélérateur, puis passez à l’essence'); c.carb='e'; e.gplVeut=false; EQUIP.bruit(st,'clic'); return dire(st,'Le moteur passe à l’essence'); }
    if(!e.gplVeut&&M.reserveG(st)<=0) return non(st,'Réservoir de GPL vide'); e.gplVeut=!e.gplVeut; c._tc=Math.max(c._tc||0,3); EQUIP.bruit(st,'clic'); dire(st,e.gplVeut?'GPL demandé : le passage se fait à la prochaine accélération':'Le moteur reste à l’essence'); },
  pleinG(st){ const e=st.eq; if(!M.gpl(st)) return non(st,'Pas de GPL sur ce modèle'); if(e.remplitG){ e.remplitG=false; return dire(st,'Remplissage arrêté'); } if(e.trappeBut!==1) return non(st,'Ouvrez d’abord la trappe'); if(e.contact) return non(st,'Coupez le contact avant de faire le plein'); if(e.remplit) return non(st,'Un seul pistolet à la fois'); if(M.reserveG(st)>=1) return non(st,'Le réservoir de GPL est déjà plein'); e.remplitG=true; dire(st,'Plein de GPL en cours, en accéléré : environ 10 secondes'); }
});
M.remplir=(st,dt)=>{ const c=st.car,e=st.eq; if(!e.remplitG) return; if(Math.abs(c.v)>=.6||e.trappe<.5||e.contact===2){ e.remplitG=false; dire(st,'Remplissage arrêté','warn'); return; } c.gplP=(c.gplP||0)+poste(st).gpl*.1*dt; if(M.reserveG(st)>=1){ c.gplP=c.gplL||0; e.remplitG=false; dire(st,'Plein de GPL terminé : la pompe s’arrête à 80 % du réservoir. Refermez la trappe.','ok'); } };

/* ---------- Pièces ---------- */
/* Grille gravée : marche arrière et rapports impairs en haut, pairs en bas [ESTIMÉ, la notice renvoie au dessin du pommeau] */
const CASE={R:[0,0],1:[1,0],3:[2,0],5:[3,0],N:[0,1],2:[1,1],4:[2,1],6:[3,1]},JEU={R:[-1.5,-1],N:[-.5,0],1:[-.5,-1],2:[-.5,1],3:[.5,-1],4:[.5,1],5:[1.5,-1],6:[1.5,1]};
M.construire=(st,o)=>{ const {G,m,zone,toile,arrondi}=o,T3=THREE;
  const cv=toile(400,200,(g,w,h)=>{ g.fillStyle='#0a0b0d'; g.fillRect(0,0,w,h); g.textAlign='center'; g.textBaseline='middle'; g.font="600 62px 'Barlow Condensed','Arial Narrow',sans-serif"; Object.entries(CASE).forEach(([k,[x,y]])=>{ g.strokeStyle='#3a444d'; g.lineWidth=3; g.strokeRect(x*100+4,y*100+4,92,92); g.fillStyle=k==='R'?'#ffb3aa':'#f1ece2'; g.fillText(k,x*100+50,y*100+52); }); });
  const pl=new T3.Group(); pl.position.set(-.060,.648,-.415); pl.rotation.x=-1.05; G.add(pl); const d=new T3.Mesh(new T3.PlaneGeometry(.136,.068),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(cv)})); pl.add(d);
  const x=k=>-.051+.034*CASE[k][0],y=k=>.017-.034*CASE[k][1]; Object.keys(CASE).forEach(k=>zone(pl,.033,.033,.012,x(k),y(k),.004,'Sélecteur : '+k,()=>EQUIP.actions.selecteur(st,k)));
  st.voyantBv=new T3.Mesh(new T3.PlaneGeometry(.022,.0025),new T3.MeshBasicMaterial({color:0x3ddc84})); pl.add(st.voyantBv); st.caseBv=[x,y];
  const lv=st.levier=new T3.Group(); lv.position.set(-.022,.60,-.285); G.add(lv); const tige=new T3.Mesh(new T3.CylinderGeometry(.006,.007,.09,16),m.alu); tige.position.y=.045; lv.add(tige); const so=new T3.Mesh(new T3.CylinderGeometry(.011,.026,.045,24),m.noir); so.position.y=.018; lv.add(so);
  const po=new T3.Mesh(new T3.SphereGeometry(.021,24,18),m.laque); po.scale.y=1.15; po.position.y=.10; lv.add(po); const ba=new T3.Mesh(new T3.CylinderGeometry(.013,.013,.009,20),m.laiton); ba.position.y=.072; lv.add(ba); st.bague=ba; zone(lv,.05,.07,.05,0,.095,0,'Sélecteur',()=>EQUIP.actions.selecteur(st));
  // troisième pédale, à gauche du frein
  const p=o.pedales[1].clone(); p.position.x-=.135; o.pedales[1].parent.add(p); st.pedaleE=p; zone(p,.10,.11,.06,0,0,.02,'Pédale d’embrayage',()=>EQUIP.actions.embrayage(st)); st.root.classList.toggle('embr',!M.aide(st)); void arrondi; };
M.commandeGpl=(st,o)=>{ PALETTES.touche(st,o,-.205,'GPL','Choix du carburant : essence ou GPL',()=>EQUIP.actions.carburant(st)); const q=st.voyantG=new THREE.Mesh(new THREE.CircleGeometry(.0035,16),new THREE.MeshBasicMaterial({color:0x4a4e54})); q.rotation.x=-Math.PI/2; q.position.set(-.007,.6135,-.205); o.G.add(q); };
/* Second orifice sous la même trappe [ESTIMÉ] */
M.orificeGpl=st=>{ const T3=THREE,b=st.bouchon,g=new T3.Mesh(b.geometry,new T3.MeshBasicMaterial({color:0x8a6f2f})),z=st.zPlein; [b,g].forEach((q,i)=>{ q.scale.set(.72,1,.72); q.rotation.z=Math.PI/2; q.position.set(b.position.x,i?.765:.835,b.position.z); }); b.parent.add(g); z.scale.y=.52; z.userData.y=.836; const y=st.zPleinG=new T3.Mesh(z.geometry,z.material); y.scale.y=.52; y.position.set(z.position.x,-50,z.position.z); y.userData={nom:'Faire le plein de GPL',act:()=>EQUIP.actions.pleinG(st)}; z.parent.add(y); st.zones.push(y); };
M.rendu=(st,dt)=>{ const c=st.car,k=M.position(st); if(st.levier){ const j=JEU[k]||[0,0],f=Math.min(1,dt*12); st.levier.rotation.z+=(-j[0]*.13-st.levier.rotation.z)*f; st.levier.rotation.x+=(j[1]*.20-st.levier.rotation.x)*f; st.bague.position.y+=((k==='R'?.080:.072)-st.bague.position.y)*f; st.pedaleE.rotation.x=-.6-(c.embr||0)*.30; st.voyantBv.visible=!!st.eq.contact; st.voyantBv.position.set(st.caseBv[0](k),st.caseBv[1](k)-.013,.001); }
  if(st.voyantG){ const e=st.eq; st.voyantG.material.color.setHex(!e.contact?0x2a2d31:c.carb==='g'?0xffffff:M.reserveG(st)<=0?0xffb300:e.gplVeut?0x8d949a:0x2a2d31); } if(st.zPleinG) st.zPleinG.position.y=st.eq.trappe>.5?.764:-50; };
M.section=(st,B)=>(M.oui(st)?B('cran:-1','Rapport inférieur')+B('cran:1','Rapport supérieur')+B('embrayage','Embrayage')+B('embrAuto','Aide à l’embrayage'):'')+(M.gpl(st)?B('carburant','Rouler au GPL')+B('pleinG','Plein de GPL'):'');
M.maj=(st,on)=>{ if(M.oui(st)) on('embrAuto',M.aide(st)); if(M.gpl(st)){ on('carburant',st.eq.gplVeut!==false); on('pleinG',st.eq.remplitG); } };
window.MANUELLE=M;
})();
