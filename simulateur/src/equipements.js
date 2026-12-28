/* VTC SIMULATOR : équipements interactifs de la berline hybride fictive.
   Un seul état (st.eq) pour l'habitacle, la vue extérieure, les écrans, les sons et la conduite. */
(function(){
'use strict';
const T3=THREE,E={},cl=(v,a,b)=>v<a?a:v>b?b:v,PORTES=['avant gauche','avant droite','arrière gauche','arrière droite'];
E.PORTES=PORTES; E.INVENTAIRE_ABSENT=['prise accessoires','recharge du téléphone sans fil','modes de conduite','toit ouvrant','sièges chauffants'];
E.etat=st=>st.eq=st.eq||{contact:2,essuie:st.weather==='pluie'?2:0,phaseE:0,attenteE:0,lave:0,vitre:[0,0,0,0],vitreBut:[null,null,null,null],verrouVitres:false,porte:[0,0,0,0],porteBut:[0,0,0,0],verrou:false,alarme:'off',sirene:0,
  coffre:0,coffreBut:0,capot:0,capotBut:0,gant:0,gantBut:0,plafonnier:false,route:false,clim:true,vent:2,desem:false,cons:21,temp:st.opts.temp!=null?Math.max(st.opts.temp,12):19,buee:0,eau:0,miroir:[[0,0],[0,0],[0,0]],siege:{l:0,h:0,t:.02},auto:false,
  aer:[1,1,1,1],soleil:[0,0],soleilBut:[0,0],accoudoir:0,accoudoirBut:0,rabat:0,rabatBut:0,trappe:0,trappeBut:0,remplit:false,prise:0,priseBut:0,charge:false,brouillard:false,page:'carte',camAuto:true,ecran:true,lum:1,son:1,info:0};
const vol=st=>st.eq&&st.eq.son!=null?st.eq.son:1, dire=(st,t,k)=>st.api.toast(st,t,k||'info'), arrete=st=>Math.abs(st.car.v)<.6;
function bruit(st,n){ const a=st.audio; if(!a||a.ctx.state!=='running') return; try{ const c=a.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime,P={clic:[1400,.05,.03],clac:[120,.22,.09],verrou:[320,.12,.05],refus:[180,.10,.12],pret:[990,.10,.35]}[n]||[600,.06,.05]; o.type=n==='clac'?'triangle':'square'; o.frequency.value=P[0]; g.gain.value=P[1]*.25*vol(st); o.connect(g); g.connect(c.destination); o.start(); g.gain.setTargetAtTime(0,t+P[2]*.4,P[2]*.4); o.stop(t+P[2]*3); }catch(e){} }

/* ---------- Actions : chacune agit ou explique son refus ---------- */
const A=E.actions={
  contact(st){ const e=E.etat(st),c=st.car; if(e.contact===2){ if(!arrete(st)) return non(st,'Arrêtez la voiture avant de couper le contact'); c.gear='P'; c.park=true; e.contact=0; e.route=false; st.ui&&st.ui.maj(); bruit(st,'clic'); return dire(st,'Contact coupé. Écrans, ventilation et vitres ne sont plus alimentés.'); }
    if(st.car.brake>.05||st.touch.brake||st.keys.arrowdown||st.keys.s){ if(!(MANUELLE.oui(st)?MANUELLE.demarrable(st):c.gear==='P')) return non(st,MANUELLE.oui(st)?'Enfoncez l’embrayage ou revenez au point mort pour démarrer':'Placez le sélecteur sur P pour démarrer'); if(MANUELLE.gpl(st)&&COMMANDES.reserve(st)<=0) return non(st,'Plus d’essence : le moteur ne démarre pas, même avec du GPL'); if(e.alarme!=='off') return non(st,'Désactivez d’abord l’alarme'); e.contact=2; bruit(st,'pret'); return dire(st,{electrique:'Prêt à rouler. Aucun bruit : la voiture est électrique.',thermique:'Moteur en marche.'}[st.voiture.type]||'Prêt à rouler. Le moteur thermique ne tourne pas forcément.','ok'); }
    e.contact=e.contact?0:1; bruit(st,'clic'); dire(st,e.contact?'Accessoires alimentés. Appuyez sur le frein, puis sur Démarrer, pour être prêt à rouler.':'Contact coupé.'); },
  essuie(st,n){ const e=E.etat(st); if(!e.contact) return non(st,'Mettez le contact pour utiliser les essuie-glaces'); e.essuie=n==null?(e.essuie+1)%4:n; bruit(st,'clic'); dire(st,'Essuie-glaces : '+['arrêt','intermittent','lent','rapide'][e.essuie]); },
  lave(st){ const e=E.etat(st); if(!e.contact) return non(st,'Mettez le contact pour utiliser le lave-glace'); e.lave=1.1; e.passes=3; bruit(st,'clic'); },
  feux(st){ st.car.lights=!st.car.lights; if(!st.car.lights) E.etat(st).route=E.etat(st).brouillard=false; st.ui.maj(); bruit(st,'clic'); },
  route(st){ const e=E.etat(st); if(!st.car.lights) return non(st,'Allumez d’abord les feux de croisement'); e.route=!e.route; bruit(st,'clic'); dire(st,e.route?'Feux de route allumés : repassez en croisement dès qu’un véhicule arrive en face':'Feux de croisement'); },
  frein(st){ const c=st.car; if(!c.park&&!arrete(st)) return non(st,'Frein de stationnement : à serrer à l’arrêt'); c.park=!c.park; bruit(st,'verrou'); dire(st,c.park?'Frein de stationnement serré':'Frein de stationnement desserré'); },
  vitre(st,i,sens){ const e=E.etat(st); if(!e.contact) return non(st,'Mettez le contact pour utiliser les vitres'); if(!PLACES.avant(st.siege)&&!st.dehors&&e.verrouVitres) return non(st,'Le conducteur a verrouillé les vitres arrière'); if(sens===0){ e.vitreBut[i]=null; return; }
    if(sens==null) sens=e.vitreBut[i]!=null?0:e.vitre[i]<.5?1:-1; if(!sens){ e.vitreBut[i]=null; return; } e.vitreBut[i]=sens>0?1:0; },
  verrouVitres(st){ const e=E.etat(st); e.verrouVitres=!e.verrouVitres; bruit(st,'verrou'); dire(st,e.verrouVitres?'Commandes arrière des vitres verrouillées':'Commandes arrière des vitres libérées'); },
  porte(st,i){ const e=E.etat(st); if(i>=st.voiture.portes) return non(st,'Ce modèle a deux portes'); if(e.porteBut[i]){ e.porteBut[i]=0; return; } if(!arrete(st)) return non(st,'Arrêtez la voiture avant d’ouvrir une porte');
    if(e.alarme==='armee'){ e.alarme='sonne'; e.sirene=0; return dire(st,'Alarme : tentative d’ouverture détectée','bad'); } if(e.verrou) return non(st,'Porte '+PORTES[i]+' verrouillée'); if(i%2===0&&!st.dehors) dire(st,'Regardez derrière avant d’ouvrir : un cycliste peut arriver'); e.porteBut[i]=1; bruit(st,'clic'); },
  verrou(st){ const e=E.etat(st); if(!e.verrou&&e.porte.some(p=>p>.02)) return non(st,'Fermez toutes les portes avant de verrouiller'); if(e.verrou&&e.alarme!=='off') return non(st,'Désactivez d’abord l’alarme'); e.verrou=!e.verrou; bruit(st,'verrou'); dire(st,e.verrou?'Portes et coffre verrouillés':'Portes et coffre déverrouillés'); },
  alarme(st){ const e=E.etat(st); if(e.alarme!=='off'){ e.alarme='off'; e.verrou=false; bruit(st,'verrou'); return dire(st,'Alarme désactivée, portes déverrouillées'); } if(e.contact) return non(st,'Coupez le contact pour activer l’alarme'); if(e.porte.concat(e.coffre,e.capot).some(p=>p>.02)) return non(st,'Fermez portes, capot et coffre pour activer l’alarme'); e.verrou=true; e.alarme='armee'; bruit(st,'verrou'); dire(st,'Alarme activée : essayez d’ouvrir une porte pour la tester'); },
  coffre(st){ ouvrant(st,'coffre','le coffre'); }, capot(st){ ouvrant(st,'capot','le capot'); },
  gant(st){ const e=E.etat(st); e.gantBut=e.gantBut?0:1; bruit(st,'clic'); },
  plafonnier(st){ const e=E.etat(st); e.plafonnier=!e.plafonnier; bruit(st,'clic'); },
  clim(st){ const e=E.etat(st); if(e.contact<2&&!e.clim) return non(st,'La climatisation demande une voiture prête à rouler'); e.clim=!e.clim; bruit(st,'clic'); },
  vent(st,d){ const e=E.etat(st); if(!e.contact) return non(st,'Mettez le contact pour la ventilation'); e.vent=cl(e.vent+(d||1),0,4); bruit(st,'clic'); },
  cons(st,d){ const e=E.etat(st); e.cons=cl(e.cons+d*.5,16,28); bruit(st,'clic'); },
  desem(st){ const e=E.etat(st); if(!e.contact) return non(st,'Mettez le contact pour le désembuage'); e.desem=!e.desem; if(e.desem&&e.vent<3) e.vent=3; bruit(st,'clic'); dire(st,e.desem?'Désembuage : air dirigé vers le pare-brise':'Désembuage arrêté'); },
  miroir(st,i,h,v){ const m=E.etat(st).miroir[i]; if(!h&&!v){ m[0]=m[1]=0; return; } m[0]=cl(m[0]+h*.02,-.2,.2); m[1]=cl(m[1]+v*.02,-.14,.14); },
  siege(st,k,d){ if(!arrete(st)) return non(st,'Réglez votre siège à l’arrêt'); const s=E.etat(st).siege; s[k]=k==='l'?cl(s.l+d*.02,-.08,.10):cl(s.h+d*.01,-.03,.05); }
};
E.bruit=bruit;
function non(st,t){ bruit(st,'refus'); dire(st,t,'warn'); return false; }
function ouvrant(st,k,n){ const e=E.etat(st); if(e[k+'But']){ e[k+'But']=0; return; } if(!arrete(st)) return non(st,'Arrêtez la voiture avant d’ouvrir '+n); if(e.alarme==='armee'){ e.alarme='sonne'; e.sirene=0; return dire(st,'Alarme : tentative d’ouverture détectée','bad'); } if(k==='coffre'&&e.verrou) return non(st,'Coffre verrouillé'); e[k+'But']=1; bruit(st,'clic'); }

/* ---------- Conduite ---------- */
E.avant=function(st,dt,gaz){ const e=E.etat(st),c=st.car;
  if(MONTEE.actif(st)){ if(gaz&&!e._b){ e._b=1; dire(st,'Attendez : vos passagers '+(st.bord.etat==='descend'?'descendent':'s’installent'),'warn'); } if(!gaz) e._b=0; gaz=0; if(Math.abs(c.v)<1) c.v=0; } // on ne démarre jamais porte ouverte, un passager debout à côté
  if(e.contact===2) gaz=COMMANDES.gaz(st,gaz); if(e.contact<2){ if(gaz&&!e._g){ e._g=1; dire(st,'La voiture n’est pas prête à rouler : frein, puis Démarrer','warn'); } if(!gaz) e._g=0; gaz=0; }
  if(c.park&&gaz&&(PALETTES.marche(c.gear)||c.gear==='R')&&!e.porte.some(p=>p>.05)){ c.park=false; dire(st,'Frein de stationnement desserré automatiquement'); }
  if(c.park){ gaz=0; if(Math.abs(c.v)>.02) c.v-=Math.sign(c.v)*Math.min(Math.abs(c.v),4*dt); else c.v=0; }
  const v=Math.abs(c.v); if(v>4.2&&!e.auto){ e.auto=true; if(!e.verrou&&!e.porte.some(p=>p>.02)){ e.verrou=true; bruit(st,'verrou'); dire(st,'Verrouillage automatique en roulant'); } } if(v<.1&&MANUELLE.garee(st)&&e.auto){ e.auto=false; if(e.alarme==='off') e.verrou=false; }
  const ouvert=e.porte.some(p=>p>.05)?'une porte ouverte':e.capot>.05?'le capot ouvert':e.coffre>.05?'le coffre ouvert':''; if(ouvert&&v>1.4){ if(!e._o){ e._o=1; if(st.fauter) st.fauter('Circulation avec '+ouvert,1,'ouvrant'); if(st.audio) st.audio.ding(); } } else e._o=0;
  if(e.route&&st.night&&st.ai.some(a=>a.dir<0&&a.s>c.s&&a.s-c.s<150)){ e._r=(e._r||0)+dt; if(e._r>2.5){ e._r=-8; st.fauter&&st.fauter('Feux de route maintenus face à un véhicule : éblouissement',.5,'route'); } }
  if(st.weather==='pluie'&&e.eau>.75&&v>3&&!e._e){ e._e=1; dire(st,'Vous ne voyez plus bien : mettez les essuie-glaces','warn'); } if(e.eau<.4) e._e=0;
  if(e.contact===2&&e.clim) c.soc=Math.max(.15,c.soc-(.35+.25*e.vent+Math.min(1.2,Math.abs(e.cons-e.temp)*.12))/3600/1.3*dt);
  E.temps(st,dt); return gaz; };
E.temps=function(st,dt){ const e=E.etat(st),c=st.car,v=Math.abs(c.v),dehors=st.opts.temp!=null?st.opts.temp:st.night?8:14,aerer=e.vitre.reduce((a,b)=>a+b,0)/4+e.porte.reduce((a,b)=>a+b,0)/2;
  const va=(k,b,t)=>{ const d=e[b]-e[k]; if(d) e[k]+=Math.sign(d)*Math.min(Math.abs(d),dt/t); };
  for(let i=0;i<4;i++){ const p=e.porte[i],d=e.porteBut[i]-p; if(d){ e.porte[i]+=Math.sign(d)*Math.min(Math.abs(d),dt/.8); if(e.porte[i]===0) bruit(st,'clac'); } const b=e.vitreBut[i]; if(b!=null){ if(!e.contact) e.vitreBut[i]=null; else { const q=b-e.vitre[i]; e.vitre[i]+=Math.sign(q)*Math.min(Math.abs(q),dt*.33); if(e.vitre[i]===b) e.vitreBut[i]=null; } } }
  COMMANDES.temps(st,dt); PLACES.temps(st,dt); va('coffre','coffreBut',1.2); va('capot','capotBut',1.2); va('gant','gantBut',.5);
  // essuie-glaces : le balai termine toujours sa course
  const act=e.contact?(e.passes>0?2:e.essuie):0, per=act===3?.85:1.45; if(e.phaseE>0||(act&&(act>1||(e.attenteE-=dt)<=0))){ if(e.contact){ e.phaseE+=dt/per; if(e.phaseE>=1){ e.phaseE=0; e.attenteE=4; if(e.passes>0) e.passes--; } } }
  e.angle=(.5-.5*Math.cos(e.phaseE*Math.PI*2))*1.62;
  const jet=e.lave>0; if(jet) e.lave-=dt; const pluie=st.weather==='pluie'; e.pluieVit=(pluie?.10+v*.004:0)+(jet?1.2:0); const essuye=e.phaseE>0; e.eau=cl(e.eau+(e.pluieVit*.55-(essuye?1.1/per:0)-(pluie?0:.03))*dt,0,1);
  // température et buée
  const force=e.contact===2&&e.clim?(.006+.008*e.vent)*COMMANDES.debit(e):0; e.temp+=((e.cons-e.temp)*force+(dehors-e.temp)*(.0008+aerer*.03))*dt; const humide=(pluie?1:.35)*cl((20-dehors)/16,0,1.3); e.buee=cl(e.buee+(humide*.02-(e.contact?e.vent*.010+(e.desem?.09:0)+(e.clim&&e.contact===2?.012:0):0)-aerer*.06)*dt,0,1);
  if(e.alarme==='sonne'){ e.sirene+=dt; if(st.audio) st.audio.horn(Math.floor(e.sirene*2)%2===0); if(e.sirene>25){ e.alarme='armee'; if(st.audio) st.audio.horn(false); } e._s=1; } else if(e._s){ e._s=0; if(st.audio) st.audio.horn(false); }
  E.vent(st,v,aerer,pluie); };
E.vent=function(st,v,a,pluie){ const s=st.audio; if(!s||s.ctx.state!=='running') return; try{ if(!st.souffle){ const c=s.ctx,n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const b=c.createBufferSource(); b.buffer=n; b.loop=true; const f=c.createBiquadFilter(); f.type='lowpass'; const g=c.createGain(); g.gain.value=0; b.connect(f); f.connect(g); g.connect(c.destination); b.start(); st.souffle={f,g}; }
  const e=st.eq,t=s.ctx.currentTime; st.souffle.g.gain.setTargetAtTime(vol(st)*Math.min(.16,v*.0006+v*a*.006+(pluie?.012+a*.03:0)+(e.contact?e.vent*.0035:0)),t,.2); st.souffle.f.frequency.setTargetAtTime(300+v*25+a*900,t,.2); }catch(x){} };
/* Alimentation des écrans : les dessins d'origine sont recouverts si le contact est coupé. */
E.ecrans=function(st){ const e=E.etat(st),c=st.car; if(!e.contact){ [st.cvI,st.cvG].forEach(k=>{ const g=k.getContext('2d'); g.fillStyle='#030304'; g.fillRect(0,0,k.width,k.height); }); return; }
  const g=st.cvI.getContext('2d'); g.save(); g.textAlign='center'; g.font="600 25px 'Barlow Condensed',sans-serif"; g.fillStyle=e.contact===2?'#3ddc84':'#ffb300'; g.fillText(e.contact===2?(st.voiture.type==='thermique'?'MOTEUR':'PRÊT'):'ACCESSOIRES',470,60); g.fillStyle=c.engineOn?'#ff8a2a':'#a39a8a'; if(st.voiture.type!=='electrique') g.fillText(Math.round((c.regime||0)/10)*10+' tr/min',670,60);
  if(e.route){ g.fillStyle='#4aa3ff'; g.fillText('ROUTE',1075,56); } if(e.brouillard){ g.fillStyle='#ffb300'; g.fillText('BROUILLARD AR.',1040,92); } const o=e.porte.some(p=>p>.02)?'PORTE OUVERTE':e.capot>.02?'CAPOT OUVERT':e.coffre>.02?'COFFRE OUVERT':e.verrou?'VERROUILLÉ':''; if(o){ g.fillStyle=o==='VERROUILLÉ'?'#a39a8a':'#ff5a50'; g.textAlign='left'; g.fillText(o,250,404); } g.restore(); COMMANDES.voile(st); };

/* ---------- Construction 3D ---------- */
E.construire=function(st,o){ const {G,m,nappe,serie,lisse,fil,couture,arrondi,poutre,add,sc}=o,e=E.etat(st),Z=st.zones=[],px=z=>.012*Math.pow(cl((z+.2)/1.2,-1,1),2); st.ouv={porte:[],vitre:[]};
  const invisible=st.invisible=new T3.MeshBasicMaterial({colorWrite:false,depthWrite:false}), verre=new T3.MeshStandardMaterial({color:0x9fc2bd,transparent:true,opacity:.10,roughness:.05,metalness:0,side:T3.DoubleSide,depthWrite:false,envMap:m.E}); st.verre=verre;
  const zone=(P,w,h,d,x,y,z,nom,f)=>{ const b=new T3.Mesh(new T3.BoxGeometry(w,h,d),invisible); b.position.set(x,y,z); b.userData.act=f; b.userData.nom=nom; P.add(b); Z.push(b); return b; };
  const prof=lisse([[.985,.865],[.978,.835],[.94,.82],[.86,.822],[.78,.805],[.74,.765],[.715,.76],[.68,.80],[.55,.825],[.35,.82],[.2,.80]],34), ext=lisse([[.955,.868],[.93,.892],[.82,.918],[.62,.935],[.42,.928],[.27,.90],[.20,.86]],20);
  [-1,1].forEach(k=>{ const cote=k<0?0:1;
    [[-1.0,.345,-1.0],[.375,1.315,.375]].forEach(([z0,z1,zp],r)=>{ const i=cote+r*2,g=new T3.Group(),P=new T3.Group(),xp=k*.895; g.position.set(xp,0,zp); P.position.set(-xp,0,-zp); g.add(P); G.add(g); st.ouv.porte[i]={g,k,max:r?1.02:1.12};
      const ad=(ge,mt,x,y,z,ry)=>{ const q=new T3.Mesh(ge,mt); q.position.set(x||0,y||0,z||0); q.rotation.y=ry||0; P.add(q); return q; };
      ad(nappe(serie(z0,z1,20),z=>prof.map(p=>[k*(p[1]+px(z)),p[0],z])),m.cuir); ad(nappe(serie(z0,z1,20),z=>ext.map(p=>[k*(p[1]+px(z)),p[0],z])),m.carros); ad(nappe([0,1],t=>[[k*.82,.95,z1],[k*.82,.21,z1]].map(p=>[p[0]+k*t*.095,p[1],p[2]])),m.noir); ad(nappe([0,1],t=>[[k*.82,.95,z0],[k*.82,.21,z0]].map(p=>[p[0]+k*t*.095,p[1],p[2]])),m.noir);
      fil(serie(z0,z1,10).map(z=>[k*(.8195+px(z)),.905,z]),.0024,m.laiton,P); couture(new T3.CatmullRomCurve3(serie(z0+.03,z1-.03,10).map(z=>new T3.Vector3(k*(.8175+px(z)),.955,z))),r?74:100,m.fil,P);
      const zh=r?.62:-.50; ad(arrondi(.10,.030,.035,.012,.004),m.laiton,k*.805,.845,zh,Math.PI/2); zone(P,.09,.09,.17,k*.79,.845,zh,'Poignée intérieure, porte '+PORTES[i],()=>A.porte(st,i));
      ad(arrondi(.17,.028,.03,.012,.005),m.alu,k*.945,.80,z1-.16,Math.PI/2); zone(P,.08,.12,.24,k*.95,.80,z1-.16,'Poignée extérieure, porte '+PORTES[i],()=>A.porte(st,i));
      // lève-vitres : quatre boutons au conducteur, un sur chaque autre porte
      const nb=i===0?PLACES.portes(st.voiture):1; for(let n=0;n<nb;n++){ const j=i===0?n:i,zb=(r?.86:-.30)+(nb>1?(n>1?.06:0):0),xb=k*(nb>1?(n%2?.757:.782):.772); const b=ad(arrondi(.018,.012,.036,.004,.002),m.alu,xb,.756,zb); zone(P,nb>1?.026:.05,.05,.052,xb,.765,zb,'Vitre '+PORTES[j],()=>{ A.vitre(st,j); }); }
      if(i===0){ ad(arrondi(.03,.010,.022,.004,.002),m.laque,-.77,.756,-.16); zone(P,.05,.05,.035,-.77,.765,-.16,'Verrouillage des portes',()=>A.verrou(st)); }
      // vitre : le bord haut descend, la partie basse disparaît dans la porte
      const n=10,pos=new Float32Array((n+1)*6),ix=[]; for(let a=0;a<n;a++) ix.push(a*2,a*2+1,a*2+2,a*2+1,a*2+3,a*2+2); const ge=new T3.BufferGeometry(); ge.setAttribute('position',new T3.BufferAttribute(pos,3)); ge.setIndex(ix); const vi=ad(ge,verre); vi.frustumCulled=false; const bg=new T3.BufferGeometry(); bg.setAttribute('position',new T3.BufferAttribute(new Float32Array((n+1)*3),3)); const bord=new T3.Line(bg,new T3.LineBasicMaterial({color:0x86b3ab})); bord.frustumCulled=false; P.add(bord);
      st.ouv.vitre[i]={ge,bg,q:-1,maj(q){ if(q===this.q) return; this.q=q; const h=1-q; for(let a=0;a<=n;a++){ const u=a/n,f=t=>{ const zA=r?.39:-1.0+.77*t,zB=(r?1.30:.335)+(r?.10*t:-.02*t); return [k*(.862-.232*t),.935+.483*t,zA+(zB-zA)*u]; }; const b0=f(0),b1=f(h); pos.set(b0,a*6); pos.set(b1,a*6+3); bg.attributes.position.array.set(b1,a*3); } ge.attributes.position.needsUpdate=true; bg.attributes.position.needsUpdate=true; bord.visible=h>.03&&q>.01; ge.computeVertexNormals(); }};
      if(!r) st.porteAv=st.porteAv||{},st.porteAv[k]=P;
    });
    // partie fixe derrière la porte arrière
    add(nappe(serie(1.33,1.62,4),z=>prof.map(p=>[k*(p[1]+px(z)),p[0],z])),m.cuir);
  });
  // capot et coffre articulés
  const char=(liste,y,z)=>{ const g=new T3.Group(),P=new T3.Group(); g.position.set(0,y,z); P.position.set(0,-y,-z); g.add(P); G.add(g); liste.forEach(q=>P.add(q)); return g; };
  st.ouv.capot=char(o.capot,.955,-1.50); st.ouv.coffre=char(o.coffre,.955,2.08);
  const bg=o.gant; st.ouv.gant=bg; bg.geometry.translate(0,.075,0); bg.position.y-=.075; zone(G,.44,.15,.05,.47,.655,-.70,'Boîte à gants',()=>A.gant(st));
  // bouton Démarrer, frein de stationnement, plafonnier
  const bt=add(new T3.CylinderGeometry(.019,.019,.012,36),m.alu,-.145,.842,-.716); bt.rotation.x=Math.PI/2-.2; const cv=o.toile(128,128,(g)=>{ g.fillStyle='#0a0b0d'; g.beginPath(); g.arc(64,64,64,0,7); g.fill(); g.fillStyle='#f1ece2'; g.font="600 27px 'Barlow Condensed',sans-serif"; g.textAlign='center'; g.fillText('DÉMARRER',64,60); g.fillText('ARRÊT',64,90); }); const fa=new T3.Mesh(new T3.CircleGeometry(.0165,36),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(cv)})); fa.position.set(-.145,.843,-.7085); fa.rotation.x=-.2; G.add(fa); st.led=new T3.Mesh(new T3.RingGeometry(.0172,.0186,40),new T3.MeshBasicMaterial({color:0x3ddc84})); st.led.position.copy(fa.position); st.led.position.z+=.0003; st.led.rotation.x=-.2; G.add(st.led); zone(G,.055,.055,.05,-.145,.843,-.70,'Démarrer ou couper le contact',()=>A.contact(st));
  add(arrondi(.026,.012,.022,.004,.002),m.laque,-.085,.632,-.285); st.ledP=add(new T3.PlaneGeometry(.012,.004),new T3.MeshBasicMaterial({color:0xff5a50}),-.085,.6388,-.285,-Math.PI/2); zone(G,.05,.05,.045,-.085,.64,-.285,'Frein de stationnement',()=>A.frein(st));
  const pl=add(arrondi(.13,.012,.07,.004,.003),m.laque,0,1.452,-.10); st.lum=new T3.PointLight(0xffe2b8,0,2.6,1.6); st.lum.position.set(0,1.36,.15); sc.add(st.lum); st.dalle=add(new T3.PlaneGeometry(.10,.045),new T3.MeshBasicMaterial({color:0x4a4438}),0,1.4445,-.10,Math.PI/2); zone(G,.16,.05,.11,0,1.44,-.10,'Plafonnier',()=>A.plafonnier(st));
  // zones sur les commandes déjà présentes
  zone(G,.05,.04,.05,.035,.755,-.715,'Feux de détresse',()=>st.api.toggleBlink(st,'W')); zone(G,.30,.055,.05,.035,.70,-.72,'Climatisation',()=>A.clim(st));
  zone(st.volant,.13,.11,.05,0,-.004,.03,'Avertisseur',()=>{ st.api.horn(st,true); setTimeout(()=>st.api.horn(st,false),350); }); COMMANDES.construire(st,Object.assign({zone},o));
  zone(G,.27,.09,.05,-.085,1.292,-.59,'Rétroviseur intérieur',()=>E.ouvrir(st,'r')); [-1,1].forEach(k=>zone(st.porteAv[k],.22,.15,.10,k*1.02,1.0,-.72,'Rétroviseur '+(k<0?'gauche':'droit'),()=>E.ouvrir(st,'r')));
  if(!st.voiture.dim){ zone(st.ouv.capot.children[0],1.5,.10,1.1,0,.93,-2.1,'Capot',()=>A.capot(st)); zone(st.ouv.coffre.children[0],1.4,.12,.55,0,.93,2.35,'Coffre',()=>A.coffre(st)); } /* un modèle de marque a ses propres zones : sans cette condition, on ouvrait son coffre en touchant le vide */
  // pare-brise : eau essuyée par les balais, buée à l'intérieur
  const pb=(d)=>nappe(serie(-1,1,16),u=>serie(0,1,8).map(t=>[u*(.82-.20*t),.955+.465*t,(-1.43+.27*Math.pow(Math.abs(u),2.4))*(1-t)-.225*t+d])); const c=st.cvE=o.toile(512,320,()=>{}), t=st.texE=new T3.CanvasTexture(c); st.eauM=new T3.Mesh(pb(-.004),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T3.DoubleSide})); st.bueeM=new T3.Mesh(pb(.004),new T3.MeshBasicMaterial({color:0xd8e0e4,transparent:true,opacity:0,depthWrite:false,side:T3.DoubleSide})); [st.eauM,st.bueeM].forEach((q,i)=>{ q.renderOrder=5+i; G.add(q); });
  st.carros=m.carros; m.carros.color.setHex(st.voiture.col); if(st.voiture.dim) VEHICULES.carrosser(st,o,zone,{capot:()=>A.capot(st),coffre:()=>A.coffre(st),porte:i=>A.porte(st,i)}); else E.exterieur(st,o,ext,px);
};
E.exterieur=function(st,o,ext,px){ // carrosserie générique, dessinée seulement depuis l'extérieur
  const {m,nappe,serie,lisse,arrondi}=o,X=st.ext=new T3.Group(); X.visible=false; o.G.add(X); const A2=(g,mt,x,y,z)=>{ const q=new T3.Mesh(g,mt); q.position.set(x||0,y||0,z||0); X.add(q); return q; };
  const arc=(z,c)=>{ const d=Math.abs(z-c); return d<.37?Math.sqrt(.37*.37-d*d)+.33:.20; };
  [-1,1].forEach(k=>{ [[-2.78,-1.0,-1.88],[1.315,2.68,1.86]].forEach(([a,b,c],r)=>A2(nappe(serie(a,b,44),z=>{ const bout=r?cl((z-2.1)/.58,0,1):cl((-2.1-z)/.68,0,1),bas=Math.max(.2+.10*bout,arc(z,c)),haut=.945-.19*bout*bout; return serie(0,1,8).map(t=>{ const y=haut+(bas-haut)*t,f=Math.sin(cl((.96-y)/.72,0,1)*Math.PI*.62); return [k*((.868+.062*f)-.13*bout*bout),y,z]; }); }),m.carros));
    [-1.88,1.86].forEach(z=>{ const w=new T3.Mesh(new T3.CylinderGeometry(.33,.33,.22,32),m.noir); w.rotation.z=Math.PI/2; w.position.set(k*.80,.33,z); X.add(w); const j=new T3.Mesh(new T3.CylinderGeometry(.215,.215,.225,10),m.alu); j.rotation.z=Math.PI/2; j.position.copy(w.position); X.add(j); });
    A2(nappe(serie(-1.0,1.32,8),z=>[[k*.905,.20,z],[k*.86,.16,z],[k*.70,.16,z]]),m.noir); const ph=A2(arrondi(.30,.085,.03,.03,.01),new T3.MeshBasicMaterial({color:0xcfd6da}),k*.56,.70,-2.755); ph.rotation.y=-k*.22; (st.phares=st.phares||[]).push(ph); const ar=A2(arrondi(.34,.075,.03,.03,.01),new T3.MeshBasicMaterial({color:0x5a0f0c}),k*.55,.80,2.665); (st.arriere=st.arriere||[]).push(ar);
    [[-2.70,.60],[2.62,.72]].forEach(q=>{ const c=A2(arrondi(.09,.04,.03,.012,.005),new T3.MeshBasicMaterial({color:0x5a3a08}),k*.735,q[1],q[0]); c.rotation.y=k*.6; (st.clignos=st.clignos||[]).push([c,k]); }); });
  A2(nappe(serie(-.75,.75,14),x=>lisse([[.77,-2.76],[.66,-2.80],[.42,-2.81],[.24,-2.74]],10).map(p=>[x,p[0],p[1]+.06*Math.pow(Math.abs(x)/.75,4)])),m.carros); A2(arrondi(.80,.13,.03,.04,.01),m.noir,0,.44,-2.80); A2(nappe(serie(-.75,.75,14),x=>lisse([[.81,2.67],[.66,2.70],[.42,2.70],[.24,2.62]],10).map(p=>[x,p[0],p[1]-.05*Math.pow(Math.abs(x)/.75,4)])),m.carros);
  A2(nappe(serie(-.64,.64,16),x=>[[-.26,-.012],[-.1,.03],[.4,.052],[1.0,.045],[1.4,.008],[1.68,-.05]].map(p=>[x,1.442+p[1]*(1.4-Math.pow(Math.abs(x)/.64,2)),p[0]])),m.carros);
  const lu=nappe(serie(-1,1,8),u=>serie(0,1,6).map(t=>[u*(.70-.15*t),.955+.42*t,2.06-.44*t])); const l=A2(lu,st.verre); l.renderOrder=6; const pb=nappe(serie(-1,1,12),u=>serie(0,1,6).map(t=>[u*(.82-.20*t),.955+.465*t,(-1.43+.27*Math.pow(Math.abs(u),2.4))*(1-t)-.225*t])); A2(pb,st.verre).renderOrder=6;
  // fond de coffre et compartiment moteur
  [[1.50,2.62,.42],[-2.70,-1.52,.50]].forEach(([a,b,y])=>{ A2(new T3.BoxGeometry(1.46,.02,b-a),m.noir,0,y,(a+b)/2); [-1,1].forEach(k=>A2(new T3.BoxGeometry(.02,.44,b-a),m.noir,k*.73,y+.21,(a+b)/2)); }); A2(arrondi(.62,.22,.46,.05,.02),m.laque,.12,.66,-2.08); A2(arrondi(.30,.16,.24,.02,.01),m.alu,-.45,.66,-2.02);
  VEHICULES.signerChauffeur(st,X);
  const om=new T3.Mesh(new T3.PlaneGeometry(2.3,6),new T3.MeshBasicMaterial({color:0,transparent:true,opacity:.34,depthWrite:false})); om.rotation.x=-Math.PI/2; om.position.set(0,.012,-.05); X.add(om);
};
/* ---------- Mise à jour à chaque image ---------- */
E.rendu=function(st,dt){ const e=E.etat(st),c=st.car,O=st.ouv; if(!O) return; const cli=Math.floor(st.t*2.6)%2===0,al=e.alarme==='sonne'&&Math.floor(e.sirene*2)%2===0;
  O.porte.forEach((p,i)=>{ const q=e.porte[i]; p.g.rotation.y=p.k*p.max*(q*q*(3-2*q)); O.vitre[i].maj(e.vitre[i]); }); O.capot.rotation.x=e.capot*.95; O.coffre.rotation.x=-e.coffre*1.05; O.gant.rotation.x=.12+e.gant*1.05;
  if(st.marq) VEHICULES.ouvrants(st,e); st.essuie.forEach(b=>b.rotation.z=e.angle||0); const jour=e.plafonnier||e.porte.some(p=>p>.05); st.lum.intensity=jour?.9:0; st.dalle.material.color.setHex(jour?0xffe2b8:0x4a4438); st.led.material.color.setHex(e.contact===2?0x3ddc84:e.contact?0xffb300:0x23262a); st.ledP.material.color.setHex(c.park?0xff5a50:0x2a1210);
  st.bueeM.material.opacity=e.buee*.62; st.bueeM.visible=e.buee>.02; st.verre.opacity=.10+e.buee*.35;
  st.siegeC.forEach((s,k)=>{ if(s.userData.z0==null){ s.userData.z0=s.position.z; s.userData.y0=s.position.y; } s.position.z=s.userData.z0+e.siege.l; s.position.y=s.userData.y0+e.siege.h+(k>1&&k<5?e.siege.t:0); }); COMMANDES.rendu(st,dt); PLACES.rendu(st);
  [st.miroirI,st.miroirG,st.miroirD].forEach((q,i)=>{ q.rotation.set(-e.miroir[i][1]*.5,-e.miroir[i][0]*.5,0); });
  if(st.headlight){ st.headlight.distance=e.route?190:90; st.headlight.angle=e.route?.30:.36; st.headlight.intensity=e.route?2.1:1.3; }
  if(st.dehors){ const b=c.blinkState; st.phares.forEach(p=>p.material.color.setHex(c.lights?0xfff6dc:0x9aa2a8)); st.arriere.forEach(p=>p.material.color.setHex(c.brake>.05?0xff2a1a:c.lights?0xb01c14:0x5a0f0c)); st.clignos.forEach(([q,k])=>q.material.color.setHex(al||(cli&&(b==='W'||b===(k<0?'L':'R')))?0xffa21a:0x5a3a08)); }
  E.eau(st,dt); };
