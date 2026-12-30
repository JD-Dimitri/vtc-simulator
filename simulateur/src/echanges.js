/* VTC SIMULATOR : échanges entre le chauffeur, ses passagers et les passants.
   Les répliques sont dans donnees/dialogues.js. Ici : ce qui les déclenche, qui parle, la conséquence dans la voiture et le tour de tête de la personne.
   Une réplique part toujours d'un fait relu dans la simulation (vitesse, température, vitre, freinage, regard), jamais d'une minuterie seule.
   Seuils [ESTIMÉ] : regard direct 4 s, dans le rétroviseur intérieur 8 s ; ce sont des repères de jeu. */
(function(){
'use strict';
const T3=THREE,E={},A=new T3.Vector3(),B=new T3.Vector3(),D=new T3.Vector3(),Q=new T3.Quaternion(),Q2=new T3.Quaternion(),cl=(v,a,b)=>v<a?a:v>b?b:v;
const tete=o=>{ if(!o||!o.h) return null; if(o.osT===undefined||o.osTh!==o.h){ o.osTh=o.h; o.osT=null; o.h.obj.traverse(x=>{ if(x.isBone&&/^head$/i.test(x.name)) o.osT=x; }); } return o.osT; };
/* Direction du visage dans le repère de l'os de la tête : au repos, le modèle regarde vers +z */
const QI=new T3.Quaternion(),face=(o,H)=>{ if(!o.face||o.faceH!==H){ o.faceH=H; o.face=new T3.Vector3(0,0,1); o.h.obj.traverse(m=>{ if(m.isSkinnedMesh){ const k=m.skeleton.bones.indexOf(H); if(k>=0) o.face.set(0,0,1).transformDirection(m.skeleton.boneInverses[k]); } }); } return o.face; };
E.presents=st=>presents(st);
E.etat=st=>st.ech||(st.ech={regard:0,qui:null,vus:{},n:0,t:{},silence:12,harsh:st.harsh||0,note:{}});
const presents=st=>Object.keys(st.occ||{}).filter(i=>i!=='0'&&st.occ[i].h&&st.occ[i].g.visible&&!st.occ[i].bouge&&!st.occ[i].enfant&&!GESTES.dort(st,i)).map(Number);
/* Peut-on se parler ? Jamais pendant l'examen, un contrôle, un choc, une montée ou une descente */
E.libre=st=>st.mode!=='exam'&&!st.dialog&&!st.accident&&!st.choc&&!st.rejeu&&!st.temoin&&!st.oeil&&!st.ended&&!st.police&&st.prise==null&&!st.opts.scenario&&!st.opts.fantaisie&&!(window.MONTEE&&MONTEE.actif(st))&&(presents(st).length>0||ENFANTS.seul(st));
/* Qui le chauffeur regarde-t-il ? Centre de son regard, directement ou dans le rétroviseur intérieur */
E.regarde=function(st){ if(ACCOMPAGNER.aveugle(st)||st.siege!==0||st.dehors||st.vue.mode!=='3d'||st.pres||st.car.gear==='R'||!st.cam2) return null; st.cam2.updateMatrixWorld(); st.cam2.getWorldDirection(D); st.cam2.getWorldPosition(A); let m=null,a0=.20;
  for(const i of presents(st)){ const H=tete(st.occ[i]); if(!H) continue; H.getWorldPosition(B); B.y+=.08; const a=B.sub(A).normalize().angleTo(D); if(a<a0){ a0=a; m={siege:i,direct:true}; } } if(m) return m;
  if(st.miroirI){ st.miroirI.getWorldPosition(B); if(B.sub(A).normalize().angleTo(D)<.10){ const L=presents(st).filter(i=>!PLACES.avant(i)); if(L.length) return {siege:L.includes(4)?4:L[0],direct:false}; } } return null; };
/* ---------- Ce que la simulation constate ---------- */
const tient=(st,k,vrai,dt,s)=>{ const T=E.etat(st).t; T[k]=vrai?(T[k]||0)+dt:0; return T[k]>=s; };
const reste=st=>{ const p=GEO.position(st); return st.halte?p.reste:p.jusque; };
const QUAND=E.QUAND={
  vitesse:(st,dt)=>tient(st,'vitesse',Math.abs(st.car.v)*3.6>(st.limit||50)+10,dt,3),
  secousse:st=>(st.harsh||0)>=E.etat(st).harsh+2,
  chaud:(st,dt)=>tient(st,'chaud',st.eq.temp>25.5,dt,10), froid:(st,dt)=>tient(st,'froid',st.eq.temp<17,dt,10),
  vitre:(st,dt)=>tient(st,'vitre',st.eq.vitre.some(v=>v>.4)&&Math.abs(st.car.v)*3.6>60,dt,4),
  conversation:(st,dt)=>tient(st,'conv',!E.etat(st).calme&&AIDES.avecClient(st)&&Math.abs(st.car.v)>3&&!(st.dialogQ||[]).some(d=>!d.done),dt,75),
  arrivee:st=>{ const r=reste(st); return AIDES.avecClient(st)&&r<700&&r>250&&st.car.dist>600&&Math.abs(st.car.v)>3; } };
/* ---------- Catalogue au volant ----------
   Seulement les situations que la simulation constate vraiment. Clé : le « quand » du catalogue. Valeur : la condition, relue à chaque fois.
   nouvelle(k) : une observation de conduite de la clé k vient d'être relevée par le moteur. */
const nouvelle=k=>st=>{ const t=st.lastFault&&st.lastFault[k],e=E.etat(st); if(t==null||st.t-t>8||e.t['f'+k]===t) return false; e.t['f'+k]=t; return true; };
const fautes=['stop','red','pdv','cedezv','rightpass'].map(k=>nouvelle(k)),faute=st=>fautes.map(f=>f(st)).some(Boolean);
/* Passager dont la ceinture n'est pas bouclée */
const sans=st=>{ const i=Object.keys(st.occ||{}).find(k=>k!=='0'&&!st.occ[k].enfant&&st.occ[k].libreC&&!st.occ[k].bouge); return i?+i:null; };
const deja=(st,id)=>!!E.etat(st).vus[id];
const ecran=st=>deja(st,'metier')&&Object.keys(st.telP||{}).some(i=>+i&&st.telP[i]&&st.telP[i].g&&st.telP[i].g.visible);
const coureur=st=>(st.passants||[]).find(q=>!q.scene&&q.foot&&!q.act&&q.cote>0&&Math.abs(q.s-st.car.s)<6);
/* Passant à portée de voix, pas occupé par une scène */
const voisin=st=>(st.passants||[]).find(q=>!q.scene&&!q.foot&&q.cote>0&&Math.abs(q.s-st.car.s)<7);
/* Couleur du feu devant lequel on attend, ou rien */
const feu=st=>{ const i=st.T.inters.find(x=>x.kind==='feu'&&x.s-8.5-st.car.s>-2&&x.s-8.5-st.car.s<16); return i?st.api.lightState(i,st.t):null; };
const secours=(st,re)=>(st.ai||[]).some(a=>a.urgent&&re.test(a.type||'')&&a.dir>0&&st.car.s-a.s>4&&st.car.s-a.s<45);
/* Entrées dont la simulation ne constate pas tout ce qu'elles racontent : elles restent sur la page Dialogues */
const SAUF=['oubli-maison','vol-rate','hopital-urgence','mauvaise-adresse','refus-conductrice','place-avant'];
const roule=st=>AIDES.avecClient(st)&&Math.abs(st.car.v)>3;
const deux=(st,f)=>(st.ai||[]).some(a=>a.deux&&!a.hs&&f(a));
const CAT=E.CAT={
  'freinage brusque':nouvelle('harshb'),'choc chaussee':nouvelle('hump'),'feu franchi tardivement':nouvelle('yellow'),'priorite pieton refusee':nouvelle('ped'),'voiture depasse velo trop pres':nouvelle('cycliste'),
  'virage brusque':(st,dt)=>tient(st,'virage',(st.car.lat||0)>4,dt,.6),
  'arrêt prolongé':(st,dt)=>tient(st,'arret',AIDES.avecClient(st)&&st.car.dist>60&&Math.abs(st.car.v)<.3&&reste(st)>120,dt,40),
  'pluie forte':(st,dt)=>tient(st,'pluie',st.weather==='pluie'&&roule(st),dt,15),
  'moto depasse':st=>deux(st,a=>a.type==='moto'&&a.passe&&Math.abs(a.s-st.car.s)<12),
  'velo remonte par la droite avant virage':st=>st.car.blinkState==='R'&&deux(st,a=>a.type==='velo'&&a.s<st.car.s&&st.car.s-a.s<18&&Math.abs(st.car.v)<3.2),
  // Second avis du client sur le même fait, une fois la première demande passée
  'trop chaud':(st,dt)=>deja(st,'chaud')&&tient(st,'chaud2',st.eq.temp>25.5,dt,30), 'trop froid':(st,dt)=>deja(st,'froid')&&tient(st,'froid2',st.eq.temp<17,dt,30), 'excès de vitesse':(st,dt)=>deja(st,'vitesse')&&QUAND.vitesse(st,dt), 'vitre ouverte à vive allure':(st,dt)=>deja(st,'vitre')&&QUAND.vitre(st,dt), 'arrivée proche':st=>deja(st,'arrivee')&&QUAND.arrivee(st),
  'regard hors route en roulant':(st,dt)=>tient(st,'route',roule(st)&&!!(E.etat(st).vise!=null||Math.abs(st.vue.y)>1.1),dt,1.6),
  'client nauseeux':st=>roule(st)&&(st.harsh||0)-(st.ech.h0==null?(st.ech.h0=st.harsh||0):st.ech.h0)>=6,
  'telephone client faible':(st,dt)=>tient(st,'tel',roule(st)&&ecran(st),dt,45), 'client travaille':(st,dt)=>tient(st,'tel2',roule(st)&&ecran(st),dt,110),
  'client presse':(st,dt)=>/gare/i.test(st.opts.arrivee||'')&&tient(st,'presse',AIDES.avecClient(st)&&Math.abs(st.car.v)*3.6<(st.limit||50)*.6&&reste(st)>800,dt,50),
  'itineraire en cours':(st,dt)=>deja(st,'metier')&&tient(st,'iti',roule(st),dt,60)&&st.T.inters.some(i=>i.sides.includes(-1)&&i.s-st.car.s>45&&i.s-st.car.s<120),
  'pieton laisse passer':st=>{ const c=st.car,L=st.peds||[]; for(const p of L){ if(p.scn||p.chute) continue; if(p.state==='crossing'&&Math.abs(c.v)<.6&&p.s-c.s>1&&p.s-c.s<14) p.cede=true; if(p.cede&&p.state==='done'){ p.cede=false; return true; } } return false; },
  'arret fenetre ouverte':(st,dt)=>tient(st,'fen',Math.abs(st.car.v)<.2&&Math.max(st.eq.vitre[0]||0,st.eq.vitre[1]||0)>.5,dt,4)&&!!(voisin(st)||coureur(st)),
  'feu rouge arrete':(st,dt)=>tient(st,'rouge',Math.abs(st.car.v)<.2&&feu(st)==='Rd'&&!!voisin(st),dt,3),
  'demarrage lent au vert':(st,dt)=>tient(st,'vert',Math.abs(st.car.v)<.3&&feu(st)==='G'&&(st.ai||[]).some(a=>a.dir>0&&!a.deux&&st.car.s-a.s>3&&st.car.s-a.s<22),dt,4),
  'moteur allume a l arret nuit':(st,dt)=>tient(st,'nuit',!!st.night&&!!st.car.engineOn&&Math.abs(st.car.v)<.2&&!feu(st)&&st.T.EN[st.api.idx(st.T,st.car.s)]===st.api.ENV.VILLE,dt,30),
  'portiere ouverte devant velo':st=>(st.eq.porte||[]).some(x=>x>.35)&&deux(st,a=>a.type==='velo'&&st.car.s-a.s>0&&st.car.s-a.s<14),
  'sirene derriere':st=>secours(st,/pompier/), 'ambulance derriere':st=>secours(st,/ambulance/),
  // Au point de dépose, voiture arrêtée et client encore assis : posées par E.arrive, jamais en roulant
  arrivee:()=>false, 'arrivee nuit':()=>false, 'client descend':()=>false,
  // À la portière, avant de monter : posées par E.accueil
  'client ajoute un arret':(st,dt)=>tient(st,'halte',roule(st),dt,75)&&HALTES.possible(st,'arret'), 'client change de destination':(st,dt)=>tient(st,'halte2',roule(st),dt,75)&&HALTES.possible(st,'destination'), 'client demande attente':(st,dt)=>tient(st,'halte3',roule(st),dt,75)&&HALTES.possible(st,'attente'),
  'client veut suivre une voiture':(st,dt)=>tient(st,'suivre',roule(st)&&(st.ai||[]).some(a=>a.dir>0&&!a.deux&&a.s-st.car.s>6&&a.s-st.car.s<45),dt,40),
  'client approche voiture':()=>false, 'client animal':()=>false, 'enfant monte sans siege':()=>false, 'client chien guide':()=>false, 'client fauteuil roulant':()=>false, 'client aveugle':()=>false, 'client monte lentement':()=>false, 'client monte nom different':()=>false, 'attente au point de rendez vous':()=>false, 'client absent au point':()=>false, 'passagers superieurs aux places':()=>false, 'bagages superieurs au coffre':()=>false,
  // Fin de course jouée dans la voiture : posées par apres.js
  'paiement echoue':()=>false, 'client fuit sans payer':()=>false, 'objet oublie apres course':()=>false,
  // Le geste est déjà visible dans la voiture (gestes.js)
  ...Object.fromEntries(['client mange','client tousse','client fatigue','client sort cigarette','client vapote','client telephone','client joyeux','client pleure'].map(q=>[q,st=>GESTES.attend(st,q)])), 'client monte':()=>false, 'chargement bagages':()=>false,
  // Pendant un contrôle : posée par E.controle
  'controle vtc':()=>false,
  // Ceinture : la sangle du passager est vraiment absente (o.libreC, montee.js)
  'ceinture non bouclee':st=>!!sans(st), 'ceinture detachee en roulant':(st,dt)=>!sans(st)&&!st.arrivalZone&&tient(st,'cein',AIDES.avecClient(st)&&(roule(st)||E.etat(st).t.cein>0),dt,140)&&Math.abs(st.car.v)>5,
  'contact visuel bref':st=>{ const e=E.etat(st); return e.bref&&!e.n&&roule(st); },
  'arret devant boutique':(st,dt)=>{ const c=st.car,T=st.T; return tient(st,'bout',AIDES.avecClient(st)&&Math.abs(c.v)<.2&&c.d>2.3&&c.dist>40&&!st.arrivalZone&&!T.reseau&&T.EN[st.api.idx(T,c.s)]===st.api.ENV.VILLE&&!T.inters.some(i=>i.s-c.s>-4&&i.s-c.s<32)&&!T.cws.some(x=>Math.abs(x.s-c.s)<14)&&!(st.ai||[]).some(a=>a.dir>0&&a.s>c.s&&a.s-c.s<14),dt,22); },
  'moto remonte entre les files':st=>Math.abs(st.car.v)<5&&deux(st,a=>a.type==='moto'&&a.passe&&Math.abs(a.s-st.car.s)<7)&&(st.ai||[]).some(a=>a.dir>0&&!a.deux&&a.s>st.car.s&&a.s-st.car.s<25),
  'voiture change de file':st=>st.car.v>3&&(st.car.d<1.75-.6||st.car.blinkState==='L')&&deux(st,a=>a.type==='moto'&&a.passe&&st.car.s-a.s>-3&&st.car.s-a.s<14),
  'conflit circulation':st=>(faute(st)||false)&&(st.ai||[]).some(a=>a.dir>0&&!a.deux&&Math.abs(a.s-st.car.s)<45),
  'client installe':(st,dt)=>{ const b=st.bord&&st.bord.etat==='assis'&&AIDES.avecClient(st); return tient(st,'inst',!!b,dt,1)&&E.etat(st).t.inst<45; },
  // Radio de bord : ce qui passe vraiment (radio.js). Le volume fort est constaté et posé par radio.js, une fois le client au téléphone.
  'volume eleve':()=>false, 'musique active':(st,dt)=>tient(st,'mus',RADIO.musique(st)&&roule(st),dt,RADIO.cru(st)&&ENFANTS.place(st)!=null?8:25), 'radio infos':(st,dt)=>tient(st,'infos',RADIO.infos(st)&&roule(st),dt,10),
  conversation:(st,dt)=>tient(st,'conv2',!E.etat(st).calme&&roule(st)&&!(st.dialogQ||[]).some(d=>!d.done),dt,75) };
/* Une situation du catalogue n'est proposée que si elle décrit bien la voiture et les personnes présentes */
E.cliente=st=>{ const P=presents(st); return P.length>0&&sexe(st,P.includes(4)?4:P[0])===0; };
const mange=st=>{ const o=st.occ[st.gst&&st.gst.s]; return o&&o.fait?o.fait.p:null; };
const COLLE={'musique-choix':st=>!RADIO.etat(st).client&&!(RADIO.cru(st)&&ENFANTS.place(st)!=null),'paroles-choquantes':st=>RADIO.cru(st)&&ENFANTS.place(st)!=null,manger:st=>mange(st)==='debut',miettes:st=>mange(st)==='mange','voiture-sale':()=>GESTES.sale.miettes,'odeur-voiture':()=>GESTES.sale.odeur,'commercant':st=>E.cliente(st),'depose-gene':()=>false,'gps-client':st=>!ACCOMPAGNER.aveugle(st),'suivre-voiture':st=>!ACCOMPAGNER.aveugle(st),'regard-route':st=>!ACCOMPAGNER.aveugle(st),'desaccord-temperature':st=>presents(st).length>1,'jogger-demande':st=>!!coureur(st),'ceinture-detachee':st=>Math.abs(st.car.v)>5,electrique:st=>st.voiture.type==='electrique','note-chantage':st=>(st.harsh||0)>=2,'carte-visite':st=>(st.harsh||0)<2,'arrivee-porte':st=>deux(st,a=>a.type==='velo'&&a.dir>0&&st.car.s-a.s>0&&st.car.s-a.s<40)};
const AUTRES={passant:'Un passant',touriste:'Un touriste',riverain:'Un riverain, à sa fenêtre',automobiliste:'L’automobiliste derrière vous',commercant:'Un commerçant, devant sa boutique',joggeur:'Un joggeur',pompier:'Un pompier',ambulancier:'Un ambulancier',pieton:'Piéton',cycliste:'Cycliste',motard:'Motard'};
E.auVolant=d=>ENF.includes(d.id)||!!CAT[d.quand]&&!d.relire&&!SAUF.includes(d.id)&&(d.qui==='passager'||!!AUTRES[d.qui]);
const ENF=['enfant-sans-siege','mineur-seul','enfant-se-detache','conv-enfant-questions','combien-temps','pompiers-passager']; // enfants.js constate le fait
E.enScene=d=>SCENETTES.DITS.includes(d.id);
function catalogue(st,dt,i){ const e=E.etat(st),faits={}; const L=CATALOGUE.filter(d=>E.auVolant(d)&&!e.vus[d.id]&&(d.qui==='enfant'?ENFANTS.place(st)!=null:d.qui!=='passager'||i!=null)&&!(d.id==='conv-metier'&&e.vus.metier)&&(!COLLE[d.id]||COLLE[d.id](st))&&(d.quand!=='arret fenetre ouverte'||(d.qui==='joggeur')===!voisin(st))&&(d.qui!=='passager'||!d.genre||(d.genre==='f')===(sexe(st,i)===0)));
  const ok=L.filter(d=>{ if(d.qui==='enfant') return ENFANTS.attend(st,d); if(!(d.quand in faits)) faits[d.quand]=!!CAT[d.quand](st,dt); return faits[d.quand]; }); if(!ok.length) return false; const d=ok[(Math.random()*ok.length)|0],q=(d.quand==='arret fenetre ouverte'||d.quand==='feu rouge arrete')&&(d.qui==='joggeur'?coureur(st):voisin(st)); if(q){ VIE.pause(q,'parle'); q.act.d=20; q.act.voiture=true; q.face=null; } if(d.qui==='enfant') i=ENFANTS.place(st); if(d.quand==='client nauseeux') e.h0=st.harsh; if(d.quand==='ceinture non bouclee') i=sans(st)||i; if(d.id==='ceinture-detachee') st.occ[i].libreC=1e9; if(d.quand==='demarrage lent au vert'&&st.audio){ st.audio.horn(true); setTimeout(()=>{ if(st.audio) st.audio.horn(false); },450); } E.dire(st,d,AUTRES[d.qui]?null:i,AUTRES[d.qui]); return true; }
const SI={chaud:st=>st.eq.temp>23.5,froid:st=>st.eq.temp<18.5,calme:st=>!!E.etat(st).calme,pluie:st=>st.weather==='pluie',reserve:(st,i)=>{ const p=((VIE.equipage(st,true)||{})[i]||{}).graine||0; return (p*17)%1<.5; }};
const cons=(st,d)=>{ st.eq.clim=true; st.eq.vent=Math.max(1,st.eq.vent); st.eq.cons=cl(st.eq.cons+d,16,28); EQUIP.maj(st); };
const EFFETS=E.EFFETS={musique_couper:(st,d)=>RADIO.couper(st,d),musique_moins:st=>RADIO.moins(st),musique_plus:st=>RADIO.plus(st),musique_client:st=>RADIO.attendre(st),securite_moins:(st,d)=>{ if(d.id==='musique-choix') RADIO.chercher(st); },nettoyer:st=>GESTES.nettoyer(st),vitre_ouvrir:st=>GESTES.aerer(st),coffre_ouvrir:st=>{ if(Math.abs(st.car.v)<.3&&(st.acc&&st.acc.val.length)) st.eq.coffreBut=1; },temperature_moins:st=>cons(st,-2),temperature_plus:st=>cons(st,2),regard_route:st=>{ st.vue.but=[0,0]; st.vue.t=0; },fermer_porte:st=>{ st.eq.porteBut=st.eq.porteBut.map(()=>0); },couper_moteur:st=>{ if(st.eq.contact===2) EQUIP.actions.contact(st); },vitre_fermer:st=>{ st.eq.vitreBut=[0,0,0,0]; },frais:st=>cons(st,-2),chaud:st=>cons(st,2),vitres:st=>{ st.eq.vitreBut=[0,0,0,0]; },air:st=>{ st.eq.vent=Math.min(5,st.eq.vent+1); EQUIP.maj(st); },calme:st=>{ E.etat(st).calme=true; },bavard:st=>{ E.etat(st).calme=false; }};
/* ---------- Dire ---------- */
const sexe=(st,i)=>((VIE.equipage(st,true)||{})[i]||{}).sexe==='f'?0:1;
E.ecrire=function(st,x,s){ const r=reste(st),km=r<950?Math.max(50,Math.round(r/50)*50)+' m':(r/1000).toFixed(1).replace('.',',')+' km'; return x.replace(/\{([^|}]*)\|([^}]*)\}/g,(m,f,h)=>s?h:f).replace('[reste]',km).replace('[temperature]',Math.round(st.eq.temp)).replace('[destination]',st.opts.arrivee||'Hôtel du Parc').replace('[chauffeur]','Christophe').replace(/Mme Morel, pour l’hôtel du Parc/,()=>client(st)+', destination '+(st.opts.arrivee||'Hôtel du Parc')).replace(/au nom de Morel/i,m=>m.slice(0,-5)+client(st).replace(/^(Mme|M\.|Mlle) /,'')).replace('On est cinq',()=>'On est '+(['','deux','trois','quatre','cinq'][Object.keys(VIE.equipage(st,true)).length-1]||'trop nombreux')).replace('Comment ça, Morel',()=>'Comment ça, '+client(st)).replace('Deux valises, dont une fragile',()=>{ const n=st.acc?st.acc.val.filter(v=>v.ou==='coffre').length:0; return n>1?n+' valises, dont une fragile':n?'Une valise, dans le coffre':'Pas de valise, seulement son sac'; }).replace(/^Bonsoir/,m=>{ const h=((st.opts.clockStart||14.5)+st.t/3600)%24; return h>=5&&h<17.5?'Bonjour':m; }).replace('Il y a un piéton, là !',m=>(st.peds||[]).some(p=>p.s>st.car.s&&p.s-st.car.s<60)?m:'La route ! Regardez devant !').replace('Dix heures douze',()=>'Il est '+HABITACLE.heure(st).replace(':',' h ')); };
const client=st=>st.opts.clientName&&st.opts.clientName!=='Sans client'?st.opts.clientName:'Mme Morel';
const nom=(st,i)=>REGARDS.nom(st,i).replace(' (passager fictif)','');
/* Un même échange ne compte qu'une fois dans le bilan de la course */
E.noter=(st,d,t,c)=>noter(st,d,t,c);
function noter(st,d,texte,ch){ const N=E.etat(st).note; if(N[d.id]) return; N[d.id]=1; st.dialogLog.push({id:d.id,text:texte,choice:ch?E.ecrire(st,ch.t,0):'(pas de réponse)',pts:ch?ch.pts:0,max:1,fb:ch?ch.retour:'Vous n’avez pas répondu.'}); }
/* Les réponses changent de place : la bonne n'est pas toujours la première */
const melange=n=>{ const L=[...Array(n).keys()]; for(let i=n-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [L[i],L[j]]=[L[j],L[i]]; } return L; };
const avis=(st,p,x)=>{ if(x) st.api.toast(st,(p>=.5?'👍 ':'👎 ')+x,p>=.5?'info':'warn'); };
const repondre=(st,qui,siege,texte)=>st.api.dialogue(st,{id:'reponse',who:qui,siege,text:texte,choices:[{t:'Continuer',pts:0}],timeout:7,fin:()=>{}});
E.dire=function(st,d,siege,autre){ const s=autre?0:sexe(st,siege),qui=autre||nom(st,siege),texte=E.ecrire(st,d.texte,s),e=E.etat(st); e.vus[d.id]=1; e.silence=25; e.t.conv=e.t.conv2=0;
  st.api.dialogue(st,{id:d.id,who:qui,siege,bas:d.quand==='scene',ordre:melange(d.choix.length),text:texte,choices:d.choix.map(c=>({t:E.ecrire(st,c.t,s),pts:c.pts})),timeout:18,fin:k=>{ const c=k>=0?d.choix[k]:null; noter(st,d,texte,c); GESTES.repondre(st,d.id,c?c.pts:null,siege,k); ENFANTS.repondre(st,d.id,c?c.pts:null,k); ACCOMPAGNER.repondre(st,d.id,c?c.pts:null,k); RENCONTRE.repondre(st,d.id,c?c.pts:null); if(c) APRES.repondre(st,d.id,c.pts); if(c&&HALTES.ENTREES[d.id]) HALTES.repondre(st,HALTES.ENTREES[d.id],c.pts===1); if(!c){ if(/^ceinture-/.test(d.id)&&siege!=null&&st.occ[siege]) st.occ[siege].libreC=st.t+14; avis(st,0,'Vous n’avez pas répondu. Même au volant, un mot suffit.'); return; } if(c.effet&&EFFETS[c.effet]) EFFETS[c.effet](st,d); if(/^ceinture-/.test(d.id)&&siege!=null&&st.occ[siege]) st.occ[siege].libreC=st.t+(c.pts===1?.8:14); avis(st,c.pts,c.retour); if(c.suite) repondre(st,qui,siege,E.ecrire(st,c.suite,s)); }}); };
