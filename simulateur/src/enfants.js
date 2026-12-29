/* VTC SIMULATOR : enfants à bord. Un enfant de quatre ou huit ans avec son parent, ou un mineur de douze ans seul.
   Règles [OFFICIEL], consultées le 28/12/2026 : moins de 10 ans, dispositif homologué adapté et place arrière (justice.fr, fiche « Ceinture de sécurité, siège auto ») ;
   harnais jusqu'à 1 m, réhausseur avec dossier au-delà et jusqu'à 10 ans, tailles à vérifier sur l'étiquette du siège (dépliant de la Sécurité routière, novembre 2024). La dispense citée vise les taxis et les transports en commun, pas les VTC.
   Tailles des enfants, sièges de démonstration et fréquence des courses avec enfant : [ESTIMÉ]. Aucun bébé : le siège dos à la route n'est pas représenté. */
(function(){
'use strict';
const T3=THREE,F={prochain:null},V=(x,y,z)=>new T3.Vector3(x,y,z),li=x=>{ x=x<0?0:x>1?1:x; return x*x*(3-2*x); };
/* k : échelle du modèle d'enfant pour la taille voulue */
const AGES={4:{k:.90,taille:'98 cm',bon:'harnais',haut:0xd98a2b,bas:0x35527a},8:{k:1.17,taille:'1,28 m',bon:'rehausseur',haut:0x3f8f6a,bas:0x33383f},12:{k:1.38,taille:'1,51 m',bon:'ceinture',haut:0x4a5fa8,bas:0x2b2f36}};
const NOMS={harnais:'Siège à harnais',rehausseur:'Réhausseur avec dossier',ceinture:'Ceinture seule',genoux:'Sur les genoux'};
/* h : épaisseur sous l'enfant ; d : épaisseur dans son dos */
const COTES={harnais:{h:.10,d:.10},rehausseur:{h:.115,d:.07},ceinture:{h:0,d:0},genoux:{h:0,d:0}};
const dire=(st,t,k)=>st.api.toast(st,t,k||'info'),occ=(st,i)=>st.occ&&st.occ[i];
F.place=st=>st.enf?st.enf.i:null; F.tient=(st,i)=>+i===4&&!!st.enf&&st.enf.siege==='genoux'; F.seul=st=>!!(st.enf&&st.enf.seul); F.nom=st=>st.enf&&st.enf.sexe==='f'?'Lina':'Sacha';
F.bon=st=>!st.enf||st.enf.siege===AGES[st.enf.age].bon;
const stable=o=>o&&o.h&&!o.bouge&&!o.dehors;
/* Avant que les personnes soient créées : la course a-t-elle un enfant ? Au hasard seulement dans les vraies courses de l'application (option enfants). */
F.prevoir=function(st){ if(st.enf!==undefined) return; st.enf=null; let k=F.prochain; F.prochain=null; if(k==='aucun') return; const voulu=!!k; if(!k){ if(!st.opts.enfants||Math.random()>.16) return; k=['4','8','12'][(Math.random()*3)|0]; }
  if(!AIDES.avecClient(st)||st.mode==='exam'||st.opts.mode2==='guide'||st.opts.scenario||st.opts.fantaisie||!st.opts.montee) return; const L=VIE.equipage(st,true),P=PLACES.liste(st.voiture); if(Object.keys(L).length!==2||!L[4]||!P.includes(2)){ if(voulu) dire(st,'Un enfant voyage avec un seul adulte, dans une voiture qui a une banquette arrière','warn'); return; }
  const age=+k,A=AGES[age],sexe=age!==4&&(st.opts.clientName||'').length%2?'f':'m' /* la réplique des quatre ans parle d'un garçon */,e={enfant:true,age,sexe,graine:.37,haut:A.haut,bas:A.bas}; st.enf={age,sexe,i:age===12?4:2,seul:age===12,siege:null,t:{},fait:{},r:0}; if(age===12) L[4]=e; else L[2]=e; };
/* ---------- Sièges ---------- */
function siege(k){ const g=new T3.Group(),mat=c=>new T3.MeshPhongMaterial({color:c,shininess:14}),n=mat(0x24282d),c=mat(k==='harnais'?0x8e2f3a:0x2f5f86),B=(w,h,l,x,y,z,m,rx)=>{ const o=new T3.Mesh(HABITACLE.arrondi(w,h,l,Math.min(w,h,l)*.4,Math.min(w,h,l)*.2),m); o.position.set(x,y,z); o.rotation.x=rx||0; g.add(o); return o; };
  // origine : bord arrière du coussin, au contact du dossier de la voiture ; z négatif vers l'avant
  if(k==='harnais'){ B(.42,.09,.31,0,.045,-.195,n); B(.32,.025,.27,0,.092,-.20,c); B(.38,.56,.06,0,.35,-.040,n,.14); B(.28,.45,.02,0,.33,-.080,c,.14); [-1,1].forEach(s=>{ B(.045,.13,.27,s*.195,.13,-.19,n); B(.04,.30,.12,s*.185,.36,-.08,n,.14); B(.045,.17,.15,s*.150,.56,-.06,c,.14); }); }
  else { B(.42,.10,.33,0,.05,-.205,n); B(.36,.02,.31,0,.106,-.205,c); B(.36,.58,.045,0,.40,-.035,n,.14); B(.28,.46,.015,0,.38,-.066,c,.14); [-1,1].forEach(s=>{ B(.045,.05,.26,s*.205,.13,-.20,n); B(.045,.20,.16,s*.175,.66,-.06,c,.14); }); }
  return g; }
/* Position assise de l'enfant selon le siège posé sous lui */
F.asseoir=function(st,o,S){ const e=st.enf,k=AGES[e.age].k,s=e.siege||AGES[e.age].bon,C=COTES[s],p=o.siege.p; o.enfant=true; o.g.scale.setScalar(k); o.siege.k=k; o.siege.pos=s==='genoux'?poseGenoux(p,k):V(S.x+p.x*k,S.assise+C.h+(C.h?.078:.058)*k/.9-p.y*k,S.dos-C.d-.080*k/.9+p.z*k); };
const poseGenoux=(p,k)=>{ const S=HABITACLE.SIEGES[4]; return V(S.x-.03+p.x*k,S.assise+.215-p.y*k,S.dos-.36+p.z*k); };
function poser(st,s){ const e=st.enf,o=occ(st,e.i); e.siege=s; if(e.g){ st.sc2.remove(e.g); e.g=null; } if(s==='harnais'||s==='rehausseur'){ const S=HABITACLE.SIEGES[e.i]; e.g=siege(s); e.g.position.set(S.x,S.assise-.005,S.dos-.045); st.sc2.add(e.g); } if(!o||!o.siege) return; F.asseoir(st,o,HABITACLE.SIEGES[e.i]); if(!o.bouge){ o.g.position.copy(o.siege.pos); MONTEE.detacher(st,o); } if(s==='genoux') o.libreC=1e12; else if(o.libreC>=1e12) o.libreC=0; }
F.installer=function(st,s){ poser(st,s); const e=st.enf; e.faute=0; if(s!=='genoux') dire(st,NOMS[s]+(s==='ceinture'?' : l’enfant est sur la banquette':' installé à l’arrière gauche'),F.bon(st)?'ok':'warn'); };
/* Harnais : deux bretelles posées sur le buste, une boucle entre les jambes. Vrai si l'enfant a son harnais à la place de la ceinture. */
F.harnais=function(st,i,o){ const e=st.enf; if(!e||+i!==e.i||e.siege!=='harnais') return false; const B={}; o.g.updateMatrixWorld(true); o.h.obj.traverse(x=>{ if(x.isBone) B[x.name]=x; }); const w=n=>B[n].getWorldPosition(V(0,0,0)),P=w('pelvis'),U=w('upperarm_l'),G=new T3.Group(),M=MONTEE.sommets(o.h,MONTEE.SANS_ENFANT),peau=(x,y,z)=>{ let m=9; for(let j=0;j<M.length;j+=3) if(Math.abs(M[j]-x)<.03&&Math.abs(M[j+1]-y)<.03&&M[j+2]<m) m=M[j+2]; return m<9?m-.009:z; },m=new T3.MeshLambertMaterial({color:0x1b1d20,side:T3.DoubleSide}),y0=P.y+.055,y1=U.y+.035;
  [-1,1].forEach(s=>{ const L=[]; for(let j=0;j<=12;j++){ const u=j/12,x=P.x+s*(.012+.050*li(u*1.6)),y=y0+(y1-y0)*u; L.push(V(x,y,peau(x,y,P.z-.10))); } L.push(V(P.x+s*.062,y1+.03,P.z+.02)); const a=[],ix=[]; L.forEach((p,j)=>{ a.push(p.x-.014,p.y,p.z,p.x+.014,p.y,p.z); if(j<L.length-1) ix.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2); }); const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.Float32BufferAttribute(a,3)); g.setIndex(ix); g.computeVertexNormals(); G.add(new T3.Mesh(g,m)); });
  const b=new T3.Mesh(new T3.BoxGeometry(.045,.05,.018),new T3.MeshLambertMaterial({color:0xb3261e})); b.position.set(P.x,y0,peau(P.x,y0,P.z-.10)-.006); G.add(b); st.sc2.add(G); o.ceint=G; return true; };
