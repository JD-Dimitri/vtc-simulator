/* VTC SIMULATOR : bagages du client, sacs et tenues des personnes à bord.
   Repère de l'habitacle : x vers la droite, z vers l'arrière, sol à y = 0. Chaque objet a une place réelle ; deux objets n'occupent jamais la même. */
(function(){
'use strict';
const T3=THREE,X={},TENUE=['Haut','Bas','Chaussures'],COL=[[0x2f4f7f,0x7a1f2b,0x3d6b45,0xd9d4c7,0x22262b,0xb85c1e],[0x23314a,0x2b2b2b,0x5b4636,0x6d6a63,0x9b8467],[0x17171a,0xf0f0ee,0x5a3420,0x8c1f1f]];
const VAL=[0x2f3a46,0x7a2430,0x2f5a4a],LIEUX=['genoux','sol'],NOMS={genoux:'sur les genoux',sol:'aux pieds'},lisse=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
const nombre=t=>{ const n=parseInt(t,10); return n>0?Math.min(3,n):0; },A=()=>EQUIP.actions,arrete=st=>Math.abs(st.car.v)<.3;
const porte=(st,i)=>(+i+(st.opts.clientName||'').length)%2===0; // qui a un sac : toujours la même réponse pour un même client
const cote=st=>st.api.edgeR(st.T.A[Math.floor(st.car.s)])-st.car.d;
X.etat=st=>st.acc||(st.acc={val:[],sacs:{},tenue:{},n:nombre(st.opts.bagages)});
/* ---------- Construction ---------- */
function valise(c){ const g=new T3.Group(),m=new T3.MeshPhongMaterial({color:c,specular:0x444444,shininess:40}),n=new T3.MeshLambertMaterial({color:0x15171a}),a=new T3.MeshLambertMaterial({color:0xa6adb3}),B=(mt,w,h,l,x,y,z)=>{ const o=new T3.Mesh(new T3.BoxGeometry(w,h,l),mt); o.position.set(x,y,z); g.add(o); return o; };
  B(m,.40,.56,.22,0,.34,0); [-.13,-.045,.045,.13].forEach(x=>{ B(m,.028,.50,.236,x,.34,0); }); B(n,.405,.012,.225,0,.34,0); [-.15,.15].forEach(x=>[-.075,.075].forEach(z=>{ const r=new T3.Mesh(new T3.CylinderGeometry(.03,.03,.022,14),n); r.rotation.z=Math.PI/2; r.position.set(x,.03,z); g.add(r); })); [-.10,.10].forEach(x=>B(a,.014,.05,.014,x,.645,0)); B(n,.22,.02,.03,0,.675,0); return g; }
function sac(c){ const g=new T3.Group(),m=new T3.MeshPhongMaterial({color:c,specular:0x333333,shininess:30}),o=new T3.Mesh(new T3.BoxGeometry(.28,.20,.11),m); o.position.y=.10; g.add(o); const r=new T3.Mesh(new T3.BoxGeometry(.285,.07,.115),m); r.position.y=.175; g.add(r); const b=new T3.Mesh(new T3.BoxGeometry(.03,.02,.008),new T3.MeshLambertMaterial({color:0xc8a45a})); b.position.set(0,.15,.06); g.add(b); const a=new T3.Mesh(new T3.TorusGeometry(.075,.007,8,20,Math.PI),m); a.position.y=.205; g.add(a); return g; }
X.valise=valise;
const zone=(st,sc,w,h,l,nom,f)=>{ const o=new T3.Mesh(new T3.BoxGeometry(w,h,l),new T3.MeshBasicMaterial({colorWrite:false,depthWrite:false})); o.position.y=-50; o.userData.nom=nom; o.userData.act=f; sc.add(o); st.zones.push(o); return o; };
const trottoir=(st,i)=>[Math.max(1.55,cote(st)+.35),.15,3.0+i*.55], coffre=i=>[-.46+i*.46,.565,2.33];
X.construire=function(st,sc){ const e=X.etat(st); if(!AIDES.avecClient(st)) e.n=0;
  for(let i=0;i<e.n;i++){ const g=valise(VAL[i]),v={g,i,ou:'trottoir',t:1}; sc.add(g); v.zone=zone(st,sc,.44,.68,.30,'Valise '+(i+1),()=>X.bagage(st,i)); e.val.push(v); placer(st,v); }
  const L=VIE.equipage(st,true); for(const i in L) if(i!=='0'&&!L[i].enfant&&porte(st,i)){ const g=sac([0x7a2430,0x3a2b1c,0x22262b,0x2f4f7f][i%4]); g.visible=false; sc.add(g); e.sacs[i]={g,ou:'genoux',zone:zone(st,sc,.32,.32,.18,'Sac du passager',()=>X.sac(st,i))}; }
  for(const i in L) e.tenue[i]={c:[0,0,0],z:TENUE.map((n,k)=>i==='0'?null:zone(st,sc,k===0?.40:.34,k===0?.42:.16,k===0?.24:k===1?.40:.26,(k===0?'Haut':k===1?'Pantalon':'Chaussures')+' du passager',()=>X.tenue(st,i,k)))}; };
/* ---------- Bagages : du trottoir au coffre ---------- */
function placer(st,v){ const a=trottoir(st,v.i),r=PLACES.valise(st,v.i),u=v.ou==='coffre'?lisse(v.t):1-lisse(v.t); if(r){ /* debout derrière le troisième rang, ou dessus s'il est rabattu */ v.g.position.set(a[0]+(r[0]-a[0])*lisse(u*2-1),a[1]+(r[1]-a[1])*u+Math.sin(u*Math.PI)*.35,a[2]+(r[2]-a[2])*lisse(u*2-1)); v.g.rotation.x=0; v.zone.position.set(v.g.position.x,v.g.position.y+.34,v.g.position.z); return; } if(st.car.dim){ /* modèle de marque : le coffre s'arrête à l'arrière réel de la voiture ; valises à plat, en travers, deux côte à côte et la troisième par-dessus */ const x=[.70,-.01,.35][v.i],y=v.i>1?.79:.545,z=1.712,k=lisse(u*2-1); v.g.position.set(a[0]+(x-a[0])*k,a[1]+(y-a[1])*u+Math.sin(u*Math.PI)*.75,a[2]+(z-a[2])*k); v.g.rotation.x=-Math.PI/2*u; v.g.rotation.z=Math.PI/2*u; v.zone.position.set(v.g.position.x-.34*u,v.g.position.y+.34*(1-u),v.g.position.z); v.zone.rotation.copy(v.g.rotation); return; }
  const b=coffre(v.i); v.g.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-.22-a[1])*u+Math.sin(u*Math.PI)*.75+(u>.99?.20:0),a[2]+(b[2]-a[2])*u); v.g.rotation.x=-Math.PI/2*u; if(u>.99) v.g.position.set(b[0],b[1],b[2]+.30); v.zone.position.set(v.g.position.x,u>.5?b[1]+.05:v.g.position.y+.34,u>.5?b[2]:v.g.position.z); v.zone.rotation.x=v.g.rotation.x; }