E.eau=function(st,dt){ const e=st.eq,g=st.cvE.getContext('2d'),W=512,H=320; const montre=st.weather==='pluie'||e.lave>0||e.eau>.01||e.phaseE>0; st.eauM.visible=montre; if(!montre){ if(e._sale){ g.clearRect(0,0,W,H); e._sale=0; st.texE.needsUpdate=true; } return; } e._sale=1; if(st.paused) return;
  let n=e.pluieVit*dt*520; n=Math.floor(n)+(Math.random()<n%1?1:0); n=Math.min(n,90); for(let i=0;i<n;i++){ const x=Math.random()*W,y=Math.random()*H,r=1+Math.random()*(e.lave>0?5:3.2); g.fillStyle='rgba(214,226,234,.34)'; g.beginPath(); g.ellipse(x,y,r,r*1.35,0,0,7); g.fill(); g.fillStyle='rgba(20,28,34,.20)'; g.beginPath(); g.ellipse(x,y+r*.5,r*.8,r*.7,0,0,7); g.fill(); }
  if(st.weather!=='pluie'&&!(e.lave>0)){ g.globalCompositeOperation='destination-out'; g.fillStyle='rgba(0,0,0,'+Math.min(.2,dt*.12)+')'; g.fillRect(0,0,W,H); }
  const a=e.angle||0,p=e._a==null?a:e._a; if(a!==p){ g.globalCompositeOperation='destination-out'; g.fillStyle='#000'; [-.62,.08].forEach(x0=>{ const q=(r,w)=>{ const h=r*Math.sin(w)/1.293,x=x0+r*Math.cos(w); return [(.5+x/(.82-.20*h)/2)*W,(1-h)*H]; }; g.beginPath(); [q(.05,p),q(.64,p),q(.64,(a+p)/2),q(.64,a),q(.05,a)].forEach((z,i)=>i?g.lineTo(z[0],z[1]):g.moveTo(z[0],z[1])); g.closePath(); g.fill(); }); } e._a=a; g.globalCompositeOperation='source-over'; st.texE.needsUpdate=true; };

