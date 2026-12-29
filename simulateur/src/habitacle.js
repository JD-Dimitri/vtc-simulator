/* VTC SIMULATOR — habitacle 3D, instruments et commandes du poste de conduite.
   Repère de l'habitacle : x vers la droite, y vers le haut, -z vers l'avant ; origine au sol, au milieu du véhicule. */
(function(){
'use strict';
const T3=THREE, H={};
/* Places : x latéral, y et z des yeux ; assise = hauteur du coussin, dos = position du dossier. */
const SIEGES=[{n:'Conducteur',x:-.37,y:1.2,z:.02,assise:.57,dos:.25},{n:'Passager avant',x:.38,y:1.2,z:.06,assise:.57,dos:.40},{n:'Arrière gauche',x:-.44,y:1.19,z:.98,assise:.56,dos:1.30},{n:'Arrière milieu',x:0,y:1.215,z:.99,assise:.58,dos:1.30},{n:'Arrière droit',x:.44,y:1.19,z:.98,assise:.56,dos:1.30},
  {n:'Dehors'},{n:'Fond gauche',x:-.44,y:1.19,z:1.9,assise:.56,dos:2.2},{n:'Fond milieu',x:0,y:1.2,z:1.9,assise:.56,dos:2.2},{n:'Fond droit',x:.44,y:1.19,z:1.9,assise:.56,dos:2.2},{n:'Avant milieu',x:.09,y:1.2,z:.06,assise:.57,dos:.40}]; // troisième rang et avant milieu : placés par places.js
H.SIEGES=SIEGES; H.arrondi=(...a)=>arrondi(...a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const COND="'Barlow Condensed','Arial Narrow',sans-serif", MONO="'JetBrains Mono',monospace";

/* ---------- Matières ---------- */
function toile(w,h,f){ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); return c; }
function texture(c,rx,ry,an){ const t=new T3.CanvasTexture(c); t.wrapS=t.wrapT=T3.RepeatWrapping; t.repeat.set(rx||1,ry||1); t.anisotropy=an||8; return t; }
function grain(w,h,base,amp,pas){ return toile(w,h,(g)=>{ g.fillStyle='rgb('+base+','+base+','+base+')'; g.fillRect(0,0,w,h); let s=9; const r=()=>{ s=(s*16807)%2147483647; return s/2147483647; };
  for(let i=0;i<w*h/pas;i++){ const v=base+(r()-0.5)*amp; g.fillStyle='rgba('+(v|0)+','+(v|0)+','+(v|0)+',.6)'; g.beginPath(); g.ellipse(r()*w,r()*h,1.2+r()*2.4,1+r()*1.6,r()*3,0,7); g.fill(); } }); }
function matieres(st){
  const env=new T3.Scene();
  const S=new T3.Mesh(new T3.SphereGeometry(10,24,16),new T3.ShaderMaterial({side:T3.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 c=mix(vec3(.05,.045,.04),vec3(.75,.82,.9),smoothstep(-.05,.35,h));c+=vec3(1.4,1.25,1.)*smoothstep(.93,.99,dot(d,normalize(vec3(-.5,.6,-.6))));c*='+(st.night?'.12':'1.')+';gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));
  env.add(S); const pm=new T3.PMREMGenerator(st.renderer), E=pm.fromScene(env,0.02).texture; pm.dispose();
  const cuir=texture(grain(256,256,128,90,6),6,6), brosse=texture(toile(256,64,(g,w,h)=>{ g.fillStyle='#888'; g.fillRect(0,0,w,h); for(let y=0;y<h;y++){ const v=110+Math.sin(y*12.9)*20+Math.sin(y*78.2)*22; g.fillStyle='rgba('+(v|0)+','+(v|0)+','+(v|0)+',.7)'; g.fillRect(0,y,w,1); } }),3,3);
  const M=(o)=>new T3.MeshStandardMaterial(Object.assign({envMap:E,side:T3.DoubleSide},o));
  return {E,
    cuir:M({color:0x26282c,roughness:.72,metalness:0,bumpMap:cuir,bumpScale:.0012,envMapIntensity:.5}),
    cuirB:M({color:0x4a3a2c,roughness:.66,metalness:0,bumpMap:cuir,bumpScale:.0012,envMapIntensity:.5}),
    noir:M({color:0x101114,roughness:.45,metalness:.1,envMapIntensity:.6}),
    laque:M({color:0x050506,roughness:.08,metalness:.2,envMapIntensity:.8}),
    tole:M({color:0x3a3e44,roughness:.42,metalness:.75,bumpMap:brosse,bumpScale:.0006,envMapIntensity:.8}),
    laiton:M({color:0xc8a45a,roughness:.24,metalness:1,envMapIntensity:1.1}),
    alu:M({color:0xb9bdc2,roughness:.28,metalness:1,envMapIntensity:1}),
    tissu:M({color:0x5d5950,roughness:1,metalness:0,bumpMap:cuir,bumpScale:.0008,envMapIntensity:.5}),
    carros:M({color:0x23272d,roughness:.22,metalness:.55,envMapIntensity:1}),
    fil:M({color:0xb8323a,roughness:.8}), filO:M({color:0xc8a45a,roughness:.8}),
    rouge:new T3.MeshBasicMaterial({color:0xe8322a}) };
}

/* ---------- Formes ---------- */
function nappe(us,profil,cb){ // surface réglée lissée : us = abscisses, profil(u) = liste de points [x,y,z]
  const P=us.map(profil), n=P[0].length, pos=[], uv=[], ix=[];
  P.forEach((L,i)=>L.forEach((p,j)=>{ pos.push(p[0],p[1],p[2]); uv.push(i/(us.length-1),j/(n-1)); }));
  for(let i=0;i<us.length-1;i++) for(let j=0;j<n-1;j++){ const a=i*n+j,b=a+n; ix.push(a,b,a+1,b,b+1,a+1); }
  const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function serie(a,b,n){ return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n); }
function lisse(pts,n){ const c=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(0,p[0],p[1])),false,'centripetal'); return c.getPoints(n).map(v=>[v.y,v.z]); }
function arrondi(w,h,d,r,b){ const s=new T3.Shape(),x=-w/2,y=-h/2; r=Math.min(r,w/2-.0001,h/2-.0001); s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h); s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  b=b==null?Math.min(r,.006):b; const g=new T3.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:3,curveSegments:8}); g.translate(0,0,-d/2+b); return g; }
function poutre(a,b,w,h,m,G){ const A=new T3.Vector3(...a),B=new T3.Vector3(...b),L=A.distanceTo(B); const o=new T3.Mesh(arrondi(w,h,L,Math.min(w,h)*.4),m); o.position.copy(A).lerp(B,.5); o.lookAt(B); G.add(o); return o; }
function fil(pts,r,m,G){ const c=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(...p))); const o=new T3.Mesh(new T3.TubeGeometry(c,Math.max(12,pts.length*3),r,8,false),m); G.add(o); return c; }
function couture(c,n,m,G,l){ const o=new T3.InstancedMesh(new T3.CylinderGeometry(.0011,.0011,l||.0065,5),m,n), q=new T3.Quaternion(), up=new T3.Vector3(0,1,0), M4=new T3.Matrix4(), un=new T3.Vector3(1,1,1);
  for(let i=0;i<n;i++){ const t=(i+.5)/n; q.setFromUnitVectors(up,c.getTangentAt(t)); M4.compose(c.getPointAt(t),q,un); o.setMatrixAt(i,M4); } G.add(o); }

