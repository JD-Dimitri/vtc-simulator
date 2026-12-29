/* VTC SIMULATOR : ce que fait le client pendant la course. Il mange, tousse puis boit, s'endort, téléphone, sort une cigarette, ou voyage avec un chien.
   Le geste se voit d'abord dans la voiture ; la réplique du catalogue ne vient qu'ensuite (GESTES.attend, lu par echanges.js), et la réponse change la suite.
   Un geste au plus par course, tiré au sort une fois sur deux [ESTIMÉ, repère de jeu], jamais à l'examen ni en conduite guidée.
   Miettes et odeur de tabac restent dans la voiture jusqu'au client suivant, tant que rien n'est nettoyé ou aéré. Elles sont oubliées à la fermeture de la page.
   Objets et chiens dessinés par calcul. */
(function(){
'use strict';
const T3=THREE,G={sale:{miettes:false,odeur:false},prochain:null},V=(x,y,z)=>new T3.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,li=x=>{ x=cl(x,0,1); return x*x*(3-2*x); };
G.NOMS={manger:'Manger',boire:'Tousser',dormir:'S’endormir',appel:'Téléphoner',fumer:'Cigarette',vapoter:'Vapoteuse'}; G.CHIENS={guide:'Chien guide',compagnie:'Petit chien'};
/* Situation du catalogue, quand on la pose, durée du geste avant la réplique, personne imposée */
const FAITS={manger:{q:'client mange',id:'manger',t:3},boire:{q:'client tousse',id:'eau',t:4.5,f:1},dormir:{q:'client fatigue',id:'dormir',t:5,f:1},appel:{q:null,t:22},fumer:{q:'client sort cigarette',id:'fumer',t:3},vapoter:{q:'client vapote',id:'vapoter',t:7,f:1}};
const HUMEURS={'conv-secret':'client telephone','conv-heureux':'client joyeux','conv-triste':'client pleure'};
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),client=st=>st.opts.clientName||'Votre client';
const etat=G.etat=st=>st.gst||(st.gst={t:0,plan:undefined,quand:null,s:null,miettes:0,air:0});
const mats={},mat=(c,o)=>{ const k=c+JSON.stringify(o||0); return mats[k]||(mats[k]=new T3.MeshPhongMaterial(Object.assign({color:c,shininess:12},o))); };
const os=(h,n)=>{ const B=h.osG||(h.osG={}); if(!(n in B)){ B[n]=null; h.obj.traverse(o=>{ if(!B[n]&&o.isBone&&o.name.toLowerCase()===n) B[n]=o; }); } return B[n]; };
const femme=(st,i)=>((VIE.equipage(st,true)||{})[i]||{}).sexe==='f',occ=(st,i)=>st.occ&&st.occ[i];
/* Un seul client, à l'arrière droit : les gestes et le chien ont besoin des places voisines libres */
const siege=st=>{ const P=Object.keys(st.occ||{}).filter(i=>i!=='0'&&st.occ[i].h); return P.includes('4')?4:P.length?+P[0]:null; };
const permis=st=>!ENFANTS.seul(st)&&VIE.pret&&AIDES.avecClient(st)&&st.mode!=='exam'&&st.opts.mode2!=='guide'&&!st.opts.scenario&&!st.opts.fantaisie;
const stable=(st,o)=>o&&o.h&&!o.bouge&&!o.dehors&&!st.choc&&!st.accident&&!st.rejeu;
G.occupe=o=>!!(o&&o.fait); G.dort=(st,i)=>{ const o=occ(st,i); return !!(o&&o.fait&&o.fait.k==='dormir'&&o.fait.p==='dort'); };
G.attend=(st,q)=>!!st.gst&&st.gst.quand===q;
/* ---------- Objets tenus ---------- */
function objet(k){ const g=new T3.Group(),M=(ge,m,x,y,z)=>{ const o=new T3.Mesh(ge,m); o.position.set(x||0,y||0,z||0); g.add(o); return o; },cy=(a,b,h)=>new T3.CylinderGeometry(a,b,h,16);
  if(k==='manger'){ const pain=new T3.Group(); [[.030,0xc98f4a,-.007],[.030,0xc98f4a,.007]].forEach(([r,c,z])=>{ const o=new T3.Mesh(cy(r,r,.15),mat(c)); o.scale.z=.62; o.position.z=z; pain.add(o); }); [[0x5d9a3a,.0335,.150],[0xe08a86,.0325,.146]].forEach(([c,r,h],i)=>{ const o=new T3.Mesh(new T3.BoxGeometry(r*2,h,.008),mat(c)); o.position.z=i?.003:-.003; pain.add(o); }); g.add(pain); g.userData.pain=pain; const p=M(cy(.036,.031,.085),mat(0xf3efe4,{side:T3.DoubleSide}),0,-.040,0); p.scale.z=.85; }
  else if(k==='boire'){ M(cy(.030,.030,.135),mat(0x9fd0ea,{transparent:true,opacity:.62,shininess:90}),0,-.010,0); M(cy(.012,.030,.030),mat(0x9fd0ea,{transparent:true,opacity:.62}),0,.072,0); M(cy(.0308,.0308,.045),mat(0x2a6fb0),0,-.012,0); M(cy(.012,.012,.014),mat(0xdfe9ef),0,.093,0); }
  else if(k==='appel') M(new T3.BoxGeometry(.074,.152,.009),mat(0x23272c,{shininess:60}));
  else if(k==='fumer'){ M(cy(.004,.004,.055),mat(0xf6f3ec),0,.018,0); M(cy(.0042,.0042,.024),mat(0xd39a55),0,.057,0); const b=M(cy(.0043,.0040,.006),mat(0xff6a1e,{emissive:0xc23a08}),0,-.012,0); b.visible=false; g.userData.braise=b; }
  else if(k==='vapoter'){ M(cy(.009,.009,.095),mat(0x3a4552,{shininess:80}),0,.005,0); M(cy(.005,.008,.018),mat(0x15181c),0,.061,0); }
  return g; }
const HAUTEUR={manger:.075,boire:.098,fumer:.069,vapoter:.068};
/* Fumée ou vapeur : quelques voiles qui montent et se dissipent */
let voile=null; function image(){ if(voile) return voile; const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'),d=x.createRadialGradient(32,32,2,32,32,31); d.addColorStop(0,'rgba(255,255,255,.75)'); d.addColorStop(.5,'rgba(255,255,255,.28)'); d.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=d; x.fillRect(0,0,64,64); return voile=new T3.CanvasTexture(c); }
function souffler(st,o,p){ const L=o.nuage||(o.nuage=[]); let s=L.find(x=>x.v<=0); if(!s){ if(L.length>9) return; s={m:new T3.Sprite(new T3.SpriteMaterial({map:image(),transparent:true,depthWrite:false,color:0xdfe3e6}))}; st.sc2.add(s.m); L.push(s); } s.v=1; s.p=p.clone(); s.c=(L.indexOf(s)%3-1)*.03; }
function nuages(st,o,dt){ const vent=(st.eq.vitre[3]||0)>.15; (o.nuage||[]).forEach(s=>{ if(s.v<=0){ s.m.visible=false; return; } s.v-=dt/(vent?1.6:3.4); s.p.y+=dt*.055; s.p.z-=dt*.10*Math.max(0,s.v); s.p.x+=dt*(vent?.22:s.c); s.m.visible=s.v>0&&o.g.visible; s.m.position.copy(s.p); s.m.scale.setScalar(.07+(1-s.v)*.30); s.m.material.opacity=.42*Math.min(1,s.v*1.6); }); }
/* ---------- Déroulement ---------- */
const commencer=G.commencer=(st,k)=>{ const g=etat(st),i=siege(st),o=occ(st,i); if(!FAITS[k]||!stable(st,o)||o.fait) return false; g.s=i; g.quand=null; g.fait=k; o.fait={k,p:'debut',t:0}; return true; };
/* Bras droit au repos : l'animation assise ne réécrit pas un os qui ne bouge pas, il garderait la pose du geste */
const BR=['upperarm_r','lowerarm_r','hand_r']; G.noterRepos=o=>{ o.repos={}; BR.forEach(n=>{ const b=os(o.h,n); if(b) o.repos[n]=b.quaternion.clone(); }); };
const reposer=(o,w)=>{ if(!o.repos) return; BR.forEach(n=>{ const b=os(o.h,n); if(b&&o.repos[n]) b.quaternion.slerp(o.repos[n],w); }); for(const n in o.doigts||{}){ const b=os(o.h,n); if(b) b.quaternion.slerp(o.doigts[n],w); } };
const finir=(st,o)=>{ if(!o||!o.fait) return; const f=o.fait; o.fait=null; reposer(o,1); if(f.g) st.sc2.remove(f.g); o.h.obj.userData.sleep=false; };
G.eveiller=(st,i)=>finir(st,occ(st,i));
G.lacher=st=>{ for(const i in st.occ||{}) finir(st,st.occ[i]); if(st.gst) st.gst.quand=null; };
/* À la demande de l'élève. Le même geste peut être revu : la réplique est posée de nouveau. */
G.demander=function(st,k){ if(G.CHIENS[k]){ G.prochain=k; dire(st,k==='guide'?'Au prochain départ, votre client viendra avec son chien guide':'Au prochain départ, votre cliente viendra avec son petit chien'); return true; } if(k==='nettoyer') return G.nettoyer(st);
  const i=siege(st); if(!permis(st)||!stable(st,occ(st,i))||st.halte||st.prise!=null){ dire(st,'Il faut un client installé dans la voiture, hors examen','warn'); return false; } if(st.gst&&occ(st,i).fait||st.dialog){ dire(st,'Votre client est déjà occupé','warn'); return false; } if((st.enf||ACCOMPAGNER.fragile(st))&&(k==='fumer'||k==='vapoter')){ dire(st,st.enf||ACCOMPAGNER.k(st)==='poussette'?'Avec un mineur à bord, fumer en voiture est interdit : votre client ne le propose pas':'Votre cliente est enceinte : elle ne fume pas','warn'); return false; } if(FAITS[k].f&&!femme(st,i)){ dire(st,'Cette situation est écrite pour une cliente : choisissez une course avec une cliente','warn'); return false; }
  const e=ECHANGES.etat(st),D=k==='appel'?Object.keys(HUMEURS):[FAITS[k].id,'miettes']; D.forEach(x=>{ if(FAITS[k].id===x||x==='miettes'||D.every(y=>e.vus[y])) delete e.vus[x]; }); e.silence=0; const g=etat(st); g.plan=null; return commencer(st,k); };
const humeur=(st,i)=>{ const e=ECHANGES.etat(st),L=Object.keys(HUMEURS).filter(k=>!e.vus[k]&&(k==='conv-secret'||femme(st,i))); return L[(Math.random()*L.length)|0]; };
/* Chaque pas de simulation */
G.maj=function(st,dt){ const g=etat(st); chien(st,dt); if(!st.occ||!st.eq) return; aerer(st,g,dt); if(!permis(st)) return;
  const i=g.s!=null?g.s:siege(st),o=occ(st,i); if(o&&o.fait&&!stable(st,o)){ finir(st,o); g.quand=null; return; } if(!stable(st,o)) return;
  if(g.plan===undefined){ const L=Object.keys(FAITS).filter(k=>(!FAITS[k].f||femme(st,i))&&!((st.enf||ACCOMPAGNER.fragile(st))&&(k==='fumer'||k==='vapoter'))); g.plan=!st.chien&&Math.random()<.5?L[(Math.random()*L.length)|0]:null; }
  if(!o.fait){ if(!g.plan||st.halte||st.prise!=null||st.arrivalZone||st.dialog||st.police||MONTEE.actif(st)) return; if(Math.abs(st.car.v)>3) g.t+=dt; const r=GEO.position(st).jusque; if(g.t>80&&(g.plan!=='dormir'||r>900)&&r>450){ const k=g.plan; g.plan=null; commencer(st,k); } return; }
  const f=o.fait,F=FAITS[f.k],e=ECHANGES.etat(st); f.t+=dt;
  if(f.k==='appel'){ e.silence=Math.max(e.silence,.4); if(f.p==='debut'&&f.t>F.t){ const h=humeur(st,i); if(!h) return finir(st,o); f.p=h; f.t=0; } else if(f.p!=='debut'){ if(f.t>2.5&&!f.dit){ e.silence=0; g.quand=HUMEURS[f.p]; } if(f.t>(f.dit?f.fin:45)){ g.quand=null; finir(st,o); } } return; }
  if(f.p==='debut'){ if(f.t>F.t) g.quand=F.q; if(f.t>F.t+45&&!st.dialog){ g.quand=null; finir(st,o); } return; } // personne n'a pu répondre : l'objet retourne dans le sac
  if(f.k==='manger'){ g.miettes=Math.min(1,g.miettes+dt/40); g.quand=f.t>25&&!e.vus.miettes&&femme(st,i)?F.q:null; if(f.t>70){ g.quand=null; finir(st,o); } }
  else if(f.k==='boire'){ if(f.t>14) finir(st,o); }
  else if(f.k==='fumer'){ g.odeur=1; if(f.t>48) finir(st,o); }
  else if(f.k==='vapoter'){ if(f.t>30) finir(st,o); }
  else if(f.k==='dormir'&&!f.rappel&&GEO.position(st).jusque<450){ f.rappel=1; dire(st,client(st)+' dort encore : touchez la personne, puis « Lui parler », pour la réveiller','warn'); } };
/* Suite de la réponse du chauffeur. pts : 1, 0,5, 0, ou null sans réponse. */
G.repondre=function(st,id,pts,i,rang){ const g=etat(st); if(id==='chien-guide'||id==='chien-compagnie') return accepter(st,id,pts,rang); const o=occ(st,i),f=o&&o.fait; if(!f) return false; g.quand=null; const suite=p=>{ f.p=p; f.t=0; };
  if(id==='manger') return pts===1?finir(st,o):suite('mange'); if(id==='miettes'){ if(pts===1) finir(st,o); return; }
  if(id==='eau') return pts===1?suite('boit'):finir(st,o); if(id==='fumer'){ if(pts!==0) return finir(st,o); st.eq.vitreBut[3]=.6; return suite('fume'); }
  if(id==='vapoter') return pts==null?suite('fume'):finir(st,o); if(id==='dormir') return st.arrivalZone?finir(st,o):suite('dort');
  if(HUMEURS[id]){ f.dit=1; f.t=0; f.fin=id==='conv-triste'?14:id==='conv-heureux'?5:.6; } };
/* ---------- Réveil : de la voix, jamais en touchant la personne ---------- */
G.reveiller=function(st,i){ const o=occ(st,i); if(!G.dort(st,i)||st.dialog) return false; const f=femme(st,i),C=[{t:'« '+(f?'Madame':'Monsieur')+', nous arrivons. » D’une voix claire',pts:1,m:'De la voix d’abord : vous tenez ce que vous aviez annoncé.',s:'Déjà ? Merci, j’ai bien dormi.'},{t:'Allumer le plafonnier sans rien dire',pts:.5,m:'La lumière réveille, mais un mot aurait évité la surprise.',s:'Hein ? On est où ?'},{t:'Lui secouer l’épaule',pts:0,m:'On ne touche pas un passager, même endormi.',s:'Ah ! Ne me touchez pas !'}],ordre=[0,1,2].sort(()=>Math.random()-.5),texte=client(st)+' dort. Comment la réveillez-vous ?'.replace('la',f?'la':'le');
  st.api.dialogue(st,{id:'reveil',who:'Vous',siege:null,text:texte,ordre,choices:C.map(c=>({t:c.t,pts:c.pts})),timeout:18,fin:k=>{ const c=C[k]; if(!c){ if(st.arrivalZone){ finir(st,o); dire(st,client(st)+' se réveille seule : la voiture ne bouge plus'.replace('seule',f?'seule':'seul')); } return; } if(k===1) st.eq.plafonnier=true; finir(st,o); ECHANGES.noter(st,{id:'reveil'},texte,{t:c.t,pts:c.pts,retour:c.m}); dire(st,(c.pts>=.5?'👍 ':'👎 ')+c.m,c.pts>=.5?'info':'warn'); st.api.dialogue(st,{id:'reponse',who:client(st),siege:i,text:c.s,choices:[{t:'Continuer',pts:0}],timeout:7,fin:()=>{}}); }}); return true; };
/* Au point de dépose, un client endormi se réveille avant de descendre. Vrai tant que l'échange dure. */
G.arrive=function(st){ for(const i in st.occ||{}) if(G.dort(st,i)) return st.dialog?true:G.reveiller(st,+i); return false; };
/* ---------- Propreté : miettes et odeur ---------- */
function aerer(st,g,dt){ if(g.odeur) G.sale.odeur=true; if(g.miettes>.2) G.sale.miettes=true; if(!G.sale.odeur||g.odeur&&siege(st)!=null&&occ(st,siege(st)).fait) return; const v=Math.max(...st.eq.vitre.map(x=>x||0)); g.air=v>.25&&Math.abs(st.car.v)>3?g.air+dt:0; if(g.air>20){ g.odeur=0; g.air=0; G.sale.odeur=false; dire(st,'L’odeur de tabac est partie : voiture aérée','ok'); } }
G.nettoyer=function(st){ if(!G.sale.miettes){ dire(st,'La banquette est propre'); return false; } if(Math.abs(st.car.v)>.3){ dire(st,'Arrêtez-vous dans un endroit sûr pour nettoyer la banquette','warn'); return false; } const i=siege(st); if(i!=null&&occ(st,i).fait&&occ(st,i).fait.k==='manger'){ dire(st,'Attendez que votre client ait fini de manger','warn'); return false; } G.sale.miettes=false; etat(st).miettes=0; dire(st,'Banquette nettoyée','ok'); return true; };
G.aerer=st=>{ st.eq.vitreBut=st.eq.vitreBut.map((v,k)=>k>1?.35:v); };
G.bilan=()=>[G.sale.miettes?'des miettes sur la banquette':'',G.sale.odeur?'une odeur de tabac':''].filter(Boolean).join(' et ');
function miettes(st,n){ let m=st.miettes; if(!m){ if(!n) return; m=st.miettes=new T3.InstancedMesh(new T3.TetrahedronGeometry(.0065),mat(0xd9a860),70); const M=new T3.Matrix4(),q=new T3.Quaternion(),e=new T3.Euler(),S=HABITACLE.SIEGES[4]; for(let k=0;k<70;k++){ const a=(k*.61803)%1,b=(k*.75488)%1,s=.6+((k*.3247)%1)*1.1; M.compose(V(S.x-.40+a*.34,S.assise+.004,S.dos-.36+b*.24),q.setFromEuler(e.set(k,k*2,k*3)),V(s,s*.7,s)); m.setMatrixAt(k,M); } st.sc2.add(m); } m.count=Math.round(70*n); m.visible=n>0; }
/* ---------- Pose, après l'animation, à chaque image ---------- */
const TETE=V(),MOI=V(),HAUT=V(),DR=V(),AV=V(),BOU=V(),MQ=new T3.Matrix4(),Q=new T3.Quaternion(),Q2=new T3.Quaternion(),E3=new T3.Euler();
/* Tête : elle repart toujours de sa pose animée, rien ne s'accumule */
function pencher(o,x,z){ const H=os(o.h,'head'); if(o.mtA&&H.quaternion.equals(o.mtA)) H.quaternion.copy(o.mt0); if(!o.gt0){ o.gt0=new T3.Quaternion(); o.gtA=new T3.Quaternion(9,9,9,9); } if(H.quaternion.equals(o.gtA)) H.quaternion.copy(o.gt0); o.gt0.copy(H.quaternion); H.updateMatrixWorld(true); H.getWorldQuaternion(Q); H.parent.getWorldQuaternion(Q2); H.quaternion.copy(Q2.invert()).multiply(Q2.clone().setFromEuler(E3.set(x,0,z)).multiply(Q)); H.updateMatrixWorld(true); o.gtA.copy(H.quaternion); }
/* Aller-retour de la main vers la bouche : 0 au repos, 1 à la bouche */
const allee=(t,T)=>{ const u=t%T; return u<1?li(u):u<2.2?1:li((3.2-u)/1); };
G.poser=function(st,dt){ if(!st.occ||!st.eq||!st.sc2) return; miettes(st,Math.max(st.gst?st.gst.miettes:0,G.sale.miettes?1:0)); poserChien(st);
  for(const i in st.occ){ const o=st.occ[i],f=o.fait; if(o.nuage) nuages(st,o,dt); if(!f||!o.h||!stable(st,o)) continue; const H=os(o.h,'head'); if(!H) continue; o.g.updateMatrixWorld(true); const b=f.t; let tx=0,tz=0,u=0;
    f.w=Math.min(1,(f.w||0)+dt*1.4); const w=li(f.w); o.h.obj.userData.sleep=f.p==='dort'||f.k==='dormir'&&b%4>2.6;
    if(f.k==='dormir'){ const p=f.p==='dort'; tx=(p?-.30:-.16)*w+Math.sin(st.t*1.1)*.012; tz=(p?-.30:0)*w; reposer(o,Math.min(1,f.w*f.w)); pencher(o,tx,tz); if(f.g) f.g.visible=false; continue; }
    const tousse=f.k==='boire'&&f.p==='debut',triste=f.p==='conv-triste',joie=f.p==='conv-heureux';
    if(tousse){ const c=b%2.2; tx=c<.9?-.16*Math.abs(Math.sin(c*10.5)):0; } if(triste) tx=-.34*w; if(f.p==='conv-secret') tx=-.10*w; if(tx) pencher(o,tx,0);
    H.getWorldPosition(TETE); BOU.set(TETE.x,TETE.y+.022,TETE.z-.120); const repos=V(TETE.x+.055,TETE.y-.255,TETE.z-.30);
    if(f.k==='appel'&&f.p==='debut'){ HAUT.set(0,.90,.43).normalize(); AV.set(-1,0,0); DR.crossVectors(HAUT,AV); MOI.set(TETE.x+.098,TETE.y+.040+Math.sin(b*.9)*.003,TETE.z-.045); MOI.lerp(repos,1-w); }
    else { const mange=f.p==='mange'||f.p==='boit'||f.p==='fume'||f.k==='vapoter'; u=mange?allee(b,f.k==='manger'?6.5:f.k==='boire'?6:8):tousse?1:0; const a=u*(f.k==='boire'?1.15:.95); HAUT.set(0,Math.cos(a),Math.sin(a)); if(tousse) HAUT.set(0,1,0); AV.set(0,-HAUT.z,HAUT.y); DR.set(1,0,0); MOI.copy(repos); if(triste) repos.set(TETE.x-.005,TETE.y+.055,TETE.z-.168); if(joie) repos.set(TETE.x+.15,TETE.y-.13+Math.abs(Math.sin(b*5))*.07*Math.max(0,1-b/6),TETE.z-.22); MOI.copy(repos); if(u&&!tousse) MOI.lerp(V(BOU.x,BOU.y,BOU.z).addScaledVector(HAUT,-(HAUTEUR[f.k]||0)*(f.k==='manger'?1-.55*Math.min(1,b/70):1)-.004),u); else if(tousse) MOI.set(TETE.x+.005,TETE.y+.01,TETE.z-.165); }
    REGARDS.saisir(o,MOI,HAUT,DR,AV);
    const vu=!tousse&&!triste&&!joie; if(vu&&!f.g){ f.g=objet(f.k); st.sc2.add(f.g); } if(f.g){ f.g.visible=vu&&o.g.visible; f.g.position.copy(MOI); f.g.quaternion.setFromRotationMatrix(MQ.makeBasis(DR,HAUT,AV)); if(f.g.userData.pain&&f.p==='mange'){ const r=1-.55*Math.min(1,b/70); f.g.userData.pain.scale.y=r; f.g.userData.pain.position.y=-.075*(1-r); } if(f.g.userData.braise) f.g.userData.braise.visible=f.p==='fume'; }
    if((f.p==='fume'||f.k==='vapoter')&&dt>0){ const T=8,c=b%T; if(c>2.6&&c<4.2&&(f.souf=(f.souf||0)-dt)<=0){ f.souf=.24; souffler(st,o,V(BOU.x,BOU.y,BOU.z-.05)); } } } };
/* ---------- Chiens ---------- */
/* Prévu avant la montée : le chien attend sur le trottoir avec la personne */
const seulAr=st=>{ const E=Object.keys(VIE.equipage(st,true)); return E.length===2&&E.includes('4')&&PLACES.liste(st.voiture).includes(2)&&PLACES.liste(st.voiture).includes(3); };
G.preparer=function(st){ if(st.acp||st.chien!==undefined||!permis(st)||st.T.reseau) return; st.chien=null; const f=femme(st,4); let k=G.prochain; G.prochain=null; if(k==='aucun') return; if(!seulAr(st)||k==='compagnie'&&!f){ if(k) dire(st,k==='compagnie'&&!f?'Le petit chien voyage avec une cliente : choisissez une autre course':'Le chien a besoin d’un client seul, à l’arrière','warn'); return; } if(!k&&Math.random()<.14) k=f&&Math.random()<.5?'compagnie':'guide'; if(!k) return;
  const D=st.chien={k,etat:'trottoir',t:0,s0:st.car.s}; D.g=modele(k); D.g.scale.setScalar(k==='guide'?.95:.46); st.scene.add(D.g);
  if(k==='compagnie'){ const h=VIE.creer({sexe:'f',graine:.41,haut:0x3f6b57}); if(h){ D.ami=new T3.Group(); D.ami.add(h.obj); D.ami.userData.h=h; h.play('Idle_Loop',0); st.scene.add(D.ami); } } };
/* Le chien guide porte son harnais blanc, dehors comme dans la voiture */
function modele(k){ const g=SCENETTES.chien(k==='guide'?[0xa87c48,0xc9a878]:[0x5a3a22,0xc9a271]); if(k==='guide') [[.135,.012,.46,.10,2*PI],[.10,.008,.60,-.02,PI]].forEach(([R,e,y,z,a])=>{ const h=new T3.Mesh(new T3.TorusGeometry(R,e,8,28,a),mat(0xf2f2ee)); h.position.set(0,y,z); g.userData.corps.add(h); }); return g; }
/* Ce que demande le client à la portière, à la place de l'accueil habituel */
G.demande=st=>st.chien&&st.chien.etat==='trottoir'?st.chien.k==='guide'?'chien-guide':'chien-compagnie':null;
function accepter(st,id,pts,rang){ const D=st.chien; if(!D) return; if(id==='chien-guide'){ if(pts===1) G.avancerSiege(st); if(pts===0){ st.fauter(rang===2?'Supplément demandé pour un chien guide : c’est interdit':'Refus d’un chien guide : c’est une infraction',2,'chienguide'); dire(st,'Votre client connaît ses droits : il monte avec son chien'.replace('il monte',femme(st,4)?'elle monte':'il monte'),'warn'); } D.ou='sol'; return; }
  if(pts===.5){ D.etat='reste'; dire(st,'Son amie garde le chien : la course part sans lui'); return; } D.ou=pts===0?'avant':'sac'; }
/* Le siège avant droit, s'il est vide, avance pour laisser de la place au sol */
G.avancerSiege=st=>{ if(!st.siegeP||st.aBord&&st.aBord[1]||st.siegeAvance) return; st.siegeAvance=.001; };
const boule=(g,x,y,z,a,b,c,m)=>{ const o=new T3.Mesh(new T3.SphereGeometry(1,18,14),m); o.scale.set(a,b,c); o.position.set(x,y,z); g.add(o); return o; };
function monter(st,D){ if(D.etat!=='trottoir') return; D.etat='bord'; D.g.visible=false; const S=HABITACLE.SIEGES,g=D.b=modele(D.k),u=g.userData;
  if(!D.ou) D.ou=D.k==='guide'?'sol':'sac'; if(D.ou==='avant'&&(st.aBord&&st.aBord[1]||!PLACES.liste(st.voiture).includes(1))) D.ou='sac';
  if(D.ou==='sol'){ u.corps.position.y=-.29; u.pat.forEach((p,k)=>{ p.position.y=.125; p.rotation.x=k<2?-1.45:-1.35; }); g.scale.setScalar(.84); g.rotation.y=PI/2; g.position.set(-.30,.285,.74); }
  else if(D.ou==='sac'){ g.scale.setScalar(.42); g.rotation.y=PI; g.position.set(S[3].x-.13,S[3].assise-.02,1.06); u.pat.forEach(p=>{ p.visible=false; }); u.queue.visible=false; const s=new T3.Group(),c=mat(0x34507a),x=S[3].x-.13; const bo=(w,h,l,a,b,d,m)=>{ const o=new T3.Mesh(new T3.BoxGeometry(w,h,l),m||c); o.position.set(a,b,d); s.add(o); }; bo(.24,.02,.38,x,S[3].assise+.012,1.06); [-.115,.115].forEach(k=>bo(.012,.23,.38,x+k,S[3].assise+.12,1.06)); [-.185,.185].forEach(k=>bo(.24,k<0?.17:.23,.012,x,S[3].assise+(k<0?.09:.12),1.06+k)); const an=new T3.Mesh(new T3.TorusGeometry(.10,.008,8,20,PI),mat(0x22344f)); an.position.set(x,S[3].assise+.23,1.12); s.add(an); st.sc2.add(s); D.sac=s; }
  else { u.corps.rotation.x=-.42; u.corps.position.y=-.10; u.corps.position.z=.05; [2,3].forEach(k=>{ u.pat[k].rotation.x=-1.2; u.pat[k].position.y=.16; }); g.scale.setScalar(.46); g.rotation.y=PI; D.z0=S[1].dos-.32; g.position.set(S[1].x,S[1].assise+.02,D.z0); D.h0=st.harsh||0; }
  st.sc2.add(g); }
function chien(st,dt){ const D=st.chien; if(!D) return; D.t+=dt; const o=occ(st,4),b=st.bord; if(!b) return;
  if(D.etat==='trottoir'){ if(!MONTEE.enMontee(st)&&b.etat==='assis') monter(st,D); else { const p=b.L.find(x=>x.i===4); if(p&&(p.k==='tourne'||p.k==='boucle'||p.k==='assis')) monter(st,D); } }
  if(D.etat==='bord'&&b.etat==='descend'){ const p=b.L.find(x=>x.i===4); if(p&&['marche','ferme','salue','part','fini'].includes(p.k)){ D.etat='trottoir2'; D.g.visible=true; D.x=null; [D.b,D.sac].forEach(x=>{ if(x) x.visible=false; }); } }
  if(D.etat==='bord'&&D.ou==='avant'&&!D.tombe&&(st.harsh||0)>D.h0){ D.tombe=1; st.fauter('Chien libre sur le siège avant : il a été projeté au freinage',1,'chienlibre'); }
  if(D.etat!=='bord'){ const A=st.api,T=st.T,c=st.car,pas=D.etat==='reste'||!o||!o.g?null:[c.s-o.g.position.z-.62,c.d+o.g.position.x+.18]; if(D.etat==='reste'||D.ami){ if(!D.amiP) D.amiP=[D.s0-3.1,A.edgeR(T.A[A.idx(T,D.s0)])+1.75]; }
    const but=D.etat==='reste'?[D.amiP[0]+.55,D.amiP[1]]:pas; if(but){ const bord=A.edgeR(T.A[A.idx(T,but[0])])+.22; but[1]=Math.max(but[1],bord); if(D.x==null){ D.x=but[0]; D.d=but[1]; } const dx=but[0]-D.x,dd=but[1]-D.d,L=Math.hypot(dx,dd),v=Math.min(L,1.5*dt); D.va=L>.04?1.5:0; if(L>.04){ D.x+=dx/L*v; D.d+=dd/L*v; const w0=A.wpos(T,D.x-dx/L,D.d-dd/L,0),w1=A.wpos(T,D.x,D.d,0); D.cap=Math.atan2(w1[0]-w0[0],w1[2]-w0[2]); } const w=A.wpos(T,D.x,D.d,.15); D.g.position.set(w[0],w[1],w[2]); if(D.cap!=null) D.g.rotation.y=D.cap; } }
  if(D.ami&&D.amiP){ const A=st.api,T=st.T,w=A.wpos(T,D.amiP[0],D.amiP[1],.15),v=A.wpos(T,st.car.s,st.car.d,0); D.ami.position.set(w[0],w[1],w[2]); D.ami.rotation.y=Math.atan2(v[0]-w[0],v[2]-w[2]); if(st.car.s-D.s0>60){ VIE.oter(st,D.ami); D.ami=null; if(D.etat==='reste') D.g.visible=false; } } }
function poserChien(st){ if(st.siegeAvance&&st.siegeAvance<.12){ const p=Math.min(.12,st.siegeAvance+.004)-st.siegeAvance; st.siegeAvance+=p; if(st.siegeAvance>.1199) st.siegeAvance=.12; st.siegeP.forEach(m=>{ m.position.z-=p; }); }
  const D=st.chien; if(!D) return; const t=st.t,bouge=(g,v)=>{ const u=g.userData; u.queue.rotation.z=Math.sin(t*(v?9:3))*.35; if(v) u.pat.forEach((p,k)=>{ p.rotation.x=Math.sin(t*11+(k===0||k===3?0:PI))*.45; }); }; if(D.g&&D.g.visible){ bouge(D.g,D.va); if(!D.va) D.g.userData.pat.forEach(p=>{ p.rotation.x=0; }); }
  if(D.b&&D.b.visible){ bouge(D.b,0); D.b.userData.corps.scale.y=1+Math.sin(t*2.2)*.012; if(D.tombe){ D.gl=Math.min(1,(D.gl||0)+.03); const u=li(D.gl); D.b.position.z=D.z0-.44*u; D.b.position.y=HABITACLE.SIEGES[1].assise+.02-.27*u; } } }
/* Solides sur le trottoir, pour que les passants les contournent : [position le long de la route, écart, rayon] */
G.genent=st=>{ const D=st.chien; return !D?[]:[D.ami&&D.amiP?[D.amiP[0],D.amiP[1],.26]:null,D.etat!=='bord'&&D.x!=null&&D.g.visible?[D.x,D.d,.30]:null].filter(Boolean); };
G.fin=st=>{ G.lacher(st); const D=st.chien; if(D&&D.ami){ VIE.oter(st,D.ami); D.ami=null; } };
window.GESTES=G;
})();