/* ---------- Toucher un élément dans la scène ---------- */
const ray=new T3.Raycaster(),pt=new T3.Vector2();
E.viser=function(st,x,y){ if(!st.sc2||st.vue.mode!=='3d') return null; const b=st.renderer.domElement.getBoundingClientRect(); pt.set((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1); st.cam2.updateMatrixWorld(); ray.setFromCamera(pt,st.cam2); const h=ray.intersectObjects(st.zones,false)[0]; if(!h) return null; E.touche={objet:h.object,uv:h.uv};
  const ob=[]; st.sc2.traverseVisible(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.userData.act&&!(o.material&&o.material.transparent)) ob.push(o); }); const m=ray.intersectObjects(ob,false)[0]; return m&&m.distance<h.distance-.03?null:h.object; };

/* ---------- Panneau : les mêmes actions, au doigt et au clavier ---------- */
E.panneau=function(st,creer){ const e=E.etat(st),p=creer('div','p-equip vis'); p.hidden=true; p.setAttribute('role','region'); p.setAttribute('aria-label','Équipements'); const B=(k,t)=>`<button type="button" data-e="${k}">${t}</button>`, S=(id,t,h)=>`<details data-g="${id}"><summary>${t}</summary><div class="eqg">${h}</div></details>`;
  p.innerHTML=S('d','Démarrage',B('contact','Démarrer')+B('frein','Frein de stationnement')+'<p data-i="d"></p>')+S('v','Voir et être vu',B('essuie','Essuie-glaces')+B('lave','Lave-glace')+B('feux','Croisement')+B('route','Feux de route')+B('desem','Désembuage')+B('plafonnier','Plafonnier')+'<p data-i="v"></p>')
   +S('w','Vitres',PORTES.slice(0,PLACES.portes(st.voiture)).map((n,i)=>`<div class="eqv"><span>${n[0].toUpperCase()+n.slice(1)} <b data-v="${i}"></b></span><button type="button" data-w="${i}:-1" aria-label="Monter la vitre ${n}">▲</button><button type="button" data-w="${i}:1" aria-label="Descendre la vitre ${n}">▼</button></div>`).join('')+(PLACES.portes(st.voiture)>2?B('verrouVitres','Bloquer l’arrière'):'')+'<p>Maintenez pour choisir la hauteur.</p>')
   +S('o','Portes, coffre et alarme',PORTES.slice(0,PLACES.portes(st.voiture)).map((n,i)=>B('porte:'+i,'Porte '+n)).join('')+PLACES.section(st,B)+B('verrou','Verrouillage')+B('alarme','Alarme')+B('coffre','Coffre')+B('capot','Capot')+B('gant','Boîte à gants'))
   +S('c','Air et température',B('clim','Climatisation')+B('cons:-1','Moins chaud')+B('cons:1','Plus chaud')+B('vent:-1','Moins d’air')+B('vent:1','Plus d’air')+'<p data-i="c"></p>')
   +S('r','Rétroviseurs et siège',['Intérieur','Gauche','Droit'].map((n,i)=>`<div class="eqv m"><span>${n}</span>${[['◀',-1,0],['▶',1,0],['▲',0,1],['▼',0,-1]].map(z=>`<button type="button" data-e="miroir:${i}:${z[1]}:${z[2]}" aria-label="Rétroviseur ${n.toLowerCase()} ${z[0]}">${z[0]}</button>`).join('')}</div>`).join('')+B('siege:l:-1','Siège : avancer')+B('siege:l:1','Siège : reculer')+B('siege:h:1','Siège : monter')+B('siege:h:-1','Siège : descendre'))
   +COMMANDES.section(st,S,B)+ACCESSOIRES.section(st,B)+`<p class="abs">Non équipée : ${E.INVENTAIRE_ABSENT.join(', ')}.</p>`;
  p.querySelector('details').open=true;
  p.addEventListener('click',ev=>{ const b=ev.target.closest('[data-e]'); if(!b) return; st.api.resumeAudio(st); const [k,...a]=b.dataset.e.split(':'); A[k](st,...a.map(x=>isNaN(x)?x:+x)); E.maj(st); });
  p.querySelectorAll('[data-w]').forEach(b=>{ const [i,s]=b.dataset.w.split(':').map(Number); b.onpointerdown=ev=>{ ev.preventDefault(); b.setPointerCapture(ev.pointerId); st.api.resumeAudio(st); A.vitre(st,i,s); }; b.onpointerup=b.onpointercancel=()=>A.vitre(st,i,0); b.onkeydown=ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); if(!ev.repeat) A.vitre(st,i,s); } }; b.onkeyup=()=>A.vitre(st,i,0); b.oncontextmenu=ev=>ev.preventDefault(); });
  st.pEq=p; return p; };