/* Au point de dépose : une dernière demande, une seule par course. Vrai tant que l'échange dure : le client ne descend qu'après, et sans réponse l'échange se ferme seul. */
E.arrive=function(st){ const e=E.etat(st); if(GESTES.arrive(st)) return true; if(e.but===2) return false; /* 3 : le voiturier de l'hôtel vient à la voiture (scenettes2.js) */ if(st.dialog||e.but===3) return true; if(APRES.prevue(st)){ e.but=2; return false; } if(e.but===1||!st.bord||st.bord.etat!=='assis'||!AIDES.avecClient(st)||st.opts.mode2==='guide'||!E.libre(st)){ e.but=2; return false; }
  const P=presents(st),i=P.includes(4)?4:P[0]; if(i==null){ e.but=2; return false; } const L=CATALOGUE.filter(d=>d.qui==='passager'&&(d.quand==='arrivee'||d.quand==='client descend'||d.quand==='arrivee nuit'&&st.night)&&E.auVolant(d)&&!e.vus[d.id]&&(!COLLE[d.id]||COLLE[d.id](st))&&(!d.genre||(d.genre==='f')===(sexe(st,i)===0))); if(!L.length){ e.but=2; return false; } e.but=1; E.dire(st,L[(Math.random()*L.length)|0],i); return true; };