/* ---------- Construction de l'habitacle ---------- */
function construire(st){
  const sc=new T3.Scene(), m=matieres(st), G=new T3.Group(); sc.add(G);
  const nuit=st.night, pluie=st.weather==='pluie';
  const he=new T3.HemisphereLight(nuit?0x51607a:0xdfe8f2,nuit?0x1a1410:0x4b443a,nuit?.35:pluie?.55:.7); sc.add(he);
  const so=new T3.DirectionalLight(0xfff1dc,nuit?.05:pluie?.3:1.05); so.position.set(-1.6,2.4,-2.2); sc.add(so); st.lumHab=[he,so];
  if(nuit){ const l=new T3.PointLight(0x5fd0e6,.5,1.4,2); l.position.set(-.2,1.0,-.45); sc.add(l); const l2=new T3.PointLight(0xffb070,.35,2,2); l2.position.set(0,1.4,.1); sc.add(l2); }
  const add=(g,mat,x,y,z,rx,ry,rz)=>{ const o=new T3.Mesh(g,mat); o.position.set(x||0,y||0,z||0); o.rotation.set(rx||0,ry||0,rz||0); G.add(o); return o; };

  // Planche de bord : une seule surface continue d'une porte à l'autre
  const haut=lisse([[.965,-1.5],[.985,-1.32],[.992,-1.1],[.985,-.92],[.968,-.79],[.945,-.735],[.925,-.728]],30), bas=lisse([[.862,-.735],[.835,-.715],[.79,-.70],[.70,-.70],[.56,-.74],[.40,-.84],[.22,-.95]],24);
  const cintre=x=>-.05*(1-Math.pow(Math.abs(x)/.84,2.2)); // la planche s'éloigne au centre
  const surf=(L)=>(x)=>L.map(p=>[x,p[0]-.012*Math.pow(Math.abs(x)/.84,4),p[1]+cintre(x)*(p[1]<-1.2?.3:1)]);
  add(nappe(serie(-.84,.84,48),surf(haut)),m.cuir); add(nappe(serie(-.84,.84,48),surf(bas)),m.cuir);
  add(nappe(serie(-.84,.84,48),surf(lisse([[.925,-.728],[.915,-.742],[.873,-.744],[.862,-.735]],8))),m.tole); // bandeau brossé
  const ligne=(y,z,dz)=>serie(-.83,.83,24).map(x=>[x,y-.012*Math.pow(Math.abs(x)/.84,4),z+cintre(x)+(dz||0)]);
  fil(ligne(.9255,-.7265),.0022,m.laiton,G); fil(ligne(.8615,-.7335),.0022,m.laiton,G);
  couture(new T3.CatmullRomCurve3(ligne(.9515,-.745,.0045).map(p=>new T3.Vector3(...p))),150,m.fil,G);

  // Dalle d'instruments et écran central (cadre laqué, liseré laiton, vis aux coins : signature de la famille)
  function ecran(cv,w,h,x,y,z,rx,ry){
    const g=new T3.Group(); g.position.set(x,y,z); g.rotation.order='YXZ'; g.rotation.set(rx,ry,0); G.add(g);
    const c1=new T3.Mesh(arrondi(w+.030,h+.030,.020,.016,.005),m.laque); c1.position.z=-.0125; g.add(c1);
    const c2=new T3.Mesh(arrondi(w+.036,h+.036,.012,.018,.003),m.laiton); c2.position.z=-.016; g.add(c2);
    const t=new T3.CanvasTexture(cv); t.anisotropy=st.renderer.capabilities.getMaxAnisotropy(); t.minFilter=T3.LinearMipmapLinearFilter; t.generateMipmaps=true;
    const e=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:t})); e.position.z=.0012; g.add(e);
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(k=>{ const v=new T3.Mesh(new T3.CylinderGeometry(.0026,.0026,.002,12),m.alu); v.rotation.x=Math.PI/2; v.position.set(k[0]*(w/2+.0085),k[1]*(h/2+.0085),-.0015); g.add(v); });
    return {t,g};
  }
  const e1=ecran(st.cvI,.285,.107,-.37,.888,-.625,-.44,0);
  const e2=ecran(st.cvG,.262,.164,.085,.912,-.668,-.28,-.42);
  // casquette au-dessus des instruments et pied de l'écran central
  add(nappe(serie(-1,1,20),u=>[[-.125,-.81],[-.03,-.72],[.0,-.645],[.004,-.60],[-.004,-.597],[-.008,-.64]].map(p=>[-.37+u*.178,.966+p[0]*.5-.022*Math.pow(Math.abs(u),3.2),p[1]])),m.cuir);
  add(arrondi(.10,.13,.05,.02),m.noir,.095,.865,-.72,-.2,-.42,0);

  // Aérateurs : cadre laiton, ailettes
  function aerateur(x,y,z,w,ry){ const g=new T3.Group(); g.position.set(x,y,z); g.rotation.y=ry||0; G.add(g);
    const f=new T3.Mesh(arrondi(w+.008,.052,.018,.014,.003),m.laiton); g.add(f); const c=new T3.Mesh(arrondi(w,.044,.022,.012,.002),m.noir); g.add(c);
    const L=[]; for(let i=-2;i<=2;i++){ const a=new T3.Mesh(new T3.BoxGeometry(w-.012,.0022,.016),m.tole); L.push(a); a.position.set(0,i*.0082,.009); a.rotation.x=.3; g.add(a); } const t=new T3.Mesh(arrondi(.010,.016,.01,.003,.001),m.noir); t.position.set(0,0,.019); g.add(t); (st.aer=st.aer||[]).push({g,w,t,l:L}); }
  aerateur(-.735,.80,-.70,.125,.25); aerateur(.735,.80,-.70,.125,-.25); aerateur(-.045,.755,-.735,.135,0); aerateur(.115,.755,-.735,.135,0);
  // feux de détresse
  const hz=add(arrondi(.03,.022,.012,.004,.002),m.noir,.035,.755,-.728); const tr=new T3.Mesh(new T3.RingGeometry(.0052,.0074,3,1,Math.PI/2),m.rouge); tr.position.z=.0068; hz.add(tr); st.hz=tr;
  // boîte à gants
  const oGant=add(arrondi(.44,.15,.02,.025,.006),m.cuir,.47,.655,-.722,.12,0,0); { const b=new T3.Mesh(arrondi(.07,.012,.012,.005,.002),m.laiton); b.position.set(0,.12,.014); oGant.add(b); }

  // Volant
  const col=new T3.Group(); col.position.set(-.37,.902,-.335); col.rotation.x=-.42; G.add(col);
  const vo=new T3.Group(); col.add(vo); st.volant=vo;
  const jante=new T3.Mesh(new T3.TorusGeometry(.184,.0158,22,96),m.cuir); jante.scale.z=1.12; vo.add(jante);
  [[.55,1.05],[2.1,2.6]].forEach(a=>{ const o=new T3.Mesh(new T3.TorusGeometry(.184,.0164,20,20,a[1]-a[0]),m.cuirB); o.scale.z=1.12; o.rotation.z=a[0]; vo.add(o); });
  const cer=new T3.CatmullRomCurve3(serie(0,Math.PI*2,48).slice(0,48).map(a=>new T3.Vector3(Math.cos(a)*.1685,Math.sin(a)*.1685,.004)),true); couture(cer,110,m.fil,vo,.0055);
  const rep=new T3.Mesh(new T3.TorusGeometry(.184,.0166,16,8,.085),new T3.MeshStandardMaterial({color:0xe8322a,roughness:.6,envMap:m.E})); rep.scale.z=1.12; rep.rotation.z=Math.PI/2-.0425; vo.add(rep);
  function branche(ang,l0,l1,w0,w1,mt,z){ const o=new T3.Mesh(nappe(serie(0,1,8),t=>{ const l=lerp(l0,l1,t),w=lerp(w0,w1,Math.pow(t,.8)),zz=(z||0)+.012*(1-t); return serie(0,1,12).map(k=>{ const a=k*Math.PI*2; return [l,Math.cos(a)*w/2,zz+Math.sin(a)*.009]; }); }),mt); o.rotation.z=ang; vo.add(o); }
  branche(.02,.05,.174,.074,.036,m.noir); branche(Math.PI-.02,.05,.174,.074,.036,m.noir); branche(-Math.PI/2+.2,.05,.175,.045,.022,m.alu); branche(-Math.PI/2-.2,.05,.175,.045,.022,m.alu);
  const moyeu=new T3.Mesh(arrondi(.142,.118,.044,.045,.014),m.cuir); moyeu.position.set(0,-.004,.010); vo.add(moyeu);
  const an=new T3.Mesh(new T3.TorusGeometry(.0155,.0019,12,40),m.laiton); an.position.set(0,.004,.0335); vo.add(an); const an2=new T3.Mesh(new T3.CircleGeometry(.0135,32),m.laque); an2.position.set(0,.004,.0325); vo.add(an2);
  if(VEHICULES.marques){ an.visible=an2.visible=false; const id=VEHICULES.marqueDe(st.voiture).id,q=new T3.Mesh(new T3.PlaneGeometry(id==='j3ds'?.062:.092,id==='j3ds'?.031:.023),VEHICULES.embleme(id)); q.position.set(0,.004,.0345); vo.add(q); }
  [-1,1].forEach(k=>{ const p=new T3.Mesh(arrondi(.058,.048,.012,.010,.003),m.laque); p.position.set(k*.112,.002,.016); vo.add(p); });
  const fut=new T3.Mesh(arrondi(.115,.095,.20,.035,.012),m.noir); fut.position.set(0,-.012,-.115); col.add(fut);
  // commodos
  [-1,1].forEach(k=>{ const g=new T3.Group(); g.position.set(k*.05,.022,-.062); g.rotation.z=k*-.0+(k<0?Math.PI:0); col.add(g); const b=new T3.Mesh(new T3.CylinderGeometry(.0072,.0092,.115,16),m.noir); b.rotation.z=-Math.PI/2; b.position.x=.065; g.add(b); const e=new T3.Mesh(new T3.CylinderGeometry(.0105,.0095,.034,20),m.noir); e.rotation.z=-Math.PI/2; e.position.x=.135; g.add(e); const r=new T3.Mesh(new T3.CylinderGeometry(.0108,.0108,.003,20),m.laiton); r.rotation.z=-Math.PI/2; r.position.x=.118; g.add(r); if(k<0) st.commodo=g; else st.commodoD=g; });

  // Console centrale
  const nC=G.children.length;
  add(nappe(serie(-.135,.135,10),x=>lisse([[.70,-.735],[.665,-.66],[.625,-.50],[.60,-.30],[.60,.02],[.60,.42]],20).map(p=>[x,p[0]-.02*Math.pow(Math.abs(x)/.135,4),p[1]])),m.tole);
  [-1,1].forEach(k=>add(nappe(serie(0,1,3),t=>lisse([[.70,-.735],[.665,-.66],[.625,-.50],[.60,-.30],[.60,.02],[.60,.42]],20).map(p=>[k*(.135+t*.012),p[0]-.02-t*.45,p[1]])),m.cuir)); st.console=G.children.slice(nC);
  const oAcc=add(arrondi(.19,.055,.34,.024,.01),m.cuirB,0,.615,.17);
  const mol=add(new T3.CylinderGeometry(.031,.033,.026,40),m.laque,-.035,.638,-.36,.08,0,0); const ml=new T3.Mesh(new T3.TorusGeometry(.0315,.0021,10,48),m.laiton); ml.rotation.x=Math.PI/2; ml.position.y=.012; mol.add(ml);
  const eti=toile(256,64,(g,w,h)=>{ g.fillStyle='#0a0b0d'; g.fillRect(0,0,w,h); g.font='600 40px '+COND; g.textAlign='center'; g.textBaseline='middle'; const P=COMMANDES.positions(st.voiture); P.forEach((c,i)=>{ g.fillStyle='#f1ece2'; g.fillText(c,256*(i+.5)/P.length,34); }); });
  const pe=add(new T3.PlaneGeometry(.10,.025),new T3.MeshBasicMaterial({map:texture(eti)}),-.035,.634,-.425,-1.35,0,0); pe.material.map.repeat.set(1,1); st.molette=[mol,pe];
  [0,1].forEach(i=>{ const p=add(new T3.CylinderGeometry(.037,.034,.05,40,1,true),m.noir,.055,.60,-.40+i*.10); const r=new T3.Mesh(new T3.TorusGeometry(.0375,.0022,10,48),m.laiton); r.rotation.x=Math.PI/2; r.position.y=.0252; p.add(r); const f=new T3.Mesh(new T3.CircleGeometry(.036,32),m.noir); f.rotation.x=-Math.PI/2; f.position.y=.014; p.add(f); });

  // Portes, montants, pavillon
  const retros=[];
  [-1,1].forEach(k=>{
    // portes, poignées, vitres : equipements.js
    // montant avant, custode, montant central
    poutre([k*.845,.93,-1.14],[k*.625,1.415,-.23],.052,.075,m.tissu,G);
    poutre([k*.625,1.415,-.25],[k*.60,1.44,1.0],.06,.05,m.tissu,G); st.montantsAr=(st.montantsAr||[]).concat(poutre([k*.60,1.44,.98],[k*.555,1.365,1.62],.06,.05,m.tissu,G),poutre([k*.55,1.375,1.56],[k*.70,.955,2.08],.20,.05,m.tissu,G));
    poutre([k*.83,.93,.36],[k*.615,1.43,.30],.11,.05,m.tissu,G);
    // ceinture
    if(k<0){ const s=add(nappe(serie(0,1,8),t=>[[-.625+t*.05,1.12-t*.62,.27-t*.05],[-.60+t*.05,1.12-t*.62,.235-t*.05]]),m.noir); st.sangleC=s; }
    // rétroviseur extérieur
    const rx=k*1.02, g=new T3.Group(); g.position.set(rx,1.0,-.74); g.rotation.y=k<0?.42:-.62; retros.push([k,g]);
    const cq=new T3.Mesh(new T3.SphereGeometry(1,28,18),m.carros); cq.scale.set(.115,.082,.052); cq.position.z=-.048; g.add(cq);
    const cd=new T3.Mesh(arrondi(.196,.128,.03,.04,.006),m.noir); g.add(cd);
    const mi=new T3.Mesh(arrondi(.178,.110,.004,.034,0),k<0?null:m.alu); mi.position.z=.0155; g.add(mi); if(k<0) st.miroirG=mi; else { mi.material=m.alu; st.miroirD=mi; }
    retros.push([k,poutre([k*.86,.945,-.80],[k*.96,.965,-.76],.05,.03,m.noir,G)]);
  });
  // pavillon et traverse avant
  st.pavillon=add(nappe(serie(-.62,.62,20),x=>[[-.215,.0],[-.20,.018],[0,.03],[.5,.036],[1.0,.03],[1.35,.0],[1.66,-.048]].map(p=>[x,1.425+p[1]*(1.4-Math.pow(Math.abs(x)/.62,2)),p[0]])),m.tissu);
  // rétroviseur intérieur
  const ri=new T3.Group(); ri.position.set(-.085,1.292,-.60); ri.rotation.set(.12,-.50,0,'YXZ'); G.add(ri); const rc=new T3.Mesh(arrondi(.252,.075,.030,.028,.008),m.noir); ri.add(rc); const rf=new T3.Mesh(arrondi(.236,.060,.002,.024,0),null); rf.position.z=.0158; ri.add(rf); st.miroirI=rf;
  poutre([-.07,1.315,-.615],[0,1.43,-.30],.018,.018,m.noir,G);

  // Capot, auvent, essuie-glaces
  const oCapot=add(nappe(serie(-.86,.86,24),x=>lisse([[.93,-1.50],[.955,-1.72],[.935,-2.1],[.88,-2.5],[.76,-2.78]],18).map(p=>[x,p[0]-.075*Math.pow(Math.abs(x)/.86,2.6)+.012*Math.exp(-Math.pow((Math.abs(x)-.5)/.1,2)),p[1]])),m.carros);
  add(nappe(serie(-.88,.88,12),x=>[[.905,-1.52],[.952,-1.47],[.955,-1.42]].map(p=>[x,p[0]-.03*Math.pow(Math.abs(x)/.88,2),p[1]])),m.noir);
  st.essuie=[-.62,.08].map(x=>{ const g=new T3.Group(); g.position.set(x,.968,-1.40); g.rotation.set(1.2,0,0); g.position.z-=.045; G.add(g); const r=new T3.Group(); g.add(r); const b=new T3.Mesh(arrondi(.60,.011,.010,.004,.002),m.noir); b.position.x=.31; r.add(b); return r; });

  // Sièges
  const siege=(x,z)=>{ z=z||0; add(arrondi(.50,.14,.37,.06,.04),m.cuirB,x,.50,.205+z,.08,0,0); add(arrondi(.50,.62,.14,.10,.05),m.cuirB,x,.86,.46+z,.22,0,0); add(arrondi(.27,.17,.09,.06,.03),m.cuirB,x,1.255,.55+z,.15,0,0); [-.06,.06].forEach(k=>add(new T3.CylinderGeometry(.006,.006,.18,10),m.alu,x+k,1.125,.529+z,.15,0,0));
    const co=new T3.CatmullRomCurve3(serie(0,1,8).map(t=>new T3.Vector3(x-.19+t*.38,1.10,.5+z))); couture(co,30,m.fil,G); }; { const n0=G.children.length; siege(.40); st.siegeC=G.children.length; siege(-.37,-.15); st.siegeP=G.children.slice(n0,st.siegeC); st.siegeC=G.children.slice(st.siegeC); }
  // banquette arrière, trois appuie-têtes, ceintures, plage et lunette arrière
  const nB=G.children.length;
  add(arrondi(1.44,.14,.40,.06,.04),m.cuirB,0,.49,1.13,.08,0,0); add(arrondi(1.40,.60,.13,.09,.045),m.cuirB,0,.84,1.38,.24,0,0); [-.24,.24].forEach(x=>couture(new T3.CatmullRomCurve3([[x,.60,1.245],[x,.85,1.306],[x,1.08,1.362]].map(p=>new T3.Vector3(...p))),46,m.fil,G));
  [-.40,0,.40].forEach(x=>{ add(arrondi(x?.25:.22,x?.16:.12,.08,.05,.03),m.cuirB,x,x?1.215:1.18,1.475,.16,0,0); });
  st.sangles={}; [-1,1].forEach(k=>st.sangles[k<0?2:4]=add(nappe(serie(0,1,8),t=>[[k*(.60-t*.12),1.13-t*.56,1.375-t*.17],[k*(.565-t*.12),1.13-t*.56,1.37-t*.17]]),m.noir)); st.banquette=G.children.slice(nB); const nP=G.children.length;
  add(nappe(serie(-.80,.80,16),x=>[[.965,1.47],[.955,1.62],[.945,1.90],[.945,2.10]].map(p=>[x,p[0]-.02*Math.pow(Math.abs(x)/.8,3),p[1]])),m.tissu); add(new T3.PlaneGeometry(1.7,.8),m.noir,0,.56,1.5);
  const oCoffre=add(nappe(serie(-.80,.80,16),x=>lisse([[.955,2.08],[.965,2.2],[.955,2.45],[.92,2.62],[.80,2.68]],12).map(p=>[x,p[0]-.05*Math.pow(Math.abs(x)/.8,2.6),p[1]])),m.carros);
  poutre([-.55,1.385,1.62],[.55,1.385,1.62],.05,.03,m.tissu,G); const feu3=add(arrondi(.22,.022,.02,.006,.002),new T3.MeshBasicMaterial({color:0x4a0d0a}),0,.965,2.02); st.feu3=feu3; st.arriere=G.children.slice(nP);
  // plancher et cloison avant : ferme tout l'habitacle
  add(new T3.PlaneGeometry(1.72,3.2),m.noir,0,.21,.3,-Math.PI/2,0,0); add(arrondi(.20,.05,1.0,.02,.01),m.tissu,0,.215,.95); add(new T3.PlaneGeometry(1.72,.8),m.noir,0,.55,-.97);
  const oPed=[[-.30,.06,.11],[-.455,.085,.075]].map(p=>add(arrondi(p[1],p[2],.012,.01,.003),m.alu,p[0],.27,-.80,-.6,0,0));

  st.tetesR=retros.filter(q=>q[1].isGroup); st.capotM=[oCapot]; EQUIP.construire(st,{sc,G,m,nappe,serie,lisse,fil,couture,arrondi,poutre,add,toile,col,gant:oGant,ecran:e2.g,compteur:e1.g,accoudoir:oAcc,pedales:oPed,capot:[oCapot],coffre:[oCoffre]}); PLACES.amenager(st,{G,m,nappe,serie,arrondi,add,poutre}); TELEPHONE.poser(st,{G,m,arrondi},-.64,.93,-.62,.42); ACCESSOIRES.construire(st,sc); retros.forEach(([k,g])=>st.porteAv[k].add(g));
  st.sc2=sc; st.tex1=e1.t; st.tex2=e2.t;
  // Rétroviseurs : rendus réels, inversés horizontalement comme un miroir
  const inv=(o,w,h)=>{ const p=o.geometry.attributes.position, u=new Float32Array(p.count*2); for(let i=0;i<p.count;i++){ u[i*2]=.5-p.getX(i)/w; u[i*2+1]=.5+p.getY(i)/h; } o.geometry.setAttribute('uv',new T3.BufferAttribute(u,2)); };
  const k=st.opts.qualite==='haute'?1.6:st.opts.qualite==='eco'?.6:1;
  st.rt=[[st.miroirI,.236,.060,480,122,20],[st.miroirG,.178,.110,300,186,26],[st.miroirD,.178,.110,300,186,26]].map(a=>{ inv(a[0],a[1],a[2]); const r=new T3.WebGLRenderTarget(a[3]*k|0,a[4]*k|0,{minFilter:T3.LinearFilter}); a[0].material=new T3.MeshBasicMaterial({map:r.texture}); const c=new T3.PerspectiveCamera(a[5],a[1]/a[2],.5,320); return {r,c}; });
}

