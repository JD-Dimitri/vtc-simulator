/* Compteur SPEEDOMETER Auto (module src/tiers/speedometer-vtc.js), porte d'entrée unique : COMPTEUR.
   En conduite, il lit la vitesse et la limite du simulateur, comme le tableau de bord. Hors conduite, il lit le GPS de l'appareil. */
(function(){
'use strict';
const C={};
/* Le trajet est compté dès le départ, que le compteur soit affiché ou non. */
C.brancher=(st,creer)=>{
  const boite=creer('section','p-compteur'); boite.hidden=true; boite.setAttribute('aria-label','Compteur et trajet');
  const m=SPEEDOMETER.monter(boite,{source:'simulateur',vehicule:'voiture'});
  const horloge=setInterval(()=>{ if(!st.car||!st.T) return; const l=st.limit||st.T.LIM[st.api.idx(st.T,st.car.s)]; m.mesurer({t:st.t,vitesse:st.car.v,limite:l>=900?null:l,cap:GEO.position(st).cap,pause:st.paused||st.ended}); },200);
  st.compteur={boite,bilan:m.bilan,basculer:()=>{ boite.hidden=!boite.hidden; },fin:()=>{ clearInterval(horloge); m.demonter(); }};
};
/* Page « Compteur GPS » : la position n'est demandée qu'après un appui, et le suivi s'arrête en quittant la page. */
C.page=(element,bouton)=>{
  let m=null; const arreter=()=>{ if(m) m.demonter(); m=null; bouton.textContent='Démarrer avec le GPS'; };
  bouton.onclick=()=>{ if(m) return arreter(); m=SPEEDOMETER.monter(element,{source:'gps',vehicule:'voiture',choix:true}); bouton.textContent='Arrêter'; };
  window.addEventListener('hashchange',arreter,{once:true});
};
window.COMPTEUR=C;
})();