/* À la portière, avant de monter : une demande au plus. Vrai tant que l'échange dure : le client attend sur le trottoir. */
const calme=st=>!st.paused&&st.mode!=='exam'&&!st.accident&&!st.police&&!st.ended&&!st.opts.scenario&&!st.opts.fantaisie&&st.opts.mode2!=='guide'&&AIDES.avecClient(st);
E.accueil=function(st,i){ const e=E.etat(st); if(e.acc===2) return false; if(e.acc===1){ if(st.dialog&&!st.paused||ENFANTS.suite(st)) return true; e.acc=2; return false; } if(!calme(st)||st.dialog){ e.acc=2; return false; }
  if(ENFANTS.accueil(st)||ACCOMPAGNER.accueil(st)){ e.acc=1; return true; }
  const f=sexe(st,i)===0,sacs=st.acc?st.acc.val.filter(v=>v.ou==='trottoir').length:0,id=GESTES.demande(st)||(st.eq.porteBut[3]&&f?'porte-ouverte':null),L=CATALOGUE.filter(d=>id?d.id===id:(d.id==='accueil-nom'||d.id==='code-course'||d.id==='bagages-lourds'&&sacs===2)&&(!d.genre||(d.genre==='f')===f)); e.acc=2; if(!L.length) return false; e.acc=1; E.dire(st,L[(Math.random()*L.length)|0],i); return true; };
