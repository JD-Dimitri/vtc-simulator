/* PASSAGERS : ils attendent sur le trottoir, ouvrent la porte, s'assoient, bouclent la ceinture, puis descendent à l'arrivée.
   Tout se passe dans le repère de l'habitacle (x vers la droite, z vers l'arrière, sol à y = 0) : même scène depuis chaque place et de l'extérieur.
   Montée et descente du côté du trottoir : porte arrière droite pour la banquette, porte avant droite pour la place avant. */
(function(){
'use strict';
const T3=THREE,M={},PLACE={1:'à l’avant',2:'à l’arrière gauche',3:'à l’arrière, au milieu',4:'à l’arrière droit',6:'au fond à gauche',7:'au fond, au milieu',8:'au fond à droite',9:'à l’avant, au milieu'},MARCHE=1.25;
const lisse=x=>{ x=x<0?0:x>1?1:x; return x*x*(3-2*x); }, angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const av1=i=>PLACES.avant(i),fond=i=>PLACES.fond(i),porteDe=i=>av1(i)?1:3,limite=b=>Math.max(75,20+16*b.L.length), // plus de monde, plus de temps
  /* Entrée face à la place ; pour le troisième rang, à la place du siège relevé */
  entree=i=>fond(i)?Math.min(HABITACLE.SIEGES[4].dos-.02,1.20):bassin(i)[1]-(av1(i)?.10:.14),
  /* Trajet assis : vers le troisième rang, la personne rentre les jambes, recule, puis se décale derrière le deuxième */
  chemin=(i,u)=>fond(i)?[lisse((u-.5)/.5),lisse((u-.15)/.55)]:[lisse(u),lisse(u)],duree=i=>fond(i)?2.6:1.1+Math.abs(HABITACLE.SIEGES[i].x-.40)*(av1(i)?0:1.3), sol=(st,x)=>x>st.api.edgeR(st.T.A[Math.floor(st.car.s)])-st.car.d+.05?.15:0;
/* Porte coulissante : elle est ouverte vers l'arrière, on entre et on sort donc tout droit */
const droit=(st,d)=>!!PLACES.glisse(st.voiture,d);
M.actif=st=>!!(st.bord&&st.bord.etat!=='assis');
M.enMontee=st=>!!(st.bord&&(st.bord.etat==='attend'||st.bord.etat==='monte'));
/* Course acceptée au volant : on roule d'abord jusqu'au client (st.prise, en mètres le long de la route). La montée commence quand la voiture s'arrête à sa hauteur. */
M.commencer=function(st){ if(st.opts.prise&&st.prise===undefined){ st.prise=st.opts.prise; return; } const n=Object.keys(VIE.equipage(st)).length-1; if(!st.opts.montee||n<1) return; st.bord={etat:'attend',t:0,s0:st.car.s,L:[]}; };
/* ---------- Placement ---------- */
/* Place du groupe pour que le bassin assis soit au point voulu, quel que soit le cap */
function assis(o,x,z,cap){ const p=o.siege.p,k=o.siege.k,c=Math.cos(cap),s=Math.sin(cap); return [x-(p.x*c+p.z*s)*k,z-(-p.x*s+p.z*c)*k]; }
const bassin=i=>{ const S=HABITACLE.SIEGES[i]; return [S.x,S.dos-.10]; };
function clip(o,n,f,duree){ if(o.nom===n) return; o.h.play(n,f==null?.25:f); o.nom=n; o.h.mixer.timeScale=1; if(duree){ const a=o.h.mixer._actions.find(a=>a.enabled&&a.getClip().name.endsWith(n)); if(a) a.timeScale=a.getClip().duration/duree; } }
function vers(o,x,z,dt,st){ const g=o.g,dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz),pas=Math.min(d,MARCHE*dt); if(d>.03){ clip(o,'Walk_Loop'); o.h.mixer.timeScale=MARCHE/1.35; g.position.x+=dx/d*pas; g.position.z+=dz/d*pas; if(g.position.x>1.3){ const q=VIE.degager(st,st.car.s-g.position.z,st.car.d+g.position.x,.24,o); g.position.z=st.car.s-q[0]; g.position.x=q[1]-st.car.d; } tourner(o,Math.atan2(dx,dz),dt); } g.position.y+=(sol(st,g.position.x)-g.position.y)*Math.min(1,dt*9); return d-pas<.03; }
function tourner(o,cap,dt){ const e=angle(o.g.rotation.y,cap); o.g.rotation.y+=Math.sign(e)*Math.min(Math.abs(e),dt*4.2); return Math.abs(e)<.05; }
/* Position réelle des sommets du corps ; les attributs compactés en entiers sont remis à l'échelle ici, la bibliothèque ne le fait pas. */
M.sommets=function(h){ const S=[],vt=new T3.Vector3(),base=new T3.Vector3(),r=new T3.Vector3(); h.obj.traverse(x=>{ const g=x.geometry; if(!x.isSkinnedMesh||!x.visible||g.attributes.position.count<2000) return; const pos=g.attributes.position,ech=pos.normalized?1/(pos.array instanceof Int16Array?32767:pos.array instanceof Int8Array?127:65535):1,so=g.attributes.skinIndex,po=g.attributes.skinWeight,Q=x.skeleton.bones.map((k,j)=>new T3.Matrix4().multiplyMatrices(k.matrixWorld,x.skeleton.boneInverses[j]).multiply(x.bindMatrix));
  for(let j=0;j<pos.count;j++){ base.fromBufferAttribute(pos,j).multiplyScalar(ech); r.set(0,0,0); let W=0; for(let c=0;c<4;c++){ const p=[po.getX(j),po.getY(j),po.getZ(j),po.getW(j)][c]; if(!p) continue; W+=p; r.addScaledVector(vt.copy(base).applyMatrix4(Q[[so.getX(j),so.getY(j),so.getZ(j),so.getW(j)][c]]),p); } S.push(r.x/W,r.y/W,r.z/W); } }); return S; };
/* ---------- Ceinture trois points, tendue sur le corps ---------- */
M.ceinture=function(st,i){ const o=st.occ&&st.occ[i]; if(!o||!o.h||o.ceint) return; const B={}; o.g.updateMatrixWorld(true); o.h.obj.traverse(x=>{ if(x.isBone) B[x.name]=x; }); const S=HABITACLE.SIEGES[i],q=S.x<0?-1:1,w=n=>B[n].getWorldPosition(new T3.Vector3()),c=q>0?(w('upperarm_l').x>w('upperarm_r').x?'l':'r'):(w('upperarm_l').x<w('upperarm_r').x?'l':'r'),V=(x,y,z)=>new T3.Vector3(x,y,z);
  if(!B.pelvis||!B.spine_03) return; const P=w('pelvis'),E=w('upperarm_'+c),D=w('spine_03'),X=P.x,peau=[];
  M.sommets(o.h).forEach((v,j,T)=>{ if(j%3===0&&Math.abs(v-X)<.34&&T[j+1]>P.y-.12&&T[j+1]<P.y+.75) peau.push(v,T[j+1],T[j+2]); });
  // la sangle suit la peau : point le plus avancé du corps sous chaque point du trajet, sans compter les bras posés devant
  const suivre=L=>{ const n=L.length,z=L.map(p=>{ let m=9; for(let j=0;j<peau.length;j+=3) if(peau[j+2]<m&&peau[j+2]>p.z-.03&&Math.abs(peau[j]-p.x)<.04&&Math.abs(peau[j+1]-p.y)<.035) m=peau[j+2]; return m<9?m-.012:null; });
    const Z=z.map((v,j)=>{ if(v!==null) return v; let a=j,c=j; while(a>=0&&z[a]===null) a--; while(c<n&&z[c]===null) c++; return a<0||c>=n?L[j].z:z[a]+(z[c]-z[a])*(j-a)/(c-a); });
    L.forEach((p,j)=>{ p.z=Math.min(Z[j],(Z[Math.max(0,j-1)]+Z[j]+Z[Math.min(n-1,j+1)])/3); }); };
  const trace=(L,n,l)=>{ const k=new T3.CatmullRomCurve3(L),a=[],ix=[],C=k.getPoints(n); suivre(C); for(let j=0;j<=n;j++){ const p=C[j],t=k.getTangent(j/n),v=t.cross(V(0,.25,-1)).normalize().multiplyScalar(l/2); a.push(p.x-v.x,p.y-v.y,p.z-v.z,p.x+v.x,p.y+v.y,p.z+v.z); if(j<n) ix.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2); } const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(a,3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const m=new T3.MeshLambertMaterial({color:0x24272c,side:T3.DoubleSide}),G=new T3.Group(),b=V(X-q*.17,P.y+.05,P.z-.07); G.add(new T3.Mesh(trace([V(S.x+q*.24,1.14,S.dos+.02),V(E.x-q*.045,E.y+.075,E.z-.01),V((E.x+D.x)/2,D.y-.02,D.z-.185),V(X-q*.05,(P.y+D.y)/2,Math.min(P.z,D.z)-.185),b],30,.046),m)); G.add(new T3.Mesh(trace([b,V(X-q*.06,P.y+.085,P.z-.175),V(X+q*.08,P.y+.08,P.z-.165),V(X+q*.19,P.y-.01,P.z-.03)],20,.046),m));
  const bo=new T3.Mesh(new T3.BoxGeometry(.03,.06,.02),new T3.MeshLambertMaterial({color:0x9c1f1a})); bo.position.set(X-q*.185,P.y+.02,P.z-.05); G.add(bo); st.sc2.add(G); o.ceint=G; };
const detacher=(st,o)=>{ if(o.ceint){ st.sc2.remove(o.ceint); o.ceint.traverse(x=>x.geometry&&x.geometry.dispose()); o.ceint=null; } };
/* ---------- Fin immédiate : bouton Passer, départ forcé ou modèles absents ---------- */
M.asseoir=function(st){ const b=st.bord; if(!b||!M.enMontee(st)) return; ECHANGES.finAccueil(st); b.L.forEach(p=>{ const o=st.occ[p.i]; if(!o) return; o.g.position.copy(o.siege.pos); o.g.rotation.y=Math.PI; o.bouge=false; clip(o,'Sitting_Idle_Loop',0); M.ceinture(st,p.i); }); st.eq.porteBut=[0,0,0,0]; st.eq.accesBut=0; b.etat='assis'; regarder(st,'av'); };
M.passer=function(st){ const b=st.bord; if(!b) return; if(b.etat==='descend') fin(st); else M.asseoir(st); };
function fin(st){ const b=st.bord; if(b.etat==='fini') return; b.etat='fini'; st.eq.porteBut=[0,0,0,0]; st.eq.accesBut=0; b.apres(); }
/* Le regard du conducteur suit ses passagers, sauf si la personne regarde ailleurs elle-même. */
function regarder(st,q){ const b=st.bord,V=st.vue; if(!V||b.libre||b.vise===q) return; if(st.siege||st.dehors||(st.regard&&st.regard())||(b.but&&V.but&&V.but!==b.but)){ b.libre=true; return; } b.vise=q; V.but=b.but={trottoir:[-2.2,-.06],porte:[-2.5,-.10],ar:[-2.86,-.13],avant:[-1.25,-.08],av:[0,0]}[q]; V.t=performance.now()+4000; }
/* ---------- Montée ---------- */
function preparer(st){ const b=st.bord,ord=[6,7,8,2,3,4,9,1].filter(i=>st.occ[i]); b.L=ord.map((i,n)=>({i,n,k:'attend',t:0})); b.L.forEach(p=>{ const o=st.occ[p.i]; o.bouge=true; p.x0=2.35+.12*(p.n%2); p.z0=1.25+.68*p.n; o.g.position.set(p.x0,sol(st,p.x0),p.z0); o.g.rotation.y=Math.atan2(-p.x0,-p.z0); clip(o,'Idle_Loop',0); }); st.eq.verrou=false; b.etat='monte'; b.t=0; regarder(st,'trottoir'); }
function monter(st,p,dt){ const o=st.occ[p.i],b=st.bord,d=porteDe(p.i),zE=entree(p.i),xE=.62,e=st.eq,va=k=>{ p.k=k; p.t=0; }; p.t+=dt;
  if(p.k==='attend'){ if(p.n===0&&p.t>1.2&&ECHANGES.accueil(st,b.L.some(x=>x.i===4)?4:p.i)){ p.t=1.2; b.t-=dt; o.geste=['parle',st.t*3.4,.8]; clip(o,'Idle_Loop'); return; } const av=b.L[p.n-1]; o.geste=p.n===0&&p.t<2.2?['signe',p.t*9,Math.min(lisse(p.t/.5),lisse((2.2-p.t)/.5))]:null; clip(o,'Idle_Loop'); if(p.t>(p.n?0:2.2)&&(!av||['tourne','boucle','assis'].includes(av.k)||(porteDe(av.i)!==d&&av.k!=='attend'))&&(!av1(p.i)||(b.L.every(x=>x===p||av1(x.i)||['boucle','assis'].includes(x.k))&&e.porte[3]<.02))){ o.geste=null; va('approche'); regarder(st,av1(p.i)?'avant':'trottoir'); } }
  else if(p.k==='approche'){ if(vers(o,1.62,zE+(droit(st,d)?0:.62),dt,st)){ if(e.porteBut[d]) va('seuil'); else { va('ouvre'); e.porteBut[d]=1; } } }
  else if(p.k==='ouvre'){ if(!e.porteBut[d]) e.porteBut[d]=1; clip(o,'Interact',.2); tourner(o,-Math.PI/2-.4,dt); if(p.t>.9&&e.porte[d]>.95) va('seuil'); }
  else if(p.k==='seuil'&&d===3&&st.rang&&(e.accesBut=fond(p.i)||b.L.some(x=>fond(x.i)&&x.k==='tourne')?1:0,Math.abs((e.acces||0)-(fond(p.i)?1:0))>.02)) clip(o,'Interact',.2); // le siège se relève ou se remet en place
  else if(p.k==='seuil'){ const s=assis(o,xE,zE,Math.PI/2); if(vers(o,s[0],s[1],dt,st)&&tourner(o,Math.PI/2,dt)){ o.g.rotation.y=Math.PI/2; va('baisse'); regarder(st,av1(p.i)?'avant':'porte'); } else if(Math.hypot(s[0]-o.g.position.x,s[1]-o.g.position.z)<.03) clip(o,'Idle_Loop'); }
  else if(p.k==='baisse'){ clip(o,'Sitting_Enter',.12,1.25); const u=lisse(p.t/1.35); o.g.position.y=o.siege.pos.y*u; if(p.t>1.4){ clip(o,'Sitting_Idle_Loop',.15); va('tourne'); if(!av1(p.i)) regarder(st,'ar'); } }
  else if(p.k==='tourne'){ const D=duree(p.i),[ux,uz]=chemin(p.i,p.t/D),f=bassin(p.i),cap=Math.PI/2+Math.PI/2*lisse(p.t/1.0),s=assis(o,xE+(f[0]-xE)*ux,zE+(f[1]-zE)*uz,cap); o.g.rotation.y=cap; o.g.position.set(s[0],o.siege.pos.y,s[1]); if(p.t>D){ o.g.position.copy(o.siege.pos); o.g.rotation.y=Math.PI; va('boucle'); if(!b.L.some(x=>x!==p&&porteDe(x.i)===d&&!['tourne','boucle','assis'].includes(x.k))) e.porteBut[d]=0; } }
  else if(p.k==='boucle'){ if(p.t>.9){ if(p.n===0&&ECHANGES.refuse(st)) o.libreC=1e9; else M.ceinture(st,p.i); o.bouge=false; va('assis'); } } }
/* ---------- Descente ---------- */
M.descendre=function(st,apres){ const b=st.bord; if(b&&(b.etat==='descend'||b.etat==='fini')) return true; if(!b||b.etat!=='assis'||!st.occ) return false; b.L=[4,3,2,8,7,6,1,9].filter(i=>st.occ[i]&&st.occ[i].h).map((i,n)=>({i,n,k:'attend',t:0})); if(!b.L.length) return false; Object.assign(b,{etat:'descend',t:0,apres,libre:false,vise:null,but:null}); st.eq.verrou=false; st.car.v=0; st.api.toast(st,b.L.length>1?'Vos passagers descendent côté trottoir':'Votre passager descend côté trottoir','info'); regarder(st,'ar'); return true; };
function sortir(st,p,dt){ const o=st.occ[p.i],b=st.bord,d=porteDe(p.i),e=st.eq,f=bassin(p.i),xE=.62,zE=entree(p.i),va=k=>{ p.k=k; p.t=0; }; p.t+=dt; o.bouge=true;
  if(p.k==='attend'){ const av=b.L[p.n-1]; if(p.t>(p.n?0:.6)&&(!av||['marche','ferme','salue','part','fini'].includes(av.k))&&(!av1(p.i)||e.porte[3]<.02)){ detacher(st,o); va('ouvre'); } }
  else if(p.k==='ouvre'){ clip(o,'Sitting_Idle_Loop'); if(!e.porteBut[d]) e.porteBut[d]=1; if(d===3&&st.rang&&e.porte[d]>.95) e.accesBut=fond(p.i)?1:0; if(p.t>.7&&e.porte[d]>.95&&(!st.rang||d!==3||Math.abs((e.acces||0)-e.accesBut)<.02)) va('tourne'); }
  else if(p.k==='tourne'){ const D=duree(p.i),[ux,uz]=chemin(p.i,1-p.t/D),cap=Math.PI-Math.PI/2*lisse((p.t-D+1)/1.0),s=assis(o,xE+(f[0]-xE)*ux,zE+(f[1]-zE)*uz,cap); o.g.rotation.y=cap; o.g.position.set(s[0],o.siege.pos.y,s[1]); if(p.t>D){ va('leve'); regarder(st,av1(p.i)?'avant':'porte'); } }
  else if(p.k==='leve'){ clip(o,'Sitting_Exit',.12,1.2); o.g.position.y=o.siege.pos.y*(1-lisse(p.t/1.2)); if(p.t>1.3) va('marche'); }
  else if(p.k==='marche'){ regarder(st,'trottoir'); if(vers(o,1.62,zE+(droit(st,d)?0:av1(p.i)?.72:.76),dt,st)){ va('ferme'); if(!b.L.some(x=>x!==p&&porteDe(x.i)===d&&!['ferme','salue','part','fini'].includes(x.k))){ e.porteBut[d]=0; if(d===3) e.accesBut=0; } } }
  else if(p.k==='ferme'){ if(vers(o,2.35+.12*(p.n%2),1.2+.65*(b.L.length-1-p.n),dt,st)) va('salue'); }
  else if(p.k==='salue'){ clip(o,'Idle_Loop'); tourner(o,Math.atan2(-o.g.position.x-.37,-o.g.position.z),dt); o.geste=p.t<2.2?['signe',p.t*9,Math.min(lisse(p.t/.5),lisse((2.2-p.t)/.5))]:null; if(p.t>2.3){ o.geste=null; va('part'); } }
  else if(p.k==='part'){ if(vers(o,2.7,6.4,dt,st)||p.t>1.6) va('fini'); } }
/* ---------- Chaque pas de simulation ---------- */
M.approche=function(st,dt){ const c=st.car,A=st.api,T=st.T,L=st.attente||(st.attente={});
  if(!L.g&&VIE.pret&&st.prise-c.s<200){ const p=VIE.equipage(st,true),i=p[4]?4:Object.keys(p).find(k=>k!=='0'),h=i&&VIE.creer(p[i]); if(h){ L.g=new T3.Group(); L.g.add(h.obj); L.g.userData.h=h; h.play('Idle_Loop',0); st.scene.add(L.g); } }
  if(L.g){ const i=Math.floor(st.prise),w=A.wpos(T,st.prise,A.edgeR(T.A[i])+.8,.15),v=A.wpos(T,c.s,c.d,0),h=L.g.userData.h; L.g.position.set(w[0],w[1],w[2]); L.g.rotation.y=Math.atan2(v[0]-w[0],v[2]-w[2]); L.t=(L.t||0)+dt; if(st.prise-c.s<70) POSTURES.appliquer(h,'signe',L.t*9,1,Math.min(1,L.t/.8)); else L.t=0; }
  if(Math.abs(c.s-st.prise)<14&&Math.abs(c.v)<.3){ M.finApproche(st); M.commencer(st); A.toast(st,'Client rejoint : la montée commence','ok'); }
  else if(c.s>st.prise+22){ const s=Math.min(st.endS-400,c.s+160); if(s>c.s+40){ st.prise=s; A.toast(st,'Point de prise en charge dépassé : le client vous rejoint 160 m plus loin','warn'); } else { M.finApproche(st); M.commencer(st); } } };
M.finApproche=function(st){ st.prise=null; const L=st.attente; if(L&&L.g) VIE.oter(st,L.g); st.attente=null; };
M.maj=function(st,dt){ if(st.prise!=null) return M.approche(st,dt); const b=st.bord; if(!b){ return; } b.t+=dt; const c=st.car;
  if(M.enMontee(st)&&(Math.abs(c.s-b.s0)>2||Math.abs(c.v)>1.2)){ if(b.etat==='attend'){ b.etat='assis'; return; } M.asseoir(st); return; }
  if(b.etat==='attend'){ const O=st.occ,i=O?Object.keys(O):[]; if(i.length>1&&i.every(k=>O[k].h)&&O[i[1]].siege&&st.eq) preparer(st); else if(b.t>9) b.etat='assis'; return; }
  if(b.etat==='monte'){ b.L.forEach(p=>monter(st,p,dt)); if(b.L.every(p=>p.k==='assis')&&st.eq.porte.every(x=>x<.02)){ b.etat='assis'; regarder(st,'av'); if(b.L.some(p=>st.occ[p.i].libreC)) st.api.toast(st,'Un passager n’a pas bouclé sa ceinture','warn'); else st.api.toast(st,b.L.length>1?'Tout le monde est installé et attaché':'Passager installé et attaché','ok'); } else if(b.t>limite(b)) M.asseoir(st); }
  else if(b.etat==='descend'){ c.v=0; b.L.forEach(p=>sortir(st,p,dt)); if((b.L.every(p=>p.k==='fini'||p.k==='part')&&b.L.some(p=>p.k==='fini')&&st.eq.porte.every(x=>x<.02))||b.t>limite(b)) fin(st); } };
/* Une phrase pour l'écran : ce que fait la personne, en ce moment */
M.phrase=function(st){ const b=st.bord; if(!M.actif(st)||b.etat==='fini') return ''; if(b.etat==='attend') return 'Votre passager arrive'; const p=b.L.find(x=>!['assis','fini','attend'].includes(x.k))||b.L.find(x=>x.k==='attend')||b.L[0],n=p.i===(st.occ[4]?4:0)&&st.opts.clientName!=='Sans client'?st.opts.clientName:'Passager '+(p.n+1),V={attend:b.etat==='monte'?'attend':'se prépare à descendre',approche:'approche',ouvre:b.etat==='monte'?'ouvre la porte':'détache sa ceinture',seuil:'monte',baisse:'s’assoit',tourne:b.etat==='monte'?'s’installe '+PLACE[p.i]:'se tourne vers la porte',boucle:'boucle sa ceinture',leve:'sort',marche:'rejoint le trottoir',ferme:'rejoint le trottoir',salue:'vous salue',part:'s’en va'}; return n+' '+(V[p.k]||''); };
/* Après l'animation : geste de la main, tête baissée sous le pavillon, ceintures visibles en même temps que la personne */
M.poser=function(st){ for(const i in st.sangles||{}) st.sangles[i].visible=!(st.occ&&st.occ[i]&&(!st.occ[i].bouge||st.occ[i].g.position.x<.75)); for(const i in st.occ||{}){ const o=st.occ[i]; if(!o.h) continue; if(o.geste){ POSTURES.appliquer(o.h,o.geste[0],o.geste[1],o.geste[2],o.geste[2]); o.lev=1; } else if(o.lev){ POSTURES.lacher(o.h); o.lev=0; } const assisI=!o.bouge; if(o.libreC){ if(st.t<o.libreC&&assisI){ detacher(st,o); continue; } o.libreC=0; } if(assisI&&!M.enMontee(st)&&(i!=='0'||st.ceinture)) M.ceinture(st,i); else if(i==='0'&&!st.ceinture) detacher(st,o); if(o.ceint) o.ceint.visible=o.g.visible; } };
window.MONTEE=M;
})();