H.enrobe=function(st){
  const m=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide});
  m.onBeforeCompile=s=>{ s.vertexShader='varying vec3 vMo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMo=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vMo;\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float dv=length(vMo-cameraPosition); float gr=hh(floor(vMo.xz*34.))*.6+hh(floor(vMo.xz*9.))*.4; diffuseColor.rgb*=1.+(gr-.5)*.34*clamp(1.-dv/38.,0.,1.); '); };
  return m;
};

/* ---------- Instruments (toiles) ---------- */
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function limite(g,x,y,r,v){ g.beginPath(); g.arc(x,y,r,0,7); g.fillStyle='#fff'; g.fill(); g.lineWidth=r*.2; g.strokeStyle='#d2232a'; g.beginPath(); g.arc(x,y,r*.88,0,7); g.stroke(); g.fillStyle='#111'; g.textAlign='center'; g.textBaseline='middle'; g.font='700 '+r*(v>99?.86:1.08)+'px '+COND; g.fillText(v,x,y+r*.05); g.textBaseline='alphabetic'; }
function heure(st){ const t=(st.opts.clockStart||14.5)+st.t/3600; const h=Math.floor(t)%24,m=Math.floor(t%1*60); return (h<10?'0':'')+h+':'+(m<10?'0':'')+m; }
function vitesse(st){ return Math.round(Math.abs(st.car.v)*3.6); }
function brut(v){ return v>=900?'libre':v+' km/h'; }
function lim(st){ return st.limit||st.T.LIM[st.api.idx(st.T,st.car.s)]; }
const TEM={ // témoins dessinés d'après les symboles usuels (à contrôler sur la norme ISO 2575 avant validation)
  croisement(g){ g.beginPath(); g.arc(4,0,11,-Math.PI/2,Math.PI/2); g.closePath(); g.stroke(); for(let i=-1;i<=1;i++){ g.beginPath(); g.moveTo(-1,i*8-1); g.lineTo(-15,i*8+4); g.stroke(); } },
  ceinture(g){ g.beginPath(); g.arc(0,-11,4.5,0,7); g.fill(); g.beginPath(); g.moveTo(-9,13); g.lineTo(-9,2); g.quadraticCurveTo(-8,-4,0,-4); g.quadraticCurveTo(8,-4,9,2); g.lineTo(9,13); g.stroke(); g.beginPath(); g.moveTo(-8,-4); g.lineTo(8,12); g.stroke(); },
  parking(g){ g.beginPath(); g.arc(0,0,10,0,7); g.stroke(); g.beginPath(); g.arc(0,0,15,2.4,3.9); g.stroke(); g.beginPath(); g.arc(0,0,15,-.75,.75); g.stroke(); g.font='700 15px '+COND; g.textAlign='center'; g.textBaseline='middle'; g.fillText('P',0,1); g.textBaseline='alphabetic'; }
};
function temoin(g,n,x,y,on,c,k){ g.save(); g.translate(x,y); g.scale(k||1.5,k||1.5); g.lineWidth=2.4; g.lineCap='round'; g.strokeStyle=g.fillStyle=on?c:'#24272b'; if(on){ g.shadowColor=c; g.shadowBlur=10; } TEM[n](g); g.restore(); }
function fleche(g,x,y,d,on){ g.save(); if(on){ g.shadowColor='#3ddc84'; g.shadowBlur=18; } g.fillStyle=on?'#3ddc84':'#1d2422'; g.beginPath(); g.moveTo(x+d*30,y); g.lineTo(x,y-24); g.lineTo(x,y-11); g.lineTo(x-d*26,y-11); g.lineTo(x-d*26,y+11); g.lineTo(x,y+11); g.lineTo(x,y+24); g.closePath(); g.fill(); g.restore(); }
function instruments(st){
  const g=st.cvI.getContext('2d'),W=1140,Hh=428,c=st.car,v=vitesse(st),L=lim(st),ex=v>L;
  const f=g.createLinearGradient(0,0,0,Hh); f.addColorStop(0,'#0b0d10'); f.addColorStop(1,'#050607'); g.fillStyle=f; g.fillRect(0,0,W,Hh);
  g.textAlign='center';
  // cadran de vitesse
  const X=570,Y=232,R=176,a0=Math.PI*.80,a1=Math.PI*2.20,cad=st.voiture.cad,pas=cad/18,libre=L>=900,A=k=>a0+(a1-a0)*clamp(k/cad,0,1);
  g.lineCap='butt'; g.lineWidth=20; g.strokeStyle='#15191d'; g.beginPath(); g.arc(X,Y,R,a0,a1); g.stroke();
  const gr=g.createLinearGradient(X-R,0,X+R,0); gr.addColorStop(0,ex?'#ff8a2a':'#2f8fa6'); gr.addColorStop(1,ex?'#ff5a50':'#8be6f7'); g.strokeStyle=gr; g.beginPath(); g.arc(X,Y,R,a0,Math.max(a0+.002,A(v))); g.stroke();
  for(let k=0;k<=cad;k+=pas){ const a=A(k),gd=k%(2*pas)===0; g.strokeStyle=gd?'#c8a45a':'#5c5444'; g.lineWidth=gd?4:2; g.beginPath(); g.moveTo(X+Math.cos(a)*(R-14),Y+Math.sin(a)*(R-14)); g.lineTo(X+Math.cos(a)*(R-(gd?30:23)),Y+Math.sin(a)*(R-(gd?30:23))); g.stroke(); if(gd){ g.fillStyle='#a39a8a'; g.font='600 21px '+COND; g.fillText(k,X+Math.cos(a)*(R-47),Y+Math.sin(a)*(R-47)+7); } }
  const al=A(L); if(!libre){ g.strokeStyle='#ff5a50'; g.lineWidth=7; g.beginPath(); g.moveTo(X+Math.cos(al)*(R-12),Y+Math.sin(al)*(R-12)); g.lineTo(X+Math.cos(al)*(R+15),Y+Math.sin(al)*(R+15)); g.stroke(); }
  g.fillStyle=ex?'#ff8a2a':'#f1ece2'; g.font='600 116px '+MONO; g.fillText(v,X,Y+38); g.fillStyle='#a39a8a'; g.font='600 26px '+COND; g.fillText('KM/H',X,Y+72);
  // rapport
  COMMANDES.positions(st.voiture).forEach((q,i,P)=>{ const on=COMMANDES.position(st)===q; g.fillStyle=on?'#ffc4bd':'#4a4e54'; g.font='700 '+(on?44:32)+'px '+COND; g.fillText(q,X+(i-(P.length-1)/2)*(P.length>6?31:46),Y+142); }); { const l=PALETTES.lettre(st,c.gear); if(l!==c.gear){ g.fillStyle='#5fd0e6'; g.font='700 34px '+COND; g.fillText(l,X,Y+178); } }
  const ai=AIDES.etat(st); if(ai.mode){ const aa=A(ai.v),x=k=>X+Math.cos(aa)*k,y=k=>Y+Math.sin(aa)*k; g.strokeStyle='#3ddc84'; g.lineWidth=7; g.beginPath(); g.moveTo(x(R+13),y(R+13)); g.lineTo(x(R+26),y(R+26)); g.stroke(); g.fillStyle='#3ddc84'; g.font='700 25px '+COND; g.fillText((ai.mode==='lim'?'LIMITEUR ':'RÉGULATEUR ')+ai.v,X,Y-64); }
  // gauche : limite en vigueur
  if(libre){ g.fillStyle='#ffb300'; g.font='600 34px '+COND; g.fillText('CIRCUIT FERMÉ',170,168); g.fillStyle='#a39a8a'; g.font='600 25px '+COND; g.fillText('SANS LIMITATION',170,206); if(c.rapport) g.fillText('RAPPORT '+c.rapport,170,262); } else { limite(g,170,178,66,L); g.fillStyle='#a39a8a'; g.font='600 25px '+COND; g.fillText('LIMITE EN VIGUEUR',170,284); }
  g.fillStyle='#5fd0e6'; g.font='600 34px '+MONO; g.fillText(heure(st),110,352); g.fillStyle='#f1ece2'; g.fillText((st.opts.temp!=null?st.opts.temp:st.night?8:14)+' °C',238,352);
  // droite : puissance et énergie
  const px=965,py=222,pr=104,b0=Math.PI*.78,b1=Math.PI*2.22,z=b0+(b1-b0)*.28,pw=c.gear==='P'?0:c.ePower;
  g.lineWidth=16; g.strokeStyle='#15191d'; g.beginPath(); g.arc(px,py,pr,b0,b1); g.stroke();
  g.strokeStyle=pw<0?'#3ddc84':pw>45?'#ff8a2a':'#5fd0e6'; g.beginPath(); if(pw<0) g.arc(px,py,pr,z-(z-b0)*clamp(-pw/30,0,1),z); else g.arc(px,py,pr,z,z+(b1-z)*clamp(pw*1000/st.voiture.P,.004,1)); g.stroke();
  g.strokeStyle='#c8a45a'; g.lineWidth=4; g.beginPath(); g.moveTo(px+Math.cos(z)*(pr-15),py+Math.sin(z)*(pr-15)); g.lineTo(px+Math.cos(z)*(pr+13),py+Math.sin(z)*(pr+13)); g.stroke();
  g.fillStyle='#f1ece2'; g.font='600 46px '+MONO; g.fillText(Math.round(pw),px,py+12); g.fillStyle='#a39a8a'; g.font='600 22px '+COND; g.fillText('KW',px,py+40); g.fillStyle=pw<0?'#3ddc84':'#a39a8a'; g.fillText(pw<-.5?'RÉCUPÉRATION':'PUISSANCE',px,py+88);
  const th=st.voiture.type==='thermique',en=AIDES.energie(st),so=en[1]; g.fillStyle='#15191d'; rr(g,px-92,346,184,18,6); g.fill(); g.fillStyle=so<15?'#ff8a2a':'#3ddc84'; rr(g,px-92,346,Math.max(12,184*so/100),18,6); g.fill(); g.fillStyle='#a39a8a'; g.font='600 23px '+COND; g.fillText((th?en[0].toUpperCase()+' ':'BATTERIE ')+so+' %',px,394);
  // témoins
  const cl=Math.floor(st.t*2.6)%2===0; fleche(g,330,50,-1,(c.blinkState==='L'||c.blinkState==='W')&&cl); fleche(g,810,50,1,(c.blinkState==='R'||c.blinkState==='W')&&cl);
  temoin(g,'ceinture',68,48,!st.ceinture,'#ff5a50'); temoin(g,'parking',148,48,c.park,'#ff5a50'); temoin(g,'croisement',1000,48,c.lights,'#3ddc84');
  g.fillStyle='#a39a8a'; g.font='600 23px '+COND; g.textAlign='left'; g.fillText(COMMANDES.info(st),60,400,190); g.textAlign='center';
}
H.prochaine=st=>prochaine(st);
H.meteo=st=>{ const p=st.weather==='pluie'; if(st.lumHab&&!st.night){ st.lumHab[0].intensity=p?.55:.7; st.lumHab[1].intensity=p?.3:1.05; } if(st.gouttes) st.gouttes.visible=p; };
function prochaine(st){ // prochain point à surveiller sur l'itinéraire
  const T=st.T,s=st.car.s,o=[]; T.inters.forEach(i=>{ const d=i.s-8.5-s; if(d>0&&d<260) o.push({d,t:i.kind==='feu'?'Feu tricolore':i.kind==='stop'?'Stop':i.kind==='cedez'?'Cédez le passage':i.kind==='pd'?'Priorité à droite':'Intersection, je suis prioritaire',k:i.kind,i}); });
  T.cws.forEach(c=>{ const d=c.s-s-3; if(d>0&&d<160&&!c.inter) o.push({d,t:'Passage piéton',k:'pieton'}); }); return o.sort((a,b)=>a.d-b.d); }