/* Le passager s'installe tout de suite (bouton Passer, départ) : l'échange de la portière se ferme */
E.finAccueil=function(st){ const e=E.etat(st); if(e.acc===1&&st.dialog) st.api.dialogue(st,null); e.acc=e.refus=2; for(const i in st.occ||{}) st.occ[i].libreC=0; };
/* Un passager sur quatre refuse d'abord sa ceinture */
E.refuse=function(st){ const e=E.etat(st); if(e.refus==null) e.refus=calme(st)&&!st.enf&&!st.acp&&Math.random()<.25?1:0; if(e.refus!==1) return false; e.refus=2; e.silence=Math.min(e.silence,1.5); return true; };
/* Contrôle de police : la passagère s'inquiète pendant que l'agent arrive. Vrai tant que l'échange dure. */
E.controle=function(st){ const e=E.etat(st); if(e.ctl===2) return false; if(e.ctl===1){ if(st.dialog) return true; e.ctl=2; return false; } e.ctl=2; const P=presents(st),i=P.includes(4)?4:P[0]; if(i==null||st.dialog||st.paused||st.accident||st.mode==='exam'||!AIDES.avecClient(st)||sexe(st,i)!==0) return false; const d=CATALOGUE.find(x=>x.id==='police-passager'); e.ctl=1; E.dire(st,d,i); return true; };
/* Avant la dépose, un passage piéton tout proche : la cliente voudrait descendre dessus */
function gene(st){ const e=E.etat(st),c=st.car,r=reste(st); if(e.gene||st.acp||st.halte||!AIDES.avecClient(st)||st.T.reseau||!(r<170&&r>30)||c.v<2||!st.T.cws.some(x=>x.s-c.s>10&&x.s-c.s<45)) return false; const P=presents(st),i=P.includes(4)?4:P[0]; if(sexe(st,i)!==0) return false; e.gene=1; E.dire(st,CATALOGUE.find(x=>x.id==='depose-gene'),i); return true; }
/* Scène de rue : un passager en parle s'il y en a un, sinon la personne concernée ; sans personne pour parler, un conseil court */
E.scene=function(st,k,qui){ const d=DIALOGUES.find(x=>x.quand==='scene'&&x.scene===k&&(qui||presents(st).length)); if(!d) return false; if(st.mode==='exam'||st.dialog) return false; const P=presents(st),i=qui?null:P.includes(4)?4:P[0]; if(!qui&&i==null) return false; E.dire(st,d,i,qui); return true; };
/* Le chauffeur prend la parole : passager choisi dans la voiture, ou passant quand on est à l'arrêt, vitre baissée */
E.refus=function(st,c){ if(typeof c==='object'){ if(Math.abs(st.car.v)>.3) return 'Arrêtez-vous avant de parler à un passant'; if(Math.hypot(c.s-st.car.s,c.cote*(st.api.edgeR(st.T.A[c.s|0]||0)+(c.oa||1.5))-st.car.d)>16) return 'Cette personne est trop loin pour vous entendre'; if(!st.eq.vitre[0]&&!st.eq.vitre[1]||Math.max(st.eq.vitre[0],st.eq.vitre[1])<.3) return 'Baissez une vitre avant pour lui parler'; } if(st.siege!==0||st.dehors) return 'Reprenez la place du conducteur pour parler'; if(st.dialog) return 'Terminez d’abord l’échange en cours'; if(st.mode==='exam') return 'Pendant l’examen, les échanges sont ceux du sujet'; return ''; };
E.parler=function(st,c){ const x=E.refus(st,c); if(x){ st.api.toast(st,x,'warn'); return false; } if(GESTES.dort(st,c)) return GESTES.reveiller(st,c); if(st.occ[c]&&st.occ[c].enfant){ st.api.dialogue(st,{id:'reponse',who:nom(st,c),siege:c,text:'« Ça va, ta ceinture ne serre pas trop ? » Non, ça va !',choices:[{t:'Continuer',pts:0}],timeout:7,fin:()=>{}}); return true; } const pie=typeof c==='object',L=DIALOGUES.filter(d=>d.quand==='chauffeur'&&d.qui===(pie?'passant':'passager')),s=pie?1:sexe(st,c),qui=pie?'Passant':nom(st,c); if(pie){ VIE.pause(c,'parle'); c.act.d=30; c.act.voiture=true; c.face=null; }
  st.api.dialogue(st,{id:'chauffeur',who:pie?'Vous, à un passant':'Vous, à '+qui,siege:pie?null:c,text:'Que dites-vous ?',choices:L.map(d=>({t:E.ecrire(st,d.t,s),pts:0})),timeout:30,fin:k=>{ if(k<0){ if(pie&&c.act) c.act.d=c.act.t+.8; return; } const d=L[k],r=d.reponses.find(z=>!z.si||SI[z.si](st,c)),p=r.pts!=null?r.pts:d.pts,m=r.retour||d.retour; if(r.effet) EFFETS[r.effet](st); noter(st,d,'(vous) '+E.ecrire(st,d.t,s),{t:E.ecrire(st,d.t,s),pts:p,retour:m}); avis(st,p,m); repondre(st,qui,pie?null:c,E.ecrire(st,r.texte,s)); if(pie&&c.act) c.act.d=c.act.t+6; }}); return true; };
