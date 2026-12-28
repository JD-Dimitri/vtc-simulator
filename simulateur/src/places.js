/* VTC SIMULATOR : places réellement présentes dans la voiture choisie, d'après le nombre de places et de portes de sa fiche.
   Deux places : pas de banquette, pas de portes ni de vitres arrière, une cloison derrière les sièges. Quatre places : pas de place centrale à l'arrière.
   Formes et cotes de la cloison et de la console arrière : [ESTIMÉ]. Les rangées des modèles de 7 à 9 places restent à faire. */
(function(){
'use strict';
const P={};
P.deux=v=>v.places===2;
/* Indices des places de HABITACLE.SIEGES : 0 conducteur, 1 avant droit, 2 arrière gauche, 3 arrière milieu, 4 arrière droit */
P.liste=v=>P.deux(v)?[0,1]:v.places===4?[0,1,2,4]:[0,1,2,3,4];
P.portes=v=>v.portes&&v.portes<4?2:4;
/* Clients transportables : les places de la voiture, moins le conducteur, dans la limite de ce que l'habitacle montre */
P.clients=v=>P.liste(v).length-1;
P.amenager=(st,o)=>{ const v=st.voiture,{G,m,nappe,serie,arrondi,add}=o,T3=THREE,oter=q=>{ if(q&&q.parent) q.parent.remove(q); };
  if(P.liste(v).length===4){ st.banquette.filter(q=>q.position.x===0&&Math.abs(q.position.z-1.475)<.002).forEach(oter); add(arrondi(.26,.18,.46,.05,.03),m.cuir,0,.60,1.06); add(arrondi(.22,.10,.30,.04,.03),m.cuirB,0,.74,1.12); }
  if(!P.deux(v)) return;
  st.banquette.forEach(oter); [2,3].forEach(i=>{ const g=st.ouv.porte[i].g; st.zones=st.zones.filter(z=>{ let q=z; while(q&&q!==g) q=q.parent; return !q; }); oter(g); });
  // flancs fermés derrière les portes, puis cloison percée d'une lunette
  [-1,1].forEach(k=>add(nappe(serie(.335,.84,4),z=>[[k*.62,1.42,z],[k*.82,1.06,z],[k*.85,.90,z],[k*.83,.55,z],[k*.83,.21,z]]),m.cuir));
  const pan=(w,h,x,y,mt)=>add(new T3.BoxGeometry(w,h,.05),mt||m.cuir,x,y,.84); pan(1.66,.86,0,.63); pan(1.30,.12,0,1.40); [-1,1].forEach(k=>pan(.30,.30,k*.56,1.20)); add(new T3.PlaneGeometry(.84,.28),st.verre,0,1.20,.84); };
window.PLACES=P;
})();
