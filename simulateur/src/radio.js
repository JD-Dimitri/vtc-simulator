/* VTC SIMULATOR : radio et musique à bord.
   Aucun enregistrement : chaque programme est une suite de notes écrite pour le simulateur et jouée par le navigateur. Stations, titres et bulletins sont inventés.
   L'état (marche, station, volume) vit dans st.eq.radio et avance avec la simulation : il est le même quand le son du navigateur est coupé.
   Volume fort à partir de 70 % : repère de jeu [ESTIMÉ], pas une valeur réglementaire. */
(function(){
'use strict';
const T3=THREE,R={},A=EQUIP.actions,cl=(v,a,b)=>v<a?a:v>b?b:v,FORT=R.FORT=.7;
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),clic=st=>EQUIP.bruit(st,'clic'),non=(st,t)=>{ EQUIP.bruit(st,'refus'); dire(st,t,'warn'); };
/* cru : paroles déconseillées aux enfants. Rien de grossier n'est écrit ni prononcé : l'écran l'indique, la voix est faite de syllabes sans mots. */
R.STATIONS={
  calme:{n:'Calme',pas:.42,s:'Piano et nappes, sans paroles',T:['« Lac du matin »','« Trois lanternes »']},
  valse:{n:'Valse',pas:.27,s:'Petite valse, sans paroles',T:['« Le manège vert »','« Rue des Tilleuls »']},
  rythme:{n:'Rythmes',pas:.156,s:'Paroles crues : déconseillé aux enfants',cru:true,T:['« Bitume »','« Trop tard »']},
  infos:{n:'Infos',pas:.19,s:'Bulletins inventés',infos:true,T:['Marché du samedi : les commerçants s’installent place de la Gare','Travaux annoncés rue des Tilleuls la semaine prochaine','Demain : temps doux, quelques nuages l’après-midi','Bibliothèque : une heure du conte mercredi']},
  client:{n:'Téléphone du client',pas:.23,s:'Musique choisie par votre client',T:['« Liste du client »']} };
R.ORDRE=['calme','valse','rythme','infos'];
const E=R.etat=st=>{ const e=EQUIP.etat(st); return e.radio||(e.radio={on:false,src:'calme',niv:.4,client:null,t:0}); };
const S=st=>R.STATIONS[E(st).src],client=st=>AIDES.avecClient(st)&&Object.keys(st.occ||{}).some(i=>i!=='0'&&st.occ[i].h&&!st.occ[i].dehors&&!st.occ[i].enfant),arrete=st=>Math.abs(st.car.v)<.3;
/* Ce que l'on entend vraiment dans la voiture : il faut du courant, la radio en marche et du volume */
R.joue=st=>{ const r=E(st); return r.on&&st.eq.contact>0&&r.niv>0; };
R.musique=st=>R.joue(st)&&!S(st).infos; R.infos=st=>R.joue(st)&&!!S(st).infos; R.cru=st=>R.joue(st)&&!!S(st).cru; R.fort=st=>R.joue(st)&&E(st).niv>=FORT-.001;
R.titre=st=>{ const L=S(st).T; return L[Math.floor(E(st).t/24)%L.length]; };
/* Arrêt sûr : à l'arrêt, frein serré ou sélecteur sur P, et pas devant un feu, un passage ou un croisement */
R.sur=st=>{ const c=st.car,pres=(L,d)=>(L||[]).some(i=>i.s-c.s>-6&&i.s-c.s<d); return arrete(st)&&(c.park||c.gear==='P')&&!pres(st.T.inters,16)&&!pres(st.T.cws,10); };

/* ---------- Commandes : chacune agit ou explique son refus ---------- */
/* Écran central touché en roulant : le conseil n'est dit qu'une fois */
const conseil=st=>{ const r=E(st); if(Math.abs(st.car.v)>3&&!r.dit){ r.dit=1; dire(st,'Pour le volume, les touches du volant évitent de quitter la route des yeux. Changez de station à l’arrêt.','warn'); } };
const courant=st=>{ if(EQUIP.etat(st).contact) return true; non(st,'Mettez le contact pour utiliser la radio'); return false; };
Object.assign(A,{
  radio(st,k){ if(!courant(st)) return; const r=E(st); if(!R.STATIONS[k]||k==='client'&&r.client!=='ok') return; r.src=k; r.on=true; r.t=0; if(!r.niv) r.niv=.3; clic(st); dire(st,'Radio : '+R.STATIONS[k].n+(R.STATIONS[k].cru?'. Paroles crues : pensez à qui est à bord':'')); conseil(st); },
  radioMarche(st){ if(!courant(st)) return; const r=E(st); r.on=!r.on; if(r.on&&!r.niv) r.niv=.3; clic(st); dire(st,r.on?'Radio : '+S(st).n:'Radio arrêtée'); conseil(st); },
  radioVol(st,d,volant){ if(!courant(st)) return; const r=E(st),f=R.fort(st); r.niv=cl(Math.round((r.niv+d*.1)*10)/10,0,1); clic(st); dire(st,'Volume de la radio : '+Math.round(r.niv*100)+' %'+(!f&&R.fort(st)?'. À ce niveau, vous entendez moins bien une sirène ou un avertisseur':''),!f&&R.fort(st)?'warn':'info'); if(!volant) conseil(st); },
  radioTel(st){ if(!courant(st)) return; const r=E(st); if(r.client==='ok'){ r.client=null; if(r.src==='client'){ r.src='calme'; r.on=false; } clic(st); return dire(st,'Téléphone du client déconnecté'); } if(!client(st)) return non(st,'Aucun client à bord : il n’y a pas de téléphone à connecter'); if(!R.sur(st)) return non(st,'Connexion à l’arrêt seulement : garez-vous en lieu sûr, frein de stationnement serré'); connecter(st); },
  /* Touches SON du volant : la radio quand elle joue, sinon le son du simulateur */
  sonVolant(st,d){ if(E(st).on&&EQUIP.etat(st).contact) A.radioVol(st,d,true); else A.son(st,d); } });
function connecter(st){ const r=E(st); r.client='ok'; r.src='client'; r.on=true; r.t=0; r.niv=cl(r.niv,.3,.5); EQUIP.bruit(st,'pret'); dire(st,'Téléphone du client connecté, volume moyen','ok'); }

/* ---------- Écran central et panneau ---------- */
R.ecran=function(st,o){ const r=E(st),{bouton,texte,g,rr}=o,m=R.joue(st);
  texte(r.on?S(st).n+'   '+R.titre(st):'Radio arrêtée',50,58,34,r.on?'#f1ece2':'#a39a8a'); texte(r.on?S(st).s:'Choisissez une station inventée ou touchez Marche',50,100,28,r.on&&S(st).cru?'#ffb300':'#a39a8a');
  for(let i=0;i<9;i++){ const h=m?10+Math.abs(Math.sin(r.t*(3+i*.7)+i))*52*(.4+r.niv*.6):5; g.fillStyle='#5fd0e6'; g.fillRect(790+i*24,96-h,15,h); }
  R.ORDRE.forEach((k,i)=>{ const s=R.STATIONS[k]; bouton(50+i*243,130,231,118,s.n,r.on&&r.src===k,'Station : '+s.n,()=>A.radio(st,k),s.cru?'paroles crues':s.infos?'bulletins':'sans paroles'); });
  bouton(50,280,228,118,r.on?'Arrêt':'Marche',r.on,'Radio : marche ou arrêt',()=>A.radioMarche(st),r.on?'en marche':'arrêtée');
  bouton(290,280,150,118,'−',0,'Radio : moins fort',()=>A.radioVol(st,-1)); bouton(860,280,150,118,'+',0,'Radio : plus fort',()=>A.radioVol(st,1));
  texte('VOLUME DE LA RADIO',650,312,26,'#a39a8a','center'); texte(Math.round(r.niv*100)+' %',650,356,38,R.fort(st)?'#ffb300':'#5fd0e6','center',1); g.fillStyle='#1d242b'; rr(g,462,372,376,20,8); g.fill(); if(r.niv){ g.fillStyle=R.fort(st)?'#ffb300':'#5fd0e6'; rr(g,462,372,Math.max(16,376*r.niv),20,8); g.fill(); }
  const co=r.client==='ok'; bouton(50,430,960,118,'Téléphone du client',co&&r.src==='client','Radio : téléphone du client',()=>co&&r.src!=='client'?A.radio(st,'client'):A.radioTel(st),co?(r.src==='client'?'connecté, toucher pour déconnecter':'connecté, toucher pour l’écouter'):r.client==='attente'?'connexion au prochain arrêt sûr':'à l’arrêt, avec un client à bord'); };
R.section=(st,S2,B)=>S2('a','Radio et musique',R.ORDRE.map(k=>B('radio:'+k,R.STATIONS[k].n)).join('')+B('radioMarche','Marche ou arrêt')+B('radioTel','Téléphone du client')+B('radioVol:-1','Radio moins fort')+B('radioVol:1','Radio plus fort')+'<p data-i="a"></p>');
R.panneau=(st,on,tx)=>{ const r=E(st); R.ORDRE.forEach(k=>on('radio:'+k,r.on&&r.src===k)); on('radioMarche',r.on); on('radioTel',r.client==='ok'); tx('a',r.on?S(st).n+', '+R.titre(st)+'. '+S(st).s+'. Volume '+Math.round(r.niv*100)+' %.':'Radio arrêtée. Stations et titres inventés.'); };

/* ---------- Conséquences des réponses ---------- */
R.couper=(st,d)=>{ const r=E(st); if(!r.on) return; if(d&&d.id==='paroles-choquantes'){ r.src='calme'; r.t=0; r.niv=Math.min(r.niv,.4); dire(st,'Station changée : Calme, sans paroles'); } else { r.on=false; dire(st,'Radio arrêtée'); } };
R.moins=st=>{ const r=E(st); if(!r.on) return; r.niv=cl(Math.round((r.niv-.2)*10)/10,.1,1); dire(st,'Volume de la radio : '+Math.round(r.niv*100)+' %'); };
R.plus=st=>{ const r=E(st); r.src='calme'; r.on=true; r.t=0; r.niv=cl(r.niv,.3,.5); dire(st,'Station changée : Calme, volume moyen'); };
R.attendre=st=>{ const r=E(st); if(r.client!=='ok') r.client='attente'; dire(st,'Connexion en attente : elle se fera quand la voiture sera garée, frein de stationnement serré'); };
/* Chercher la connexion en roulant : le regard part sur l'écran pendant près de trois secondes, et la faute compte */
R.chercher=st=>{ const r=E(st); r.yeux=2.8; EQUIP.etat(st).ecran=true; EQUIP.etat(st).page='audio'; if(Math.abs(st.car.v)>1){ r.vit=st.car.v; r.loin=0; } };
function regard(st,r,dt){ if(!(r.yeux>0)) return; r.yeux-=dt; r.loin=(r.loin||0)+Math.abs(st.car.v)*dt; const V=st.vue; if(r.yeux<=0){ V.but=[0,0]; V.t=0; if(r.vit) st.fauter('Écran manipulé en roulant : '+Math.round(r.loin)+' m parcourus sans regarder la route',1,'ecran'); r.vit=0; return; }
  if(st.siege||st.dehors||!st.dalleT||!st.cam2) return; const w=st.dalleT.getWorldPosition(new T3.Vector3()),o=st.cam2.position; V.but=[Math.atan2(-(w.x-o.x),-(w.z-o.z)),Math.max(-.8,Math.atan2(w.y-o.y,Math.hypot(w.x-o.x,w.z-o.z)))]; V.t=performance.now(); }

/* ---------- À chaque pas ---------- */
R.maj=function(st,dt){ if(!st.eq||!st.occ) return; const r=E(st); if(R.joue(st)) r.t+=dt; regard(st,r,dt); son(st,r);
  const P=client(st); r.vide=P||st.bord&&st.bord.etat!=='assis'?0:(r.vide||0)+dt; if(r.client&&r.vide>2){ r.client=null; if(r.src==='client'){ r.src='calme'; r.on=false; } }
  if(r.client==='attente'){ r.pose=R.sur(st)?(r.pose||0)+dt:0; if(r.pose>2.5&&P&&!st.dialog){ r.pose=0; connecter(st); } }
  r.fort=R.fort(st)&&P?(r.fort||0)+dt:0; if(!P) return;
  // Un client qui dort est réveillé par la musique forte
  const i=ECHANGES.presents(st).concat(Object.keys(st.occ).map(Number)).find(k=>GESTES.dort(st,k)); if(i!=null&&r.fort>4&&!st.dialog){ GESTES.eveiller(st,i); r.fort=0; dire(st,'👎 La radio a réveillé votre client : baissez le volume quand quelqu’un dort','warn'); return; }
  // Volume fort : le client a un appel à passer. Il porte son téléphone à l'oreille, puis demande le silence.
  const e=ECHANGES.etat(st),k=GESTES.etat(st).s,o=k!=null&&st.occ[k],f=o&&o.fait; if(e.vus['musique-forte']||r.fort<6||st.opts.mode2==='guide'||!ECHANGES.libre(st)) return;
  if(!f){ if(r.fort>8&&Math.abs(st.car.v)>3&&e.silence<=0&&!st.halte&&!st.arrivalZone) GESTES.commencer(st,'appel'); return; }
  if(f.k==='appel'&&f.p==='debut'&&f.t>3) ECHANGES.dire(st,CATALOGUE.find(d=>d.id==='musique-forte'),k); };

/* ---------- Son : notes calculées, 0,3 s d'avance ---------- */
const HZ=n=>440*Math.pow(2,(n-69)/12),hasard=n=>{ const x=Math.sin(n*127.1+3.7)*43758.5453; return x-Math.floor(x); };
function ouvrir(st){ const a=st.audio,x=a.ctx,f=x.createBiquadFilter(),g=x.createGain(); f.type='lowpass'; f.frequency.value=16000; g.gain.value=0; f.connect(g); g.connect(a.sortie); const n=x.createBuffer(1,x.sampleRate*.2|0,x.sampleRate),d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return a.radio={f,g,bruit:n,proche:0,pas:0,src:null}; }
const note=(x,s,t,hz,d,v,ty,glisse)=>{ const o=x.createOscillator(),g=x.createGain(); o.type=ty||'triangle'; o.frequency.setValueAtTime(hz,t); if(glisse) o.frequency.exponentialRampToValueAtTime(glisse,t+d*.8); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.012); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g); g.connect(s); o.start(t); o.stop(t+d+.02); };
const souffle=(x,b,t,d,v,hz)=>{ const o=x.createBufferSource(),q=x.createBiquadFilter(),g=x.createGain(); o.buffer=b.bruit; q.type='highpass'; q.frequency.value=hz; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(q); q.connect(g); g.connect(b.f); o.start(t); o.stop(t+d+.02); };
/* Voix sans mots : une note de gorge passée dans deux filtres, comme des voyelles */
const voix=(x,s,t,hz,d,v,n)=>{ const o=x.createOscillator(),g=x.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(hz,t); o.frequency.linearRampToValueAtTime(hz*(.92+hasard(n)*.12),t+d); [[320+hasard(n+1)*480,1],[1000+hasard(n+2)*1200,.6]].forEach(([q,k])=>{ const b=x.createBiquadFilter(),m=x.createGain(); b.type='bandpass'; b.Q.value=6; b.frequency.value=q; m.gain.value=k; o.connect(b); b.connect(m); m.connect(g); }); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.02); g.gain.setValueAtTime(v,t+d*.6); g.gain.linearRampToValueAtTime(0,t+d); g.connect(s); o.start(t); o.stop(t+d+.02); };
const AC=[[50,57,62,66],[47,54,59,62],[43,50,59,62],[45,52,57,61]],GAMME=[74,76,78,81,83,86];
const JEU={
  calme(x,b,n,t){ const c=AC[(n>>3)%4]; if(n%8===0) c.forEach(k=>note(x,b.f,t,HZ(k),3.6,.07,'sine')); if(n%2===0||hasard(n)>.6) note(x,b.f,t,HZ(GAMME[hasard(n%32+((n>>5)%2)*9)*6|0]-(n%4?0:12)),1.4,.11); },
  valse(x,b,n,t){ const m=n/6|0,c=AC[[0,3,0,2,1,2,3,0][m%8]]; if(n%6===0) note(x,b.f,t,HZ(c[0]),.7,.16); if(n%6===2||n%6===4) [c[1]+12,c[2]].forEach(k=>note(x,b.f,t,HZ(k),.3,.06)); if(n%2===0||hasard(n%48)>.75) note(x,b.f,t,HZ(GAMME[hasard(n%48+5)*6|0]),.5,.10,'sine'); },
  rythme(x,b,n,t){ const p=n%16,c=[38,38,41,36][(n>>4)%4]; if(p===0||p===6||p===10) note(x,b.f,t,150,.22,.42,'sine',42); if(p===4||p===12) souffle(x,b,t,.14,.20,1400); if(p%2===0) souffle(x,b,t,.04,.06,7000); if([0,3,6,10,13].includes(p)) note(x,b.f,t,HZ(c),.24,.13,'square'); if((n>>4)%4!==3&&hasard(n%64)>.32) voix(x,b.f,t,128+(p%4===0?24:0),.13,.34,n%64); },
  infos(x,b,n,t){ const p=n%126; if(p<6){ if(p%2===0) note(x,b.f,t,HZ([74,78,81][p/2]),.5,.14,'square'); return; } if(p>10&&p<120&&p%19<15&&hasard(n)>.12) voix(x,b.f,t,150-(p%19)*2.4,.15,.42,n); },
  client(x,b,n,t){ const p=n%8,c=AC[(n>>3)%4]; if(p%2===0) note(x,b.f,t,130,.2,.30,'sine',45); if(p%2===1) [c[2]+12,c[3]+12].forEach(k=>note(x,b.f,t,HZ(k),.18,.05,'sawtooth')); if(p===0||p===3||p===6) note(x,b.f,t,HZ(c[0]-12),.24,.16,'square'); if(hasard(n%16+40)>.45) note(x,b.f,t,HZ(GAMME[hasard(n%16+7)*6|0]),.3,.08); } };
function son(st,r){ const a=st.audio; if(!a||!a.sortie||!a.ctx||a.ctx.state!=='running') return; const x=a.ctx,b=a.radio||(R.joue(st)?ouvrir(st):null); if(!b) return; const t=x.currentTime,j=R.joue(st),dehors=st.dehors&&!(st.eq.porte||[]).some(p=>p>.3);
  const v=j?r.niv*1.5*(dehors?.25:1):0; if(b.v!==v){ b.v=v; b.g.gain.setTargetAtTime(v,t,.08); } if(b.d!==dehors){ b.d=dehors; b.f.frequency.setTargetAtTime(dehors?420:16000,t,.1); }
  if(!j) return; if(b.src!==r.src){ b.src=r.src; b.pas=0; b.proche=t+.12; } if(b.proche<t) b.proche=t+.02; const d=S(st).pas; for(let k=0;k<8&&b.proche<t+.3;k++){ JEU[r.src](x,b,b.pas++,b.proche); b.proche+=d; } }
window.RADIO=R;
})();