/* ---------- À chaque image ---------- */
E.maj=function(st,dt){ if(!st.sc2||!st.occ||!st.eq) return; const e=E.etat(st),lib=!st.paused&&E.libre(st),g=!st.paused?E.regarde(st):null; e.vise=g&&g.siege;
  tourner(st,dt,g&&g.direct?g.siege:st.dialog&&st.dialog.siege); if(!st.paused&&!(window.MONTEE&&MONTEE.actif(st))) { const x=sans(st); if(x!=null&&!e.sansC&&Math.abs(st.car.v)>2.8){ e.sansC=1; st.fauter('Passager sans ceinture : attendez que tout le monde soit attaché',1,'ceintp'); } if(x==null) e.sansC=e.nu=0; else if(st.occ[x].libreC>=1e9&&!st.dialog&&(e.nu=(e.nu||0)+dt)>20) st.occ[x].libreC=st.t+.1; }
  if(!lib) return;
  // regard insistant : le compteur monte tant que la même personne est regardée, et redescend vite ensuite
  if(g&&(e.qui==null||e.qui===g.siege||e.regard<.2)){ e.qui=g.siege; e.regard+=dt*(g.direct?1:.5); } else { e.regard=Math.max(0,e.regard-dt*2); if(!e.regard) e.qui=null; }
  /* coup d'œil : direct, entre 0,8 et 2,4 secondes, puis retour à la route */ e.bref=false; if(g&&g.direct) e.oeil=(e.oeil||0)+dt; else { e.bref=e.oeil>.8&&e.oeil<2.4; e.oeil=0; }
  if(e.regard>=4){ e.regard=0; e.n=Math.min(3,e.n+1); const d=DIALOGUES.find(x=>x.quand==='regard'&&x.rang===e.n); E.dire(st,d,g.siege); return; }
  if(st.opts.mode2==='guide'||(e.silence-=dt)>0) return; if(gene(st)) return; const P=presents(st),i=P.includes(4)?4:P[0];
  for(const d of DIALOGUES){ if(i==null||d.qui!=='passager'||!QUAND[d.quand]||e.vus[d.id]) continue; if(QUAND[d.quand](st,dt)){ if(d.quand==='secousse') e.harsh=st.harsh; E.dire(st,d,i); return; } } catalogue(st,dt,i); };