E.ouvrir=function(st,g){ if(st.montreEq) st.montreEq(true); const d=st.pEq.querySelector(`[data-g="${g}"]`); d.open=true; d.scrollIntoView({block:'nearest'}); };
E.maj=function(st){ const p=st.pEq,e=E.etat(st),c=st.car; if(!p||p.hidden||!c) return; const on=(k,v)=>{ const b=p.querySelector(`[data-e="${k}"]`); if(b) b.setAttribute('aria-pressed',!!v); }, tx=(k,v)=>{ const b=p.querySelector(`[data-i="${k}"]`); if(b&&b.textContent!==v) b.textContent=v; };
  on('contact',e.contact===2); on('frein',c.park); on('essuie',e.essuie); on('feux',c.lights); on('route',e.route); on('desem',e.desem); on('plafonnier',e.plafonnier); on('verrouVitres',e.verrouVitres); PORTES.slice(0,PLACES.portes(st.voiture)).forEach((_,i)=>{ on('porte:'+i,e.porteBut[i]); const v=p.querySelector(`[data-v="${i}"]`),t=e.vitre[i]<.01?'fermée':e.vitre[i]>.99?'ouverte':Math.round(e.vitre[i]*100)+' % ouverte'; if(v.textContent!==t) v.textContent=t; }); on('verrou',e.verrou); PLACES.maj(st,on); on('alarme',e.alarme!=='off'); on('coffre',e.coffreBut); on('capot',e.capotBut); on('gant',e.gantBut); on('clim',e.clim); COMMANDES.maj(st,on,tx);
  const D=p.querySelector('[data-e="contact"]'),t=e.contact===2?'Couper le contact':'Démarrer'; if(D.textContent!==t) D.textContent=t; if(ACCESSOIRES.etat(st).n) tx('b',ACCESSOIRES.phrase(st)); tx('d',e.contact===2?`Prêt à rouler. Moteur thermique ${c.engineOn?'en marche, '+Math.round(c.regime/10)*10+' tr/min':'à l’arrêt'}.`:e.contact?'Accessoires alimentés.':'Contact coupé.'); tx('v','Essuie-glaces : '+['arrêt','intermittent','lent','rapide'][e.essuie]+'. Buée : '+(e.buee<.05?'aucune':Math.round(e.buee*100)+' %')+'.'); tx('c',`Consigne ${String(e.cons).replace('.',',')} °C, habitacle ${e.temp.toFixed(1).replace('.',',')} °C, ventilation ${e.vent} sur 4.`); };
window.EQUIP=E; PLACES.brancher();
})();