X.bagage=function(st,i){ const e=X.etat(st),v=e.val[i],dire=t=>st.api.toast(st,t,'warn'); if(!v||v.t<1) return false; if(v.ou==='perdu'){ dire('Cette valise est restée sur le trottoir'); return false; } if(!arrete(st)){ dire('Arrêtez la voiture avant de toucher aux bagages'); return false; } if(st.eq.coffre<.9){ dire('Ouvrez d’abord le coffre'); return false; }
  if(v.ou==='trottoir'&&PLACES.coffrePlein(st)){ dire(PLACES.coffrePlein(st)); return false; }
  v.ou=v.ou==='coffre'?'trottoir':'coffre'; v.t=0; if(e.val.every(x=>x.ou==='coffre')) st.api.toast(st,'Bagages chargés : refermez le coffre','ok'); return true; };
X.bagages=function(st){ const e=X.etat(st); if(!e.n) return; const c=e.val.find(v=>v.ou==='trottoir'); if(c){ if(X.bagage(st,c.i)) e.val.forEach(v=>{ if(v.ou==='trottoir') X.bagage(st,v.i); }); } else e.val.forEach(v=>X.bagage(st,v.i)); };
const ranger=st=>X.etat(st).val.forEach(v=>{ if(v.ou==='trottoir'){ v.ou='coffre'; v.t=1; } });
/* ---------- Sac et tenue ---------- */
X.sac=function(st,i){ const s=X.etat(st).sacs[i],o=st.occ&&st.occ[i]; if(!s||!o||o.bouge||MONTEE.enMontee(st)) return; s.ou=LIEUX[(LIEUX.indexOf(s.ou)+1)%LIEUX.length]; st.api.toast(st,'Sac posé '+NOMS[s.ou],'info'); };
X.tenue=function(st,i,k){ const o=st.occ&&st.occ[i],t=X.etat(st).tenue[i]; if(!t) return; if(!o||!o.h){ st.api.toast(st,'Tenue modifiable avec les personnages détaillés seulement','warn'); return; } const c=COL[k][t.c[k]++%COL[k].length]; o.h.mat.userData.cols[k===2?3:k].setHex(c);
  if(k===2) o.h.obj.traverse(x=>{ if(!x.isMesh||x.isSkinnedMesh||x.userData.semelle) return; let p=x.parent,pied=false; while(p&&!pied){ pied=/^(foot|ball)_/i.test(p.name); p=p.parent; } if(!pied||!x.material.color) return; const y=x.material.color; if(x.userData.dessus==null) x.userData.dessus=y.getHex()!==0x1a1a1a&&y.getHex()!==0x2a2622; if(x.userData.dessus) y.setHex(c); }); };