function gps(st){
  const compact=st.vue.mode==='2d',W=compact&&!st.portrait?690:1048,Hh=compact?(st.portrait?400:430):656; if(st.cvG.height!==Hh||st.cvG.width!==W){ st.cvG.width=W; st.cvG.height=Hh; } const g=st.cvG.getContext('2d'),T=st.T,c=st.car,p=GEO.position(st),phi=p.angle; // position réelle du véhicule, écart latéral compris
  g.fillStyle='#0c1116'; g.fillRect(0,0,W,Hh); const mw=compact?W:690; g.save(); g.beginPath(); g.rect(0,0,mw,Hh); g.clip();
  const sc=1.9,cx=mw/2,cy=(Hh-(compact?0:78))*.80,fx=Math.sin(phi),fz=Math.cos(phi); const tf=(x,z)=>{ const dx=x-p.x,dz=z-p.z,l=dx*fx+dz*fz,r=-dx*fz+dz*fx; const k=1/(1+Math.max(-60,l)*.0016); return [cx+r*sc*k,cy-l*sc*k*.82]; };
  g.fillStyle='#10171d'; g.fillRect(0,0,mw,Hh); g.lineCap='round'; g.lineJoin='round';
  const voie=(a,b)=>{ g.beginPath(); g.moveTo(a[0],a[1]); g.lineTo(b[0],b[1]); g.stroke(); };
  if(T.reseau) DECOR.carte(g,T.reseau,p.x,p.z,620,tf,24); else T.inters.forEach(i=>{ if(Math.abs(i.s-c.s)>420) return; const q=st.api.pose(T,i.s); i.sides.forEach(sd=>{ g.strokeStyle='#2a343d'; g.lineWidth=20; voie(tf(q.x,q.z),tf(q.x-Math.cos(q.th)*sd*170,q.z+Math.sin(q.th)*sd*170)); }); });
  const trace=(a,b,col,w)=>{ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); let k=0; for(let s=Math.max(0,a);s<Math.min(T.N-2,b);s+=5){ const q=tf(T.X[s|0],T.Z[s|0]); k++?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]); } g.stroke(); };
  const iti=T.reseau?st.iti:null,fin=iti&&iti.s!=null?iti.s:st.endS,mv=iti?ITI.suivante(st):null; // arrivée : fin du parcours, ou adresse choisie dans le monde réel
  trace(c.s-140,c.s+520,'#36424c',32); trace(c.s,Math.min(fin,c.s+520),'#17596a',24); trace(c.s,Math.min(fin,c.s+520),'#5fd0e6',14);
  prochaine(st).slice(0,4).forEach(o=>{ const q=tf(T.X[(c.s+o.d)|0],T.Z[(c.s+o.d)|0]); let col=o.k==='stop'?'#ff5a50':o.k==='pieton'?'#f1ece2':'#ff8a2a'; if(o.k==='feu'){ const L=st.api.lightState(o.i,st.t); col=L==='G'?'#3ddc84':L==='Y'?'#ffb300':'#ff5a50'; } g.fillStyle='#0c1116'; g.beginPath(); g.arc(q[0],q[1],15,0,7); g.fill(); g.fillStyle=col; g.beginPath(); g.arc(q[0],q[1],10,0,7); g.fill(); });
  const pt=HALTES.point(st); if(pt!=null&&pt<T.N){ const q=tf(T.X[pt|0],T.Z[pt|0]); g.fillStyle='#3ddc84'; g.beginPath(); g.arc(q[0],q[1],17,0,7); g.fill(); g.fillStyle='#0c1116'; g.beginPath(); g.arc(q[0],q[1],7,0,7); g.fill(); }
  if(fin-c.s<430){ const q=tf(T.X[fin|0],T.Z[fin|0]); g.fillStyle='#e8322a'; g.beginPath(); g.arc(q[0],q[1]-20,17,Math.PI*.85,Math.PI*2.15); g.lineTo(q[0],q[1]+10); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(q[0],q[1]-20,6,0,7); g.fill(); }
  g.fillStyle='#e8322a'; g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.moveTo(cx,cy-28); g.lineTo(cx+20,cy+20); g.lineTo(cx,cy+10); g.lineTo(cx-20,cy+20); g.closePath(); g.fill(); g.stroke();
  g.restore();
  const reste=p.reste, nx=prochaine(st)[0], dm=d=>d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m';
  g.fillStyle='rgba(8,10,12,.93)'; g.fillRect(0,0,mw,104); g.textAlign='left'; g.fillStyle='#5fd0e6'; g.font='600 50px '+MONO; const d0=mv?mv.d==null?'…':dm(mv.d):T.reseau&&!nx?'↑':dm(nx&&(pt==null||nx.d<p.jusque)?nx.d:p.jusque); g.fillText(d0,26,68); const dw=g.measureText(d0).width; g.fillStyle='#f1ece2'; g.font='600 36px '+COND; g.fillText(mv?mv.t:nx&&(pt==null||nx.d<p.jusque)?nx.t:pt!=null?HALTES.titre(st):T.reseau?'Conduite libre':AIDES.avecClient(st)?'Point de dépose':'Fin du parcours',50+dw,66,mw-dw-70);
  if(!p.surRoute){ g.fillStyle='#3a1512'; g.fillRect(0,0,mw,104); g.fillStyle='#ffc4bd'; g.font='600 38px '+COND; g.fillText('Hors de la route : revenez à '+p.cote,26,66,mw-50); }
  g.fillStyle='rgba(8,10,12,.88)'; g.fillRect(0,104,mw,46); g.fillStyle=p.fictive?'#ffb300':'#3ddc84'; g.font='600 25px '+COND; g.fillText(p.fictive?'Carte fictive · '+p.lieu:p.lieu+' · '+p.geo.lat.toFixed(5)+', '+p.geo.lon.toFixed(5)+' · © OpenStreetMap',22,136,mw-40);
  if(compact) return;
  // application chauffeur (fictive)
  const x=mw; g.fillStyle='#14171a'; g.fillRect(x,0,W-x,Hh); g.fillStyle='#c8a45a'; g.fillRect(x,0,3,Hh); g.fillStyle='#e8322a'; g.font='600 24px '+COND; g.fillText(st.prise!=null?'A P P R O C H E':'C O U R S E   E N   C O U R S',x+28,50); g.fillStyle='#f1ece2'; g.font='600 44px '+COND; g.fillText(st.opts.clientName||'Mme Laurent',x+28,104,W-x-48);
  const li=(y,a,b,col)=>{ g.fillStyle='#a39a8a'; g.font='600 23px '+COND; g.fillText(a,x+28,y); g.fillStyle=col||'#f1ece2'; g.font='600 33px '+(b.length>14?COND:MONO); g.fillText(b,x+28,y+38,W-x-48); };
  li(160,'DÉPART',st.opts.depart||'Gare centrale'); li(252,'ARRIVÉE',iti&&!iti.o.engin?iti.but.nom:st.opts.arrivee||'Hôtel du Parc'); li(344,iti?(st.prise!=null?'JUSQU’AU CLIENT':'RESTE'):T.reseau?'CARTE CHARGÉE':st.prise!=null?'JUSQU’AU CLIENT':st.halte?'JUSQU’À L’ARRÊT':'RESTE',iti?(ITI.reste(st)==null?'…':dm(p.jusque)+' · '+ITI.duree(st)):T.reseau?RESEAU.rayon(T.reseau):dm(p.jusque),'#5fd0e6'); if(st.opts.clientName==='Sans client') return; if(st.opts.bagages) li(436,'BAGAGES',st.opts.bagages);
  g.fillStyle='#0b2130'; rr(g,x+22,488,W-x-44,80,10); g.fill(); g.fillStyle='#8be6f7'; g.font='600 25px '+COND; g.fillText('Réservation préalable',x+40,521); g.fillText('enregistrée',x+40,552);
}