/* La personne regardée, ou qui parle, tourne la tête vers le chauffeur et relève les yeux : 55° au plus, sans accumuler de rotation */
function tourner(st,dt,cible){ for(const i in st.occ){ if(i==='0') continue; const o=st.occ[i],H=tete(o); if(!H) continue; const but=cible!=null&&+i===+cible?1:0; o.mire=(o.mire||0)+(but-(o.mire||0))*Math.min(1,(dt||.016)*3.5); if(o.mire<.02&&!but){ o.mire=0; continue; } if(!o.mt0){ o.mt0=new T3.Quaternion(); o.mtA=new T3.Quaternion(9,9,9,9); } if(H.quaternion.equals(o.mtA)) H.quaternion.copy(o.mt0); o.mt0.copy(H.quaternion);
    H.updateMatrixWorld(true); H.getWorldPosition(A); const S=HABITACLE.SIEGES[0],a=cl(Math.atan2(-(S.x-A.x),-(S.z-A.z)),-.96,.96); D.set(-Math.sin(a),cl((S.y-A.y-.08)/Math.hypot(S.x-A.x,S.z-A.z),-.35,.35),-Math.cos(a)).normalize(); H.getWorldQuaternion(Q); B.copy(face(o,H)).applyQuaternion(Q); QI.identity().slerp(Q2.setFromUnitVectors(B,D),o.mire); Q2.copy(QI).multiply(Q); H.parent.getWorldQuaternion(Q); H.quaternion.copy(Q.invert()).multiply(Q2); H.updateMatrixWorld(true); o.mtA.copy(H.quaternion); } }
window.ECHANGES=E;
})();