/* ---------- À chaque image ---------- */
X.maj=function(st,dt){ const e=X.etat(st),c=st.car; if(st.prise!=null||RENCONTRE.absent(st)){ e.val.forEach(v=>{ v.g.visible=false; v.zone.position.y=-50; }); return; } // approche : les bagages attendent avec le client
  if(!e.val.length&&!Object.keys(e.tenue).length) return;
  const monte=MONTEE.enMontee(st); if(e.monte&&!monte&&st.opts.mode2==='guide') ranger(st); if(e.monte&&!monte&&e.val.some(v=>v.ou==='trottoir')) st.api.toast(st,'Bagages sur le trottoir : ouvrez le coffre, puis chargez-les','info'); e.monte=monte;
  if(st.arrivalZone&&st.bord&&st.bord.etat==='descend'&&!e.rendu){ e.rendu=true; if(e.val.some(v=>v.ou==='coffre')){ st.eq.coffreBut=1; e.aRendre=1; } }
  if(e.aRendre&&st.eq.coffre>.9){ e.aRendre=0; e.val.forEach(v=>{ if(v.ou==='coffre'){ v.ou='trottoir'; v.t=0; } }); }
  e.val.forEach(v=>{ if(v.t<1){ v.t=Math.min(1,v.t+dt/1.3); } if(v.ou==='trottoir'&&!e.rendu){ if(v.s0==null) v.s0=c.s; if(Math.abs(c.s-v.s0)>3){ v.ou='perdu'; if(!e.oubli){ e.oubli=true; st.fauter('Bagages du client oubliés sur le trottoir',0,'bagages'); } } } else v.s0=null; v.g.visible=v.ou!=='perdu'; if(v.ou==='perdu') v.zone.position.y=-50; else placer(st,v); });
  for(const i in e.sacs){ const s=e.sacs[i],o=st.occ&&st.occ[i],S=HABITACLE.SIEGES[i],la=!!o&&!o.bouge&&!MONTEE.actif(st)&&o.g.visible; s.g.visible=la; if(la){ s.g.position.set(S.x,s.ou==='sol'?.215:S.assise+.20,S.dos-(s.ou==='sol'?.86:.40)); s.zone.position.copy(s.g.position); s.zone.position.y+=.14; } else s.zone.position.y=-50; }
  for(const i in e.tenue){ const o=st.occ&&st.occ[i],S=HABITACLE.SIEGES[i],la=!!o&&!!o.h&&!o.bouge&&o.g.visible; e.tenue[i].z.forEach((z,k)=>{ if(!z) return; if(!la) z.position.y=-50; else z.position.set(S.x,k===0?S.assise+.42:k===1?S.assise+.10:.27,S.dos-(k===0?.15:k===1?.34:.70)); }); } };
/* ---------- Panneau Équipements ---------- */
X.section=function(st,B){ if(!AIDES.avecClient(st)&&Object.keys(VIE.equipage(st,true)).length<2) return ''; const e=X.etat(st),n=AIDES.avecClient(st)?e.n:0,L=Object.keys(VIE.equipage(st,true)),q=i=>i==='0'?'Moi':HABITACLE.SIEGES[i].n;
  return `<details data-g="p"><summary>Passagers et bagages</summary><div class="eqg">${n?B('bagages','Charger ou décharger les bagages')+'<p data-i="b"></p>':''}${L.map(i=>`<p class="qui">${q(i)}</p>`+TENUE.map((t,k)=>B(`tenue:${i}:${k}`,t)).join('')+(i!=='0'&&X.etat(st).sacs[i]?B('sac:'+i,'Sac'):'')).join('')}</div></details>`; };
X.phrase=st=>{ const L=X.etat(st).val,n=L.filter(v=>v.ou==='coffre').length,p=L.filter(v=>v.ou==='perdu').length; return p?'Bagages oubliés sur le trottoir.':n+' valise'+(n>1?'s':'')+' dans le coffre sur '+L.length+'.'; };
Object.assign(A()||{},{bagages:st=>X.bagages(st),sac:(st,i)=>X.sac(st,i),tenue:(st,i,k)=>X.tenue(st,String(i),k)});
window.ACCESSOIRES=X;
})();