/* ---------- Interface ---------- */
const ETAPES=[
  {t:'Accueillir la cliente',p:3,c:'Laissez-la monter côté trottoir et boucler sa ceinture.',e:'On ne démarre qu’une fois tout le monde assis, attaché et les portes fermées.',b:'Passer',a:st=>MONTEE.passer(st),ok:st=>!MONTEE.enMontee(st)},
  {t:'S’attacher',p:3,c:'Attachez votre ceinture.',e:'Conducteur et passagers la portent, en ville aussi.',b:'Attacher la ceinture',a:st=>{ st.ceinture=true; },ok:st=>st.ceinture},
  {t:'Annoncer le départ',p:4,c:'Mettez le clignotant gauche (touche A).',e:'Quitter le bord de la chaussée est un changement de direction : on le signale avant de bouger.',ok:st=>st.car.blinkState==='L'},
  {t:'Démarrer en douceur',p:4,c:'Passez sur D, puis accélérez jusqu’à 20 km/h.',e:'Un départ progressif évite de bousculer le client et ménage la batterie.',ok:st=>st.car.gear==='D'&&vitesse(st)>=20},
  {t:'Tenir l’allure',p:4,c:'Roulez 10 secondes sans dépasser la limite.',e:'La limite en vigueur est à gauche du compteur ; le repère rouge du cadran la rappelle.',ok:(st,dt)=>{ const v=vitesse(st); st._al=v>=20&&v<=lim(st)?(st._al||0)+dt:0; return st._al>10; }},
  {t:'Déposer le client',p:5,c:'Rejoignez l’Hôtel du Parc et arrêtez-vous à droite.',e:'Freinez tôt et relâchez la pédale juste avant l’arrêt : la voiture ne pique pas du nez.',ok:st=>st.arrivalZone&&Math.abs(st.car.v)<.4}
];
const IC={retour:'<path d="M19 12H5M11 6l-6 6 6 6"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',etapes:'<circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M6 7.2V13a3 3 0 0 0 3 3h6a3 3 0 0 1 3 .8"/>',meteo:'<path d="M7 15a4 4 0 1 1 .8-7.9A5 5 0 0 1 17.4 9 3 3 0 0 1 17 15z"/><path d="M8 18.5l-1 2M12.5 18.5l-1 2M17 18.5l-1 2"/>',volant:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.3 10.5h6.4M14.3 10.5h6.4M12 14.4V21"/>',plus:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',warn:'<path d="M12 4L2.8 20h18.4z"/><path d="M12 10v4.5M12 17.4v.1"/>',L:'<path d="M14 5L5 12l9 7v-4h6V9h-6z" fill="currentColor"/>',R:'<path d="M10 5l9 7-9 7v-4H4V9h6z" fill="currentColor"/>',klaxon:'<path d="M4 10v4h3l8 5V5l-8 5zM18.5 9a4.5 4.5 0 0 1 0 6"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
H.controles=function(st){
  const r=st.root, guide=st.opts.mode2==='guide', E=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; r.appendChild(e); return e; };
  st.cvI=toile(1140,428,()=>{}); st.cvG=toile(1048,656,()=>{}); st.ceinture=!guide; st.vue={y:0,p:0,mode:st.opts.vue||'3d'}; st.siege=0; st.etape=0; st._n=0;
  const zone=E('div','p-regard'); zone.setAttribute('aria-hidden','true');
  const bd=E('div','p-bandeau vis',`<dl><div><dt>Véhicule</dt><dd title="${VEHICULES.nom(st.voiture)}">${VEHICULES.marques?VEHICULES.marqueDe(st.voiture).n:VEHICULES.court(st.voiture)}</dd></div><div><dt>Heure</dt><dd data-h>--:--</dd></div><div><dt>Destination</dt><dd class="dest">${st.opts.arrivee||'Hôtel du Parc'}</dd></div><div><dt>Vitesse</dt><dd data-v>0 km/h</dd></div><div><dt>Limite</dt><dd data-l>50 km/h</dd></div><div><dt>Reste</dt><dd data-r>–</dd></div></dl>`);
  const chr=st.opts.fantaisie?E('div','p-chrono',st.portrait||innerHeight>innerWidth?'<b>Fantaisie</b> <span></span>':'<b>Simulation fantaisiste</b> <span></span>'):null;
  const course=AIDES.avecClient(st), essai=AIDES.entrainement(st);
  const rail=course?E('div','p-rail','<p><span></span><b></b></p><div role="img">'+'<i></i>'.repeat(6)+'</div>'):null;
  const met=essai?E('button','p-met',ic('meteo')+'<span>Météo · incidents</span>'):null; if(met){ met.type='button'; met.setAttribute('aria-expanded','false'); }
  const sv=E('section','p-surv',`<h3>À surveiller</h3><ul></ul><p class="arr"></p>`), msg=E('div','p-msg'); msg.setAttribute('role','status'); sv.setAttribute('aria-label','À surveiller');
  const mb=guide||!AIDES.avecClient(st)?null:E('div','p-bord','<span role="status"></span><button type="button">Passer</button>'); if(mb){ mb.hidden=true; mb.lastChild.onclick=()=>MONTEE.passer(st); }
  const con=E('section','p-cons'); con.hidden=!guide;
  const retro=E('div','p-retro','<canvas width="8" height="2" role="img" aria-label="Rétroviseur intérieur"></canvas>'); st.retro2=retro.firstChild;
  const dock=E('div','p-dock'); dock.append(st.cvI,st.cvG); const ecr=document.createElement('div'); ecr.className='p-ecran'; ecr.innerHTML='<div role="tablist" aria-label="Écran central"><button type="button" role="tab" data-o="course" aria-selected="true">Course</button><button type="button" role="tab" data-o="vehicule" aria-selected="false">Véhicule</button></div><dl></dl>'; dock.append(ecr); st.onglet='course';
  ecr.firstChild.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; st.onglet=b.dataset.o; ecr.querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-selected',x===b)); dessEcran(); }; st.cvI.setAttribute('role','img'); st.cvI.setAttribute('aria-label','Instruments : vitesse, limite, puissance, témoins'); st.cvG.setAttribute('role','img'); st.cvG.setAttribute('aria-label','Navigation et course en cours');
  const vol=E('div','p-volant','<i aria-hidden="true">'+ic('volant')+'</i><span>Direction</span>'); vol.setAttribute('role','slider'); vol.setAttribute('aria-label','Direction : glissez à gauche ou à droite'); vol.setAttribute('aria-valuemin','-100'); vol.setAttribute('aria-valuemax','100'); vol.setAttribute('aria-valuenow','0');
  const pd=E('div','p-pedales',(MANUELLE.oui(st)?'<button type="button" class="ped em">Embr.</button>':'')+'<button type="button" class="ped fr">Frein</button><button type="button" class="ped ac">Accél.</button>');
  // téléphone : clignotants, klaxon et sélecteur de part et d'autre du volant ; ailleurs, ils sont dans la barre
  const bv=MANUELLE.oui(st),nomR=bv?'Rapport supérieur':'Sélecteur de marche',moins=bv?'<button type="button" data-a="moinsR" class="dbl" aria-label="Rapport inférieur">−</button>':'';
  const cmd=E('div','p-cmd',`<button type="button" data-a="klaxon" aria-label="Klaxon">${ic('klaxon')}</button><button type="button" data-a="L" aria-label="Clignotant gauche">${ic('L')}</button>${moins}<button type="button" data-a="rapport" aria-label="${nomR}">P</button><button type="button" data-a="R" aria-label="Clignotant droit">${ic('R')}</button>`);
  const bar=E('div','p-barre vis',`<button type="button" data-a="retour" class="vert un">${ic('retour')}Retour</button><button type="button" data-a="menu" class="un" aria-expanded="false">${ic('menu')}Menu</button><button type="button" data-a="etapes" class="un" aria-expanded="false">${ic('etapes')}Étapes</button><button type="button" data-a="siege" aria-expanded="false">Places</button><button type="button" data-a="equip" aria-expanded="false">Équipements</button><button type="button" data-a="tel" aria-expanded="false">Téléphone</button><span class="sep"></span><span class="p-aide" role="group" aria-label="Vitesse assistée"><button type="button" data-a="moins" aria-label="Baisser la consigne de 5 km/h" hidden>−</button><button type="button" data-a="lim" aria-pressed="false">Limiteur</button><button type="button" data-a="reg" aria-pressed="false">Régulateur</button><button type="button" data-a="mieux" aria-label="Augmenter la consigne de 5 km/h" hidden>+</button></span><span class="sep"></span><button type="button" data-a="L" class="dbl" aria-label="Clignotant gauche">${ic('L')}</button><button type="button" data-a="W" aria-label="Feux de détresse">${ic('warn')}</button><button type="button" data-a="R" class="dbl" aria-label="Clignotant droit">${ic('R')}</button><button type="button" data-a="feux">Feux</button><button type="button" data-a="klaxon" class="dbl">Klaxon</button>${moins}<button type="button" data-a="rapport" class="dbl" aria-label="${nomR}">P</button>${essai?'<button type="button" data-a="meteo" aria-expanded="false">Météo · incidents</button>':''}<button type="button" data-a="vue" class="cy un">${ic('volant')}<span>Vue 2D</span></button><button type="button" data-a="plus" class="un" aria-expanded="false">${ic('plus')}Plus</button>`);
  const menu=E('div','p-panneau vis'); menu.hidden=true; const voile=E('div','p-voile'); voile.hidden=true;
  const $=(s,p)=>(p||r).querySelector(s), B=n=>$(`[data-a="${n}"]`,bar), tous=n=>r.querySelectorAll(`[data-a="${n}"]`), A=st.api;
  st.ctl={dialog:E('div','dialog'),flash:null}; st.ctl.dialog.style.display='none'; st.ctl.dialog.setAttribute('role','dialog'); st.ctl.dialog.setAttribute('aria-label','Échange avec le client'); const sig=E('div','p-sign','<canvas width="256" height="256"></canvas><span></span>'); sig.hidden=true; st.ctl.flash=E('div','p-flash');
  st.ui={
    toast(t,k){ const e=document.createElement('p'),tel=st.portrait; e.className=k; e.textContent=t; msg.prepend(e); while(msg.children.length>(tel?1:2)) msg.lastChild.remove(); setTimeout(()=>e.remove(),tel?3800:5200); },
    maj(){ const c=st.car; if(!c) return; ['L','R','W'].forEach(k=>tous(k).forEach(b=>b.setAttribute('aria-pressed',c.blinkState===k))); B('feux').setAttribute('aria-pressed',!!c.lights); tous('rapport').forEach(b=>{ b.textContent=COMMANDES.position(st); });
      const a=AIDES.etat(st); [['lim','Limiteur'],['reg','Régulateur']].forEach(([k,t])=>{ const on=a.mode===k,b=B(k),x=t+(on?' '+a.v:''); b.setAttribute('aria-pressed',on); if(b.textContent!==x) b.textContent=x; }); B('moins').hidden=B('mieux').hidden=!a.mode; },
    pause(p){ voile.hidden=!p; menu.hidden=!p; B('menu').setAttribute('aria-expanded',p); if(p) dessMenu(); },
    fin(){ clearInterval(st._iv); r.classList.remove('guide','vue2d'); }
  };
  const X=(el,f,t)=>{ const b=document.createElement('button'); b.type='button'; b.className='croix'; b.setAttribute('aria-label',t||'Fermer'); b.textContent='×'; b.onclick=e=>{ e.stopPropagation(); f(); }; el.prepend(b); }; st.croix=X;
  X(sv,()=>sv.classList.add('ferme'));
  function dessMenu(){
    const o=st.opts; menu.innerHTML=`<h2>Menu</h2><button type="button" class="btn" data-m="reprendre">Reprendre</button>
    ${o.relancer?`<fieldset><legend>Conditions (la course repart du début)</legend><label><input type="checkbox" data-c="night" ${o.night?'checked':''}> Nuit</label><label><input type="checkbox" data-c="pluie" ${o.weather==='pluie'?'checked':''}> Pluie</label></fieldset>
    <fieldset><legend>Qualité graphique</legend>${[['eco','Économie'],['standard','Standard'],['haute','Haute']].map(q=>`<label><input type="radio" name="q" value="${q[0]}" ${(o.qualite||'standard')===q[0]?'checked':''}> ${q[1]}</label>`).join('')}</fieldset>
    <button type="button" class="btn ghost" data-m="appliquer">Appliquer et recommencer</button>`:''}
    ${sv.classList.contains('ferme')?'<button type="button" class="btn ghost" data-m="surv">Afficher « À surveiller »</button>':''}<button type="button" class="btn ghost" data-m="incliner">${st.tilt.on?'Arrêter le volant par inclinaison':'Tourner en inclinant le téléphone'}</button>
    <p class="aide">Clavier : ↑ accélérer · ↓ freiner · ← → volant · A et E clignotants · W détresse · L feux · H klaxon · R marche arrière · Échap menu. V change de place · U et O regardent à gauche et à droite · I et K en haut et en bas · X derrière · C devant · F essuie-glaces · G contact · P frein de stationnement · N feux de route · T limiteur · Y régulateur · + et − consigne de vitesse. Touchez un bouton, une poignée ou un levier pour l’utiliser. Faites glisser l’image pour tourner la tête.</p>`;
    menu.onclick=e=>{ const a=e.target.dataset.m; if(!a) return; if(a==='reprendre') basc(); if(a==='surv'){ sv.classList.remove('ferme'); basc(); } if(a==='incliner'){ st.tilt.on?A.disableTilt(st,true):A.enableTilt(st); basc(); }
      if(a==='appliquer'){ const q=menu.querySelector('[name=q]:checked').value; st.opts.relancer({night:$('[data-c=night]',menu).checked,weather:$('[data-c=pluie]',menu).checked?'pluie':'sec',qualite:q,vue:st.vue.mode}); } };
    X(menu,basc); menu.querySelector('.btn').focus();
  }
  const basc=()=>{ st.paused=!st.paused; st.ui.pause(st.paused); };
  // la consigne suit la route quand la voiture roule : passage piéton, feu, stop…
  const consigne=()=>{ const e=ETAPES[st.etape],o=st.etape>3&&st.car&&prochaine(st)[0]; return o&&AIDES.conseil(st,o,o.k==='feu'?A.lightState(o.i,st.t):'')||[MANUELLE.oui(st)?e.c.replace('Passez sur D','Passez la première'):e.c,e.e]; };
  function dessEtape(){ const e=ETAPES[st.etape]; if(!e||con.hidden) return; const q=consigne(); con.innerHTML=`<header><b>Étape ${e.p} sur 6 · ${AIDES.PHASES[e.p-1]}</b></header><p>${q[0]}</p><small>${q[1]}</small><span class="bon" hidden>✓ Vitesse sous la limite</span>${e.b?`<button type="button" class="btn">${e.b}</button>`:''}`; const b=con.querySelector('.btn'); if(b) b.onclick=()=>e.a(st); X(con,()=>{ con.hidden=true; dessListe(); }); con.classList.toggle('mini',!!st.portrait&&Math.abs(st.car?st.car.v:0)>1.5); con._t=performance.now(); } // en roulant sur téléphone, une nouvelle étape reste sur une ligne : elle ne cache pas la route
  // téléphone : la consigne se replie sur une ligne dès que la voiture roule, un appui la rouvre
  con.addEventListener('click',e=>{ if(con.classList.contains('mini')&&!e.target.closest('.croix')){ con.classList.remove('mini'); con._t=performance.now()+3000; } });
  function dessListe(){ B('etapes').setAttribute('aria-expanded',!con.hidden); r.classList.toggle('guide',!con.hidden); }
  function dessEcran(){
    const L=(a,b,c)=>`<div><dt>${a}</dt><dd class="${c||''}">${b}</dd></div>`,o=st.opts,bar1=x=>x.toFixed(1).replace('.',','); let h;
    if(st.onglet==='course') h=`<p>${o.clientName||'Mme Laurent'}</p>`+L('Départ',o.depart||'Gare centrale')+L('Arrivée',st.iti&&!st.iti.o.engin?st.iti.but.nom.replace(/[<>&]/g,''):o.arrivee||'Hôtel du Parc')+(o.bagages?L('Bagages',o.bagages):'')+L('Reste',$('[data-r]',bd).textContent,'cy')+(course?'<p class="fx">Réservation préalable enregistrée</p>':'');
    else { const n=AIDES.energie(st),p=AIDES.pneus(st),a=AIDES.alertes(st); h=`<p>${VEHICULES.nom(st.voiture)}</p>`+L(n[0],n[1]+' %',n[1]<15?'am':'vt')+L('Pneus avant',bar1(p.av)+' · '+bar1(p.av)+' bar')+L('Pneus arrière',bar1(p.ar)+' · '+bar1(p.ar)+' bar')+L('Alertes',a.length?a[0]+(a.length>1?' + '+(a.length-1):''):'Aucune',a.length?'am':'vt')+'<p class="sim">Pneus [SIMULÉ] : la pression à respecter est celle de l’étiquette du véhicule.</p>'; }
    const d=ecr.lastChild; if(d._h!==h){ d._h=h; d.innerHTML=h; }
  }
  dessEtape(); dessListe();
  const pm=essai?E('div','p-places p-meteo vis','<b>Météo</b><div class="pls deux"><button type="button" data-w="sec">Temps sec</button><button type="button" data-w="pluie">Pluie</button></div><b>Incident d’entraînement</b><div class="pls deux"><button type="button" data-i="pieton">Un piéton traverse</button><button type="button" data-i="freinage">La voiture devant freine</button></div><b>Scène de rue</b><div class="pls deux">'+[['vol','Vol de sac'],['accident','Accident']].concat(SCENETTES.LISTE.filter(x=>!x.sensible).map(x=>[x.id,x.nom])).map(x=>`<button type="button" data-z="${x[0]}">${x[1]}</button>`).join('')+'</div><b>Au point de prise en charge</b><div class="pls deux">'+Object.entries(RENCONTRE.NOMS).map(x=>`<button type="button" data-r2="${x[0]}">${x[1]}</button>`).join('')+'</div><b>Changement de course</b><div class="pls deux">'+Object.keys(HALTES.NOMS).map(k=>`<button type="button" data-h2="${k}">${HALTES.NOMS[k]}</button>`).join('')+'</div><b>Gestes du client</b><div class="pls deux">'+Object.entries({...GESTES.NOMS,...GESTES.CHIENS,nettoyer:'Nettoyer la banquette'}).map(x=>`<button type="button" data-g="${x[0]}">${x[1]}</button>`).join('')+'</div><b>Enfant à bord</b><div class="pls deux">'+[['4','Enfant de 4 ans'],['8','Enfant de 8 ans'],['12','Mineur seul'],['siege','Changer de siège'],['detache','Il se détache']].map(x=>`<button type="button" data-e="${x[0]}">${x[1]}</button>`).join('')+'</div><b>Aide hors de la voiture</b><div class="pls deux">'+Object.entries(ACCOMPAGNER.NOMS).map(x=>`<button type="button" data-k2="${x[0]}">${x[1]}</button>`).join('')+'</div><b>Paiement et fin de course</b><div class="pls deux">'+Object.entries(APRES.NOMS).map(x=>`<button type="button" data-f2="${x[0]}">${x[1]}</button>`).join('')+'</div><b>Scènes sensibles</b><small>Jamais tirées au hasard. Conseils de santé et de sécurité pas encore relus par un professionnel.</small><div class="pls deux">'+SCENETTES.LISTE.filter(x=>x.sensible).map(x=>`<button type="button" data-z="${x.id}">${x.nom}</button>`).join('')+'</div><small>Nuit et qualité graphique : dans le menu.</small>'):null;
  const montreMet=o=>{ if(!pm) return; pm.hidden=!o; if(o){ st.montreEq(false); pl.hidden=true; const t=bar.getBoundingClientRect().top,b=r.getBoundingClientRect().bottom; pm.style.bottom=st.portrait?(b-t+8)+'px':''; pm.style.maxHeight=st.portrait?Math.max(220,t-r.getBoundingClientRect().top-64)+'px':''; } [met,B('meteo')].forEach(x=>x.setAttribute('aria-expanded',o)); pm.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w===(st.weather==='pluie'?'pluie':'sec'))); };
  if(pm){ pm.hidden=true; met.onclick=()=>montreMet(pm.hidden); X(pm,()=>montreMet(false)); pm.addEventListener('click',e=>{ const b=e.target.closest('[data-w],[data-i],[data-z],[data-h2],[data-g],[data-e],[data-k2],[data-f2],[data-r2]'); if(!b) return; A.resumeAudio(st); if(b.dataset.w) AIDES.meteo(st,b.dataset.w); else if(b.dataset.h2) HALTES.demander(st,b.dataset.h2); else if(b.dataset.r2) RENCONTRE.demander(st,b.dataset.r2); else if(b.dataset.f2) APRES.demander(st,b.dataset.f2); else if(b.dataset.k2) ACCOMPAGNER.demander(st,b.dataset.k2); else if(b.dataset.e) ENFANTS.demander(st,b.dataset.e); else if(b.dataset.g) GESTES.demander(st,b.dataset.g); else if(b.dataset.z) SCENETTES.demander(st,b.dataset.z); else AIDES.incident(st,b.dataset.i); montreMet(false); }); }
  cmd.onclick=bar.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; const a=b.dataset.a,c=st.car; A.resumeAudio(st);
    if(a==='plus'){ const o=bar.classList.toggle('ouvert'); b.setAttribute('aria-expanded',o); } else if(a==='meteo') montreMet(pm.hidden); else if(a==='lim'||a==='reg'){ AIDES.choisir(st,a); st.ui.maj(); } else if(a==='moins'||a==='mieux'){ AIDES.changer(st,a==='mieux'?5:-5); st.ui.maj(); } else if(a==='retour'){ if(st.opts.retour) st.opts.retour(); else { const avant=st.paused; st.paused=true; window.CONFIRMER('Quitter la conduite ?','La course s’arrête ici.','Quitter',()=>{ st.paused=avant; A.endRun(st,'abandon'); },()=>{ st.paused=avant; }); } } else if(a==='menu') basc(); else if(a==='etapes'){ if(st.etape>=ETAPES.length) st.etape=0; con.hidden=!con.hidden; dessListe(); dessEtape(); }
    else if(a==='tel') st.montreTel(st.pTel.hidden); else if(a==='equip'){ montreMet(false); st.montreEq(eq.hidden); } else if(a==='siege'){ montreMet(false); st.montreEq(false); pl.hidden=!pl.hidden; pl.style.bottom=(r.getBoundingClientRect().bottom-bar.getBoundingClientRect().top+8)+'px'; b.setAttribute('aria-expanded',!pl.hidden); }
    else if(a==='L'||a==='R'||a==='W') A.toggleBlink(st,a); else if(a==='feux') EQUIP.actions.feux(st);
    else if(a==='rapport') EQUIP.actions.selecteur(st); else if(a==='moinsR') MANUELLE.cran(st,-1); else if(a==='vue'){ st.vue.mode=st.vue.mode==='3d'?'2d':'3d'; H.taille(st); } };
  tous('klaxon').forEach(kx=>{ kx.onpointerdown=()=>{ A.resumeAudio(st); A.horn(st,true); }; kx.onpointerup=kx.onpointerleave=()=>A.horn(st,false); });
  // places et direction du regard
  PLACES.placer(st.voiture);
  const pl=E('div','p-places vis',`<b>Je m’assieds à la place</b><div class="pls">${PLACES.liste(st.voiture).map(i=>`<button type="button" data-s="${i}" aria-pressed="${i===0}">${SIEGES[i].n}</button>`).join('')}<button type="button" data-s="5" aria-pressed="false">Dehors</button></div>${Object.keys(VIE.equipage(st,true)).length>1?'<button type="button" class="voirp" data-r="ar" data-c="1">Voir mes passagers</button>':''}<b>Je regarde</b><div class="pls rg"><button type="button" data-r="g">À gauche</button><button type="button" data-r="av">Devant</button><button type="button" data-r="d">À droite</button><button type="button" data-r="h">En haut</button><button type="button" data-r="ar">Derrière</button><button type="button" data-r="b">En bas</button></div>`); pl.hidden=true;
  H.asseoir=(st,i)=>{ ACCOMPAGNER.quitter(st); if(PLACES.replie(st,i)){ A.toast(st,'Ce siège est replié : remettez-le en place avant de vous y asseoir','warn'); return; } if(!PLACES.liste(st.voiture).includes(i)) i=5; /* place absente de ce modèle : la vue de dehors */ st.dehors=i===5; if(i===5){ st.vue.y=0; st.vue.p=0; st.vue.but=null; pl.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===5)); A.toast(st,'Vue de l’extérieur : glissez pour tourner autour, touchez une poignée pour ouvrir','info'); return; } st.siege=i; st.vue.y=0; st.vue.p=0; st.vue.but=null; pl.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===i)); st.cvI&&A.toast(st,i?'Place : '+SIEGES[i].n+'. La voiture garde ses commandes.':'Place du conducteur','info'); };
  const eq=EQUIP.panneau(st,E); st.montreEq=o=>{ eq.hidden=!o; if(o) pl.hidden=true; B('siege').setAttribute('aria-expanded',!pl.hidden); B('equip').setAttribute('aria-expanded',o); eq.style.bottom=(r.getBoundingClientRect().bottom-bar.getBoundingClientRect().top+8)+'px'; eq.style.maxHeight=Math.max(180,bar.getBoundingClientRect().top-r.getBoundingClientRect().top-(st.portrait?120:140))+'px'; EQUIP.maj(st); };
  TELEPHONE.panneau(st,E,X,o=>{ if(o){ montreMet(false); st.montreEq(false); pl.hidden=true; } });
  REGARDS.panneau(st,E,X);
  X(pl,()=>B('siege').click()); X(eq,()=>st.montreEq(false));
  const bulle=E('div','p-bulle'); bulle.hidden=true;
  H.regarder=(st,d)=>{ const v=st.vue; v.t=performance.now()+6000; v.but={g:[1.35,0],d:[-1.35,0],av:[0,0],h:[v.y,.75],b:[v.y,-.7],ar:st.siege?[v.y<0?-Math.PI+.12:Math.PI-.12,-.02]:[-Math.PI+.28,-.13]}[d]; };
  pl.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.s) H.asseoir(st,+b.dataset.s); else { if(b.dataset.c) H.asseoir(st,0); H.regarder(st,b.dataset.r); } };
  H.touche=(st,k)=>{ const m={u:'g',o:'d',i:'h',k:'b',x:'ar',c:'av'}; if(k==='f') EQUIP.actions.essuie(st); else if(k==='g') EQUIP.actions.contact(st); else if(k==='p') EQUIP.actions.frein(st); else if(k==='n') EQUIP.actions.route(st); else if(k==='t'||k==='y'){ AIDES.choisir(st,k==='t'?'lim':'reg'); st.ui.maj(); } else if(k==='+'||k==='-'){ AIDES.changer(st,k==='+'?5:-5); st.ui.maj(); } else if(k==='v') { const L=PLACES.liste(st.voiture).filter(x=>x===st.siege||!PLACES.replie(st,x)).concat(5); H.asseoir(st,st.dehors?0:L[L.indexOf(st.siege)+1]); } else if(m[k]) H.regarder(st,m[k]); };
  // regard : glisser sur l'image
  let g0=null; zone.onpointerleave=()=>{ bulle.hidden=true; };
  zone.onpointerdown=e=>{ bulle.hidden=true; g0={id:e.pointerId,x:e.clientX,y:e.clientY,yy:st.vue.y,pp:st.vue.p,t:e.timeStamp}; zone.setPointerCapture(e.pointerId); };
  zone.onpointermove=e=>{ if(!g0&&e.pointerType==='mouse'&&!(st._vi>performance.now()-90)){ st._vi=performance.now(); const o=EQUIP.viser(st,e.clientX,e.clientY); zone.style.cursor=o?'pointer':''; bulle.hidden=!o; if(o){ bulle.textContent=o.userData.detail?o.userData.detail():o.userData.nom; const b=r.getBoundingClientRect(); bulle.style.left=Math.min(b.width-230,e.clientX-b.left+14)+'px'; bulle.style.top=(e.clientY-b.top+18)+'px'; } } if(!g0||e.pointerId!==g0.id) return; if(!g0.m&&Math.hypot(e.clientX-g0.x,e.clientY-g0.y)<7) return; g0.m=1; const k=1.7/Math.min(st.W,900); st.vue.but=null; st.vue.y=clamp(g0.yy+(e.clientX-g0.x)*k*1.5,-3.05,3.05); st.vue.p=clamp(g0.pp+(e.clientY-g0.y)*k,-.95,1.0); st.vue.t=performance.now(); };
  zone.onpointerup=zone.onpointercancel=e=>{ if(e&&e.type==='pointerup'&&g0&&!g0.m&&e.timeStamp-g0.t<3000){ /* appui sans glisser : sur un téléphone lent, plus d'une demi-seconde peut séparer les deux événements */ const o=EQUIP.viser(st,e.clientX,e.clientY); if(o){ A.resumeAudio(st); o.userData.act(); EQUIP.maj(st); } else if(st.pres) COMMANDES.approcher(st,false); else { const q=REGARDS.viser(st,e.clientX,e.clientY); if(q) REGARDS.choisir(st,q); } } g0=null; st.vue.t=performance.now(); }; st.regard=()=>!!g0;
  // volant tactile
  vol.onpointerdown=e=>{ e.preventDefault(); st.touch.steerId=e.pointerId; st.touch.x0=e.clientX; vol.setPointerCapture(e.pointerId); A.resumeAudio(st); };
  vol.onpointermove=e=>{ if(e.pointerId!==st.touch.steerId) return; st.touch.raw=clamp((e.clientX-st.touch.x0)/Math.max(75,vol.clientWidth*.42),-1,1); st.touch.steer=A.curve(st.touch.raw); };
  vol.onpointerup=vol.onpointercancel=e=>{ if(e.pointerId===st.touch.steerId){ st.touch.steerId=null; st.touch.raw=0; } };
  [['.em','embr'],['.fr','brake'],['.ac','gas']].forEach(k=>{ const b=$(k[0],pd); if(!b) return; const on=e=>{ e.preventDefault(); b.setPointerCapture(e.pointerId); st.touch[k[1]]=true; b.classList.add('on'); A.resumeAudio(st); if(k[1]==='gas'&&MANUELLE.garee(st)) A.toast(st,bv?'Point mort : touchez N, à côté du volant, pour passer la première':'Sélecteur sur P : touchez P, à côté du volant, pour passer sur D','info'); }, off=()=>{ st.touch[k[1]]=false; b.classList.remove('on'); }; b.onpointerdown=on; b.onpointerup=off; b.onpointercancel=off; b.oncontextmenu=e=>e.preventDefault(); });
  let dern=performance.now();
  st._iv=setInterval(()=>{ // affichages : 5 fois par seconde
    if(st.portrait&&!con.hidden&&Math.abs(st.car?st.car.v:0)>1.5&&performance.now()-con._t>3500) con.classList.add('mini');
    { const q=GEO.position(st).lieu,g=st.opts.geo; if(g&&q!==st._lieu){ st._lieu=q; A.toast(st,[q,g.region!==q?g.region:'',g.pays!==q?g.pays:''].filter(Boolean).join(' · '),'info'); } }
    if(mb){ const x=MONTEE.phrase(st); mb.hidden=!x; r.classList.toggle('abord',!!x); if(x&&mb.firstChild.textContent!==x) mb.firstChild.textContent=x; }
    EQUIP.maj(st); const now=performance.now(),dt=st.paused?0:(now-dern)/1000; dern=now; const c=st.car; if(!c||!st.sc2) return; const v=vitesse(st),L=lim(st),iti=st.T.reseau?st.iti:null,mv=iti?ITI.suivante(st):null,re=iti?ITI.reste(st)||0:Math.max(0,st.endS-c.s); { const q=$('.dest',bd),x=iti&&!iti.o.engin?iti.but.nom:st.opts.arrivee||'Hôtel du Parc'; if(q.textContent!==x) q.textContent=x; }
    $('[data-h]',bd).textContent=heure(st); const ev=$('[data-v]',bd); ev.textContent=v+' km/h'; ev.className=v>L?'al':''; $('[data-l]',bd).textContent=brut(L); if(chr){ const m=st.mes||{p:{},max:0},f=(x,n)=>String(x.toFixed(n)).replace('.',','); chr.lastChild.textContent=[100,200,300,400].filter(k=>m.p[k]!=null).slice(st.portrait?-2:0).map(k=>'0–'+k+' : '+f(m.p[k],1)+' s').concat('max '+Math.round(m.max)+' km/h',m.fr?'freinage '+Math.round(m.fr.v)+' à 0 : '+Math.round(m.fr.d)+' m':[]).join(' · '); } $('[data-r]',bd).textContent=iti&&ITI.reste(st)==null?'Calcul…':st.T.reseau&&!iti?'carte '+RESEAU.rayon(st.T.reseau):(re>=1000?(re/1000).toFixed(1).replace('.',',')+' km':Math.round(re/10)*10+' m')+(st.portrait?'':(iti?' · '+ITI.duree(st):' · env. '+Math.max(1,Math.ceil(re/9/60))+' min'));
    const ls=st.lastSign, vis=ls&&st.t-ls.t<(st.portrait?3.5:5); sig.hidden=!vis; if(vis&&sig._i!==ls.t){ sig._i=ls.t; const cg=sig.firstChild.getContext('2d'); cg.clearRect(0,0,256,256); cg.drawImage(ls.img||window.SIGNS.canvas(ls.idx),0,0); sig.lastChild.textContent=(ls.code?ls.code+' · ':'')+ls.name; }
    const esc=x=>x.replace(/[<>&]/g,''),lst=prochaine(st).slice(0,mv?1:2).map(o=>'<b>'+Math.max(10,Math.round(o.d/10)*10)+' m</b> <span>'+o.t+(o.k==='feu'?' : '+({G:'vert',Y:'jaune',Rd:'rouge'})[A.lightState(o.i,st.t)]:'')+'</span>'); if(mv) lst.unshift((mv.d==null?'':'<b>'+TELEPHONE.km(mv.d)+'</b> ')+'<span>'+esc(mv.t)+'</span>'); if(st.halte&&st.halte.etat==='route') lst.unshift('<b>'+TELEPHONE.km(Math.max(0,st.halte.s-c.s))+'</b> <span>'+HALTES.titre(st)+', à droite</span>'); if(v>L) lst.unshift('<b class="al">'+v+' km/h</b> <span>Revenez à '+L+' km/h</span>'); if(!lst.length) lst.push('<span>Rétroviseurs et distance avec le véhicule devant</span>');
    { const ar=$('.arr',sv),x=v>=5?`Pour s’arrêter à ${v} km/h : <b>${Math.round(AIDES.arret(st))} m</b> sur sol ${st.weather==='pluie'?'mouillé':'sec'} <i>[CALCULÉ]</i>`:''; if(ar._h!==x){ ar._h=x; ar.innerHTML=x; ar.hidden=!x; } }
    if(rail){ const p=AIDES.phase(st); if(p!==st._ph){ st._ph=p; rail.querySelector('span').textContent=(p===4?st.opts.clientName+' à bord':st.opts.clientName)+' · '+AIDES.PHASES[p-1]; rail.querySelector('b').textContent=p+' sur 6'; const d=rail.lastChild; d.setAttribute('aria-label','Étape '+p+' sur 6 : '+AIDES.PHASES[p-1]); [...d.children].forEach((x,i)=>{ x.className=i+1<p?'fait':i+1===p?'ici':''; }); } }
    if(!con.hidden&&st.etape>3&&st.etape<ETAPES.length){ const q=consigne(),a=con.querySelector('p'),z=con.querySelector('small'); if(a&&a.textContent!==q[0]){ a.textContent=q[0]; z.textContent=q[1]; } con.querySelector('.bon').hidden=v>L||v<5; }
    if(st.T.reseau) RESEAU.panneau(st,r); if(st.vue.mode==='2d') dessEcran(); st.ui.maj();
    const hb=bar.offsetHeight; if(hb!==st._hb){ st._hb=hb; r.style.setProperty('--hb',hb+'px'); } const h=lst.map(x=>'<li>'+x+'</li>').join(''); if(h!==sv._h){ sv._h=h; $('ul',sv).innerHTML=h; }
    vol.setAttribute('aria-valuenow',Math.round(c.steer*100)); vol.firstChild.style.transform='rotate('+c.steer*110+'deg)';
    if(!con.hidden&&st.etape<ETAPES.length&&ETAPES[st.etape].ok(st,dt)){ A.toast(st,'✓ '+ETAPES[st.etape].t,'ok'); st.etape++; if(st.etape<ETAPES.length) dessEtape(); else { con.hidden=true; dessListe(); } }
  },200);
};
H.taille=function(st){
  const d=st.vue&&st.vue.mode==='2d'; st.root.classList.toggle('vue2d',!!d); const b=st.root.querySelector('[data-a=vue]'); if(b) b.querySelector('span').textContent=d?'Vue 3D':'Vue 2D';
  const p=st.portrait; st.cam.fov=st.temoin?(p?94:66):p?(d?62:71):(d?48:54); st.cam.aspect=st.W/st.H; if(st.monde){ st.cam.near=.25; st.cam.far=st.monde.far; } else st.cam.far=690; /* monde réel : tout le relief construit est visible */ st.cam.updateProjectionMatrix(); const bas=!p&&st.H<480; st.incl=d?(p?-.30:bas?-.12:-.20):(p?-.25:bas?-.245:-.165);
  if(!st.cam2) st.cam2=new T3.PerspectiveCamera(); st.cam2.fov=st.cam.fov; st.cam2.aspect=st.cam.aspect; st.cam2.near=.05; st.cam2.far=8; st.cam2.updateProjectionMatrix();
};
function ciel(st){ // le ciel vient de nature.js ; ici, seulement le sol lointain, de la couleur du pays
  const s=new T3.Mesh(new T3.CircleGeometry(620,40),new T3.MeshLambertMaterial({color:(NATURE.paysages[st.paysage].sol||[])[1]||0x6f726c})); s.rotation.x=-Math.PI/2; st.solLoin=s; st.scene.add(s);
}
H.rendu=function(st,dt,wpos){
  const R=st.renderer,c=st.car,T=st.T;
  if(!st.sc2){ construire(st); ciel(st); H.taille(st); st.ui.maj(); }
  const V=st.vue; if(V.but&&!st.regard()){ const q=Math.min(1,dt*7); V.y+=(V.but[0]-V.y)*q; V.p+=(V.but[1]-V.p)*q; if(Math.abs(V.but[0]-V.y)+Math.abs(V.but[1]-V.p)<.004) V.but=null; }
  else if(!st.siege&&!st.dehors&&!st.regard()&&performance.now()-(V.t||0)>1600&&Math.abs(c.v)>1){ V.y*=1-Math.min(1,dt*3); V.p*=1-Math.min(1,dt*3); }
  const p=st.api.pose(T,c.s),phi=p.th+c.psi,fx=Math.sin(phi),fz=Math.cos(phi),rx=-Math.cos(phi),rz=Math.sin(phi),b=wpos(T,c.s,c.d,0),bob=Math.sin(st.t*14)*c.bump*.02,pente=Math.atan(p.sl);
  const mettre=(cam,x,y,z,ry,rxx)=>{ cam.position.set(b[0]+rx*x-fx*z,b[1]+y+bob,b[2]+rz*x-fz*z); cam.rotation.order='YXZ'; cam.rotation.set(rxx,phi+Math.PI+ry,0); };
  const S0=SIEGES[st.siege],ra=EQUIP.etat(st).siege,O=st.siege?REGARDS.yeux(st,st.siege)||S0:{x:S0.x,y:S0.y+ra.h,z:S0.z+ra.l}, k1=st.siege?.45:1, cy=Math.cos(V.y), arr=st.siege||st.dehors?0:clamp((Math.abs(V.y)-1.7)/.9,0,1),dos=arr*arr*(3-2*arr),penche=dos*(V.y<0?.25:-.06); // le conducteur se retourne : la tête avance et se décale vers le milieu, les dossiers restent là et cachent ce qu'ils cachent en vrai
  const incl=(st.incl*k1)*Math.max(0,cy); let vx=O.x+penche,vy=O.y+dos*.05,vz=O.z-dos*.36,vry=V.y,vrx=incl+V.p;
  const oeil=st.dehors&&REGARDS.camera(st,phi,[b[0],b[1]+bob,b[2]]); if(oeil){ vx=oeil.x; vy=oeil.y; vz=oeil.z; vry=oeil.ry+V.y; vrx=V.p-.04+(oeil.rx||0); }
  else if(st.dehors){ const r=st.portrait?8.6:6.2,el=clamp(.28-V.p,.05,1.2),a=V.y+2.55; vx=Math.sin(a)*Math.cos(el)*r; vz=-.1-Math.cos(a)*Math.cos(el)*r; vy=.75+Math.sin(el)*r; const dx=-vx,dz=-.1-vz; vry=Math.atan2(-dx,-dz); vrx=Math.atan2(.75-vy,Math.hypot(dx,dz)); }
  { const q=st.temoin!=='ar'; if(st._sv!==q){ st._sv=q; st.siegeC.concat(st.siegeP).forEach(m=>{ m.visible=q; }); } } // vue d'observation du ralenti : sans les sièges avant, on voit toute la banquette
  let vrz=0; if(st.temoin&&!st.dehors){ const ar=st.temoin==='ar',L=Object.keys(st.occ||{}).filter(i=>PLACES.avant(i)!==ar),mx=L.reduce((a,i)=>a+SIEGES[i].x,0)/Math.max(1,L.length); vx=ar?-mx*.25:0; vy=ar?1.24:1.16; vz=ar?-.30:-.72; vrx=ar?-.16:-.10; vry=Math.PI+Math.atan2(mx-vx,ar?1.5:1.0); } else if(!st.dehors){ const q=CORPS.tete(st,st.siege); vx+=q[0]; vy+=q[1]; vz+=q[2]; vrx+=q[3]*Math.max(0,Math.cos(vry)); vrz=q[4]; } // la tête suit son inertie, la ceinture retient le buste
  if(st._deh!==!!st.dehors){ st._deh=!!st.dehors; st.ext.visible=st._deh; VEHICULES.dehors(st); st.cam2.far=st._deh?60:8; st.cam2.updateProjectionMatrix(); }
  [vx,vy,vz,vry,vrx]=APRES.oeil(st,COMMANDES.oeil(st,[vx,vy,vz,vry,vrx]));
  mettre(st.cam,vx,vy,vz,vry,(st.dehors?0:pente*cy)+vrx);
  if(window.VIE){ VIE.charger(); VIE.occupants(st,SIEGES,st.paused?.016:dt); REGARDS.maj(st); GESTES.poser(st,st.paused?0:dt); ENFANTS.poser(st); ACCOMPAGNER.poser(st); APRES.poser(st); ECHANGES.maj(st,st.paused?0:dt); }
  st.solLoin.position.set(b[0],b[1]-9,b[2]);
  if(st.headlight){ st.headlight.visible=c.lights; st.headlight.position.set(b[0]+fx*2,b[1]+.8,b[2]+fz*2); st.headlight.target.position.set(b[0]+fx*40,b[1]-1,b[2]+fz*40); }
  R.setScissorTest(false);
  const d3=V.mode==='3d', retros=[st.retroCv,st.retro2].filter(x=>x&&x.isConnected&&x.offsetParent);
  if(d3||retros.length&&st._n%3===0){ // un rétroviseur par image ; en vue 2D, l'intérieur seulement
    const i=d3?st._n%3:0,m=st.rt[i]; const pos=[[0,1.32,-.5,0,-.03],[-1.0,1.0,-.7,-.16,-.05],[1.0,1.0,-.7,.16,-.05]][i],rg=EQUIP.etat(st).miroir[i]; mettre(m.c,pos[0],pos[1],pos[2],Math.PI+pos[3]+rg[0],pos[4]-pente+rg[1]); R.setRenderTarget(m.r); R.clear(); R.render(st.scene,m.c);
    if(i===0&&Object.keys(st.occ||{}).length>1){ // le rétroviseur intérieur montre aussi les passagers
      const k=st.camR||(st.camR=new T3.PerspectiveCamera(17,m.c.aspect,.3,6)),L=[st.miroirI,st.miroirG,st.miroirD].concat(st.siege?[]:[st.occ[0].g],st.siegeC,st.occ[1]?[]:st.siegeP).filter(x=>x&&x.visible); k.position.set(pos[0],pos[1],pos[2]); k.rotation.order='YXZ'; k.rotation.set(pos[4]+rg[1]-.07,Math.PI+rg[0],0); L.forEach(x=>{ x.visible=false; }); R.clearDepth(); R.render(st.sc2,k); L.forEach(x=>{ x.visible=true; }); }
    if(i===0&&retros.length){ const w=m.r.width,h=m.r.height; if(!st.retroPx) st.retroPx=new Uint8Array(w*h*4); R.readRenderTargetPixels(m.r,0,0,w,h,st.retroPx); retros.forEach(cv=>{ if(cv.width!==w){ cv.width=w; cv.height=h; } const g=cv.getContext('2d'),I=g.createImageData(w,h); for(let y=0;y<h;y++) I.data.set(st.retroPx.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4); g.putImageData(I,0,0); }); }
    R.setRenderTarget(null);
  }
  if(st._n&&st.camC) COMMANDES.filmer(st,mettre,R);
  if(st._n%3===0){ instruments(st); gps(st); if(d3) COMMANDES.ecran(st); TELEPHONE.maj(st); EQUIP.ecrans(st); if(d3){ st.tex1.needsUpdate=true; st.tex2.needsUpdate=true; } } st._n++;
  R.setViewport(0,0,st.W,st.H); R.clear(); R.render(st.scene,st.cam);
  if(d3){
    st.cam2.position.set(vx,vy+(st.dehors?0:bob*.3),vz); st.cam2.rotation.order='YXZ'; st.cam2.rotation.set(vrx,vry,vrz); st.feu3.material.color.setHex(c.brake>.05?0xff3a28:0x4a0d0a);
    st.volant.rotation.z=-c.steer*2.5; if(st.commodo) st.commodo.rotation.y=0, st.commodo.rotation.x=0, st.commodo.rotation.z=Math.PI+(c.blinkState==='L'?.12:c.blinkState==='R'?-.12:0), st.commodoD.rotation.z=-EQUIP.etat(st).essuie*.07;
    st.hz.visible=c.blinkState!=='W'||Math.floor(st.t*2.6)%2===0;
    EQUIP.rendu(st,dt);
    R.clearDepth(); R.render(st.sc2,st.cam2);
  }
  if(st.weather==='pluie'){ if(!st.gouttes) st.gouttes=pluie(st); const g=st.gouttes; g.position.copy(st.cam.position); g.rotation.y=st.cam.rotation.y; g.material.uniforms.t.value=st.t; g.material.uniforms.v.value=Math.max(0,c.v); }
};
function pluie(st){ const n=900,a=new Float32Array(n*6),k=new Float32Array(n*2); for(let i=0;i<n;i++){ const x=(Math.random()-.5)*16,y=Math.random()*9-3,z=-1.8-Math.random()*16; a.set([x,y,z,x,y,z],i*6); k[i*2+1]=1; }
  const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.BufferAttribute(a,3)); g.setAttribute('k',new T3.BufferAttribute(k,1));
  const m=new T3.LineSegments(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},v:{value:0}},vertexShader:'attribute float k;uniform float t,v;void main(){vec3 p=position;p.y=mod(p.y+3.-t*9.,9.)-3.+k*.28;p.z=-1.8-mod(-p.z-1.8-t*v,16.)-k*v*.02;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.82,.88,.94,.34);}'})); m.frustumCulled=false; st.scene.add(m); return m; }
H.heure=heure;
window.HABITACLE=H;
})();
