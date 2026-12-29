/* VTC SIMULATOR : aides au conducteur. Limiteur et régulateur de vitesse, distance d'arrêt, étape de la course,
   conseil lié à la route, état du véhicule, météo et incidents d'entraînement. Aucun affichage ici, sauf les messages. */
(function(){
'use strict';
const A={PHASES:['Avant service','Course reçue','Prise en charge','Trajet','Dépose','Bilan']};
const cl=(x,a,b)=>x<a?a:x>b?b:x, dire=(st,t,k)=>st.api.toast(st,t,k||'info'), kmh=st=>Math.abs(st.car.v)*3.6;
const limite=st=>st.limit||st.T.LIM[st.api.idx(st.T,st.car.s)];

/* ---------- Limiteur et régulateur ----------
   Le limiteur retient l'accélérateur à la consigne. Le régulateur tient la vitesse sans la pédale ; le frein le coupe.
   Aucun des deux ne freine : en descente, la voiture peut dépasser la consigne, comme en vrai. */
A.etat=st=>st.aide||(st.aide={mode:'',v:0,i:0});
A.couper=(st,t)=>{ const a=A.etat(st); if(!a.mode) return; a.mode=''; if(t) dire(st,t); };
A.choisir=function(st,mode){
  const a=A.etat(st),c=st.car,v=kmh(st);
  if(a.mode===mode) return A.couper(st,mode==='lim'?'Limiteur coupé':'Régulateur coupé');
  if(st.eq&&st.eq.contact<2) return dire(st,'Démarrez la voiture avant de régler la vitesse','warn');
  if(mode==='reg'){
    if(c.gear!=='D'&&c.gear!=='B') return dire(st,'Le régulateur demande le rapport D','warn');
    if(v<30) return dire(st,'Le régulateur s’active à partir de 30 km/h','warn');
    a.v=Math.min(Math.round(v),A.maxi(st)); a.i=cl(c.throttle,0,.6);
  } else { const L=limite(st); a.v=cl(L>=900?Math.ceil(v/10)*10:L,30,A.maxi(st)); a.i=.05; }
  a.mode=mode; dire(st,(mode==='lim'?'Limiteur réglé à ':'Régulateur réglé à ')+a.v+' km/h. La limite en vigueur reste à surveiller.');
};
A.maxi=st=>Math.floor(st.voiture.vmax*3.6/5)*5;
A.changer=function(st,d){ const a=A.etat(st); if(!a.mode) return; a.v=cl(d>0?Math.floor(a.v/5)*5+5:Math.ceil(a.v/5)*5-5,30,A.maxi(st)); };
/* Appelé à chaque pas de calcul : reçoit la pédale (0 à 1), rend l'accélérateur réellement transmis. */
A.gaz=function(st,dt,gaz,frein){
  const a=A.etat(st),c=st.car; if(!a.mode) return gaz;
  if(st.eq&&st.eq.contact<2){ A.couper(st); return gaz; }
  if(a.mode==='reg'){
    if(frein){ A.couper(st,'Régulateur coupé par le frein'); return gaz; }
    if(c.gear!=='D'&&c.gear!=='B'||c.park||c.lib||c.urgence||kmh(st)<25){ A.couper(st,'Régulateur coupé'); return gaz; }
    if(gaz) return gaz; // le conducteur accélère : le régulateur reprend quand il relâche
  } else if(!gaz||c.gear==='R'){ return gaz; }
  const e=(a.v-(a.mode==='lim'?.4:0))/3.6-Math.abs(c.v)-c.lastA*.35; if(e<.8) a.i=cl(a.i+e*dt*.12,0,1); // l'accélération en cours est anticipée : pas de dépassement
  return cl(e*.45+a.i,0,1);
};

/* ---------- Distance d'arrêt [CALCULÉ] ----------
   1 seconde de réaction, puis freinage appuyé avec les freins et l'adhérence de cette voiture dans la simulation. */
A.FREIN_HYBRIDE=pluie=>9800*(pluie?.62:1);
A.decel=function(st,v){ const V=st.voiture,p=st.weather==='pluie'; return (V.type==='hybride'?A.FREIN_HYBRIDE(p):VOITURES.forces(V,{brake:1,throttle:0},v,p).Fb)/V.m; };
A.arret=function(st){ const v=Math.abs(st.car.v); return v+v*v/(2*A.decel(st,v)); };

/* ---------- Étape de la course : 1 à 6, ou 0 sans client ---------- */
A.avecClient=st=>{ const o=st.opts; return !!o.clientName&&o.clientName!=='Sans client'&&!o.fantaisie&&!o.signTrack; };
A.phase=function(st){
  if(!A.avecClient(st)) return 0;
  if(st.ended) return 6; if(st.prise!=null) return 2; if(st.halte) return 4; const b=st.bord; if(st.arrivalZone||b&&(b.etat==='descend'||b.etat==='fini')) return 5;
  if(b&&b.etat!=='assis') return 3; if(!st._parti&&kmh(st)>4) st._parti=true; return st._parti?4:3;
};

/* ---------- Conseil lié au prochain point de la route ---------- */
A.conseil=function(st,o,feu){
  if(!o||o.d>160) return null; const d=Math.max(10,Math.round(o.d/10)*10)+' m';
  if(o.k==='pieton') return ['Passage piéton dans '+d+' : levez le pied.','Une personne qui montre qu’elle veut traverser passe avant vous.'];
  if(o.k==='feu') return feu==='G'?['Feu vert dans '+d+' : gardez votre allure.','Il peut changer : soyez prêt à freiner, sans accélérer.']:['Feu '+(feu==='Y'?'jaune':'rouge')+' dans '+d+' : préparez l’arrêt.','Relâchez tôt et freinez doucement, votre client le sentira à peine.'];
  if(o.k==='stop') return ['Stop dans '+d+' : arrêt complet à la ligne.','Les roues doivent être immobiles, même si personne ne vient.'];
  if(o.k==='cedez') return ['Cédez le passage dans '+d+' : ralentissez.','Regardez des deux côtés ; l’arrêt n’est obligatoire que si quelqu’un vient.'];
  if(o.k==='pd') return ['Priorité à droite dans '+d+' : ralentissez.','Un véhicule venant de droite passe avant vous.'];
  return ['Intersection dans '+d+' : vous êtes prioritaire.','Surveillez quand même les autres : la priorité ne protège pas.'];
};

/* ---------- État du véhicule ---------- */
A.pneus=st=>{ const chaud=.2*(1-Math.exp(-st.car.dist/8000)); return {av:2.4+chaud,ar:2.3+chaud}; }; // [SIMULÉ] : pression à froid fictive, qui monte en roulant
A.energie=st=>MANUELLE.gpl(st)&&st.car.carb==='g'?['GPL',Math.round(MANUELLE.reserveG(st)*100)]:st.voiture.type==='thermique'?[MANUELLE.gpl(st)?'Essence':'Réservoir',Math.round(COMMANDES.reserve(st)*100)]:['Batterie',Math.round((st.car.soc-.15)/.67*100)];
A.alertes=function(st){ const c=st.car,e=st.eq,L=[]; if(!e) return L;
  if(e.contact<2) L.push('Contact coupé'); if(!st.ceinture) L.push('Ceinture non attachée'); if(!COMMANDES.electrique(st)&&st.voiture.type!=='thermique'&&COMMANDES.reserve(st)<.1) L.push('Réservoir faible'); if(e.brouillard) L.push('Brouillard arrière allumé'); if(e.rabatBut) L.push('Rétroviseurs rabattus'); if(e.trappe>.02) L.push('Trappe ouverte'); if(e.prise>.02) L.push('Prise de recharge ouverte'); if(e.siege.t<.01) L.push('Appuie-tête trop bas'); if(e.porte.some(p=>p>.05)) L.push('Porte ouverte'); if(e.coffre>.05) L.push('Coffre ouvert'); if(e.capot>.05) L.push('Capot ouvert');
  if(c.cale) L.push('Moteur calé'); if(MANUELLE.gpl(st)&&c.carb==='g'&&COMMANDES.reserve(st)<.15) L.push('Essence faible'); if(c.park&&!MANUELLE.garee(st)) L.push('Frein de stationnement serré'); if(A.energie(st)[1]<15) L.push(A.energie(st)[0]+' faible'); if(st.night&&!c.lights) L.push('Feux éteints la nuit'); if(st.weather==='pluie'&&!e.essuie) L.push('Essuie-glaces arrêtés'); return L; };

/* ---------- Météo et incidents : entraînement seulement, jamais pendant l'examen ni une course payée ---------- */
A.entrainement=st=>st.mode==='free'&&!st.opts.fantaisie&&!st.opts.signTrack;
A.meteo=function(st,w){ if(!A.entrainement(st)||st.weather===w) return; st.api.meteo(st,w); dire(st,w==='pluie'?'La pluie tombe : ralentissez, la distance d’arrêt augmente':'La pluie s’arrête'); };
A.INCIDENTS={
  pieton(st){
    const T=st.T,c=st.car,i=st.api.idx(T,c.s); if(T.EN[i]===st.api.ENV.AUTO) return dire(st,'Pas de piéton sur autoroute : essayez en ville ou à la campagne','warn');
    const s=c.s+Math.max(32,A.arret(st)*1.35+8); if(s>st.endS-12) return dire(st,'Trop près de l’arrivée pour cet incident','warn');
    const e=st.api.edgeR(T.A[st.api.idx(T,s)])+1.4; st.peds.push({incident:true,s,d:e,from:1,to:-e,state:'wait',t:.4,v:1.3,mesh:st.api.getPed(st)}); st.incident={k:'pieton',s}; dire(st,'Entraînement : un piéton s’engage devant vous','warn'); return true;
  },
  freinage(st){
    const c=st.car,T=st.T; if(kmh(st)<20) return dire(st,'Roulez à 20 km/h au moins pour cet incident','warn'); if(st.endS-c.s<90) return dire(st,'Trop près de l’arrivée pour cet incident','warn');
    let a=st.ai.filter(x=>x.dir>0&&x.s>c.s&&x.s-c.s<70&&Math.abs(x.d-c.d)<1.9).sort((x,y)=>x.s-y.s)[0];
    if(!a){ const s=c.s+9+Math.abs(c.v)*2; a={s,dir:1,d:st.api.laneRight(T.A[st.api.idx(T,s)]),lane:'R',v:Math.abs(c.v),vd:Math.abs(c.v),mesh:st.api.getCar(st,'car'),truck:false,len:4.4,wait:0}; st.ai.push(a); } // deux secondes devant : l'écart recommandé
    a.freine=4; st.incident={k:'freinage',a}; dire(st,'Entraînement : la voiture devant freine fort','warn'); return true;
  }
};
A.incident=function(st,k){ if(!A.entrainement(st)) return false; if(window.MONTEE&&MONTEE.actif(st)) return dire(st,'Attendez que vos passagers soient installés','warn'),false; return A.INCIDENTS[k](st)===true; };
window.AIDES=A;
})();
