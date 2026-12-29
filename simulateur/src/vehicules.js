/* VTC SIMULATOR : carrosseries des véhicules de la circulation et des secours.
   Chaque caisse est formée de tranches successives, de l'avant (+z) à l'arrière : capot, pare-brise, pavillon, vitres, passages de roue.
   Deux familles : des formes courantes, sans marque, et les modèles de donnees/marques.js, construits à partir de leurs dimensions publiées.
   Ces derniers sont des modèles approximatifs : longueur, largeur, hauteur, empattement et roues sont justes, les détails de style ne le sont pas.
   Le nom du modèle est écrit en toutes lettres ; aucun logo et aucun fichier de constructeur (demande du propriétaire, 28/12/2026).
   Marques fictives, au choix de la personne : J3DS et Velocity VTC Coopt. */
(function(){
'use strict';
const T3=THREE,V={marques:false},cl=(x,a,b)=>x<a?a:x>b?b:x;
const lire=(P,z)=>{ if(z<=P[0][0]) return P[0][1]; for(let i=1;i<P.length;i++) if(z<=P[i][0]){ const [a,b]=[P[i-1],P[i]],t=(z-a[0])/(b[0]-a[0]); return a[1]+(b[1]-a[1])*t; } return P[P.length-1][1]; };
const doux=(P,z)=>(lire(P,z-.05)+lire(P,z)*2+lire(P,z+.05))/4;
/* W : demi-largeur ; bas : bas de caisse ; toit et ceinture : lignes [z, hauteur] ; vh : hauteur des vitres ; pav : largeur du pavillon ;
   vitres : zone vitrée sur les côtés ; montants : pleins entre les vitres ; essieux, R : roues ; masse en kg. */
const M=V.modeles={
  berline:{n:'Berline',W:.915,bas:.21,toit:[[-2.38,.60],[-2.35,.92],[-2.2,1.02],[-1.62,1.07],[-.95,1.37],[-.35,1.455],[.25,1.45],[.55,1.39],[1.22,1.0],[2.05,.83],[2.3,.70],[2.38,.52]],ceint:[[-2.4,.96],[0,.93],[1.3,.90]],vh:.5,pav:.66,vitres:[-1.55,1.12],montants:[-.16,-1.02],essieux:[1.42,-1.42],R:.335,masse:1550},
  citadine:{n:'Citadine',W:.875,bas:.21,toit:[[-1.98,.60],[-1.96,.98],[-1.78,1.30],[-1.35,1.45],[-.4,1.50],[.3,1.47],[.55,1.41],[1.12,1.02],[1.72,.87],[1.95,.70],[2.02,.50]],ceint:[[-2,1.0],[0,.94],[1.2,.90]],vh:.5,pav:.68,vitres:[-1.5,1.02],montants:[-.22,-1.0],essieux:[1.28,-1.28],R:.31,masse:1150},
  suv:{n:'SUV',W:.945,bas:.29,toit:[[-2.22,.70],[-2.2,1.05],[-2.02,1.42],[-1.7,1.60],[-.4,1.68],[.25,1.66],[.52,1.58],[1.12,1.16],[1.95,1.02],[2.2,.86],[2.27,.62]],ceint:[[-2.3,1.14],[0,1.08],[1.2,1.05]],vh:.5,pav:.70,vitres:[-1.75,1.02],montants:[-.18,-1.05],essieux:[1.38,-1.36],R:.37,masse:1650},
  van:{n:'Van sept places',W:.965,bas:.24,toit:[[-2.52,.70],[-2.5,1.35],[-2.4,1.78],[-2.1,1.90],[0,1.93],[.75,1.90],[1.05,1.80],[1.72,1.16],[2.25,1.0],[2.48,.80],[2.54,.55]],ceint:[[-2.6,1.10],[0,1.06],[1.8,1.02]],vh:.66,pav:.80,vitres:[-2.25,1.6],montants:[.42,-.72],essieux:[1.62,-1.55],R:.34,masse:2100},
  fourgon:{n:'Utilitaire',W:1.0,bas:.26,toit:[[-2.72,.70],[-2.7,2.2],[-2.55,2.44],[0,2.48],[1.0,2.40],[1.35,2.18],[1.95,1.24],[2.45,1.05],[2.7,.86],[2.76,.55]],ceint:[[-3,1.20],[2,1.16]],vh:.66,pav:.86,vitres:[.72,1.8],montants:[],essieux:[1.75,-1.62],R:.35,masse:2200},
  ambulance:{n:'Ambulance',W:1.0,bas:.26,toit:[[-2.72,.70],[-2.7,2.2],[-2.55,2.50],[0,2.54],[1.0,2.44],[1.35,2.18],[1.95,1.24],[2.45,1.05],[2.7,.86],[2.76,.55]],ceint:[[-3,1.20],[2,1.16]],vh:.62,pav:.86,vitres:[-1.55,1.8],montants:[.66,-.3],essieux:[1.75,-1.62],R:.35,masse:3000},
  bus:{n:'Autobus',W:1.27,bas:.30,toit:[[-5.98,.62],[-5.96,2.6],[-5.8,2.98],[0,3.02],[5.5,2.98],[5.82,2.72],[5.95,1.1],[6.0,.55]],ceint:[[-6,1.22],[6,1.16]],vh:1.25,pav:.90,vitres:[-5.55,5.6],montants:[-4.2,-2.7,-1.2,.3,1.8,3.3,4.7],essieux:[3.35,-2.75],R:.48,masse:12000,pas:.13},
  cabine:{n:'Porteur',W:1.23,bas:.52,toit:[[4.0,.80],[4.02,2.75],[4.2,3.0],[5.4,2.96],[5.85,2.72],[6.12,1.55],[6.2,1.0],[6.22,.55]],ceint:[[3,1.72],[7,1.66]],vh:.86,pav:.88,vitres:[4.55,5.9],montants:[],essieux:[5.2],R:.50,masse:11000,pas:.09}
};
const seaux=()=>({caisse:[],vitre:[],noir:[],alu:[],feu:[],rouge:[],fret:[]});
function ajoute(S,k,g){ const q=g.index?g.toNonIndexed():g; (S[k]=S[k]||[]).push(q); return q; }
function boite(S,k,w,h,l,x,y,z,ry){ const g=new T3.BoxGeometry(w,h,l); if(ry) g.rotateY(ry); g.translate(x,y,z); ajoute(S,k,g); }
function fusion(L){ const n=L.reduce((a,g)=>a+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3); let o=0; L.forEach(g=>{ P.set(g.attributes.position.array,o); N.set(g.attributes.normal.array,o); o+=g.attributes.position.array.length; }); const r=new T3.BufferGeometry(); r.setAttribute('position',new T3.BufferAttribute(P,3)); r.setAttribute('normal',new T3.BufferAttribute(N,3)); r.userData.partage=true; return r; }
/* Une nappe par famille de surface : la normale est lissée à l'intérieur d'une famille, franche entre deux. */
function caisse(S,m){
  const z0=m.toit[0][0],z1=m.toit[m.toit.length-1][0],pas=m.pas||.065,n=Math.round((z1-z0)/pas),A=[],arche=m.R+.055,zc=(z0+z1)/2;
  for(let i=0;i<=n;i++){
    const z=z0+(z1-z0)*i/n,h=doux(m.toit,z),dz=Math.min(z-z0,z1-z),bout=cl(1-dz/.55,0,1),W=m.W*(1-.15*bout*bout*(m.W>1.1?.35:1));
    let b=m.bas+.12*bout*bout; m.essieux.forEach(e=>{ const d=Math.abs(z-e); if(d<arche) b=Math.max(b,m.R+Math.sqrt(arche*arche-d*d)); }); b=Math.min(b,h-.10);
    const B=Math.max(b+.05,Math.min(doux(m.ceint,z),h-.055)),g=cl((h-B-.055)/.36,0,1),px=m.W*m.pav*(W/m.W),hb=Math.max(b+.02,Math.min(b+.10,B-.02)),yh=Math.min(h-.05,B+m.vh),t=cl((yh-B)/Math.max(.05,h-.05-B),0,1),L=(a,c)=>a+(c-a)*g;
    A.push({z,g,h,p:[[W*.95,b],[W*.985,hb],[W,b+(B-b)*.45],[W*.995,b+(B-b)*.78],[W*.972,B],[W*.955+(L(W*.90,px)-W*.955)*t,yh],[L(W*.88,px*.985),h-.032],[L(W*.6,px*.80),h-.010],[0,h]]});
  }
  const F={}; const face=(k,a,b,c,d)=>{ (F[k]=F[k]||[]).push(a,b,c,d); };
  for(let i=0;i<n;i++){ const a=A[i],b=A[i+1],zm=(a.z+b.z)/2,g=(a.g+b.g)/2,pente=Math.abs(b.h-a.h)/(b.z-a.z),glace=m.glaces?g>.05&&m.glaces.some(q=>zm>q[0]&&zm<q[1]):pente>.42&&g>.10&&Math.max(a.h,b.h)>lire(m.ceint,zm)+.10&&!(m.pleinAr&&zm<zc);
    for(let j=0;j<8;j++) for(const c of [1,-1]){
      let k='caisse'; if(j===0) k='noir'; else if(j===4){ if(g>.3&&zm>m.vitres[0]&&zm<m.vitres[1]) k=m.montants.some(x=>Math.abs(zm-x)<.055)?'noir':'vitre'; } else if(j>=6&&glace) k='vitre';
      if(m.ouvrant) k=m.ouvrant(k,j,zm,c,g); const q=(s,u)=>[c*s.p[u][0],s.p[u][1],s.z]; c>0?face(k,q(a,j),q(a,j+1),q(b,j+1),q(b,j)):face(k,q(a,j),q(b,j),q(b,j+1),q(a,j+1)); } }
  [[A[0],-1],[A[n],1]].forEach(([s,c])=>{ for(let j=0;j<8;j++) for(const k of [1,-1]){ const a=[k*s.p[j][0],s.p[j][1],s.z],b=[k*s.p[j+1][0],s.p[j+1][1],s.z],x=[0,s.p[j][1],s.z],y=[0,s.p[j+1][1],s.z],f=m.ouvrant&&m.hayon&&c<0&&j>1?'coffre|caisse':'caisse'; c*k>0?face(f,a,b,y,x):face(f,a,x,y,b); } });
  for(const k in F){ const Q=F[k],pos=[],idx=[],cle=new Map(),som=v=>{ const c=v.map(x=>Math.round(x*2000)).join(); if(!cle.has(c)){ cle.set(c,pos.length/3); pos.push(...v); } return cle.get(c); }; for(let i=0;i<Q.length;i+=4){ const [a,b,c,d]=[som(Q[i]),som(Q[i+1]),som(Q[i+2]),som(Q[i+3])]; idx.push(a,b,c,a,c,d); } const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); ajoute(S,k,g); }
  return {z0,z1,A,cote:z=>A[Math.round(cl((z-z0)/(z1-z0),0,1)*n)]};
}
function roues(S,m,W){ m.essieux.forEach(z=>[-1,1].forEach(k=>{ const e=m.R>.44?.27:.21,x=k*(W-e/2-.012); let g=new T3.CylinderGeometry(m.R,m.R,e,26); g.rotateZ(Math.PI/2); g.translate(x,m.R,z); ajoute(S,'noir',g); g=new T3.CylinderGeometry(m.R*.66,m.R*.66,.02,22); g.rotateZ(Math.PI/2); g.translate(x+k*(e/2-.004),m.R,z); ajoute(S,'noir',g);
  for(let i=0;i<5;i++){ g=new T3.BoxGeometry(.022,m.R*1.22,.065); g.rotateX(i*Math.PI/5); g.translate(x+k*(e/2+.004),m.R,z); ajoute(S,'alu',g); } g=new T3.TorusGeometry(m.R*.63,.016,6,24); g.rotateY(Math.PI/2); g.translate(x+k*(e/2+.002),m.R,z); ajoute(S,'alu',g); })); }
function details(S,m,C){ const P0=(k,i)=>m.ouvrant?'porte'+((k>0?0:1)+i*2)+'|':'', av=C.z1,ar=C.z0,h=x=>lire(m.toit,x),W=m.W,yA=Math.min(h(av-.14)-.10,m.R*2.05+.10),haut=m.toit.some(p=>p[1]>2.1);
  [-1,1].forEach(k=>{ if(m.nom){ boite(S,'feu',W*.32,.07,.10,k*W*.63,yA,av-.043); boite(S,'noir',W*.36,.10,.08,k*W*.63,yA,av-.036); } else { boite(S,'feu',W*.36,.10,.12,k*W*.66,yA,av-.055,-k*.22); boite(S,'noir',W*.40,.13,.10,k*W*.66,yA,av-.066,-k*.22); }
    if(haut) boite(S,'rouge',.10,.42,.05,k*W*.79,m.W>1.1?1.1:1.15,ar+.004); else { boite(S,'rouge',W*.38,.10,.10,k*W*(m.nom?.62:.64),Math.min(.95,m.ceint[0][1]-.10),ar+(m.nom?.042:.03),m.nom?0:k*.20); }
    // rétroviseurs, poignées, joints de portes
    const zr=m.vitres[1]-.10,yr=lire(m.ceint,zr)+.09,s=m.W>1.1?2:1; boite(S,P0(k,0)+'noir',.10,.03,.05,k*(W+.02),yr-.04,zr); boite(S,P0(k,0)+'caisse',.17*(s>1?.8:1),.12*s,.09,k*(W+.11),yr+.02*s,zr);
    const P=m.portes||[m.vitres[1]-.18].concat(m.montants,[m.vitres[0]+.12]); P.forEach((z,i)=>{ const q=C.cote(z),y0=q.p[1][1]+.05,y1=q.p[4][1]; boite(S,P0(k,z>-.36?0:1)+'noir',.008,y1-y0,.012,k*(W*.992),(y0+y1)/2,z); if(i&&i<3) boite(S,P0(k,i-1)+'alu',.02,.028,.15,k*(W+.004),y1-.13,i===2&&m.gliss?P[1]-.17:z+.17); }); if(m.gliss) boite(S,'noir',.012,.022,1.02,k*(W*.996),lire(m.ceint,P[2]-.5)-.06,P[2]-.55); }); // rail de la porte coulissante
  // calandre, pare-chocs, bas de caisse
  if(m.cal!==0) boite(S,'noir',W*(m.cal===2?.86:1.02),m.cal===2?.19:.10,.05,0,yA-.02-(m.cal===2?.03:0),av-.012); if(m.barre) boite(S,'rouge',W*1.5,.035,.05,0,Math.min(.97,m.ceint[0][1]-.06),ar+.012); boite(S,'noir',W*1.45,.15,.06,0,Math.max(.34,m.bas+.16),av-.03); if(m.cal!==0) boite(S,'alu',W*(m.cal===2?.8:.9),.012,.06,0,yA-.02,av-.008); boite(S,'noir',W*1.5,.16,.06,0,Math.max(.36,m.bas+.16),ar+.02);
  if(m.ouvrant){ boite(S,'noir',W*1.62,.05,(av-ar)*.90,0,m.bas+.04,(av+ar)/2); } else boite(S,'noir',W*1.62,.30,(av-ar)*.90,0,m.bas+.20,(av+ar)/2); }
/* Géométries préparées une fois par modèle, puis partagées par toutes les voitures. */
const cache={};
function gabarit(k){ if(cache[k]) return cache[k]; const m=M[k],S=seaux(),C=caisse(S,m); roues(S,m,m.W); details(S,m,C); let l=C.z1-C.z0;
  if(k==='cabine'){ boite(S,'fret',2.46,2.55,9.3,0,2.22,-.75); boite(S,'noir',.95,.26,10.9,0,.78,.05); for(const z of [-3.4,-4.6]) [-1,1].forEach(q=>{ const g=new T3.CylinderGeometry(.5,.5,.52,24); g.rotateZ(Math.PI/2); g.translate(q*.96,.5,z); ajoute(S,'noir',g); const j=new T3.CylinderGeometry(.27,.27,.53,14); j.rotateZ(Math.PI/2); j.translate(q*.96,.5,z); ajoute(S,'alu',j); }); [-1,1].forEach(q=>{ boite(S,'rouge',.30,.14,.05,q*.95,.86,-5.42); boite(S,'noir',.04,.42,3.6,q*1.18,.78,.9); }); boite(S,'noir',2.4,.12,.08,0,.56,-5.4); l=11.7; }
  if(k==='bus'){ boite(S,'noir',1.9,.32,.03,0,2.78,5.90); [2.2,-.9].forEach(z=>boite(S,'noir',.012,2.0,1.25,M.bus.W*1.0,1.5,z)); boite(S,'alu',1.9,.16,3.2,0,3.06,-1.5); }
  const G={}; for(const q in S) if(S[q].length) G[q]=fusion(S[q]); return cache[k]={G,m,l,C}; }
let mats=null;
const materiaux=()=>mats||(mats={vitre:new T3.MeshPhongMaterial({color:0x1b252c,specular:0x8fb0c4,shininess:90}),noir:new T3.MeshLambertMaterial({color:0x16181b}),alu:new T3.MeshPhongMaterial({color:0xa6adb3,specular:0x777777,shininess:50})});
const texte=(L,w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; L(c.getContext('2d'),w,h); const t=new T3.CanvasTexture(c); t.anisotropy=4; return t; };
const plaques=[],ecrire=(g,t,x,y,max,taille,col,fam)=>{ let k=taille; g.fillStyle=col; g.textAlign='center'; g.textBaseline='middle'; do{ g.font='700 '+k+'px '+(fam||"'Barlow Condensed',sans-serif"); k*=.94; }while(g.measureText(t).width>max); g.fillText(t,x,y); };
/* Plaque au format français (AA-123-AA), numéro inventé de la série WW, réservée aux immatriculations provisoires. */
function plaque(){ if(plaques.length<8){ const n='WW-'+String(100+Math.floor(Math.random()*899))+'-'+'ABCDEFGH'[plaques.length]+'J'; plaques.push(new T3.MeshBasicMaterial({map:texte((g,w,h)=>{ g.fillStyle='#e9ebec'; g.fillRect(0,0,w,h); g.fillStyle='#12449a'; g.fillRect(0,0,w*.09,h); g.fillRect(w*.91,0,w*.09,h); ecrire(g,n,w/2,h*.54,w*.76,h*.8,'#101214'); },256,56)})); return plaques[plaques.length-1]; } return plaques[Math.floor(Math.random()*8)]; }
const plan=(g,mat,w,h,x,y,z,ry)=>{ const o=new T3.Mesh(V.plan||(V.plan=Object.assign(new T3.PlaneGeometry(1,1),{userData:{partage:true}})),mat); o.scale.set(w,h,1); o.position.set(x,y,z); o.rotation.y=ry||0; g.add(o); return o; };
const cachesT={}; const marquage=(cle,dess,w,h)=>cachesT[cle]||(cachesT[cle]=new T3.MeshBasicMaterial({map:texte(dess,w,h),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
/* Emblèmes fictifs */
V.MARQUES=[{id:'j3ds',n:'J3DS'},{id:'velocity',n:'Velocity VTC Coopt'}];
V.embleme=function(id){ return id==='j3ds'?marquage('j3ds',(g,w,h)=>{ g.fillStyle='#0c0e11'; g.beginPath(); g.ellipse(w/2,h/2,w*.48,h*.46,0,0,7); g.fill(); g.lineWidth=h*.06; g.strokeStyle='#c8a45a'; g.stroke(); ecrire(g,'J3DS',w/2,h*.54,w*.7,h*.6,'#f1ece2'); },256,128):marquage('velocity',(g,w,h)=>{ g.fillStyle='#e8322a'; g.beginPath(); g.moveTo(w*.06,h*.18); g.lineTo(w*.17,h*.82); g.lineTo(w*.28,h*.18); g.lineTo(w*.215,h*.18); g.lineTo(w*.17,h*.52); g.lineTo(w*.125,h*.18); g.fill(); ecrire(g,'VELOCITY',w*.63,h*.36,w*.62,h*.52,'#f1ece2'); ecrire(g,'VTC COOPT',w*.63,h*.76,w*.62,h*.34,'#c8a45a'); },512,128); };
function signer(g,G,id){ const e=V.embleme(id),{z0,z1}=G.C,m=G.m,y=m.R*2.05+.10; if(id==='j3ds'){ plan(g,e,.20,.10,0,y+.08,z1+.022,0); plan(g,e,.20,.10,0,m.W>.98?1.5:.86,z0-.022,Math.PI); } else { plan(g,e,.36,.09,0,m.W>.98?1.5:.86,z0-.022,Math.PI); [-1,1].forEach(k=>plan(g,e,1.05,.26,k*(m.W+.006),m.R*2+.02,.38,k*Math.PI/2)); } }
/* Livrées des services de secours : couleurs et mots, sans insigne officiel. */
const bande=(g,m,mat,h,y,z,l)=>[-1,1].forEach(k=>plan(g,mat,l,h,k*(m.W+.004),y,z,k*Math.PI/2));
const damier=marquageDamier(); function marquageDamier(){ let q=null; return ()=>q||(q=marquage('damier',(g,w,h)=>{ for(let i=0;i<14;i++) for(let j=0;j<2;j++){ g.fillStyle=(i+j)%2?'#d8e021':'#c5281c'; g.fillRect(i*w/14,j*h/2,w/14+1,h/2+1); } },512,64)); }
function gyro(st,g,L){ g.userData.gyro=L.map(([x,y,z,w])=>{ const o=new T3.Mesh(st.boxGeo,new T3.MeshBasicMaterial({color:0x10204a})); o.scale.set(w||.34,.11,.22); o.position.set(x,y,z); g.add(o); return o; }); }
const mot=(t,col,fond)=>marquage('mot'+t+col,(g,w,h)=>{ if(fond){ g.fillStyle=fond; g.fillRect(0,0,w,h); } ecrire(g,t,w/2,h*.54,w*.94,h*.86,col); },512,112);
V.SECOURS={
  police(st,g,G){ const m=G.m; bande(g,m,mot('POLICE','#ffffff','#1d3f8f'),.20,.70,-.1,1.5); bande(g,m,mot(' ','#fff','#b5201c'),.035,.575,-.05,1.9); plan(g,mot('POLICE','#1d3f8f'),.62,.13,0,.93,G.C.z0-.03,Math.PI); gyro(st,g,[[-.34,1.53,-.15,.42],[.34,1.53,-.15,.42]]); },
  gendarmerie(st,g,G){ const m=G.m; bande(g,m,mot('GENDARMERIE','#ffffff'),.21,.71,-.1,1.7); bande(g,m,mot(' ','#fff','#e9ecef'),.035,.575,-.05,1.9); plan(g,mot('GENDARMERIE','#ffffff'),.8,.13,0,.93,G.C.z0-.03,Math.PI); gyro(st,g,[[-.34,1.53,-.15,.42],[.34,1.53,-.15,.42]]); },
  ambulance(st,g,G){ const m=G.m; bande(g,m,mot('AMBULANCE','#1a56a8'),.34,1.05,-1.35,1.75); bande(g,m,mot(' ','#fff','#1a56a8'),.09,.80,-.3,4.3); plan(g,mot('AMBULANCE','#1a56a8'),1.2,.24,0,1.55,G.C.z0-.03,Math.PI); const e=plan(g,mot('AMBULANCE','#1a56a8'),1.0,.18,0,1.12,G.C.z1-.24,0); e.scale.x=-1; e.material=e.material; e.rotation.x=-.5; gyro(st,g,[[-.55,2.50,.95],[.55,2.50,.95],[-.7,2.56,-2.4,.24],[.7,2.56,-2.4,.24]]); },
  vsav(st,g,G){ const m=G.m; bande(g,m,damier(),.22,.86,-.35,4.2); bande(g,m,mot('SAPEURS-POMPIERS','#ffffff'),.26,1.14,-1.35,1.9); bande(g,m,mot('18 · 112','#ffffff'),.22,1.98,-1.5,.9); plan(g,mot('SECOURS À VICTIMES','#ffffff'),1.4,.22,0,1.62,G.C.z0-.03,Math.PI); gyro(st,g,[[-.55,2.50,.95],[.55,2.50,.95],[-.7,2.56,-2.4,.24],[.7,2.56,-2.4,.24]]); },
  fourgonPompe(st,g,G){ const m=G.m; bande(g,m,damier(),.30,1.02,-.75,9.2); bande(g,m,mot('SAPEURS-POMPIERS','#ffffff'),.42,3.25,-1.2,4.4); plan(g,mot('SAPEURS-POMPIERS','#ffffff'),1.8,.26,0,1.42,6.24,0); const alu=materiaux().alu,noir=materiaux().noir,B=(mt,w,h,l,x,y,z)=>{ const o=new T3.Mesh(st.boxGeo,mt); o.scale.set(w,h,l); o.position.set(x,y,z); g.add(o); };
    [-1,1].forEach(k=>{ [-3.9,-2.3,-.7,.9,2.5].forEach(z=>{ B(alu,.02,1.35,1.42,k*1.235,2.0,z); for(let i=0;i<6;i++) B(noir,.022,.012,1.40,k*1.238,1.45+i*.22,z); }); [-.32,.32].forEach(x=>B(alu,.05,.07,7.4,x+k*.02,3.62,-.9)); }); for(let i=0;i<18;i++) B(alu,.62,.04,.04,0,3.62,-4.5+i*.42); gyro(st,g,[[-.8,3.05,5.0],[.8,3.05,5.0],[-1.0,3.56,-5.2,.24],[1.0,3.56,-5.2,.24]]); }
};
const COULEURS=[0xeceeef,0xeceeef,0x1d2024,0x1d2024,0x8b9298,0x5b6167,0x22395f,0x8c1f1f,0x2f4a3c,0xb9a98a];
/* type : car, truck, police, gendarmerie, ambulance, pompiers */
V.creer=function(st,type,choix){
  if(type==='velo'||type==='moto') return SCENES.creer(st,type);
  const R=Math.random,g=new T3.Group(),mt=materiaux(); let k=choix,col=COULEURS[R()*COULEURS.length|0],serv=null;
  if(type==='police'||type==='gendarmerie'){ k=R()<.5?'suv':'berline'; if(k==='suv') k='berline'; col=type==='police'?0xf2f4f5:0x16305f; serv=type; }
  else if(type==='ambulance'){ k='ambulance'; col=0xf4f6f7; serv='ambulance'; } else if(type==='pompiers'){ k=choix||(R()<.5?'ambulance':'cabine'); col=0xb3160f; serv=k==='cabine'?'fourgonPompe':'vsav'; }
  else if(type==='truck'){ if(!k) k='cabine'; col=[0xe8eaeb,0x24477d,0xa52f22,0xd9b23a][R()*4|0]; } else if(type==='bus'){ k='bus'; col=[0x2f7f5f,0x2a5fa8,0xc9ced2][R()*3|0]; }
  else if(!k){ const x=R(); if(!V.marques&&type==='car'&&R()<.75){ k=V.ROULANTS[R()*V.ROULANTS.length|0]; } else k=x<.31?'citadine':x<.55?'berline':x<.82?'suv':x<.90?'van':'fourgon'; if(k==='fourgon'&&R()<.6) col=0xeceeef; }
  const G=gabarit(k),caisseM=new T3.MeshPhongMaterial({color:col,specular:0x555b60,shininess:46}),feu=st._head||(st._head=new T3.MeshBasicMaterial({color:0xfff6dd})),rouge=st._tail||(st._tail=new T3.MeshBasicMaterial({color:0xb01410}));
  for(const q in G.G){ const o=new T3.Mesh(G.G[q],q==='caisse'?caisseM:q==='feu'?feu:q==='rouge'?rouge:q==='fret'?(serv?caisseM:mt.alu):mt[q]); g.add(o); }
  const pl=plaque(),bas=k==='cabine'||k==='bus'?.62:.50; plan(g,pl,.50,.11,0,bas,G.C.z1+.024,0); plan(g,pl,.50,.11,0,k==='cabine'?.60:bas+.06,(k==='cabine'?-5.45:G.C.z0)-.024,Math.PI);
  if(k==='bus') plan(g,mot('12  GARE CENTRALE','#ffb300'),1.7,.24,0,2.78,5.925,0);
  if(serv) V.SECOURS[serv](st,g,G); else if(k!=='bus'){ g.userData.marque=V.MARQUES[R()<.55?0:1].id; const s=new T3.Group(); signer(s,G,g.userData.marque); s.visible=V.marques; g.add(s); g.userData.signes=s; if(G.m.nom){ const e=ecriteau(g,G,G.m.nom,1); e.visible=!V.marques; g.userData.nom=G.m.nom; } }
  const cab=k==='cabine'; g.userData.av=G.C.z1+.04; g.userData.ar=cab?5.45:.04-G.C.z0; g.userData.len=g.userData.av+g.userData.ar; g.userData.larg=G.m.W*2; g.userData.masse=G.m.masse*(serv==='fourgonPompe'?1.25:1); g.userData.modele=k; st.scene.add(g); return g;
};
V.gabarit=gabarit; V.ligne=lire;
/* Nom du modèle en toutes lettres à l'arrière : un mot, pas un logo */
function ecriteau(g,G,nom,sens,y){ const C=G.C; return plan(g,mot(nom,'#dfe3e6'),Math.min(1.0,.062*nom.length),.095,0,y||(G.m.W>.95&&G.m.toit[0][1]>1?1.02:.80),C.z0-.028,Math.PI); }
/* ---------- Carrosserie d'un modèle de marque, à partir de ses dimensions publiées ----------
   Repère : le conducteur est vers z = 0, la base du pare-brise en z = 1,25 (comme dans l'habitacle), l'avant vers +z.
   Exacts [RÉFÉRENCÉ] : longueur, largeur, hauteur, empattement, rayon des roues. Lignes de toit et de caisse [ESTIMÉ] selon la forme. */
const FORMES={ // cap : essieu avant → pare-brise ; hc : base du pare-brise ; run : longueur du pare-brise ; ce : ceinture ; av : largeur du pavillon
  tri:{cap:.46,hc:.70,run:.86,ce:.640,pav:.67,bas:.17}, fast:{cap:.42,hc:.69,run:.92,ce:.635,pav:.67,bas:.16}, break:{cap:.42,hc:.69,run:.86,ce:.635,pav:.69,bas:.17}, mono:{cap:.36,hc:.66,run:.82,ce:.60,pav:.73,bas:.24},
  suv:{cap:.42,hc:.68,run:.74,ce:.635,pav:.71,bas:.25}, suvc:{cap:.40,hc:.67,run:.84,ce:.63,pav:.69,bas:.22}, van:{cap:.30,hc:.615,run:.78,ce:.545,pav:.81,bas:.22}, hyper:{cap:.20,hc:.74,run:.98,ce:.68,pav:.60,bas:.10} };
V.profil=function(v,centre){ const f=FORMES[v.forme],d=v.dim,H=d.H,rwd=v.motrices!=='av'&&v.forme!=='van'&&v.forme!=='hyper'&&v.type!=='electrique',zc=1.25,cap=f.cap+(rwd?.10:0)-(v.type==='electrique'?.06:0),av=zc+cap+d.po,ar=av-d.L,e1=av-d.po,e2=e1-d.emp,hc=f.hc*H,ht=zc-f.run;
  const hy=v.forme==='hyper',haut=[[ht-.95,H],[ht-.32,H*.995],[ht,H*.955],[zc,hc],[av-.36-(hy?.3:0),hc-(hy?.17:.13)],[av-.09,hc-(hy?.34:.21)],[av,hc-(hy?.46:.29)]]; let P,zh,yh,fin;
  if(v.forme==='tri'){ const zb=ar+.55,hd=.725*H; P=[[ar,.42*H],[ar+.03,hd-.13],[ar+.15,hd-.03],[zb,hd],[zb+.62,H*.95],[zb+1.0,H*.985]]; zh=zb-.02; yh=hd; fin=zb+.08; }
  else if(hy){ P=[[ar,.46*H],[ar+.05,.68*H],[ar+.35,.76*H],[e2+.15,.86*H],[e2+.80,.965*H]]; zh=e2+.55; yh=.93*H; fin=-.55; }
  else { const T={fast:[[.05,.66],[.24,.74],[.72,.885],[1.30,.972]],break:[[.03,.62],[.12,.70],[.36,.93],[.70,.975]],mono:[[.03,.62],[.10,.72],[.28,.94],[.60,.985]],suv:[[.03,.60],[.12,.69],[.46,.905],[.85,.97]],suvc:[[.04,.62],[.18,.70],[.62,.865],[1.10,.955]],van:[[.03,.55],[.07,.72],[.16,.955],[.40,.99]]}[v.forme]; P=[[ar,.40*H]].concat(T.map(q=>[ar+q[0],q[1]*H])); zh=ar+T[3][0]-.02; yh=lire(P,zh); fin=ar+(v.forme==='fast'||v.forme==='suvc'?T[2][0]:T[2][0]+.10); }
  const lu=v.forme==='tri'?[ar+.57,ar+1.16]:hy?[e2+.18,e2+.72]:v.forme==='fast'?[ar+.32,ar+1.18]:v.forme==='suvc'?[ar+.22,ar+.98]:v.forme==='suv'?[ar+.14,ar+.62]:v.forme==='van'?[ar+.07,ar+.20]:[ar+.12,ar+.40]; // lunette arrière
  const o=centre?(av+ar)/2:0,D=L=>L.map(q=>[q[0]-o,q[1]]),toit=P.concat(haut.filter(q=>q[0]>P[P.length-1][0]+.12)),c=f.ce*H;
  return {n:v.n,nom:v.n,W:d.W/2,bas:f.bas,toit:D(toit),ceint:D([[ar-.1,c+.035],[0,c],[zc,c-.03]]),vh:.36*H,pav:f.pav,vitres:[fin-o,zc-.10-o],montants:[-.345].concat(fin<-1.5?[-1.29]:[],fin<-2.0?[-2.0]:[]).map(z=>z-o),portes:hy?[1.0-o,-.345-o]:[1.0,-.345,-1.315].map(z=>z-o),essieux:[e1-o,e2-o],glaces:[[ht+.03-o,zc-.02-o],lu.map(z=>z-o)],R:d.R,masse:v.m,pas:centre?.075:.045,
    cal:v.type==='electrique'?0:hy?1:v.d&&/BMW|Mercedes|Audi|Lexus/.test(v.marque)?2:1,barre:v.type==='electrique',hayon:v.portes>4||hy,gliss:!!PLACES.glisse(v),repere:{av,ar,zc,hc,zh,yh}}; };
V.ROULANTS=[]; VOITURES.liste.forEach(v=>{ if(!v.dim) return; M[v.id]=V.profil(v,true); if(v.en!=='x') V.ROULANTS.push(v.id); });
/* La voiture du chauffeur vue de l'extérieur : mêmes tôles, avec portes, capot et coffre articulés. L'habitacle reste commun à tous les modèles. */
V.carrosser=function(st,o,zone,agir){ const v=st.voiture,m=V.profil(v),r=m.repere,W=m.W,S={},hy=v.forme==='hyper';
  m.ouvrant=(k,j,z,c,g)=>{ if(j>=6&&z>r.zc+.03&&z<r.av-.24) return 'capot|'+k; if(j>=6&&z<r.zh&&z>r.ar+(m.hayon?0:.10)) return 'coffre|'+k; if(j>=1&&j<=4&&z<1.0&&z>(hy?-.345:-1.315)) return 'porte'+((c>0?0:1)+(z<-.345?2:0))+'|'+k; return k; };
  const C=caisse(S,m); roues(S,m,W); details(S,m,C);
  const X=st.ext=new T3.Group(); X.rotation.y=Math.PI; X.visible=false; o.sc.add(X);
  const std=(c,p)=>new T3.MeshStandardMaterial(Object.assign({color:c,envMap:o.m.E,side:T3.DoubleSide},p)),mt={caisse:o.m.carros,noir:std(0x14161a,{roughness:.5}),alu:o.m.alu,vitre:std(0x182228,{roughness:.06,metalness:.1,transparent:true,opacity:hy?.86:.42,depthWrite:false}),feu:new T3.MeshBasicMaterial({color:0xcfd6da}),rouge:new T3.MeshBasicMaterial({color:0x5a0f0c})};
  const char=(x,y,z)=>{ const g=new T3.Group(),q=new T3.Group(); g.position.set(x,y,z); q.position.set(-x,-y,-z); g.add(q); X.add(g); return {g,q}; };
  const P={capot:char(0,r.hc,r.zc+.03),coffre:char(0,r.yh,r.zh)}; for(let i=0;i<(hy?2:4);i++) P['porte'+i]=char((i%2?-1:1)*W*.96,0,i<2?1.0:-.345); st.marq=P; st.phares=[]; st.arriere=[]; st.clignos=[];
  for(const k in S){ if(!S[k].length) continue; const [a,b]=k.includes('|')?k.split('|'):[null,k],g=fusion(S[k]); g.userData={}; const q=new T3.Mesh(g,mt[b]); if(b==='vitre'){ q.renderOrder=6; if(a&&a.startsWith('porte')) P[a].vitre=q; } if(b==='feu') st.phares.push(q); if(b==='rouge') st.arriere.push(q); (a?P[a].q:X).add(q); }
  const B=(w,h,l,x,y,z,mat)=>{ const q=new T3.Mesh(new T3.BoxGeometry(w,h,l),mat); q.position.set(x,y,z); X.add(q); return q; },yf=m.R*2.05-.03;
  [-1,1].forEach(k=>[[r.av-.10,yf],[r.ar+.06,.66]].forEach(([z,y])=>st.clignos.push([B(.05,.045,.12,k*(W*.86),Math.min(y,lire(m.toit,z)-.10),z,new T3.MeshBasicMaterial({color:0x5a3a08})),-k])));
  // sous le capot et dans le coffre : volumes simples, sans pièce copiée ; un modèle électrique n'a pas de moteur thermique à montrer
  B(W*1.5,.03,r.av-r.zc-.25,0,.46,(r.av+r.zc)/2,mt.noir); if(v.type==='electrique') B(W*.9,.20,.42,0,.58,r.zc+.38,std(0x2a2e33,{roughness:.9})); else if(!hy){ B(.62,.20,.46,-.10,.60,r.zc+.42,o.m.laque); B(.26,.16,.22,.42,.60,r.zc+.34,o.m.alu); } B(W*1.5,.03,Math.max(.3,(m.hayon?r.zh:r.zh)-r.ar-.1),0,.52,(r.zh+r.ar)/2,mt.noir);
  const om=new T3.Mesh(new T3.PlaneGeometry(W*2.5,v.dim.L*1.1),new T3.MeshBasicMaterial({color:0,transparent:true,opacity:.34,depthWrite:false})); om.rotation.x=-Math.PI/2; om.position.set(0,.012,(r.av+r.ar)/2); X.add(om);
  const pl=plaque(),arr=P.coffre.q; plan(X,pl,.50,.11,0,.50,r.av+.024,0); plan(arr,pl,.50,.11,0,.60,r.ar-.024,Math.PI); if(V.marques){ const e=V.embleme(V.marqueDe(v).id),j=V.marqueDe(v).id==='j3ds'; plan(X,e,j?.20:.36,j?.10:.09,0,yf+.10,r.av+.028,0); plan(arr,e,j?.20:.36,j?.10:.09,0,.76,r.ar-.028,Math.PI); } else ecriteau(arr,{C:{z0:r.ar},m},v.n,1,.76);
  zone(P.capot.q,W*1.6,.12,r.av-r.zc-.4,0,r.hc-.04,(r.av+r.zc)/2-.05,'Capot',agir.capot); zone(P.coffre.q,W*1.5,m.hayon?.5:.12,.30,0,m.hayon?r.yh*.72:r.yh,m.hayon?r.ar+.14:(r.zh+r.ar)/2,m.hayon?'Hayon':'Coffre',agir.coffre);
  for(let i=0;i<(hy?2:4);i++) zone(P['porte'+i].q,.10,.14,.26,(i%2?-1:1)*(W+.01),lire(m.ceint,0)-.13,i>1&&m.gliss?-.515:(i<2?-.345:-1.315)+.17,'Poignée extérieure, porte',()=>agir.porte(i));
  st.car.dim={av:r.av,ar:-r.ar,ga:W,dr:W}; st.cabine=o.G; st.cabMat=[o.m.carros,o.m.tissu,st.verre]; };
/* Bascule entre l'intérieur et l'extérieur : la carrosserie du modèle remplace la tôle et le pavillon de l'habitacle commun, ajusté à sa largeur. */
// Vus de dehors, les appuie-tête arrière de l'habitacle commun (centre 1,215 m, demi-hauteur 8 cm) descendent assez pour rester 2 cm sous le toit du modèle.
const echelle=v=>v.forme==='hyper'?1:Math.min(1,(v.dim.H-.05)/1.45);
V.baisse=v=>Math.max(.13,1.295-(lire(V.profil(v).toit,-1.53)-.02)/echelle(v));
V.dehors=function(st){ if(!st.marq) return; if(!st.appuis) st.appuis=st.cabine.children.filter(q=>q.isMesh&&Math.abs(q.position.z-1.475)<.002&&q.position.y>1.1); const d=st._deh,D=st.voiture.dim,hy=st.voiture.forme==='hyper'; if(!st.cabMasq){ st.cabMasq=[]; st.cabine.traverse(q=>{ if((q.isMesh&&(st.cabMat.includes(q.material)||Math.abs(q.position.x)>.93&&!q.userData.act))||q.isLine||(hy&&q.isMesh&&q.position.z>.7&&!q.userData.act)||(hy&&st.essuie.includes(q))||(q.isGroup&&Math.abs(q.position.x)>1)) st.cabMasq.push(q); }); } st.cabMasq.forEach(q=>{ q.visible=!d; }); st.appuis.forEach(q=>{ if(q.userData.y0==null) q.userData.y0=q.position.y; q.position.y=q.userData.y0-(d?V.baisse(st.voiture):0); }); st.cabine.scale.set(d?D.W/2*.94/.90:1,d?echelle(st.voiture):1,1); const b=d&&hy?-(1.44-D.H):0; st.sc2.position.y=b; st.ext.position.y=-b; };
V.ouvrants=function(st,e){ const P=st.marq,f=q=>q*q*(3-2*q); for(let i=0;i<4;i++){ const p=P['porte'+i]; if(!p) continue; if(PLACES.glisse(st.voiture,i)){ const [x,z]=PLACES.course(e.porte[i]),k=i%2?-1:1; p.g.position.set(k*(st.voiture.dim.W/2*.96+x),0,-.345-z); } else p.g.rotation.y=(i%2?1:-1)*(i<2?1.12:1.02)*f(e.porte[i]); if(p.vitre) p.vitre.position.y=-.48*e.vitre[i]; } P.capot.g.rotation.x=-e.capot*.95; P.coffre.g.rotation.x=e.coffre*(st.voiture.portes>4?1.25:1.05); };
V.gyrophares=(g,actif,t)=>{ const k=Math.floor(t*5)%2; g.userData.gyro.forEach((m,i)=>m.material.color.setHex(actif&&i%2===k?0x4a8cff:0x10204a)); };
/* Choix gardé sur l'appareil ; il s'applique à la conduite suivante. */
V.lire=()=>{ try{ V.marques=localStorage.getItem('vtc-marques')==='1'; }catch(e){} return V.marques; };
V.choisir=x=>{ V.marques=!!x; try{ localStorage.setItem('vtc-marques',x?'1':'0'); }catch(e){} };
/* Emblème de la voiture du chauffeur : volant, calandre, coffre */
V.marqueDe=v=>v.dim?V.MARQUES[VOITURES.liste.indexOf(v)%2]:v.id==='citadine'||v.id==='gt'?V.MARQUES[1]:V.MARQUES[0];
V.nom=v=>V.marques?V.marqueDe(v).n+' · '+(v.generique||v.n):v.n;
/* Nom court pour le bandeau de conduite */
V.court=v=>{ if(!v.dim) return v.n; const n=v.n.replace('-Benz',''); return n.length>19?v.modele:n; };
V.signerChauffeur=(st,X,av,ar,y)=>{ if(!V.marques) return; const id=V.marqueDe(st.voiture).id,e=V.embleme(id),w=id==='j3ds'?.20:.36,h=id==='j3ds'?.10:.09; plan(X,e,w,h,0,av?.62:.70,av||-2.822,Math.PI); plan(X,e,w,h,0,y||.70,ar||2.722,0); };
/* Bouton à deux états, à placer avant chaque lancement */
V.bouton=()=>`<button type="button" class="sec marques" role="switch" aria-checked="${V.marques}" data-marques><span class="mq" aria-hidden="true"></span><span>Marques fictives</span></button>`;
V.basculer=()=>{ V.choisir(!V.marques); document.querySelectorAll('[data-marques]').forEach(b=>b.setAttribute('aria-checked',V.marques)); document.querySelectorAll('[data-nomauto]').forEach(b=>{ b.textContent=V.nom(VOITURES.trouver(b.dataset.nomauto)); }); };
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-marques]')) V.basculer(); });
V.lire();
window.VEHICULES=V;
})();