/* ---------- À la portière ---------- */
function choisir(st){ const e=st.enf,A=AGES[e.age],par=(VIE.equipage(st,true)[4]||{}).sexe==='f'?'Votre cliente':'Votre client',C=[{s:'harnais',t:'Le siège à harnais',m:e.age===4?'Jusqu’à 1 m environ, le harnais retient le mieux. Vérifiez toujours l’étiquette du siège.':'Trop petit : le harnais est prévu jusqu’à 1 m environ. Il faut un réhausseur avec dossier.'},{s:'rehausseur',t:'Le réhausseur avec dossier',m:e.age===8?'Au-delà d’1 m et jusqu’à 10 ans, le réhausseur place la ceinture sur l’épaule, pas sur le cou.':'Trop tôt : le réhausseur est prévu au-delà d’1 m. À cette taille, il faut le harnais.'},{s:'ceinture',t:'La ceinture seule',m:'Avant 10 ans, un siège adapté est obligatoire. La ceinture seule passe sur le cou et le ventre.'}];
  st.api.dialogue(st,{id:'siege-enfant',who:par,siege:null,text:(e.sexe==='f'?'Ma fille a ':'Mon fils a ')+(e.age===4?'quatre':'huit')+' ans et mesure '+A.taille+'. Quel siège installez-vous ?',ordre:[0,1,2].sort(()=>Math.random()-.5),choices:C.map(c=>({t:c.t,pts:c.s===A.bon?1:0})),timeout:22,fin:k=>{ const c=C[k]; if(!c){ F.installer(st,A.bon); dire(st,par+' installe elle-même le bon siège'.replace('elle-même',par==='Votre cliente'?'elle-même':'lui-même'),'warn'); return; } const p=c.s===A.bon?1:0; F.installer(st,c.s); ECHANGES.noter(st,{id:'siege-enfant'},'Siège pour un enfant de '+e.age+' ans, '+A.taille,{t:c.t,pts:p,retour:c.m}); dire(st,(p?'👍 ':'👎 ')+c.m,p?'info':'warn'); }}); }
