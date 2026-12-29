/* VTC SIMULATOR : commandes de l'habitacle qui se touchent directement dans la scène.
   Écran central à pages, caméra de recul, boutons du volant, sélecteur, aérateurs, pare-soleil, accoudoir, pédales, trappe d'énergie.
   Rien n'a d'état propre ici : tout passe par st.eq, st.car et EQUIP.actions, comme le clavier et le panneau « Équipements ».
   Voiture de référence et source de la liste des équipements : docs/suivi/MATRICE_VEHICULES.md.
   L'interface de l'écran est propre au simulateur : elle ne copie pas celle du constructeur. */
(function(){
'use strict';
const T3=THREE,C={},A=EQUIP.actions,E=EQUIP.etat,cl=(v,a,b)=>v<a?a:v>b?b:v,COND="'Barlow Condensed','Arial Narrow',sans-serif",MONO="'JetBrains Mono',monospace",fr=(x,n)=>x.toFixed(n).replace('.',',');
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),non=(st,t)=>{ EQUIP.bruit(st,'refus'); dire(st,t,'warn'); return false; },clic=st=>EQUIP.bruit(st,'clic'),arrete=st=>Math.abs(st.car.v)<.6;

/* ---------- Sélecteur : positions du modèle ----------
   B n'est proposé que là où il est documenté (Corolla hybride) ou choisi pour une voiture inventée. */
C.B=['hybride','citadine','corolla'];
C.positions=v=>v.poste?v.poste.pos.split(''):C.B.includes(v.id)?['P','R','N','D','B']:['P','R','N','D'];
C.position=st=>MANUELLE.position(st);
C.suivant=st=>{ const q=C.positions(st.voiture),o=['P','D','B','S','M','N','R'].filter(x=>q.includes(x)),i=o.indexOf(st.car.gear); return o[(i+1)%o.length]; };
/* Quitter P demande le pied sur le frein. Sur un écran, le simulateur appuie à la place de la personne et le dit une fois. */
C.quitterP=st=>{ const c=st.car; if(c.gear!=='P'||c.brake>.05||st.touch.brake||st.keys.arrowdown) return; c.aideFrein=.5; if(!st._aideP){ st._aideP=1; dire(st,'Quitter P demande d’appuyer sur le frein : le simulateur le fait pour vous'); } };
C.pedales=(st,gaz,frein)=>{ const c=st.car; return [c.aideGaz>0?1:gaz,c.aideFrein>0?1:frein]; };
C.temps=(st,dt)=>{ const c=st.car,e=E(st); if(c.aideFrein>0) c.aideFrein-=dt; if(c.aideGaz>0) c.aideGaz-=dt;
  const va=(k,b,t)=>{ const d=e[b]-e[k]; if(d) e[k]+=Math.sign(d)*Math.min(Math.abs(d),dt/t); }; va('accoudoir','accoudoirBut',.5); va('trappe','trappeBut',.4); va('prise','priseBut',.4); if(e.contact) va('rabat','rabatBut',1.6);
  [0,1].forEach(k=>{ const d=e.soleilBut[k]-e.soleil[k]; if(d) e.soleil[k]+=Math.sign(d)*Math.min(Math.abs(d),dt/.5); });
  if(e.remplit){ if(!arrete(st)||e.trappe<.5||e.contact===2){ e.remplit=false; dire(st,'Remplissage arrêté','warn'); } else if(C.electrique(st)){ c.soc=Math.min(.82,c.soc+.067*dt); if(c.soc>=.82){ e.remplit=false; dire(st,'Batterie chargée. Refermez la trappe.','ok'); } } else { c.plein=(c.plein||0)+C.capacite(st)*.1*dt; if(C.reserve(st)>=1){ c.plein=c.fuelL-(c.gplL||0); e.remplit=false; dire(st,'Plein terminé. Refermez la trappe.','ok'); } } }
  MANUELLE.remplir(st,dt);
  if(e.charge){ if(!arrete(st)||e.prise<.5||e.contact===2){ e.charge=false; dire(st,'Recharge arrêtée','warn'); } else { c.soc=Math.min(.82,c.soc+.067*dt); if(c.soc>=.82){ e.charge=false; dire(st,'Batterie chargée. Refermez la prise.','ok'); } } }
  // radar de recul : le bip accélère quand l'obstacle approche
  if(c.gear==='R'&&e.contact===2){ const d=C.derriere(st); e.bip=(e.bip||0)-dt; if(d<2.5&&e.bip<=0){ if(st.audio) st.audio.tick(); e.bip=d<.5?.12:cl(d*.35,.15,.9); } } };

/* ---------- Énergie ---------- */
C.electrique=st=>st.voiture.type==='electrique';
C.branchable=st=>{ const p=st.voiture.poste; return !!(p&&p.res&&p.bat&&p.prise); }; // hybride rechargeable : un réservoir et une prise distincts
C.capacite=st=>st.voiture.poste&&st.voiture.poste.res?st.voiture.poste.res:st.voiture.type==='thermique'?90:st.car.fuelTank; // 90 L pour toutes les thermiques [ESTIMÉ]
C.reserve=st=>cl(1-(st.car.fuelL-(st.car.gplL||0)-(st.car.plein||0))/C.capacite(st),0,1);
C.propulsion=st=>C.electrique(st)?st.car.soc>.1505:st.voiture.type==='thermique'?C.reserve(st)>0:C.reserve(st)>0||st.car.soc>.23;
C.gaz=(st,gaz)=>{ const e=E(st); if(C.propulsion(st)){ e._vide=0; return PALETTES.gaz(st,gaz); } if(!e._vide){ e._vide=1; dire(st,(C.electrique(st)?'Batterie vide':MANUELLE.gpl(st)?'Plus d’essence, et le GPL seul ne suffit pas':'Réservoir vide')+' : la voiture n’avance plus. Arrêtez-vous à droite, contact coupé, et ouvrez la trappe.','bad'); if(st.audio) st.audio.ding(); } return 0; };

/* ---------- Actions ajoutées ---------- */
Object.assign(A,{
  ceinture(st){ st.ceinture=!st.ceinture; clic(st); dire(st,st.ceinture?'Ceinture attachée':'Ceinture détachée',st.ceinture?'ok':'warn'); },
  selecteur(st,g){ if(MANUELLE.oui(st)&&g==null){ MANUELLE.cran(st,1); return; } st.api.setGear(st,g!=null?String(g):C.suivant(st)); clic(st); },
  aer(st,i){ const e=E(st); e.aer[i]=e.aer[i]?0:1; clic(st); dire(st,'Aérateur '+C.AERATEURS[i]+(e.aer[i]?' ouvert':' fermé')+(e.aer.some(x=>x)?'':'. L’air ne sort plus que vers le pare-brise.')); },
  soleil(st,k){ const e=E(st); e.soleilBut[k]=e.soleilBut[k]?0:1; clic(st); },
  accoudoir(st){ const e=E(st); e.accoudoirBut=e.accoudoirBut?0:1; clic(st); },
  appuie(st,d){ if(!arrete(st)) return non(st,'Réglez l’appuie-tête à l’arrêt'); const s=E(st).siege; s.t=cl(s.t+d*.01,0,.06); clic(st); },
  brouillard(st){ const e=E(st); if(!e.brouillard&&!st.car.lights) return non(st,'Allumez d’abord les feux de croisement'); e.brouillard=!e.brouillard; st.ui.maj(); clic(st); if(e.brouillard) dire(st,'Feu arrière de brouillard allumé : autorisé seulement par brouillard ou chute de neige (article R416-7)','warn'); },
  rabat(st){ const e=E(st); if(!e.contact) return non(st,'Mettez le contact pour rabattre les rétroviseurs'); if(!e.rabatBut&&!arrete(st)) return non(st,'Rabattez les rétroviseurs à l’arrêt'); e.rabatBut=e.rabatBut?0:1; clic(st); },
  frein3(st){ st.car.aideFrein=.8; }, gaz3(st){ st.car.aideGaz=.8; },
  info(st,d){ const e=E(st); if(!e.contact) return non(st,'Mettez le contact pour utiliser le compteur'); e.info=(e.info+(d||1)+3)%3; clic(st); },
  son(st,d){ const e=E(st); e.son=cl(Math.round((e.son+d*.1)*10)/10,0,1); if(st.audio&&st.audio.volume) st.audio.volume(e.son); clic(st); dire(st,'Volume : '+Math.round(e.son*100)+' %'); },
  lum(st,d){ const e=E(st); e.lum=cl(Math.round((e.lum+d*.1)*10)/10,.2,1); clic(st); },
  page(st,p){ const e=E(st); e.ecran=true; e.page=p; e.camAuto=false; clic(st); },
  ecran(st){ const e=E(st); e.ecran=!e.ecran; clic(st); },
  trappe(st){ const e=E(st); if(e.trappeBut){ e.trappeBut=0; e.remplit=false; return; } if(!arrete(st)) return non(st,'Arrêtez la voiture avant d’ouvrir la trappe'); if(e.verrou) return non(st,'Trappe verrouillée avec les portes'); if(PLACES.glisse(st.voiture,2)&&e.porte[2]>.5) return non(st,'La porte coulissante gauche ouverte recouvre la trappe : refermez-la d’abord'); e.trappeBut=1; clic(st); dire(st,C.electrique(st)?'Trappe de recharge ouverte':'Trappe à carburant ouverte'); },
  plein(st){ const e=E(st); if(e.remplit){ e.remplit=false; return dire(st,'Remplissage arrêté'); } if(e.trappeBut!==1) return non(st,'Ouvrez d’abord la trappe'); if(e.contact) return non(st,'Coupez le contact avant de '+(C.electrique(st)?'brancher la prise':'faire le plein')); if(e.remplitG) return non(st,'Un seul pistolet à la fois'); if(C.electrique(st)?st.car.soc>=.82:C.reserve(st)>=1) return non(st,C.electrique(st)?'La batterie est déjà chargée':'Le réservoir est déjà plein'); e.remplit=true; dire(st,(C.electrique(st)?'Recharge':'Plein')+' en cours, en accéléré : environ 10 secondes'); },
  prise(st){ const e=E(st); if(!C.branchable(st)) return non(st,'Pas de prise séparée sur ce modèle'); if(e.priseBut){ e.priseBut=0; e.charge=false; return; } if(!arrete(st)) return non(st,'Arrêtez la voiture avant d’ouvrir la prise'); if(e.verrou) return non(st,'Prise verrouillée avec les portes'); e.priseBut=1; clic(st); dire(st,'Prise de recharge ouverte'); },
  brancher(st){ const e=E(st); if(e.charge){ e.charge=false; return dire(st,'Recharge arrêtée'); } if(e.priseBut!==1) return non(st,'Ouvrez d’abord la prise de recharge'); if(e.contact) return non(st,'Coupez le contact avant de brancher'); if(st.car.soc>=.82) return non(st,'La batterie est déjà chargée'); e.charge=true; dire(st,'Recharge en cours, en accéléré : environ 10 secondes'); },
  regulateur(st,m){ AIDES.choisir(st,m); st.ui.maj(); clic(st); },
  consigne(st,d){ if(!AIDES.etat(st).mode) return non(st,'Choisissez d’abord le limiteur ou le régulateur'); AIDES.changer(st,d); st.ui.maj(); clic(st); },
  approche(st){ if(st.pres) return C.approcher(st,false); if(!arrete(st)||st.siege||st.dehors) return non(st,'Écran de près : à l’arrêt, à la place du conducteur'); C.approcher(st,true); },
  telephone(st){ st.montreTel(st.pTel.hidden); }
});
C.AERATEURS=['gauche','central gauche','central droit','droit'];
/* Débit d'air dans l'habitacle, d'après les aérateurs ouverts : le chauffage passe aussi un peu par les pieds */
C.debit=e=>.2+.8*e.aer.reduce((a,b)=>a+b,0)/4;

/* ---------- Obstacle derrière : véhicules et piétons de la scène ---------- */
C.derriere=st=>{ const c=st.car,ar=c.dim?c.dim.ar:2.7; let m=99; st.ai.forEach(a=>{ if(Math.abs(a.d-c.d)>1.9) return; const d=c.s-a.s-ar-(a.len||4.4)/2; if(d>-1&&d<m) m=Math.max(0,d); }); st.peds.forEach(p=>{ if(Math.abs(p.d-c.d)>1.2) return; const d=c.s-p.s-ar-.25; if(d>-.5&&d<m) m=Math.max(0,d); }); return m; };

/* ---------- Écran central ---------- */
C.PAGES=[['carte','Carte'],['climat','Climat'],['vehicule','Véhicule'],['feux','Feux'],['camera','Caméra'],['audio','Audio'],['reglages','Réglages']];
const W=1048,H=656,BAS=78;
C.page=st=>{ const e=E(st); return st.car.gear==='R'&&e.camAuto?'camera':e.page; };
C.actif=st=>{ const e=E(st); return e.contact&&(e.ecran||(st.car.gear==='R'&&e.camAuto)); };
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
C.ecran=function(st){ const g=st.cvG.getContext('2d'),e=E(st),c=st.car,Z=st.tact=[]; if(!C.actif(st)){ g.fillStyle='#030304'; g.fillRect(0,0,W,H); return; }
  const p=C.page(st),Hc=H-BAS;
  const bouton=(x,y,w,h,t,on,nom,f,sous)=>{ g.fillStyle=on?'#17596a':'#1a1f24'; rr(g,x,y,w,h,12); g.fill(); g.lineWidth=2.5; g.strokeStyle=on?'#8be6f7':'#3a444d'; g.stroke(); g.textAlign='center'; g.fillStyle=on?'#ffffff':'#f1ece2'; g.font='600 '+(t.length<3?58:36)+'px '+COND; g.fillText(t,x+w/2,y+h/2+(sous?0:t.length<3?19:13),w-20); if(sous){ g.fillStyle=on?'#c9f3fb':'#a39a8a'; g.font='600 26px '+COND; g.fillText(sous,x+w/2,y+h/2+34,w-20); } Z.push({x,y,w,h,nom:nom||t,f}); };
  const texte=(t,x,y,k,col,al,mono)=>{ g.textAlign=al||'left'; g.fillStyle=col||'#f1ece2'; g.font='600 '+(k||30)+'px '+(mono?MONO:COND); g.fillText(t,x,y); };
  if(p!=='carte'){ g.fillStyle=p==='camera'?'#050607':'#0c1116'; g.fillRect(0,0,W,Hc); }
  if(p==='carte'&&st.T.reseau&&!AIDES.avecClient(st)&&!(st.vue.mode==='2d')) bouton(714,430,310,120,st.iti?'Autre adresse':'Destination',0,'Choisir une adresse',()=>{ APPLI.va('trajet'); st.montreTel(true); },'sur le téléphone');
  if(p==='climat'){ texte('CONSIGNE',250,66,28,'#a39a8a','center'); texte(fr(e.cons,1)+' °C',250,150,74,'#5fd0e6','center',1); bouton(50,190,180,120,'−',0,'Moins chaud',()=>A.cons(st,-1)); bouton(270,190,180,120,'+',0,'Plus chaud',()=>A.cons(st,1));
    texte('VENTILATION',770,66,28,'#a39a8a','center'); for(let i=0;i<4;i++){ g.fillStyle=i<e.vent?'#5fd0e6':'#26303a'; g.fillRect(650+i*62,146-i*18,48,18+i*18); } bouton(570,190,180,120,'−',0,'Moins d’air',()=>A.vent(st,-1)); bouton(790,190,180,120,'+',0,'Plus d’air',()=>A.vent(st,1));
    bouton(50,350,300,110,'Climatisation',e.clim,'Climatisation',()=>A.clim(st),e.clim?'en marche':'arrêtée'); bouton(374,350,300,110,'Désembuage',e.desem,'Désembuage',()=>A.desem(st),e.desem?'air vers le pare-brise':'arrêté'); bouton(698,350,300,110,'Vitres',e.vitre.some(x=>x>.02),'Fermer toutes les vitres',()=>[0,1,2,3].forEach(i=>A.vitre(st,i,-1)),e.vitre.some(x=>x>.02)?'tout fermer':'fermées');
    texte('Habitacle '+fr(e.temp,1)+' °C   ·   Buée '+Math.round(e.buee*100)+' %   ·   Aérateurs ouverts '+e.aer.filter(x=>x).length+' sur 4',W/2,528,30,'#a39a8a','center'); }
  if(p==='vehicule'){ const jauge=(y,n,q)=>{ texte(n,50,y,28,'#a39a8a'); g.fillStyle='#1d242b'; rr(g,230,y-24,250,26,8); g.fill(); g.fillStyle=q<.15?'#ff8a2a':'#3ddc84'; rr(g,230,y-24,Math.max(16,250*q),26,8); g.fill(); texte(Math.round(q*100)+' %',500,y,30,'#f1ece2','left',1); }; let y=66;
    if(st.voiture.type!=='thermique'){ jauge(y,'BATTERIE',cl((c.soc-.15)/.67,0,1)); y+=50; } if(!C.electrique(st)){ jauge(y,MANUELLE.gpl(st)?'ESSENCE':'RÉSERVOIR',C.reserve(st)); y+=50; } if(MANUELLE.gpl(st)){ jauge(y,'GPL',MANUELLE.reserveG(st)); y+=50; } const pn=AIDES.pneus(st); texte('PNEUS [SIMULÉ]   avant '+fr(pn.av,1)+' bar · arrière '+fr(pn.ar,1)+' bar',50,y,28,'#a39a8a'); y+=48;
    const al=AIDES.alertes(st); texte(al.length?al.slice(0,3).join(' · '):'Aucune alerte',50,y+6,30,al.length?'#ffb300':'#3ddc84');
    texte(EQUIP.PORTES.map((n,i)=>e.porte[i]>.02?n:'').filter(Boolean).length?'Porte ouverte':'Portes fermées',650,66,30,e.porte.some(x=>x>.02)?'#ff5a50':'#f1ece2'); texte(e.verrou?'Verrouillées':'Déverrouillées',650,112,30,'#a39a8a');
    [[50,'Portes',e.verrou,'Verrouillage des portes',()=>A.verrou(st),e.verrou?'verrouillées':'déverrouillées'],[374,'Rétroviseurs',e.rabatBut,'Rabattre les rétroviseurs',()=>A.rabat(st),e.rabatBut?'rabattus':'dépliés'],[698,'Coffre',e.coffreBut,'Ouvrir le coffre',()=>A.coffre(st),e.coffreBut?'ouvert':'fermé']].forEach(b=>bouton(b[0],270,300,120,b[1],b[2],b[3],b[4],b[5]));
    if(C.branchable(st)){ bouton(50,420,143,120,'Carburant',e.trappeBut,'Trappe d’énergie',()=>A.trappe(st),e.trappeBut?'ouverte':'fermée'); bouton(207,420,143,120,'Recharge',e.priseBut,'Prise de recharge',()=>A.prise(st),e.priseBut?'ouverte':'fermée'); } else if(PALETTES.ecran(st)){ bouton(50,420,143,120,'Charge',e.trappeBut,'Trappe d’énergie',()=>A.trappe(st),e.trappeBut?'ouverte':'fermée'); bouton(207,420,143,120,'Récup.',PALETTES.niveau(st)!==0,'Récupération',()=>A.recupEcran(st),PALETTES.nomNiveau(st)); } else bouton(50,420,300,120,C.electrique(st)?'Prise de charge':'Trappe à carburant',e.trappeBut,'Trappe d’énergie',()=>A.trappe(st),e.trappeBut?'ouverte':'fermée'); if(PLACES.portes(st.voiture)>2) bouton(374,420,300,120,'Vitres arrière',e.verrouVitres,'Bloquer les vitres arrière',()=>A.verrouVitres(st),e.verrouVitres?'bloquées':'libres'); bouton(698,420,300,120,'Frein de stat.',c.park,'Frein de stationnement',()=>A.frein(st),c.park?'serré':'desserré'); }
  if(p==='feux'){ [[50,60,'Croisement',c.lights,()=>A.feux(st)],[374,60,'Route',e.route,()=>A.route(st)],[698,60,'Brouillard arrière',e.brouillard,()=>A.brouillard(st)],[50,240,'Détresse',c.blinkState==='W',()=>st.api.toggleBlink(st,'W')],[374,240,'Plafonnier',e.plafonnier,()=>A.plafonnier(st)]].forEach(b=>bouton(b[0],b[1],300,150,b[2],b[3],b[2]==='Croisement'?'Feux de croisement':b[2]==='Route'?'Feux de route':b[2]==='Détresse'?'Feux de détresse':b[2],b[4],b[3]?'allumé':'éteint'));
    texte('Brouillard arrière : seulement par brouillard ou chute de neige.',50,470,30,'#a39a8a'); texte('Route : jamais face à un autre véhicule.',50,514,30,'#a39a8a'); }
  if(p==='reglages'){ [['LUMINOSITÉ DES ÉCRANS',e.lum,d=>A.lum(st,d),50,'Écrans '],['VOLUME DU SIMULATEUR',e.son,d=>A.son(st,d),554,'Volume ']].forEach(([n,q,f,x,k])=>{ texte(n,x,66,28,'#a39a8a'); texte(Math.round(q*100)+' %',x+444,66,34,'#5fd0e6','right',1); g.fillStyle='#1d242b'; rr(g,x,92,444,22,8); g.fill(); g.fillStyle='#5fd0e6'; rr(g,x,92,Math.max(16,444*q),22,8); g.fill(); bouton(x,146,212,120,'−',0,k==='Volume '?'Moins fort':'Moins lumineux',()=>f(-1)); bouton(x+232,146,212,120,'+',0,k==='Volume '?'Plus fort':'Plus lumineux',()=>f(1)); });
    bouton(50,330,444,130,'Compteur',0,'Changer la page du compteur',()=>A.info(st,1),['kilométrage total','trajet en cours','consommation'][e.info]); bouton(554,330,444,130,'Éteindre l’écran',0,'Éteindre l’écran',()=>A.ecran(st),'toucher pour rallumer'); const mo=MODES.actuel(st); if(mo) bouton(50,478,948,88,'Mode de conduite : '+mo[0],mo[1]!=='normal','Mode de conduite',()=>MODES.changer(st)); }
  if(p==='audio') RADIO.ecran(st,{bouton,texte,g,rr});
  if(p==='camera') C.guides(st);
  g.fillStyle='#07090b'; g.fillRect(0,Hc,W,BAS); C.PAGES.forEach(([k,n],i)=>{ const w=W/C.PAGES.length,x=i*w,on=k===p; g.fillStyle=on?'#17596a':'#12161a'; g.fillRect(x+2,Hc+4,w-4,BAS-4); g.fillStyle=on?'#8be6f7':'#2b343c'; g.fillRect(x+2,Hc+2,w-4,4); texte(n,x+w/2,Hc+51,34,on?'#ffffff':'#c9c1b3','center'); Z.push({x,y:Hc,w,h:BAS,nom:'Écran : '+n,f:()=>A.page(st,k)}); }); };
/* Luminosité et mise en veille, après tous les dessins */
C.voile=st=>{ const e=E(st); if(!e.contact) return; [st.cvI].concat(st.vue.mode==='2d'?[]:st.cvG).forEach(k=>{ if(e.lum>=1) return; const g=k.getContext('2d'); g.fillStyle='rgba(0,0,0,'+(1-e.lum)*.8+')'; g.fillRect(0,0,k.width,k.height); }); };

/* ---------- Caméra de recul ----------
   Image filmée derrière la voiture dans la même scène, inversée comme un rétroviseur. Les lignes suivent le volant. */
const CAM={h:1.0,p:.56,fov:70};
C.guides=st=>{ const g=st.cvC.getContext('2d'),w=st.cvC.width,h=st.cvC.height,c=st.car,e=E(st),f=h/2/Math.tan(CAM.fov*Math.PI/360),co=Math.cos(CAM.p),si=Math.sin(CAM.p),L=st.voiture.dim?st.voiture.dim.emp:2.7,k=Math.tan(c.steer*.58)/L,la=(c.dim?c.dim.ga:.93)+.12;
  const P=(x,d)=>{ const a=d*co+CAM.h*si,u=-CAM.h*co+d*si; return [w/2+x/a*f,h/2-u/a*f]; }; g.clearRect(0,0,w,h);
  const ligne=(pts,col,ep)=>{ g.strokeStyle=col; g.lineWidth=ep; g.beginPath(); pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.stroke(); }; g.lineCap='round';
  if(c.gear==='R'){ [-1,1].forEach(s=>{ const L1=[]; for(let d=.35;d<=5;d+=.25) L1.push(P(s*la+k*d*d/2,d)); ligne(L1,'#ffb300',7); }); }
  [[.5,'#ff5a50'],[1.5,'#ffb300'],[3,'#3ddc84']].forEach(([d,col])=>{ const x=c.gear==='R'?k*d*d/2:0; ligne([P(x-la,d),P(x+la,d)],col,6); });
  const o=C.derriere(st); g.fillStyle='rgba(8,10,12,.82)'; g.fillRect(0,0,w,58); g.font='600 34px '+COND; g.textAlign='left'; g.fillStyle=o<1?'#ff5a50':o<2.5?'#ffb300':'#f1ece2'; g.fillText(e.coffre>.05?'Coffre ouvert : la caméra ne voit plus la route':o<20?'Obstacle à '+fr(o,1)+' m':'Rien de proche derrière',22,40); g.textAlign='right'; g.fillStyle='#a39a8a'; g.fillText('Regardez aussi autour de vous',w-22,40); st.texC.needsUpdate=true; };
C.filmer=(st,mettre,R)=>{ const v=C.actif(st)&&C.page(st)==='camera'&&st.vue.mode==='3d'; st.camM.visible=st.camG.visible=!!v; if(!v||st._n%2) return; const c=st.car,o=E(st).coffre; mettre(st.camC,0,CAM.h+o*.45,(c.dim?c.dim.ar:2.7)+.03,Math.PI,-CAM.p+o*1.1); R.setRenderTarget(st.camT); R.clear(); R.render(st.scene,st.camC); R.setRenderTarget(null); };

/* ---------- Construction 3D ---------- */
C.construire=function(st,o){ const {G,m,arrondi,add,zone,col,ecran,toile}=o,e=E(st),P=C.positions(st.voiture);
  // écran central : toute la dalle est tactile
  const uv=()=>{ const t=EQUIP.touche; return t&&t.uv&&t.objet===st.dalleT?[t.uv.x*W,(1-t.uv.y)*H]:null; },tuile=()=>{ const q=uv(); return q&&(st.tact||[]).find(b=>q[0]>=b.x&&q[0]<b.x+b.w&&q[1]>=b.y&&q[1]<b.y+b.h); };
  const d=st.dalleT=new T3.Mesh(new T3.PlaneGeometry(.262,.164),new T3.MeshBasicMaterial({colorWrite:false,depthWrite:false})); d.position.z=.004; ecran.add(d); st.ecranG=ecran; st.zones.push(d);
  d.userData.nom='Écran central'; d.userData.detail=()=>{ const b=tuile(); return b?b.nom:E(st).contact?C.actif(st)?'Écran central':'Rallumer l’écran':'Écran sans alimentation'; };
  d.userData.act=()=>{ const k=E(st); if(!k.contact) return non(st,'Écran sans alimentation : mettez le contact'); if(!st.pres&&C.petit(st)){ C.approcher(st,true); return; } if(!C.actif(st)){ k.ecran=true; return clic(st); } const b=tuile(); if(b) b.f(); };
  const hc=.164*(H-BAS)/H,yc=.164*BAS/H/2; st.camT=new T3.WebGLRenderTarget(640,353); st.camC=new T3.PerspectiveCamera(CAM.fov,W/(H-BAS),.05,220);
  const inv=new T3.PlaneGeometry(.262,hc),u=inv.attributes.uv; for(let i=0;i<u.count;i++) u.setX(i,1-u.getX(i)); st.camM=new T3.Mesh(inv,new T3.MeshBasicMaterial({map:st.camT.texture})); st.cvC=toile(W,H-BAS,()=>{}); st.texC=new T3.CanvasTexture(st.cvC); st.camG=new T3.Mesh(new T3.PlaneGeometry(.262,hc),new T3.MeshBasicMaterial({map:st.texC,transparent:true,depthWrite:false})); st.camM.position.set(0,yc,.0019); st.camG.position.set(0,yc,.0026); st.camM.visible=st.camG.visible=false; ecran.add(st.camM,st.camG);
  // boutons du volant
  const B=(k,i,j,t,nom,f)=>{ const x=k*.112+(i?.0135:-.0135),y=.002+(j?-.011:.011),b=new T3.Mesh(arrondi(.024,.019,.006,.004,.0015),m.noir); b.position.set(x,y,.0245); st.volant.add(b); const cv=toile(96,76,(g,w,h)=>{ g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#f1ece2'; g.font='600 '+(t.length<2?64:t.length>3?34:40)+'px '+COND; g.fillText(t,w/2,h/2+2); }); const q=new T3.Mesh(new T3.PlaneGeometry(.022,.0174),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(cv),transparent:true,depthWrite:false})); q.position.set(x,y,.0281); st.volant.add(q); zone(st.volant,.026,.0205,.022,x,y,.028,nom,f); };
  B(-1,0,0,'SON−','Volant : moins fort',()=>A.sonVolant(st,-1)); B(-1,1,0,'SON+','Volant : plus fort',()=>A.sonVolant(st,1)); B(-1,0,1,'INFO','Volant : page du compteur',()=>A.info(st,1)); B(-1,1,1,'TÉL','Volant : téléphone',()=>A.telephone(st));
  B(1,0,0,'LIM','Volant : limiteur',()=>A.regulateur(st,'lim')); B(1,1,0,'RÉG','Volant : régulateur',()=>A.regulateur(st,'reg')); B(1,0,1,'−','Volant : consigne moins 5',()=>A.consigne(st,-5)); B(1,1,1,'+','Volant : consigne plus 5',()=>A.consigne(st,5));
  // commodos : la zone se partage en hauteur pour le clignotant, le bout commande les feux ou le lave-glace
  zone(col,.13,.032,.016,-.13,.042,-.062,'Commodo gauche : clignotant droit',()=>st.api.toggleBlink(st,'R')); zone(col,.13,.032,.016,-.13,.002,-.062,'Commodo gauche : clignotant',()=>st.api.toggleBlink(st,'L')); zone(col,.04,.055,.05,-.215,.022,-.062,'Commodo gauche : feux de croisement',()=>A.feux(st));
  zone(col,.13,.05,.05,.13,.022,-.062,'Commodo droit : essuie-glaces',()=>A.essuie(st)); zone(col,.04,.055,.05,.215,.022,-.062,'Commodo droit : lave-glace',()=>A.lave(st));
  // sélecteur : la molette passe à la position suivante, chaque lettre se choisit directement
  const bv=MANUELLE.oui(st); st.molette.forEach(q=>{ q.visible=!bv; }); if(bv) MANUELLE.construire(st,o); else zone(G,.075,.05,.075,-.035,.645,-.36,'Sélecteur',()=>A.selecteur(st)); if(!bv) P.forEach((g,i)=>zone(G,.10/P.length,.03,.03,-.085+.10*(i+.5)/P.length,.638,-.425,'Sélecteur : '+g,()=>A.selecteur(st,g)));
  st.repere=add(new T3.PlaneGeometry(.10/P.length*.7,.002),new T3.MeshBasicMaterial({color:0x3ddc84}),0,.6295,-.4135,-1.35,0,0);
  PALETTES.construire(st,o); if(MANUELLE.gpl(st)) MANUELLE.commandeGpl(st,o);
  // aérateurs
  st.aer.forEach((a,i)=>{ zone(a.g,a.w,.05,.05,0,0,.01,'Aérateur '+C.AERATEURS[i],()=>A.aer(st,i)); });
  // pare-soleil : charnière contre le pavillon, le bord descend vers le conducteur
  st.soleil=[-1,1].map((k,i)=>{ const g=new T3.Group(); g.position.set(k*.33,1.425,-.205); G.add(g); const q=new T3.Mesh(arrondi(.40,.014,.15,.006,.004),m.tissu); q.position.set(0,0,.075); g.add(q); zone(g,.38,.04,.14,0,0,.075,'Pare-soleil '+(i?'droit':'gauche'),()=>A.soleil(st,i)); return g; });
  // accoudoir : couvercle sur charnière arrière, rangement dessous
  const nA=G.children.length; st.accoudoir=new T3.Group(); st.accoudoir.position.set(0,.590,.335); G.add(st.accoudoir); const ac=o.accoudoir; G.remove(ac); ac.position.set(0,.025,-.165); st.accoudoir.add(ac); zone(st.accoudoir,.18,.06,.32,0,.025,-.165,'Accoudoir : rangement',()=>A.accoudoir(st)); add(new T3.PlaneGeometry(.155,.29),m.laque,0,.6035,.17,-Math.PI/2); { const b=add(arrondi(.085,.012,.055,.004,.002),m.cuirB,0,.610,.12); b.rotation.y=.2; } st.accB=G.children.slice(nA);
  // pédales
  st.pedales=o.pedales; zone(st.pedales[0],.09,.14,.06,0,0,.02,'Pédale d’accélérateur',()=>A.gaz3(st)); zone(st.pedales[1],.11,.11,.06,0,0,.02,'Pédale de frein',()=>A.frein3(st));
  // ceinture du conducteur, appuie-tête, compteur
  zone(G,.09,.34,.09,-.62,.98,.26,'Ceinture du conducteur',()=>A.ceinture(st)); zone(G,.24,.15,.09,-.37,1.255,.40,'Appuie-tête du conducteur',()=>A.appuie(st,E(st).siege.t>=.059?-6:2)); zone(o.compteur,.285,.107,.02,0,0,.004,'Compteur : page suivante',()=>A.info(st,1));
};
/* Éléments extérieurs posés sur la tôle réelle du modèle : trappe, feux de recul, feu de brouillard */
C.exterieur=function(st){ const X=st.ext,ar=st.car.dim?st.car.dim.ar:2.7,G=st.extC=new T3.Group(); X.updateMatrixWorld(true); const vis=X.visible; const T=[]; X.traverse(q=>{ if(q.isMesh&&!q.userData.act&&!q.material.transparent) T.push(q); });
  const R=new T3.Raycaster(),toucher=(x,y,z,dx,dz)=>{ R.set(new T3.Vector3(x,y,z),new T3.Vector3(dx,0,dz)); const h=R.intersectObjects(T,false)[0]; return h?h.point:null; }; st.sc2.add(G); G.visible=vis;
  const feu=(x,y,w,c)=>{ const p=toucher(x,y,ar+2,0,-1)||new T3.Vector3(x,y,ar); const q=new T3.Mesh(new T3.BoxGeometry(w,.045,.03),new T3.MeshBasicMaterial({color:c})); q.position.set(x,y,p.z+.004); G.add(q); return q; };
  st.recul=[-1,1].map(k=>feu(k*.42,.53,.12,0x8d949a)); st.brouillard=feu(-.62,.46,.10,0x4a0d0a); { const q=feu(0,.70,.03,0x101114); q.scale.set(1,.6,1); }
  /* Une trappe et ce qu'elle cache. cote : -1 à gauche, 1 à droite. À l'avant, elle se place entre la roue et la porte. */
  const z=(p,w,h,l,x,y,zz,nom,f)=>{ const b=new T3.Mesh(new T3.BoxGeometry(w,h,l),st.invisible); b.position.set(x,y,zz); b.userData={nom,act:f}; p.add(b); st.zones.push(b); return b; },dm=st.voiture.dim;
  const trappe=(cote,avant,elec,nom,ouvrir,nom2,agir)=>{ const zt=avant&&dm?-(st.car.dim.av-dm.po)+dm.R+.16:ar-.52,pt=toucher(cote*2.5,.80,zt,-cote,0)||new T3.Vector3(cote*.9,.80,zt),g=new T3.Group(); g.position.set(pt.x+cote*.004,.80,zt-.08); g.userData={k:cote}; G.add(g);
    const v=new T3.Mesh(new T3.BoxGeometry(.012,.15,.16),st.ouv&&st.carros); v.position.set(cote*.004,0,.08); g.add(v); const bo=new T3.Mesh(new T3.CylinderGeometry(.045,.045,.02,24),new T3.MeshBasicMaterial({color:elec?0x2f8fa6:0x1a1d20})); bo.rotation.z=Math.PI/2; bo.position.set(pt.x+cote*.002,.80,zt); G.add(bo); z(g,.05,.16,.17,0,0,.08,nom,ouvrir); return {g,bo,zone:z(G,.05,.12,.12,pt.x+cote*.03,-50,zt,nom2,agir)}; };
  const po=st.voiture.poste,k=c=>c==='d'?1:-1,el=C.electrique(st),pr=po&&po.prise,a=trappe(po?k(el?pr[0]:po.tr):-1,el&&pr&&pr[1]==='av',el,'Trappe d’énergie',()=>A.trappe(st),el?'Brancher la recharge':'Faire le plein',()=>A.plein(st)); st.trappe=a.g; st.bouchon=a.bo; st.zPlein=a.zone; // côté conducteur sans donnée propre au modèle [ESTIMÉ]
  if(MANUELLE.gpl(st)) MANUELLE.orificeGpl(st);
  if(C.branchable(st)){ const b=trappe(k(pr[0]),pr[1]==='av',true,'Prise de recharge',()=>A.prise(st),'Brancher la recharge',()=>A.brancher(st)); st.trappePrise=b.g; st.zPrise=b.zone; } };

/* ---------- Mise à jour à chaque image ---------- */
C.rendu=function(st,dt){ PALETTES.rendu(st,dt); MANUELLE.rendu(st,dt); const e=E(st),c=st.car,P=C.positions(st.voiture),li=q=>q*q*(3-2*q);
  st.aer.forEach((a,i)=>{ const x=e.aer[i]?.3:1.45; a.l.forEach(q=>{ q.rotation.x+=(x-q.rotation.x)*Math.min(1,dt*10); }); a.t.position.x=e.aer[i]?0:a.w*.32; });
  st.soleil.forEach((g,k)=>{ g.rotation.x=.12+li(e.soleil[k])*1.28; }); st.accoudoir.rotation.x=li(e.accoudoir)*1.25; st.pedales[0].rotation.x=-.6-c.throttle*.22; st.pedales[1].rotation.x=-.6-c.brake*.22; st.pedales[1].position.z=-.80-c.brake*.03;
  const i=P.indexOf(c.gear); st.repere.visible=!!e.contact&&i>=0&&!st.levier; st.repere.position.x=-.085+.10*(i+.5)/P.length;
  st.tetesR.forEach(([k,g])=>{ g.rotation.y=(k<0?.42:-.62)-k*li(e.rabat)*1.15; }); [st.miroirG,st.miroirD].forEach(q=>q.material.color.setHex(e.rabat>.4?0x14181c:0xffffff));
  const o=st.occ&&st.occ[0]; if(o&&o.h){ if(st.ceinture&&!o.ceint&&!o.bouge) MONTEE.ceinture(st,0); if(o.ceint) o.ceint.visible=!!st.ceinture&&o.g.visible; } st.sangleC.visible=!(st.ceinture&&o&&o.ceint);
  if(!st.extC&&st.car) C.exterieur(st); st.extC.visible=st.ext.visible; if(st.ext.visible){ st.recul.forEach(q=>q.material.color.setHex(c.gear==='R'&&e.contact?0xffffff:0x8d949a)); st.brouillard.material.color.setHex(e.brouillard?0xff1e12:0x4a0d0a); st.trappe.rotation.y=st.trappe.userData.k*li(e.trappe)*1.9; st.zPlein.position.y=e.trappe>.5?st.zPlein.userData.y||.80:-50; if(st.trappePrise){ st.trappePrise.rotation.y=st.trappePrise.userData.k*li(e.prise)*1.9; st.zPrise.position.y=e.prise>.5?.80:-50; } }
  if(st.pres&&(Math.abs(c.v)>1||st.siege||st.dehors)) C.approcher(st,false); st.presT=(st.presT||0)+((st.pres?1:0)-(st.presT||0))*Math.min(1,dt*8); };
/* Vue rapprochée de l'écran : sur un petit affichage, à l'arrêt seulement */
C.petit=st=>{ if(Math.abs(st.car.v)>.6) return false; const a=new T3.Vector3(-.131,0,0),b=new T3.Vector3(.131,0,0); st.ecranG.updateMatrixWorld(true); [a,b].forEach(q=>{ st.ecranG.localToWorld(q); q.project(st.cam2); }); return Math.abs(a.x-b.x)/2*st.W<200; };
C.approcher=(st,o)=>{ st.pres=o; if(o) dire(st,'Écran de près. Touchez à côté pour reculer.'); };
C.oeil=(st,q)=>{ const k=st.presT||0; if(k<.002||st.dehors||st.siege) return q; const f=Math.tan(st.cam2.fov*Math.PI/360),d=Math.max(.145/(f*st.cam2.aspect),.13/f),a=-.28,b=-.42,n=[Math.sin(b)*Math.cos(a),-Math.sin(a),Math.cos(b)*Math.cos(a)],p=[.085+n[0]*d,.912+n[1]*d,-.668+n[2]*d,b,a]; return q.map((x,i)=>x+(p[i]-x)*k); };
/* Compteur : informations du bas, à gauche */
C.info=st=>{ const c=st.car,e=E(st); if(!e.info) return Math.round(c.odo)+' km'; const km=c.dist/1000; if(e.info===1) return 'TRAJET '+fr(km,1)+' km · '+Math.floor(st.t/60)+' min'; if(km<.3) return 'CONSO. après 300 m'; return C.electrique(st)?fr((c.kWh||0)/km*100,1)+' kWh/100 km':fr(c.fuelL/km*100,1)+' L/100 km'; };
/* Panneau « Équipements » : mêmes actions, au doigt et au clavier */
C.section=(st,S,B)=>S('k','Poste de conduite',B('ceinture','Ceinture')+C.positions(st.voiture).map(g=>B('selecteur:'+g,'Sélecteur '+g)).join('')+B('brouillard','Brouillard arrière')+B('rabat','Rabattre les rétroviseurs')+B('soleil:0','Pare-soleil gauche')+B('soleil:1','Pare-soleil droit')+C.AERATEURS.map((n,i)=>B('aer:'+i,'Aérateur '+n)).join('')+(st.voiture.id==='proace'?'':B('accoudoir','Accoudoir'))+B('appuie:2','Appuie-tête : monter')+B('appuie:-2','Appuie-tête : descendre')+B('info:1','Page du compteur')+B('approche','Écran de près')+PALETTES.section(st,B)+MANUELLE.section(st,B)+B('trappe',C.electrique(st)?'Prise de charge':'Trappe à carburant')+B('plein',C.electrique(st)?'Recharger':'Faire le plein')+(C.branchable(st)?B('prise','Prise de recharge')+B('brancher','Brancher la recharge'):'')+'<p data-i="k"></p>');
C.maj=(st,on,tx)=>{ const e=E(st); on('ceinture',st.ceinture); on('approche',st.pres); C.positions(st.voiture).forEach(g=>on('selecteur:'+g,C.position(st)===g)); on('brouillard',e.brouillard); on('rabat',e.rabatBut); [0,1].forEach(k=>on('soleil:'+k,e.soleilBut[k])); e.aer.forEach((x,i)=>on('aer:'+i,x)); on('accoudoir',e.accoudoirBut); on('trappe',e.trappeBut); on('plein',e.remplit); on('prise',e.priseBut); on('brancher',e.charge); PALETTES.maj(st,on); MANUELLE.maj(st,on); tx('k',(C.electrique(st)?'Batterie '+Math.round(cl((st.car.soc-.15)/.67,0,1)*100):'Réservoir '+Math.round(C.reserve(st)*100)+(C.branchable(st)?' %, batterie '+Math.round(cl((st.car.soc-.15)/.67,0,1)*100):''))+' %. Appuie-tête à '+Math.round(e.siege.t*100)+' cm du dossier.'); };
window.COMMANDES=C;
})();
