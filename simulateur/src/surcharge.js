/* VTC SIMULATOR : au point de prise en charge, une personne de trop, ou trop de bagages. Mêmes étapes que rencontre.js, qui appelle ces deux scènes.
   Une ceinture par personne : le port de la ceinture est obligatoire pour chaque passager [OFFICIEL], code de la route, article R412-1.
   Chargement : toutes précautions utiles pour qu'il ne cause ni dommage ni danger [OFFICIEL], code de la route, article R312-19.
   Le coffre du simulateur tient trois valises, quel que soit le modèle à une banquette [SIMULÉ]. Vélo plié, guitare, durées et fréquence : [ESTIMÉ]. Dessins par calcul. */
(function(){
'use strict';
const T3=THREE,R=RENCONTRE,O=R.outils,NB=['','un','deux','trois','quatre','cinq','six','sept','huit','neuf'],S={},va=O.va;
const maj=t=>t.charAt(0).toUpperCase()+t.slice(1),pleines=st=>Object.keys(VIE.equipage(st,true)).length-1;
const banquette=st=>!PLACES.rangs(st.voiture);
const remplir=(st,n,sacs)=>{ st.opts.passagers=n; st.aBord=null; ACCESSOIRES.etat(st).n=sacs; };
/* Tout le monde est chargé, puis se tient sur le trottoir ; faux tant que ce n'est pas prêt */
function arriver(st,D){ const o=st.occ,i=o?Object.keys(o):[]; if(i.length<=pleines(st)||!i.every(k=>o[k].h)||!o[i[1]].siege||!st.eq) return false; MONTEE.preparer(st); MONTEE.regarder(st,'trottoir'); D.pret=1; va(D,'arrive'); return true; }
/* Attente commune : personne n'est prêt après neuf secondes, la montée ordinaire reprend */
function attente(st,D,dt){ if(D.pret) return false; if(arriver(st,D)) return true; if(st.bord.t>9) va(D,'fini'); else st.bord.t+=0; return true; }
const avance=st=>Math.abs(st.car.s-st.bord.s0)>4;

/* ---------- Une personne de trop ---------- */
S.groupe={ id:'trop-passagers',nom:'Une personne de trop',annonce:'Au prochain départ, il y aura une personne de trop',
  refus:st=>!banquette(st)||PLACES.clients(st.voiture)<3?'Cette situation se joue dans une voiture à une seule banquette arrière, avec au moins trois places pour les clients':'',
  prevoir(st){ st.opts.bagages='Aucun'; remplir(st,PLACES.clients(st.voiture),0); },
  maj(st,dt,D){ const c=st.car,n=pleines(st),z=1.25+.68*n; if(attente(st,D,dt)) return D.e!=='fini'; st.bord.t=0; if(avance(st)){ O.partir(st); return true; }
    if(!D.x&&!D.sans){ D.x=O.creer(st,{sexe:n%2?'f':'m',graine:.61,haut:0x7c5a2e},c.s-z,Math.max(c.d+2.47,O.bord(st,c.s-z)+.35)); if(!D.x) D.sans=1; else D.p=[D.x.s,D.x.d]; } const x=D.x;
    if(D.e==='arrive'){ if(x) O.attend(st,x,'Idle_Loop',dt); if(!D.dit&&D.t>1.6&&!st.dialog) O.poser(st,D); else if(D.dit&&!st.dialog&&D.t>1.8){ if(D.rep===0&&x) va(D,'porte'); else { O.dire(st,D.rep==null?'Sans réponse, le groupe se partage : une personne prendra une autre voiture':'Le groupe commande une deuxième voiture : une personne l’attend ici',D.rep==null?'warn':'ok'); va(D,'fini'); return false; } } return true; }
    if(D.e==='porte'){ st.eq.porteBut[3]=1; O.temps(st,D,dt); if(!D.la){ if(!D.cote) D.cote=O.marche(st,x,c.s-z,c.d+1.66,1.3,dt)?1:0; else if(O.marche(st,x,c.s-2.05,c.d+1.66,1.3,dt)||D.t>12){ D.la=1; D.t=0; MONTEE.regarder(st,'porte'); } return true; }
      O.anim(x,D.t<1.6?'Interact':'Idle_LookAround_Loop'); O.pose(st,x,O.versPoint(st,x,c.s-1.2,c.d),dt); if(D.t>1.6&&!D.vu){ D.vu=1; O.dire(st,maj(NB[n])+' ceintures pour '+NB[n+1]+' personnes : la dernière ne peut pas s’attacher, elle renonce','warn'); } if(D.t>4) va(D,'renonce'); return true; }
    if(D.e==='renonce'){ O.temps(st,D,dt); if(!D.rc) D.rc=O.marche(st,x,c.s-z,c.d+1.66,1.3,dt)?1:0; else if(O.marche(st,x,D.p[0],D.p[1],1.3,dt)||D.t>12){ st.eq.porteBut[3]=0; va(D,'fini'); return false; } return true; }
    return true; },
  /* La personne restée sur le trottoir téléphone jusqu'à ce que la voiture soit loin */
  apres(st,dt,D){ if(!D.x) return; if(Math.abs(st.car.s-D.x.s)>70) D.x=O.oter(st,D.x); else { O.anim(D.x,'Idle_TalkingPhone_Loop'); O.pose(st,D.x); } },
  passer(){},
  repondre(st,D,pts){ if(pts===0) st.fauter('Passager de trop accepté : une place et une ceinture par personne',2,'surnombre'); },
  phrase:(st,D)=>({debut:'Votre groupe arrive',arrive:maj(NB[pleines(st)+1])+' personnes pour '+NB[pleines(st)]+' places',porte:D.la?'Il ne reste aucune ceinture':'La dernière personne s’avance vers la voiture',renonce:'La dernière personne revient sur le trottoir',parti:'Vous êtes parti sans vos clients'}[D.e]||'') };

/* ---------- Trop de bagages ---------- */
const M=(c,s)=>new T3.MeshPhongMaterial({color:c,shininess:s==null?25:s});
function velo(){ const g=new T3.Group(),n=M(0x16181b),a=M(0xb0b7bd,90),k=M(0xc4511f,60),Y=new T3.Vector3(0,1,0),tube=(p,q,r,m)=>{ const A=new T3.Vector3(...p),d=new T3.Vector3(...q).sub(A),o=new T3.Mesh(new T3.CylinderGeometry(r,r,d.length(),10),m); o.position.copy(A).addScaledVector(d,.5); o.quaternion.setFromUnitVectors(Y,d.normalize()); g.add(o); };
  [-.07,.07].forEach(x=>{ const t=new T3.Mesh(new T3.TorusGeometry(.185,.018,10,32),n); t.rotation.y=Math.PI/2; t.position.set(x,.203,0); g.add(t); for(let i=0;i<8;i++) tube([x,.203,0],[x,.203+Math.sin(i*Math.PI/4)*.175,Math.cos(i*Math.PI/4)*.175],.0025,a); const m=new T3.Mesh(new T3.CylinderGeometry(.02,.02,.06,12),a); m.rotation.z=Math.PI/2; m.position.set(x,.203,0); g.add(m); });
  tube([.0,.10,-.20],[0,.10,.20],.012,a); tube([0,.30,-.24],[0,.30,.22],.022,k); tube([0,.30,.20],[0,.10,.20],.016,k); tube([0,.30,-.20],[0,.62,-.24],.014,a); tube([0,.30,.16],[0,.60,.20],.014,a); tube([-.12,.60,.20],[.10,.60,.20],.011,n); const s=new T3.Mesh(new T3.SphereGeometry(1,18,10),n); s.scale.set(.065,.03,.13); s.position.set(0,.645,-.24); g.add(s); return g; }
function guitare(){ const g=new T3.Group(),n=M(0x1d2024,35),a=M(0xa6adb3,80),c=new T3.Shape(); c.moveTo(-.17,.0); c.bezierCurveTo(-.24,.10,-.21,.28,-.13,.34); c.bezierCurveTo(-.17,.42,-.16,.52,-.06,.56); c.lineTo(-.055,.98); c.lineTo(.055,.98); c.lineTo(.06,.56); c.bezierCurveTo(.16,.52,.17,.42,.13,.34); c.bezierCurveTo(.21,.28,.24,.10,.17,0); c.closePath();
  const b=new T3.Mesh(new T3.ExtrudeGeometry(c,{depth:.10,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:14}),n); b.position.set(0,.012,-.05); g.add(b); [.12,.30,.72].forEach(y=>{ const o=new T3.Mesh(new T3.BoxGeometry(.03,.035,.012),a); o.position.set(y>.5?.045:.15,y,.068); g.add(o); }); return g; }
const COUL=[0x54452f,0x3f3a5c,0x20262c];
/* Le reste du chargement, à côté des trois valises ordinaires */
function tas(st,D){ if(D.tas||!st.sc2) return; D.tas=[0,1,2].map(i=>ACCESSOIRES.valise(COUL[i])).concat(velo(),guitare()); const v=ACCESSOIRES.etat(st).val[0],x0=(v?v.g.position.x:2.2)+.58; D.tas.forEach((g,i)=>{ const x=x0,z=i<3?3+i*.55:i===3?4.80:5.40; g.position.set(x,MONTEE.outils.sol(st,x),z); g.rotation.y=i===4?-Math.PI/2:0; st.sc2.add(g); }); }
const ranger=(st,D)=>{ (D.tas||[]).forEach(g=>{ if(g.parent) g.parent.remove(g); g.traverse(q=>q.geometry&&q.geometry.dispose()); }); D.tas=null; };
const finir=(st,D,raison)=>{ if(D.parti) return; D.parti=1; va(D,'parti'); st.api.endRun(st,raison); };
S.bagages={ id:'trop-bagages',nom:'Trop de bagages',annonce:'Au prochain départ, vos clients auront bien trop de bagages',
  refus:st=>!banquette(st)||PLACES.clients(st.voiture)<3?'Cette situation se joue dans une voiture à une seule banquette arrière, avec au moins trois places pour les clients':'',
  prevoir(st){ remplir(st,2,3); },
  maj(st,dt,D){ const V=ACCESSOIRES.etat(st).val; if(attente(st,D,dt)) return D.e!=='fini'; st.bord.t=0; tas(st,D); if(avance(st)){ ranger(st,D); ACCESSOIRES.etat(st).oubli=true; /* leurs valises restent avec eux : une seule faute, le départ */ O.partir(st); return true; }
    if(D.e==='arrive'){ if(!D.dit&&D.t>1.6&&!st.dialog) O.poser(st,D); else if(D.dit&&!st.dialog&&D.t>1.8){ if(D.rep===0) va(D,'ouvre'); else { O.dire(st,D.rep==null?'Sans réponse, vos clients cherchent eux-mêmes un véhicule plus grand':'Vous les aidez à demander un véhicule plus grand (appel simulé)',D.rep==null?'warn':'ok'); va(D,'refus'); } } return true; }
    if(D.e==='refus'){ if(D.t>3.2) finir(st,D,D.rep==null?'chargemuet':'charge'); return true; }
    if(D.e==='ouvre'){ st.eq.coffreBut=1; O.temps(st,D,dt); if(st.eq.coffre>.95||D.t>4){ V.forEach(v=>{ v.ou='coffre'; v.t=0; }); va(D,'charge'); } return true; }
    if(D.e==='charge'){ O.temps(st,D,dt); if(D.t>1.8&&!D.vu){ D.vu=1; O.dire(st,'Le coffre est plein. Restent trois valises, le vélo et la guitare','warn'); } if(D.t>6){ V.forEach(v=>{ v.ou='trottoir'; v.t=0; }); O.dire(st,'Il faut tout ressortir : vos clients demandent un véhicule plus grand','warn'); va(D,'ressort'); } return true; }
    if(D.e==='ressort'){ O.temps(st,D,dt); if(D.t>1.8) st.eq.coffreBut=0; if(D.t>3.6) finir(st,D,'chargefaute'); return true; }
    return true; },
  passer(st,D){ ranger(st,D); st.eq.coffreBut=0; ACCESSOIRES.etat(st).val.forEach(v=>{ v.ou='trottoir'; v.t=1; }); O.dire(st,'Situation passée : vos clients ne gardent que trois valises'); },
  fin:ranger,
  repondre(st,D,pts){ if(pts===0) st.fauter('Chargement accepté alors qu’il dépasse la voiture',2,'chargement'); },
  phrase:(st,D)=>({debut:'Vos clients arrivent',arrive:'Six valises, un vélo pliant et une guitare',refus:'Un véhicule plus grand est demandé',ouvre:'Vous ouvrez le coffre',charge:D.vu?'Le coffre est plein':'Vous chargez les valises',ressort:'Vous ressortez les valises',parti:'La course n’a pas lieu'}[D.e]||'') };
R.FINS={charge:'Vous avez refusé un chargement trop grand et aidé à trouver un autre véhicule : la course n’a pas lieu, sans faute ni recette.',chargemuet:'Le chargement était trop grand et vous n’avez pas répondu : la course n’a pas lieu, rien n’est encaissé.',chargefaute:'Vous avez accepté un chargement qui ne rentrait pas : temps perdu, course annulée, rien n’est encaissé.'};
R.dessins={velo,guitare};
for(const k in S) R.ajouter(k,S[k]);
})();
