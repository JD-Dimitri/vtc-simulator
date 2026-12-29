/* Référence géographique unique du simulateur.
   Scène 3D, en mètres : nord = +z, est = −x, altitude = +y. Cap en degrés, 0 = nord, 90 = est.
   Une route réelle fournit une origine {lat,lon,source,licence,precision} ; une route fictive n'en a pas,
   et le simulateur n'affiche alors aucune latitude ni longitude.
   Conversion : plan tangent local (WGS84), valable sur quelques dizaines de kilomètres. */
(function(){
'use strict';
const RAD=Math.PI/180, A=6378137, E2=0.00669437999014;
const rayons=lat=>{ const k=1-E2*Math.sin(lat*RAD)**2; return {m:A*(1-E2)/Math.pow(k,1.5),n:A/Math.sqrt(k)}; };
const valide=o=>!!o&&Number.isFinite(o.lat)&&Number.isFinite(o.lon)&&Math.abs(o.lat)<85;
const G={
  versGeo(o,x,z){ if(!valide(o)) return null; const r=rayons(o.lat); return {lat:o.lat+z/r.m/RAD,lon:o.lon-x/(r.n*Math.cos(o.lat*RAD))/RAD}; },
  versScene(o,lat,lon){ if(!valide(o)) return null; const r=rayons(o.lat); return {x:-(lon-o.lon)*RAD*r.n*Math.cos(o.lat*RAD),z:(lat-o.lat)*RAD*r.m}; },
  cap(angle){ return ((Math.atan2(-Math.sin(angle),Math.cos(angle))/RAD)%360+360)%360; },
  /* Seule source de position : écran embarqué, vue agrandie et tout futur panneau l'utilisent. */
  position(st){
    const T=st.T,c=st.car,a=st.api,p=a.pose(T,c.s),w=a.wpos(T,c.s,c.d,0),i=a.idx(T,c.s),bord=a.edgeR(T.A[i])+0.9,zone=T.zones.find(z=>c.s>=z.s0&&c.s<z.s1)||T.zones[T.zones.length-1];
    const it=T.reseau&&st.iti?ITI.reste(st):null; // monde réel : distance le long de l'itinéraire calculé, si une adresse est choisie
    return {x:w[0],y:w[1],z:w[2],angle:p.th+c.psi,cap:G.cap(p.th+c.psi),vitesse:Math.abs(c.v),lieu:zone.name,surRoute:Math.abs(c.d)<=bord,cote:c.d>0?'gauche':'droite',reste:Math.max(0,st.endS-c.s),
      but:st.prise!=null?'prise':st.halte?'halte':'depose',jusque:it!=null?it:Math.max(0,(st.prise!=null?st.prise:st.halte?st.halte.s:st.endS)-c.s), // prochain arrêt : point de prise en charge, puis dépose
      geo:G.versGeo(T.geo,w[0],w[2]),fictive:!valide(T.geo)||(T.fin>0&&c.s>T.fin)}; // au-delà de la zone documentée, la carte n'est plus réelle
  }
};
(typeof window==='undefined'?globalThis:window).GEO=G;
})();
