/* VTC SIMULATOR : zone légère de 300 km autour de la voiture (détail complet sur 20 km : reseau.js et decor.js).
   Routes : tuiles de niveau 8 d'Overture Maps, réduites à des cases de 1,6 km environ ; une case garde la meilleure route qui la traverse.
   À ce niveau, la carte publiée ne dit plus le type de la plupart des routes : seules les longues autoroutes et voies rapides sont reconnues, le reste est compté comme route ordinaire [ESTIMÉ].
   Ces cases ne servent qu'à choisir la direction d'un grand trajet : la voiture ne roule que sur les vraies rues de la zone détaillée, qui avance avec elle.
   Relief : tuiles de niveau 7 de Terrain Tiles, un point tous les 800 m environ, courbure de la Terre comprise. */
(function(){
'use strict';
const L={RAYON:300000,VUE:120000},U=TUILES,cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,N=RESEAU._;
/* Vitesse moyenne par type de case, en m/s [ESTIMÉ] : rien de connu, route ordinaire, principale, voie rapide, autoroute */
const ALLURE=[8,14,16,22,29],MER=.4;
const besoins=z=>[...U.autour(z.lat,z.lon,L.RAYON,8).map(t=>({k:'R',...t})),...U.autour(z.lat,z.lon,L.RAYON,7).map(t=>({k:'A',...t}))].sort((a,b)=>(a.k>b.k)-(a.k<b.k)||a.d-b.d);
const cle=t=>t.k+t.z+'/'+t.x+'/'+t.y;
/* Appelée environ une fois par seconde. Les 6 premiers kilomètres détaillés passent toujours avant. */
L.suivre=function(R){ if(!R.opts.loin) return; const Z=R.loin||(R.loin={tu:new Map(),file:0,v:0,pret:0,pos:null}); if(!Z.pos||GEOdist(Z.pos,R.pos)>25000){ Z.pos={...R.pos}; Z.B=besoins(Z.pos); const veut=new Set(Z.B.map(cle)); Z.tu.forEach((c,k)=>{ if(!veut.has(k)&&c.etat==='pret') Z.tu.delete(k); }); Z.v++; }
  if(R.charge<6000&&R.manque) return; let m=0; for(const t of Z.B){ const c=Z.tu.get(cle(t)); if(c&&c.etat==='pret') continue; m++; if(!c&&Z.file<3&&!(Z.pause>performance.now())) charger(R,Z,t); } Z.manque=m; Z.total=Z.B.length; };
const GEOdist=(a,b)=>hyp((a.lat-b.lat)*111320,(a.lon-b.lon)*111320*Math.cos(a.lat*Math.PI/180)); L.dist=GEOdist;
async function charger(R,Z,t){ const gen=R.gen||0,mort=()=>R.fini||gen!==(R.gen||0),c={...t,etat:'attente'}; Z.tu.set(cle(t),c); Z.file++;
  try{ if(t.k==='A') await altitude(c); else { const b=await R.ar.r.tuile(t.z,t.x,t.y); if(mort()) return; if(b) await RESEAU.decoder(R,routes(c,b)); } if(mort()) return; c.etat='pret'; Z.pret++; Z.v++; }
  catch(x){ if(mort()) return; Z.tu.delete(cle(t)); Z.pause=performance.now()+4000; Z.erreurs=(Z.erreurs||0)+1; }
  finally{ if(gen===(R.gen||0)) Z.file--; } }
L.reprendre=R=>{ const Z=R.loin; if(!Z) return; Z.file=0; Z.tu.forEach((c,k)=>{ if(c.etat!=='pret') Z.tu.delete(k); }); };
/* Case = carreau de niveau 14 : 64 × 64 cases par tuile de niveau 8 */
function* routes(c,b){ const D=yield* U.lireMvt(b,['segment']); c.g=new Uint8Array(4096); const cv=c.cv=document.createElement('canvas'); cv.width=cv.height=256; const g=cv.getContext('2d'),S=[]; let nb=0;
  for(const f of D.segment||[]){ if(!(++nb&63)) yield; const p=f.props; if(f.type!==2||(p.subtype&&p.subtype!=='road')) continue; const r=({motorway:4,trunk:3,primary:2})[p.class]||1; for(const P of f.geo){ S.push([r,P]); for(let i=0;i<P.length-2;i+=2){ const dx=P[i+2]-P[i],dy=P[i+3]-P[i+1],n=Math.ceil(hyp(dx,dy)*128)||1; for(let k=0;k<=n;k++){ const x=Math.floor((P[i]+dx*k/n)*64),y=Math.floor((P[i+1]+dy*k/n)*64); if(x<0||y<0||x>63||y>63) continue; const q=y*64+x; if(c.g[q]<r) c.g[q]=r; } } } }
  S.sort((a,b)=>a[0]-b[0]); nb=0; g.lineCap='round'; for(const [r,P] of S){ if(!(++nb&127)) yield; g.strokeStyle=['','#46525d','#5d6b77','#a07d3a','#c8963c'][r]; g.lineWidth=r>2?2.2:.8; g.beginPath(); for(let i=0;i<P.length;i+=2) i?g.lineTo(P[i]*256,P[i+1]*256):g.moveTo(P[i]*256,P[i+1]*256); g.stroke(); } }
async function altitude(c){ const b=await U.lire(U.ALT+c.z+'/'+c.x+'/'+c.y+'.png'); if(!b) return; const im=await createImageBitmap(new Blob([b],{type:'image/png'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),cv=document.createElement('canvas'); cv.width=cv.height=256; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0); const D=g.getImageData(0,0,256,256).data,h=c.h=new Float32Array(65536); for(let i=0;i<65536;i++) h[i]=D[i*4]*256+D[i*4+1]+D[i*4+2]/256-32768; }
/* Altitude lointaine, ou null si la tuile manque */
L.alt=function(R,la,lo){ const [x,y]=U.tuileDe(la,lo,7),X=Math.floor(x),Y=Math.floor(y),c=R.loin&&R.loin.tu.get('A7/'+X+'/'+Y); return c&&c.h?c.h[Math.min(255,(y-Y)*256|0)*256+Math.min(255,(x-X)*256|0)]:null; };

/* ---------- Direction d'un grand trajet ---------- */
/* Temps et distance estimés de chaque case jusqu'à l'arrivée, par propagation depuis l'arrivée */
L.champ=function*(R,la,lo){ const Z=R.loin,T8=[...Z.tu.values()].filter(c=>c.k==='R'&&c.etat==='pret'); if(!T8.length) return null; const x0=Math.min(...T8.map(c=>c.x))*64,y0=Math.min(...T8.map(c=>c.y))*64,w=(Math.max(...T8.map(c=>c.x))+1)*64-x0,h=(Math.max(...T8.map(c=>c.y))+1)*64-y0,[bx,by]=U.tuileDe(la,lo,14).map(Math.floor); if(bx<x0||by<y0||bx>=x0+w||by>=y0+h) return null;
  const V=new Float32Array(w*h); for(const c of T8) for(let j=0;j<64;j++) for(let i=0;i<64;i++) V[(c.y*64-y0+j)*w+c.x*64-x0+i]=c.g?ALLURE[c.g[j*64+i]]:ALLURE[0]; yield; for(let j=0;j<h;j++){ if(!(j&31)) yield; for(let i=0;i<w;i++){ const q=j*w+i; if(V[q]!==ALLURE[0]) continue; const c=Z.tu.get('A7/'+((x0+i)>>7)+'/'+((y0+j)>>7)); if(c&&c.h&&c.h[(((y0+j)&127)*2+1)*256+((x0+i)&127)*2+1]<-8) V[q]=MER; } }
  /* Une autoroute paraît coupée là où la carte ne dit plus son type : une route sans type à moins de 5 km d'un morceau connu en prend l'allure [ESTIMÉ] */
  const V0=V.slice(); for(let j=0;j<h;j++){ if(!(j&15)) yield; for(let i=0;i<w;i++){ const v=V0[j*w+i]; if(v<ALLURE[3]) continue; for(let b=-3;b<=3;b++) for(let a=-3;a<=3;a++){ const x=i+a,y=j+b; if(x<0||y<0||x>=w||y>=h) continue; const q=y*w+x; if(V0[q]===ALLURE[1]&&V[q]<v*.92) V[q]=v*.92; } } }
  const T=new Float64Array(w*h).fill(1e9),D=new Float32Array(w*h).fill(1e9),pas=40075017*Math.cos(la*Math.PI/180)/16384,F=new ITI.Tas(),s=(by-y0)*w+bx-x0; T[s]=D[s]=0; F.mettre({f:0,q:s}); let nb=0;
  while(F.n){ const {f,q}=F.prendre(); if(f>T[q]) continue; if(!(++nb&511)) yield; const i=q%w,j=(q-i)/w; for(let a=-1;a<2;a++) for(let b=-1;b<2;b++){ if(!a&&!b) continue; const X=i+a,Y=j+b; if(X<0||Y<0||X>=w||Y>=h) continue; const n=Y*w+X; if(!V[n]) continue; const l=pas*(a&&b?1.414:1),t=f+l*.5/V[q]+l*.5/V[n]; if(t<T[n]-1e-3){ T[n]=t; D[n]=D[q]+l*1.08; F.mettre({f:t,q:n}); } } }
  return {T,D,x0,y0,w,h,la,lo}; };
/* Valeur du champ à un endroit, adoucie entre quatre cases */
L.lire=function(C,A,la,lo){ const [x,y]=U.tuileDe(la,lo,14),u=x-C.x0-.5,v=y-C.y0-.5,i=Math.floor(u),j=Math.floor(v); if(i<0||j<0||i>=C.w-1||j>=C.h-1) return 1e9; const f=u-i,g=v-j,q=j*C.w+i; return (A[q]*(1-f)+A[q+1]*f)*(1-g)+(A[q+C.w]*(1-f)+A[q+C.w+1]*f)*g; };
/* Chemin approché d'un point jusqu'à l'arrivée, pour la carte : suite de [x, y] en carreaux de niveau 14 */
L.chemin=function(C,la,lo){ let [x,y]=U.tuileDe(la,lo,14).map(Math.floor); const P=[]; for(let k=0;k<4000;k++){ const i=x-C.x0,j=y-C.y0; if(i<1||j<1||i>=C.w-1||j>=C.h-1) break; P.push([x+.5,y+.5]); let m=C.T[j*C.w+i],b=null; for(let a=-1;a<2;a++) for(let c=-1;c<2;c++){ const t=C.T[(j+c)*C.w+i+a]; if(t<m){ m=t; b=[a,c]; } } if(!b) break; x+=b[0]; y+=b[1]; } return P; };

/* ---------- Villes ---------- */
/* Grandes villes à moins de 300 km (liste du simulateur) ; « 10 rue de la Paix, Paris » garde la rue pour la fin du trajet */
L.villes=function(R,texte){ if(!R.opts.loin) return []; const M=String(texte).split(','),v=sansAccent((M.length>1?M[M.length-1]:M[0]).trim()),rue=M.length>1?M.slice(0,-1).join(',').trim():''; if(v.length<2) return []; return plVilles().map(x=>({x,n:sansAccent(x.n),d:GEOdist(R.pos,{lat:x.la,lon:x.lo})})).filter(q=>q.d<L.RAYON-5000&&(q.n===v||q.n.startsWith(v))).sort((a,b)=>(b.n===v)-(a.n===v)||b.x.p-a.x.p).slice(0,3).map(q=>({loin:true,nom:rue||q.x.n,ville:rue?q.x.n:'',rue:rue?rue+', '+q.x.n:'',geo:{lat:q.x.la,lon:q.x.lo},d:q.d})); };

/* ---------- Carte de toute la zone, sur le téléphone ---------- */
L.carte=function(cv,st){ const R=st.T.reseau,Z=R.loin,g=cv.getContext('2d'),W=cv.width,H=cv.height; g.fillStyle='#10171d'; g.fillRect(0,0,W,H); if(!Z||!Z.pos) return; const p=GEO.position(st).geo,[cx,cy]=U.tuileDe(p.lat,p.lon,8),k=Math.min(W,H)/2/(L.RAYON/(40075017*Math.cos(p.lat*Math.PI/180)/256)),X=x=>W/2+(x-cx)*k,Y=y=>H/2+(y-cy)*k; Z.tu.forEach(c=>{ if(c.cv) g.drawImage(c.cv,X(c.x),Y(c.y),k+.5,k+.5); });
  g.strokeStyle='#2f6f80'; g.lineWidth=1; g.beginPath(); g.arc(W/2,H/2,Math.min(W,H)/2-1,0,7); g.stroke(); g.beginPath(); g.arc(W/2,H/2,Math.min(W,H)/2/15,0,7); g.stroke();
  const it=st.iti; if(it&&it.but.loin&&it.champ){ g.strokeStyle='#5fd0e6'; g.lineWidth=3; g.lineJoin='round'; g.beginPath(); L.chemin(it.champ,p.lat,p.lon).forEach((q,i)=>i?g.lineTo(X(q[0]/64),Y(q[1]/64)):g.moveTo(X(q[0]/64),Y(q[1]/64))); g.stroke(); }
  g.font='600 13px Inter,sans-serif'; g.textAlign='center'; const vus=[]; plVilles().filter(v=>GEOdist(p,{lat:v.la,lon:v.lo})<L.RAYON*.95).sort((a,b)=>b.p-a.p).forEach(v=>{ const q=U.tuileDe(v.la,v.lo,8),x=X(q[0]),y=Y(q[1]); if(vus.some(o=>Math.abs(o[0]-x)<62&&Math.abs(o[1]-y)<18)) return; vus.push([x,y]); g.fillStyle='#f1ece2'; g.fillRect(x-1.5,y-1.5,3,3); g.lineWidth=3; g.strokeStyle='#10171d'; g.strokeText(v.n,x,y-5); g.fillText(v.n,x,y-5); });
  if(it){ const q=U.tuileDe(it.geo.lat,it.geo.lon,8); g.fillStyle='#e8322a'; g.beginPath(); g.arc(X(q[0]),Y(q[1]),6,0,7); g.fill(); } g.fillStyle='#ffb300'; g.beginPath(); g.arc(W/2,H/2,5,0,7); g.fill(); };
L.etat=R=>{ const Z=R.loin; return !Z||!Z.total?'en attente':Z.manque?Math.round((Z.total-Z.manque)/Z.total*100)+' %':'complète'; };

/* ---------- Relief lointain ---------- */
/* Couronne de 21 à 120 km : plus loin, la brume et la courbure de la Terre cachent le sol. Les altitudes restent chargées sur 300 km. */
const TEINTE=h=>h<=0?[.20,.40,.47]:h<250?[.45,.53,.34]:h<700?[.40,.49,.31]:h<1500?[.42,.45,.33]:h<2300?[.52,.50,.45]:[.92,.94,.96];
function* relief(st,p){ const R=st.T.reseau,o=GEO.versGeo(R.o,p.x,p.z),A=144,B=40,P=new Float32Array((A+1)*(B+1)*3),C=new Float32Array((A+1)*(B+1)*3),I=[]; for(let j=0;j<=B;j++){ yield; const r=21000*Math.pow(L.VUE/21000,j/B); for(let i=0;i<=A;i++){ const t=i/A*2*Math.PI,dx=Math.sin(t)*r,dz=Math.cos(t)*r,la=o.lat+dz/111320,lo=o.lon-dx/(111320*Math.cos(la*Math.PI/180)),h=L.alt(R,la,lo); if(h==null) return null; const q=(j*(A+1)+i)*3,k=TEINTE(h); P[q]=p.x+dx; P[q+1]=Math.max(h,0)-(r*r-21000*21000)/1.48e7-(Math.max(Math.abs(dx),Math.abs(dz))<22500?160:0); P[q+2]=p.z+dz; C[q]=k[0]; C[q+1]=k[1]; C[q+2]=k[2]; if(i<A&&j<B){ const a=j*(A+1)+i; I.push(a,a+A+1,a+1,a+1,a+A+1,a+A+2); } } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals(); return g; }
L.decor=function(st,G){ let o=null,job=null,pos=null,ep=-1; const R=st.T.reseau; return {
  maj(p){ if(!R.loin||!R.opts.loin) return; if(o&&ep!==R.epoque){ G.remove(o); o.geometry.dispose(); o=null; pos=null; } if(!job){ if(pos&&hyp(p.x-pos.x,p.z-pos.z)<5000) return; if(performance.now()<(this.t||0)) return; this.t=performance.now()+1500; job={g:relief(st,p),p:{...p},ep:R.epoque}; } const t=performance.now(); let r; do r=job.g.next(); while(!r.done&&performance.now()-t<2); if(!r.done) return; const j=job; job=null; if(!r.value) return; if(j.ep!==R.epoque){ r.value.dispose(); return; } if(o){ o.geometry.dispose(); o.geometry=r.value; } else { o=new THREE.Mesh(r.value,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})); o.frustumCulled=false; o.matrixAutoUpdate=false; G.add(o); } pos=j.p; ep=j.ep; this.o=o; if(!this.vu){ this.vu=true; st.monde.brume(); } } }; };
window.LOIN=L;
})();
