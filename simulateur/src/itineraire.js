/* VTC SIMULATOR : itinéraire sur les rues réelles (voir reseau.js).
   Recherche d'une rue parmi celles de la carte chargée, numéro lu dans les adresses ouvertes d'Overture Maps (en France : Base Adresse Nationale).
   Le texte saisi reste dans l'appareil : seuls des numéros de carreaux sont demandés.
   Le trajet est le plus rapide d'après les vitesses autorisées, les sens uniques et les interdictions de tourner de la carte [CALCULÉ]. */
(function(){
'use strict';
const I={},N=RESEAU._,U=TUILES,hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v;
const net=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
I.km=d=>d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.round(d/10)*10+' m';

/* ---------- Recherche ---------- */
/* Rues de la carte, regroupées par nom ; deux rues du même nom à plus de 1,5 km l'une de l'autre sont distinctes. */
function rues(R){ const v=[R.neuf,R.libere,R.epoque].join(); if(R.noms&&R.noms.v===v) return R.noms; const M=new Map(),C=new Map(); R.tu.forEach(c=>{ if(c.k!=='r'||c.etat!=='pret') return; (c.aretes||[]).forEach(e=>{ const n=e.nom||e.ref; if(!n||e.rg<=0) return; let k=C.get(n); if(k==null) C.set(n,k=net(n)); const x=e.P[0],z=e.P[1]; let L=M.get(k); if(!L) M.set(k,L=[]); let g=L.find(q=>hyp(q.x-x,q.z-z)<1500); if(!g) L.push(g={nom:n,x,z,E:[]}); g.E.push(e); }); }); M.v=v; return R.noms=M; }
const ABR={av:'avenue',ave:'avenue',bd:'boulevard',bld:'boulevard',boul:'boulevard',r:'rue',pl:'place',ch:'chemin',che:'chemin',rte:'route',imp:'impasse',all:'allee',fg:'faubourg',st:'saint',ste:'sainte'},rue=t=>net(t).split(' ').map((m,i)=>i&&m.length===1?m:ABR[m]||m).join(' ');
/* « 12 bis rue de Vertus, Avize » : numéro, rue, commune */
I.lire=t=>{ const [a,...v]=String(t).split(','),ville=v.join(' '); const m=a.match(/^\s*(\d+)\s*(bis|ter|quater|[a-d])?\s+(.+)$/i); if(m){ return {num:m[1]+(m[2]||'').toLowerCase(),rue:rue(m[3]),ville:net(ville)}; } return {num:'',rue:rue(a),ville:net(ville)}; };
async function adresses(R,x,z){ const g=GEO.versGeo(R.o,x,z),q=U.tuileDe(g.lat,g.lon,14).map(Math.floor),k=q.join('/'); R.adr=R.adr||new Map(); if(!R.adr.has(k)){ if(R.adr.size>8) R.adr.delete(R.adr.keys().next().value); R.adr.set(k,(async()=>{ R.ar.d=R.ar.d||U.theme(R.version,'addresses'); const b=await R.ar.d.tuile(14,q[0],q[1]); if(!b) return []; return (U.mvt(b,['address']).address||[]).filter(f=>f.geo[0]&&f.props.street).map(f=>{ const p=f.props,c=U.geoDe(q[0]+f.geo[0][0],q[1]+f.geo[0][1],14); let v=''; try{ const l=JSON.parse(p.address_levels||'[]'); v=(l[l.length-1]||{}).value||''; }catch(e){ v=''; } return {n:String(p.number||'').toLowerCase().replace(/\s/g,''),r:net(p.street),v:p.postal_city||v,la:c[0],lo:c[1]}; }); })().catch(e=>{ R.adr.delete(k); throw e; })); } return R.adr.get(k); }
/* Point de la rue le plus proche d'un lieu */
function accrocher(E,x,z){ let m=null; for(const e of E){ const P=e.P; let l=0; for(let i=0;i<P.length-2;i+=2){ const dx=P[i+2]-P[i],dz=P[i+3]-P[i+1],L=hyp(dx,dz),u=cl(((x-P[i])*dx+(z-P[i+1])*dz)/(L*L||1),0,1),d=hyp(P[i]+dx*u-x,P[i+1]+dz*u-z); if(!m||d<m.d) m={e,u:l+u*L,d}; l+=L; } } if(m) m.u=cl(m.u,Math.min(3,m.e.L/2),Math.max(m.e.L-3,m.e.L/2)); return m; }
I.chercher=async function(R,texte,x,z){ const q=I.lire(texte); if(q.rue.length<2) return []; const mots=q.rue.split(' '),L=[]; rues(R).forEach((gs,k)=>{ const m=k.split(' '); let note=0; if(k===q.rue) note=3; else if(k.startsWith(q.rue)) note=2; else if(mots.every(w=>m.some(y=>y===w||(w.length>2&&y.startsWith(w))))) note=1; else return; gs.forEach(g=>{ let d=1e9; for(const e of g.E) d=Math.min(d,hyp(e.P[0]-x,e.P[1]-z)); L.push({g,note,d,k}); }); }); L.sort((a,b)=>b.note-a.note||a.d-b.d);
  const S=[]; for(const r of L.slice(0,q.ville?14:6)){ const T=[]; r.g.E.forEach(e=>{ const p=[e.P[0],e.P[1]]; if(!T.some(t=>hyp(t[0]-p[0],t[1]-p[1])<900)) T.push(p); }); T.sort((a,b)=>hyp(a[0]-x,a[1]-z)-hyp(b[0]-x,b[1]-z)); let ville='',pt=null; try{ for(const t of T.slice(0,q.num?6:1)){ const G=await adresses(R,t[0],t[1]),A=G.filter(a=>a.r===r.k); if(A[0]) ville=A[0].v; else if(!ville&&G.length){ const g=GEO.versGeo(R.o,t[0],t[1]),e=a=>hyp(a.la-g.lat,(a.lo-g.lon)*.66); ville=G.reduce((a,b)=>e(b)<e(a)?b:a).v; } /* rue sans adresse : commune de l'adresse la plus proche */ const n=q.num&&(A.find(a=>a.n===q.num)||A.find(a=>parseInt(a.n)===parseInt(q.num))); if(n){ pt=n; ville=n.v; break; } } }catch(e){ /* sans adresses, la rue reste utilisable */ }
    if(q.ville&&ville&&!net(ville).includes(q.ville)) continue; if(!pt&&ville&&S.some(s=>s.nomRue===r.g.nom&&s.ville===ville)) continue; let c=null,exact=false; if(pt){ const s=GEO.versScene(R.o,pt.la,pt.lo); c=accrocher((rues(R).get(r.k)||[r.g]).flatMap(g=>g.E),s.x,s.z); exact=!!c&&c.d<120; /* une rue de plus de 1,5 km est coupée en plusieurs groupes : le numéro peut être dans le voisin */ if(exact&&S.some(o=>o.e===c.e&&Math.abs(o.u-c.u)<2)) continue; } if(!exact){ let e=r.g.E[0]; for(const o of r.g.E) if(o.L>e.L) e=o; c={e,u:e.L/2}; } const p=N.point(c.e,c.u); S.push({nomRue:r.g.nom,nom:(exact?pt.n+' ':'')+r.g.nom,ville,e:c.e,u:c.u,exact,demande:q.num,d:hyp(p[0]-x,p[1]-z)}); if(S.length>=6) break; } if(!S.length&&q.ville){ const A=await I.chercher(R,texte.split(',')[0],x,z); A.ailleurs=A.length>0; return A; } /* rien dans cette commune : les rues du même nom ailleurs, commune affichée */ return S; };

/* ---------- Trajet le plus rapide ---------- */
class Tas{ constructor(){ this.t=[]; } get n(){ return this.t.length; } mettre(x){ const t=this.t; let i=t.push(x)-1; while(i){ const p=(i-1)>>1; if(t[p].f<=x.f) break; t[i]=t[p]; i=p; } t[i]=x; } prendre(){ const t=this.t,r=t[0],x=t.pop(); if(t.length){ let i=0; for(;;){ let k=2*i+1; if(k>=t.length) break; if(k+1<t.length&&t[k+1].f<t[k].f) k++; if(t[k].f>=x.f) break; t[i]=t[k]; i=k; } t[i]=x; } return r; } }
/* Petite rue sans limite sur la carte : on y roule moins vite que la limite légale [ESTIMÉ] */
const vitesse=(R,e,s)=>e.rg<=0?4.5:e.rg<=2&&!(s>0?e.va:e.vr)?(e.rg<=1?7:12):Math.max(3,N.limite(e,s,e.ville!=null?e.ville:e.rg<=2)/3.6);
/* Virage : temps perdu à ralentir ou à céder le passage [ESTIMÉ]. Un demi-tour au carrefour est presque écarté. */
const virage=da=>{ const a=Math.abs(da); return a>2.3?90:a>.42?(da>0?9:5):1; };
/* dep : on part du bout de la rue e, dans le sens s. but : point à u mètres du début de la rue e. */
/* Grand trajet : but.champ donne le temps estimé jusqu'à l'arrivée lointaine (lointain.js). Le calcul s'arrête à la première rue située à but.rmin mètres au moins de la voiture. */
I.Tas=Tas; I.RELAIS=6000; // longueur précise restante, en mètres, au-dessous de laquelle un grand trajet est prolongé
I.calcul=function*(R,dep,but){ const T=new Tas(),V=new Map(),C=but.champ,c=C?null:N.point(but.e,but.u),geo=n=>GEO.versGeo(R.o,n.x,n.z),lire=(A,n)=>{ const g=geo(n); return LOIN.lire(C,A,g.lat,g.lon); },h=(e,s)=>{ const n=N.bout(e,s); return C?(n.hC===C?n.hT:(n.hC=C,n.hT=lire(C.T,n))):hyp(n.x-c[0],n.z-c[1])/36.2; }; T.mettre({e:dep.e,s:dep.s,g:0,f:h(dep.e,dep.s),l:0,p:null}); let nb=0;
  while(T.n){ const q=T.prendre(); if(q.fin){ const L=[]; for(let x=q;x;x=x.p) L.unshift({e:x.e,s:x.s,l:x.l}); const reste0=q.D||0; let r=reste0; for(let i=L.length-1;i>=0;i--){ L[i].reste=r; r+=L[i].l; } return {L,temps:q.g+(q.t||0),dist:r,estime:reste0}; } const v=V.get(q.e)||[false,false],k=q.s>0?0:1; if(v[k]) continue; v[k]=true; V.set(q.e,v); if(!(++nb&127)) yield;
    if(C){ const n=N.bout(q.e,q.s); if(q.p&&hyp(n.x-but.x,n.z-but.z)>but.rmin&&N.sorties(q.e,q.s).length){ const t=h(q.e,q.s); if(t<1e8){ T.mettre({...q,f:-1,fin:true,t,D:lire(C.D,n)}); continue; } } }
    for(const o of N.sorties(q.e,q.s)){ const w=vitesse(R,o.e,o.s),g=q.g+virage(o.da); if(!C&&o.e===but.e){ const l=o.s>0?but.u:but.e.L-but.u; T.mettre({e:o.e,s:o.s,g:g+l/w,f:g+l/w,l,p:q,fin:true}); } const d=V.get(o.e); if(d&&d[o.s>0?0:1]) continue; const G=g+o.e.L/w; T.mettre({e:o.e,s:o.s,g:G,f:G+h(o.e,o.s),l:o.e.L,p:q}); } } return null; };

/* ---------- Guidage ---------- */
const dire=(st,t,k)=>(st.api.toast(st,t,k||'info'),true);
I.annuler=st=>{ st.iti=null; const R=st.T.reseau; if(R) R.guide=null; };
/* but : résultat de I.chercher. o.arrive : à appeler à l'arrivée, sinon le guidage se termine. */
I.vers=function(st,but,o){ const g=but.geo||GEO.versGeo(st.T.reseau.o,...N.point(but.e,but.u)); st.iti={but,geo:g,o:o||{},etat:'calcul',t:0,s:null,reste:null}; lancer(st); return st.iti; };
/* Premier morceau du parcours assez loin pour être encore changé, sans défaire un choix de la personne */
function amorce(st){ const R=st.T.reseau,v=Math.abs(st.car.v),L=R.L; let k=L.findIndex(x=>x.r1-R.rv>N.GARDE+6+v*3); if(k<0) k=L.length-1; const f=L.indexOf(R.force); return Math.max(k,f); }
const lieuSurFil=(R,but,mini)=>{ if(but.loin) return null; for(const x of R.L){ if(x.e!==but.e) continue; const p=x.r0+(x.s>0?but.u:but.e.L-but.u); if(p>R.rv-45&&!(p<mini)) return p; } return null; };
/* La rue d'arrivée peut avoir été rendue puis relue : on la retrouve à la même latitude et longitude. */
function retrouver(R,it){ const b=it.but,s=GEO.versScene(R.o,it.geo.lat,it.geo.lon),E=[]; (rues(R).get(net(b.nomRue))||[]).forEach(g=>E.push(...g.E)); const c=accrocher(E,s.x,s.z); if(!c||c.d>60) return false; b.e=c.e; b.u=c.u; return true; }
function lancer(st){ const R=st.T.reseau,it=st.iti,b=it.but; R.rv=R.src[Math.floor(st.car.s)]||0; /* place exacte de la voiture à cet instant, sans attendre l'image suivante : sinon le trajet pouvait partir d'une rue déjà quittée */ it.etat='calcul'; if(b.loin) return lancerLoin(st,it); it.plan=null; if(b.e.mort&&!retrouver(R,it)){ it.etat='attente'; it.t=0; return; }
  const p=lieuSurFil(R,b,it.mini),i=amorce(st),x=R.L[i]; if(p!=null&&p>R.rv+12&&p<=x.r1){ it.plan={L:[],direct:true}; it.etat='pret'; it.idx=new Map(); R.guide=null; it.temps=0; return; }
  const g=(function*(){ const r=yield* I.calcul(R,x,b); if(st.iti!==it||it.but!==b) return; if(!r){ it.etat=R.charge<hyp(...N.point(b.e,b.u).map((q,j)=>q-(j?st.monde.p.z:st.monde.p.x)))+1500?'attente':'aucun'; it.t=0; if(it.etat==='aucun'&&!it.averti) it.averti=dire(st,'Aucun trajet trouvé dans ce sens de circulation. Faites demi-tour à l’arrêt, puis le calcul reprendra.','warn'); return; }
    appliquer(st,it,r,x); })();
  (R.lot=R.lot||[]).unshift({g,ok(){},non(e){ it.etat='aucun'; R.derniere=String(e); }}); }
/* Rang, dans le trajet calculé, du morceau i du parcours. Une même rue peut servir deux fois, par exemple pour faire le tour du quartier et revenir à une adresse déjà dépassée :
   on suit donc le trajet morceau après morceau depuis son départ « dep », au lieu de chercher la rue. */
function rang(R,it,i){ const k=R.L.indexOf(it.dep),P=it.plan.L,lu=x=>{ const a=it.idx.get(x.e),j=a&&a[x.s>0?0:1]; return j==null?null:j; }; if(k<0) return lu(R.L[i]); if(i<k) return null; let j=0; for(let q=k+1;q<=i;q++){ const x=R.L[q],n=P[j+1]; if(n&&n.e===x.e&&n.s===x.s){ j++; continue; } const a=lu(x); if(a!=null&&a>j) j=a; else if(q===i) return null; } return j; }
/* Le trajet calculé devient celui de la voiture, à partir du morceau x du parcours */
function appliquer(st,it,r,x){ const R=st.T.reseau,b=it.but;
    const k=R.L.indexOf(x); if(k<0||k<amorce(st)&&x.r1-R.rv<N.GARDE){ it.etat='refaire'; return; } it.plan=r; it.dep=x; it.temps=r.temps; it.idx=new Map(); r.L.forEach((q,j)=>{ const a=it.idx.get(q.e)||[null,null]; a[q.s>0?0:1]=j; it.idx.set(q.e,a); });
    R.guide=(y,L)=>{ const i=R.L.lastIndexOf(y),j=i<0?null:rang(R,it,i),n=j!=null&&r.L[j+1]; return n?L.find(o=>o.e===n.e&&o.s===n.s):null; };
    let m=k; for(let j=1;j<r.L.length&&m+1<R.L.length&&R.L[m+1].e===r.L[j].e&&R.L[m+1].s===r.L[j].s;j++) m++; if(m-k<r.L.length-1&&m<R.L.length-1) RESEAU.couper(st,m); const p=lieuSurFil(R,b,it.mini); it.s=p==null?null:N.indice(R,p); /* place de l'arrivée sur le nouveau parcours : l'ancienne donnait, pendant une image, une distance fausse */ it.etat='pret'; if(!it.dit){ it.dit=true; dire(st,'Itinéraire : '+b.nom+', '+I.km(I.reste(st)),'ok'); } }
/* Arrivée à plus de 20 km : direction choisie sur la carte légère, trajet précis sur les 14 premiers kilomètres, prolongé en roulant.
   Quand la zone détaillée atteint l'arrivée, l'adresse exacte y est cherchée et le trajet se termine comme les autres. */
function lancerLoin(st,it){ const R=st.T.reseau,b=it.but,Z=R.loin,attendre=()=>{ it.etat='attente'; it.t=0; },d=LOIN.dist(R.pos,b.geo);
  if(d<R.charge-2500){ const s=GEO.versScene(R.o,b.geo.lat,b.geo.lon); (async()=>{ let q=null; if(b.rue) q=(await I.chercher(R,b.rue,s.x,s.z).catch(()=>[])); q=q&&!q.ailleurs&&q[0]; if(!q){ let m=null; R.tu.forEach(c=>{ if(c.k==='r'&&c.etat==='pret') (c.aretes||[]).forEach(e=>{ if(e.rg<1||e.rg>5||e.lien||e.pont||e.tun||e.L<25||!e.nom) return; const p=N.point(e,e.L/2),k=hyp(p[0]-s.x,p[1]-s.z); if(!m||k<m.d) m={d:k,e}; }); }); if(m){ q={e:m.e,u:m.e.L/2,nomRue:m.e.nom,nom:m.e.nom,ville:b.ville||b.nom}; if(b.rue) dire(st,'Rue introuvable sur la carte : guidage vers le centre de '+(b.ville||b.nom),'warn'); } } if(st.iti!==it||it.but!==b) return; if(!q) return attendre(); it.but=q; it.geo=GEO.versGeo(R.o,...N.point(q.e,q.u)); it.champ=null; it.dit=false; lancer(st); })(); return; }
  if(!Z||Z.manque!==0){ return attendre(); } if(R.charge<6000) return attendre();
  const i=amorce(st),x=R.L[i],p=GEO.position(st),rmin=Math.min(14000,R.charge-2500); (R.lot=R.lot||[]).unshift({g:(function*(){ if(!it.champ||it.vChamp!==Z.v){ it.champ=yield* LOIN.champ(R,b.geo.lat,b.geo.lon); it.vChamp=Z.v; } if(st.iti!==it||it.but!==b) return; if(!it.champ) return attendre(); const r=yield* I.calcul(R,x,{champ:it.champ,rmin,x:p.x,z:p.z}); if(st.iti!==it||it.but!==b) return; if(!r) return attendre(); appliquer(st,it,r,x); it.long=true; })(),ok(){},non(e){ attendre(); R.derniere=String(e); }}); }
/* Distance qui reste, le long du trajet */
I.reste=function(st){ const R=st.T.reseau,it=st.iti; if(!it) return null; if(it.s!=null) return Math.max(0,it.s-st.car.s); if(!it.plan||it.plan.direct) return it.reste; const k=R.L.indexOf(it.dep); for(let i=Math.max(0,k);i<R.L.length;i++){ const x=R.L[i]; if(x.r1<R.rv) continue; const j=rang(R,it,i); if(j!=null) return it.reste=x.r1-R.rv+it.plan.L[j].reste; } return it.reste; };
/* Temps qui reste, d'après les vitesses autorisées [CALCULÉ] */
I.minutes=function(st){ const it=st.iti,d=I.reste(st); if(d==null) return null; const p=it.plan; return Math.max(1,Math.ceil((p&&p.dist>0?p.temps*Math.min(1,d/p.dist):d/11)/60)); };
I.duree=st=>{ const m=I.minutes(st); return m==null?'':m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'); };
/* Prochaine manœuvre annoncée par le GPS : { d, t } en mètres et en toutes lettres */
I.suivante=function(st){ const R=st.T.reseau,it=st.iti; if(!it) return null; if(it.etat!=='pret') return {d:null,t:it.etat==='aucun'?'Demi-tour conseillé':it.etat==='attente'?'La carte se charge jusqu’à l’adresse':'Calcul de l’itinéraire'}; const s=st.car.s,rond=x=>x&&N.anneau(x.e,x.s),A=R.J.filter(j=>j.s!=null&&j.s>s+2&&(it.s==null||j.s<it.s)),nom=RESEAU.nomDe;
  for(let i=0;i<A.length;i++){ const j=A[i],q=R.L[j.i],d=j.s-s; if(rond(j.pris)){ if(rond(q)) continue; let n=0; for(const k of A.slice(i+1)){ if(k.L.some(o=>!rond(o)&&o.e.rg>0)) n++; if(!rond(k.pris)) return {d,t:'Rond-point, '+(n===1?'1re':n+'e')+' sortie : '+nom(k.pris.e)}; } return {d,t:'Rond-point'}; } if(rond(q)) return {d,t:'Sortez : '+nom(j.pris.e)}; const k=RESEAU.sens(j.pris); if(j.L.length>1&&k!=='S') return {d,t:(k==='L'?'À gauche : ':'À droite : ')+nom(j.pris.e)}; }
  const r=I.reste(st); return {d:r,t:it.s!=null?(it.o.engin==='prise'?'Client : ':'Arrivée : ')+it.but.nom:'Continuez tout droit'}; };
/* ---------- Courses entre deux vraies adresses ---------- */
const calculer=(R,dep,but)=>new Promise((ok,non)=>{ let r=null; (R.lot=R.lot||[]).unshift({g:(function*(){ r=yield* I.calcul(R,dep,but); })(),ok:()=>ok(r),non}); });
const hasard=L=>L[Math.floor(Math.random()*L.length)];
/* Une adresse au hasard, à une distance comprise entre a et b mètres d'un point ; sans numéro connu, le milieu d'une rue */
async function adresseAuHasard(R,x,z,a,b){ const t=Math.random()*2*Math.PI,d=a+Math.random()*(b-a),X=x+Math.sin(t)*d,Z=z+Math.cos(t)*d,c=N.carreau(R,'r',X,Z,14); if(!c||c.etat!=='pret') return null; const bon=e=>e.nom&&e.rg>=1&&e.rg<=5&&!e.lien&&!e.pont&&!e.tun&&e.L>25; let L=[]; try{ L=(await adresses(R,X,Z)).filter(q=>/^[1-9]/.test(q.n)); } catch(e){ L=[]; }
  if(L.length){ const q=hasard(L),s=GEO.versScene(R.o,q.la,q.lo),E=[]; (rues(R).get(q.r)||[]).forEach(g=>E.push(...g.E.filter(bon))); const m=accrocher(E,s.x,s.z); if(!m||m.d>45) return null; return {e:m.e,u:m.u,nomRue:m.e.nom,nom:q.n+' '+m.e.nom,ville:q.v,exact:true,geo:{lat:q.la,lon:q.lo}}; }
  const E=(c.aretes||[]).filter(bon); if(!E.length) return null; const e=hasard(E); return {e,u:e.L/2,nomRue:e.nom,nom:e.nom,ville:'',exact:false,geo:GEO.versGeo(R.o,...N.point(e,e.L/2))}; }
/* Trajet complet, un point par mètre : de la voiture au client, puis du client à la dépose */
function trace(M){ const X=[],Z=[]; for(const [e,s,a,l] of M) for(let k=0;k<l;k++){ const p=N.point(e,s>0?a+k:a-k); X.push(p[0]); Z.push(p[1]); } return {X:Float32Array.from(X),Z:Float32Array.from(Z),length:X.length+9}; }
const part=q=>[q.e,q.s,q.s>0?0:q.e.L,q.l];
I.course=async function(st){ const R=st.T.reseau; for(let k=0;k<40&&!R.fini&&!st.ended;k++){ const p=GEO.position(st),x=R.L[amorce(st)],av=Math.max(0,x.r1-(R.src[Math.floor(st.car.s)]||0)),pr=await adresseAuHasard(R,p.x,p.z,300,2200); if(!pr||pr.e===x.e) continue; const q=N.point(pr.e,pr.u),de=await adresseAuHasard(R,q[0],q[1],1800,8000); if(!de||de.e===pr.e||R.fini) continue;
    const a=await calculer(R,x,pr); if(!a||a.dist+av>6000) continue; const f=a.L[a.L.length-1],r=f.s>0?pr.e.L-pr.u:pr.u,b=await calculer(R,{e:pr.e,s:f.s},de); if(!b||b.dist+r>hyp(...N.point(de.e,de.u).map((v,i)=>v-q[i]))*2+1500) continue;
    const i=R.L.indexOf(x); if(i<0) continue; const avant=R.L.slice(0,i+1).filter(y=>y.r1>R.rv).map(y=>{ const d=Math.max(0,R.rv-y.r0); return [y.e,y.s,y.s>0?d:y.e.L-d,y.e.L-d]; }); const m1=[...avant,...a.L.slice(1).map(part)],t=trace([...m1,[pr.e,f.s,pr.u,r],...b.L.slice(1).map(part)]);
    return {pr,de,prise:m1.reduce((n,y)=>n+y[3],0),dist:r+b.dist,temps:b.temps+r/9,trace:t}; } return null; };
/* Course acceptée : guidage jusqu'au client, puis, dès qu'il est rejoint, jusqu'à la dépose */
I.service=function(st,C){ if(st.prise==null) st.prise=1e9; I.vers(st,C.pr,{engin:'prise',suite:C.de}); };
/* Part de la course déjà faite, de 0 à 1 */
I.part=function(st){ const it=st.iti; if(!it||it.o.engin!=='depose') return 0; const r=I.reste(st); if(r==null) return 0; it.total=Math.max(it.total||0,r); return it.total?1-r/it.total:0; };
function tenir(st,it){ if(it.o.engin==='prise'){ if(st.prise==null){ st.distPrise=st.car.dist; I.vers(st,it.o.suite,{engin:'depose'}); return; } st.prise=it.s==null?1e9:it.s; } else { st.endS=it.s==null?1e9:it.s; if(it.s==null) st.arrivalZone=false; } }

I.maj=function(st){ const it=st.iti; if(!it) return; suivreIti(st,it); if(st.iti===it&&it.o.engin) tenir(st,it); };
function suivreIti(st,it){ const R=st.T.reseau,c=st.car,b=it.but,t=st.t; if(R.rv<it.mini) it.mini=0; const p=lieuSurFil(R,b,it.mini),av=it.s; it.s=p==null?null:N.indice(R,p);
  if(av!=null&&(it.s==null||c.s>it.s+35)&&c.s>av+30){ it.s=null; it.mini=R.rv; it.etat='refaire'; if(it.o.engin==='depose') st.fauter('Point de dépose dépassé',1,'overshoot'); dire(st,'Adresse dépassée : nouveau calcul','warn'); }
  if(it.etat==='pret'){ if(it.s!=null&&Math.abs(c.v)<.3&&Math.abs(c.s-it.s)<25&&!it.o.engin){ const f=it.o.arrive; I.annuler(st); dire(st,'Vous êtes arrivé : '+b.nom,'ok'); f&&f(); return; }
    if(it.s==null){ const x=R.L[R.L.length-1],a=it.idx.get(x.e); if(!(a&&a[x.s>0?0:1]!=null)&&!it.plan.L.some(q=>q.e===x.e&&q.s===x.s)){ it.etat='refaire'; dire(st,'Autre rue prise : nouveau calcul de l’itinéraire'); } } }
  if(b.loin&&it.etat==='pret'&&I.reste(st)-(it.plan.estime||0)<I.RELAIS) it.etat='refaire'; // grand trajet : on prolonge le morceau précis
  if(it.etat==='refaire') lancer(st); else if((it.etat==='attente'||it.etat==='aucun')&&t-(it.t||0)>4){ if(it.t) lancer(st); it.t=t; } }
/* Adresse donnée avant le départ : cherchée à mesure que la carte arrive, du plus proche au plus loin */
I.viser=async function(st,texte,o){ const R=st.T.reseau,q=I.lire(texte); for(;;){ if(R.fini||st.ended) return null; const p=GEO.position(st),tout=!R.manque,L=await I.chercher(R,texte,p.x,p.z).catch(()=>[]); if(R.fini||st.ended||st.iti) return null; const V=!L.length||L.ailleurs?LOIN.villes(R,texte)[0]:null; if(V) return I.vers(st,V,o); const x=L.ailleurs?null:q.ville?L.find(r=>net(r.ville).includes(q.ville))||(tout?L[0]:null):L.find(r=>tout||r.d<R.charge); if(x) return I.vers(st,x,o); if(tout){ dire(st,'Adresse introuvable dans la zone : '+texte+'. Cherchez-la dans le téléphone.','warn'); return null; } await new Promise(r=>setTimeout(r,2500)); } };
window.ITI=I;
})();
