/* VTC SIMULATOR : téléphone du chauffeur, posé sur son support.
   Il dessine la même route (st.T) et lit la même position (GEO.position) que l'écran de la voiture : les deux ne peuvent pas diverger.
   L'aperçu d'une demande de course construit cette route avec la graine de la demande : le trajet accepté est le trajet conduit.
   Application fictive : elle n'imite aucune plateforme existante. */
(function(){
'use strict';
const C="'Barlow Condensed',sans-serif",T={},km=m=>m>=1000?(m/1000).toFixed(1).replace('.',',')+' km':Math.round(m/10)*10+' m';
/* Route d'une demande : calculée une seule fois, gardée avec la demande */
T.trajet=o=>{ if(!o.trace){ const t=o.lieu?Drive.lieu(o.lieu):Drive.route(o.zones,o.graine,{winter:!!o.hiver}); o.trace={X:t.X,Z:t.Z,length:t.length}; } return o.trace; };
/* Plan du trajet entier, nord en haut (est = −x). s : position en mètres le long de la route, absente avant le départ */
T.plan=function(g,tr,x,y,w,h,o){
  if(tr.reseau&&o.pos){ const p=o.pos,k=h/2400,P=(X,Z)=>[x+w/2+(p.x-X)*k,y+h/2-(Z-p.z)*k]; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.fillStyle='#10171d'; g.fillRect(x,y,w,h); g.lineCap='round'; g.lineJoin='round'; DECOR.carte(g,tr.reseau,p.x,p.z,1700,P,Math.max(1.5,w*.008)); const L=(a,b,c,e)=>{ g.strokeStyle=c; g.lineWidth=e; g.beginPath(); for(let i=Math.max(0,a|0);i<b;i+=6){ const q=P(tr.X[i],tr.Z[i]); i>a+6?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } g.stroke(); }; const f=o.arrivee!=null?o.arrivee:o.fin; L(o.s,Math.min(tr.reseau.ns,f,o.s+1500),'#5fd0e6',Math.max(3,w*.012)); if(f<tr.reseau.ns){ const q=P(tr.X[f|0],tr.Z[f|0]); g.fillStyle='#0c1116'; g.beginPath(); g.arc(q[0],q[1],w*.03,0,7); g.fill(); g.fillStyle='#e8322a'; g.beginPath(); g.arc(q[0],q[1],w*.02,0,7); g.fill(); } g.translate(x+w/2,y+h/2); g.rotate(p.cap*Math.PI/180); g.fillStyle='#ffb300'; g.beginPath(); g.moveTo(0,-12); g.lineTo(8,9); g.lineTo(0,4); g.lineTo(-8,9); g.closePath(); g.fill(); g.restore(); return {P,vehicule:[x+w/2,y+h/2]}; }
  const fin=Math.max(10,(o.fin||tr.length-10)|0); let a=1e9,b=-1e9,c=1e9,d=-1e9;
  for(let i=0;i<=fin;i+=8){ const X=-tr.X[i],Z=tr.Z[i]; a=Math.min(a,X); b=Math.max(b,X); c=Math.min(c,Z); d=Math.max(d,Z); }
  const m=Math.max(18,w*.09),k=Math.min((w-2*m)/Math.max(30,b-a),(h-2*m)/Math.max(30,d-c)),P=(X,Z)=>[x+w/2+(-X-(a+b)/2)*k,y+h/2-(Z-(c+d)/2)*k],e=Math.max(4,w*.016),s=o.s==null?0:Math.max(0,Math.min(fin,o.s));
  const ligne=(u,v,col,ep)=>{ if(v-u<2) return; g.strokeStyle=col; g.lineWidth=ep; g.beginPath(); for(let i=u;i<v;i+=6){ const q=P(tr.X[i|0],tr.Z[i|0]); if(i===u) g.moveTo(q[0],q[1]); else g.lineTo(q[0],q[1]); } const q=P(tr.X[v|0],tr.Z[v|0]); g.lineTo(q[0],q[1]); g.stroke(); };
  const rond=(q,col)=>{ g.fillStyle='#0c1116'; g.beginPath(); g.arc(q[0],q[1],e*2.1,0,7); g.fill(); g.fillStyle=col; g.beginPath(); g.arc(q[0],q[1],e*1.4,0,7); g.fill(); };
  g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.fillStyle='#10171d'; g.fillRect(x,y,w,h); g.lineCap='round'; g.lineJoin='round';
  ligne(0,fin,'#36424c',e*2); ligne(0,s,'#4c5963',e*1.3); ligne(s,fin,'#5fd0e6',e); rond(P(tr.X[0],tr.Z[0]),'#3ddc84'); rond(P(tr.X[fin],tr.Z[fin]),'#e8322a');
  if(o.prise!=null){ const q=P(tr.X[o.prise|0],tr.Z[o.prise|0]); rond(q,'#f1ece2'); }
  let v=null; if(o.pos){ v=P(o.pos.x,o.pos.z); g.save(); g.translate(v[0],v[1]); g.rotate(o.pos.cap*Math.PI/180); g.fillStyle='#ffb300'; g.strokeStyle='#0c1116'; g.lineWidth=2; g.beginPath(); g.moveTo(0,-e*2.6); g.lineTo(e*1.8,e*2); g.lineTo(0,e); g.lineTo(-e*1.8,e*2); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.restore(); return {P,vehicule:v}; };
/* Aperçu dans la liste des demandes */
T.apercu=(cv,o)=>T.plan(cv.getContext('2d'),T.trajet(o),0,0,cv.width,cv.height,{prise:o.prise});
T.etat=st=>{ if(!AIDES.avecClient(st)) return st.opts.service?'En service, disponible':'Hors course'; if(st.prise!=null) return 'En route vers le client'; if(st.halte) return st.halte.etat==='attend'?'Attente du client':HALTES.titre(st); if(MONTEE.enMontee(st)) return 'Prise en charge'; if(st.arrivalZone) return 'Point de dépose'; return Math.abs(st.car.v)<.3&&st.car.s<40?'Client à bord':'Course en cours'; };
/* Une seule fonction de dessin : écran posé sur le support et vue agrandie */
T.dessiner=function(st){
  if(window.APPLI&&APPLI.ecran(st)) { if(st.texT) st.texT.needsUpdate=true; return; } // onglet Courses ou Compte : le support montre la même page que la vue agrandie
  const cv=st.cvT,g=cv.getContext('2d'),W=cv.width,H=cv.height,p=GEO.position(st),o=st.opts,client=AIDES.avecClient(st);
  const ligne=(y,a,b)=>{ g.fillStyle='#a39a8a'; g.font='600 24px '+C; g.fillText(a,28,y); g.fillStyle='#f1ece2'; g.font='600 36px '+C; g.fillText(b,28,y+38,W-56); };
  g.fillStyle='#14171a'; g.fillRect(0,0,W,H); g.textAlign='left'; g.textBaseline='alphabetic'; g.fillStyle='#ff6a5e'; g.font='600 32px '+C; g.fillText(T.etat(st),28,52); g.fillStyle='#f1ece2'; g.textAlign='right'; g.fillText(HABITACLE.heure(st),W-28,52); g.textAlign='left';
  st.telPlan=T.plan(g,st.T,0,110,W,432,{s:st.car.s,fin:st.endS,pos:p,prise:HALTES.point(st),arrivee:st.iti?st.iti.s:null}); g.fillStyle='rgba(8,10,12,.86)'; g.fillRect(0,72,W,38); g.fillStyle=p.fictive?'#ffb300':'#3ddc84'; g.font='600 24px '+C; g.fillText(p.fictive?'Carte fictive · '+p.lieu:p.lieu+' · © contributeurs OpenStreetMap',28,99,W-56);
  g.fillStyle='#5fd0e6'; g.font='600 62px '+C; const iti=st.T.reseau?st.iti:null,d=iti?ITI.reste(st):null; g.fillText(iti?(d==null?'Calcul…':km(d)):st.T.reseau?'Libre':km(p.jusque),28,612); g.fillStyle='#a39a8a'; g.font='600 26px '+C; g.textAlign='right'; g.fillText(iti?(d==null?'':'env. '+ITI.duree(st)):st.T.reseau?'carte '+RESEAU.rayon(st.T.reseau):(st.prise!=null?'client · ':st.halte?'arrêt · ':'')+'env. '+Math.max(1,Math.ceil(p.jusque/9/60))+' min',W-28,612); g.textAlign='left';
  ligne(660,'DÉPART',o.depart||'Gare centrale'); ligne(742,'ARRIVÉE',iti&&!iti.o.engin?iti.but.nom:o.arrivee||'Hôtel du Parc'); if(iti&&!client) ligne(824,'PROCHAINE MANŒUVRE',ITI.suivante(st).t);
  if(client){ ligne(824,'CLIENT',(o.clientName||'Mme Laurent')+(o.passagers>1?' · '+o.passagers+' passagers':'')); ligne(906,o.prix?'BAGAGES · PRIX CONVENU':'BAGAGES',(o.bagages||'Aucun')+(o.prix?' · '+o.prix.toFixed(2).replace('.',',')+' €':'')); }
  if(st.texT) st.texT.needsUpdate=true; };
/* Support et téléphone dans l'habitacle */
T.poser=function(st,o,x,y,z,ry){
  const m=o.m,g=new THREE.Group(),A=(ge,mt,px,py,pz)=>{ const q=new THREE.Mesh(ge,mt); q.position.set(px,py,pz); g.add(q); return q; };
  st.cvT=document.createElement('canvas'); st.cvT.width=480; st.cvT.height=980; st.texT=new THREE.CanvasTexture(st.cvT); st.texT.anisotropy=4;
  A(o.arrondi(.077,.157,.009,.010,.002),m.laque,0,0,0); A(new THREE.PlaneGeometry(.071,.145),new THREE.MeshBasicMaterial({map:st.texT}),0,0,.0052);
  A(o.arrondi(.05,.05,.012,.008,.003),m.noir,0,0,-.010); const b=A(new THREE.CylinderGeometry(.006,.008,.08,16),m.noir,0,-.045,-.035); b.rotation.x=.75;
  const q=A(new THREE.BoxGeometry(.085,.165,.03),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),0,0,0); q.userData.nom='Téléphone du chauffeur'; q.userData.act=()=>st.montreTel(st.pTel.hidden); st.zones.push(q);
  g.position.set(x,y,z); g.rotation.set(-.24,ry,0); o.G.add(g); st.tel3=g; };
/* Vue agrandie : à l'arrêt seulement, le téléphone reste sur son support en roulant.
   Le contenu (application du chauffeur) est dans appchauffeur.js. Fermer le téléphone ne détruit rien : la page, la saisie et le défilement restent. */
T.panneau=function(st,E,croix,avant){
  const p=E('section','p-tel vis','<div class="ecr"></div>'); p.hidden=true; p.setAttribute('aria-label','Téléphone du chauffeur'); st.pTel=p;
  st.montreTel=o=>{ if(o&&Math.abs(st.car.v)>.4){ st.api.toast(st,'Le téléphone reste sur son support : arrêtez-vous pour l’agrandir','warn'); return; } avant(o); p.hidden=!o; if(o){ st.cvT.setAttribute('role','img'); APPLI.ouvrir(st); T.maj(st); } st.root.querySelectorAll('[data-a="tel"]').forEach(b=>b.setAttribute('aria-expanded',!!o)); };
  croix(p,()=>st.montreTel(false)); };
T.maj=function(st){ if(!st.cvT) return; T.dessiner(st); if(st.pTel.hidden) return; if(Math.abs(st.car.v)>.4){ st.montreTel(false); return; } APPLI.maj(st); st.cvT.setAttribute('aria-label',T.etat(st)+', reste '+km(GEO.position(st).jusque)); };
T.km=km;
window.TELEPHONE=T;
})();