/* Première demande avant de monter. Vrai si un échange commence. */
F.accueil=function(st){ const e=st.enf; if(!e||e.accueilli) return false; e.accueilli=1; if(e.seul){ ECHANGES.dire(st,CATALOGUE.find(d=>d.id==='mineur-seul'),4); return true; } if(e.age===4){ ECHANGES.dire(st,CATALOGUE.find(d=>d.id==='enfant-sans-siege'),4); return true; } choisir(st); return true; };
/* La suite, une fois la première réponse donnée : choisir le siège */
F.suite=function(st){ const e=st.enf; if(!e||!e.aChoisir||st.dialog) return false; e.aChoisir=0; choisir(st); return true; };
F.repondre=function(st,id,pts,rang){ const e=st.enf; if(!e) return; if(id==='enfant-sans-siege'){ if(pts===0) F.installer(st,'genoux'); else if(pts===1) e.aChoisir=1; else F.installer(st,AGES[4].bon); }
  if(id==='mineur-seul'){ e.siege='ceinture'; if(pts===1) dire(st,'Appel simulé : sa mère confirme la course et l’adresse d’arrivée','ok'); else if(pts===0){ st.fauter(rang===2?'Enfant laissé seul sans vérifier qu’il est en sécurité':'Mineur seul pris en charge sans l’accord d’un parent',1,'mineur'); dire(st,'Sa mère appelle : elle confirme la course [SIMULÉ]'.replace(' [SIMULÉ]',''),'warn'); } }
  if(id==='enfant-se-detache'){ e.compte=0; if(pts===1) dire(st,'Arrêtez-vous dès que possible : son parent le rattachera'.replace('le rat',e.sexe==='f'?'la rat':'le rat')); } };
/* Au départ sans passer par la portière (bouton Passer, délai) : le parent a posé le bon siège */
F.defaut=st=>{ const e=st.enf; if(e&&!e.siege){ e.aChoisir=0; poser(st,AGES[e.age].bon); } };
/* À l'arrêt, on peut changer d'avis */
F.demander=function(st,k){ if(AGES[k]){ F.prochain=k; dire(st,k==='12'?'Au prochain départ, un enfant de douze ans attendra seul':'Au prochain départ, votre client viendra avec un enfant de '+(k==='4'?'quatre':'huit')+' ans'); return true; } const e=st.enf,o=e&&occ(st,e.i); if(!e||e.seul||!stable(o)||MONTEE.actif(st)||st.dialog){ dire(st,'Il faut un enfant installé avec son parent','warn'); return false; }
  if(k==='siege'){ if(Math.abs(st.car.v)>.3){ dire(st,'Arrêtez-vous dans un endroit sûr pour changer de siège','warn'); return false; } choisir(st); return true; }
  if(k==='detache'){ if(e.siege==='genoux'||e.libre){ dire(st,'L’enfant n’est déjà pas attaché','warn'); return false; } const E=ECHANGES.etat(st); delete E.vus['enfant-se-detache']; E.silence=0; detacher(st); return true; } return false; };
const detacher=st=>{ const e=st.enf; e.libre=1; e.compte=0; e.tl=0; occ(st,e.i).libreC=1e12; };
/* Fait constaté pour une réplique d'enfant */
F.attend=function(st,d){ const e=st.enf,t=e&&e.r; if(!e||!stable(occ(st,e.i))) return false; const q=d.quand; return q==='conversation'?t>45:q==='trajet long'?t>130:q==='ceinture detachee en roulant'?!!e.libre&&e.tl>2&&Math.abs(st.car.v)>3:q==='sirene derriere'?ECHANGES.CAT[q](st):false; };
/* ---------- Chaque pas de simulation ---------- */
F.maj=function(st,dt){ const e=st.enf; if(!e||!st.occ) return; const o=occ(st,e.i); if(!stable(o)||MONTEE.actif(st)) return; F.defaut(st); const v=Math.abs(st.car.v);
  if(e.siege==='genoux'&&!e.la){ e.la=1; e.gl=0; } if(v>3) e.r+=dt; if(st.mode==='exam') return;
  if(v>2.8&&!F.bon(st)&&!e.faute){ e.faute=1; st.fauter(e.siege==='genoux'?'Enfant sur les genoux : au moindre choc, personne ne peut le retenir':'Enfant de moins de 10 ans sans siège adapté à sa taille',2,'enfantsiege'); }
  if(e.libre){ e.tl+=dt; if(v>2.8) e.compte+=dt; if(e.compte>25&&!e.fd){ e.fd=1; st.fauter('Enfant détaché : arrêtez-vous pour que son parent le rattache',2,'enfantsiege'); } e.arr=v<.3&&!st.dialog?(e.arr||0)+dt:0; if(e.arr>3){ e.libre=0; e.fd=0; e.arr=0; o.libreC=0; dire(st,'Son parent a rattaché l’enfant : vous pouvez repartir','ok'); } }
  else if(!e.tire&&e.r>90&&e.siege!=='genoux'&&!e.seul){ e.tire=1; if(Math.random()<.4) detacher(st); } };
/* À chaque image : l'enfant tenu sur les genoux, les bras du parent autour de lui */
F.poser=function(st){ const e=st.enf; if(!e) return; if(e.g) e.g.visible=st.temoin!=='ar'||!PLACES.avant(e.i); const o=occ(st,e.i),p=occ(st,4); if(e.siege!=='genoux'||!stable(o)||!stable(p)||GESTES.occupe(p)) return; const P=o.g.localToWorld(o.siege.p.clone()); P.y+=.10; [['l',-1],['r',1]].forEach(([c,s])=>{ const b=c; VIE.bras(p.h,b,V(P.x+s*.055,P.y,P.z-.125)); }); };
F.fin=st=>{ if(st.enf&&st.enf.g&&st.sc2) st.sc2.remove(st.enf.g); };
window.ENFANTS=F;
})();
