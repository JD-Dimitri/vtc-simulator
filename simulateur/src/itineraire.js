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
  const S=[]; for(const r of L.slice(0,q.ville?14:6)){ const T=[]; r.g.E.forEach(e=>{ const p=[e.P[0],e.P[1]]; if(!T.some(t=>hyp(t[0]-p[0],t[1]-p[1])<900)) T.push(p); }); let ville='',pt=null; try{ for(const t of T.slice(0,q.num?6:1)){ const G=await adresses(R,t[0],t[1]),A=G.filter(a=>a.r===r.k); if(A[0]) ville=A[0].v; else if(!ville&&G.length){ const g=GEO.versGeo(R.o,t[0],t[1]),e=a=>hyp(a.la-g.lat,(a.lo-g.lon)*.66); ville=G.reduce((a,b)=>e(b)<e(a)?b:a).v; } /* rue sans adresse : commune de l'adresse la plus proche */ const n=q.num&&(A.find(a=>a.n===q.num)||A.find(a=>parseInt(a.n)===parseInt(q.num))); if(n){ pt=n; ville=n.v; break; } } }catch(e){ /* sans adresses, la rue reste utilisable */ }
    if(q.ville&&ville&&!net(ville).includes(q.ville)) continue; if(!pt&&ville&&S.some(s=>s.nomRue===r.g.nom&&s.ville===ville)) continue; let c=null,exact=false; if(pt){ const s=GEO.versScene(R.o,pt.la,pt.lo); c=accrocher(r.g.E,s.x,s.z); exact=!!c&&c.d<120; } if(!exact){ let e=r.g.E[0]; for(const o of r.g.E) if(o.L>e.L) e=o; c={e,u:e.L/2}; } const p=N.point(c.e,c.u); S.push({nomRue:r.g.nom,nom:(exact?pt.n+' ':'')+r.g.nom,ville,e:c.e,u:c.u,exact,demande:q.num,d:hyp(p[0]-x,p[1]-z)}); if(S.length>=6) break; } if(!S.length&&q.ville){ const A=await I.chercher(R,texte.split(',')[0],x,z); A.ailleurs=A.length>0; return A; } /* rien dans cette commune : les rues du même nom ailleurs, commune affichée */ return S; };

/* ---------- Trajet le plus rapide ---------- */
class Tas{ constructor(){ this.t=[]; } get n(){ return this.t.length; } mettre(x){ const t=this.t; let i=t.push(x)-1; while(i){ const p=(i-1)>>1; if(t[p].f<=x.f) break; t[i]=t[p]; i=p; } t[i]=x; } prendre(){ const t=this.t,r=t[0],x=t.pop(); if(t.length){ let i=0; for(;;){ let k=2*i+1; if(k>=t.length) break; if(k+1<t.length&&t[k+1].f<t[k].f) k++; if(t[k].f>=x.f) break; t[i]=t[k]; i=k; } t[i]=x; } return r; } }
/* Petite rue sans limite sur la carte : on y roule moins vite que la limite légale [ESTIMÉ] */
const vitesse=(R,e,s)=>e.rg<=0?4.5:e.rg<=2&&!(s>0?e.va:e.vr)?(e.rg<=1?7:12):Math.max(3,N.limite(e,s,e.ville!=null?e.ville:e.rg<=2)/3.6);
/* Virage : temps perdu à ralentir ou à céder le passage [ESTIMÉ]. Un demi-tour au carrefour est presque écarté. */
const virage=da=>{ const a=Math.abs(da); return a>2.3?90:a>.42?(da>0?9:5):1; };
/* dep : on part du bout de la rue e, dans le sens s. but : point à u mètres du début de la rue e. */
I.calcul=function*(R,dep,but){ const T=new Tas(),V=new Map(),c=N.point(but.e,but.u),h=(e,s)=>{ const n=N.bout(e,s); return hyp(n.x-c[0],n.z-c[1])/36.2; }; T.mettre({e:dep.e,s:dep.s,g:0,f:h(dep.e,dep.s),l:0,p:null}); let nb=0;
  while(T.n){ const q=T.prendre(); if(q.fin){ const L=[]; for(let x=q;x;x=x.p) L.unshift({e:x.e,s:x.s,l:x.l}); let r=0; for(let i=L.length-1;i>=0;i--){ L[i].reste=r; r+=L[i].l; } return {L,temps:q.g,dist:r}; } const v=V.get(q.e)||[false,false],k=q.s>0?0:1; if(v[k]) continue; v[k]=true; V.set(q.e,v); if(!(++nb&127)) yield;
    for(const o of N.sorties(q.e,q.s)){ const w=vitesse(R,o.e,o.s),g=q.g+virage(o.da); if(o.e===but.e){ const l=o.s>0?but.u:but.e.L-but.u; T.mettre({e:o.e,s:o.s,g:g+l/w,f:g+l/w,l,p:q,fin:true}); } const d=V.get(o.e); if(d&&d[o.s>0?0:1]) continue; const G=g+o.e.L/w; T.mettre({e:o.e,s:o.s,g:G,f:G+h(o.e,o.s),l:o.e.L,p:q}); } } return null; };

/* ---------- Guidage ---------- */
const dire=(st,t,k)=>(st.api.toast(st,t,k||'info'),true);
I.annuler=st=>{ st.iti=null; const R=st.T.reseau; if(R) R.guide=null; };
/* but : résultat de I.chercher. o.arrive : à appeler à l'arrivée, sinon le guidage se termine. */
I.vers=function(st,but,o){ const g=GEO.versGeo(st.T.reseau.o,...N.point(but.e,but.u)); st.iti={but,geo:g,o:o||{},etat:'calcul',t:0,s:null,reste:null}; lancer(st); return st.iti; };
/* Premier morceau du parcours assez loin pour être encore changé, sans défaire un choix de la personne */
function amorce(st){ const R=st.T.reseau,v=Math.abs(st.car.v),L=R.L; let k=L.findIndex(x=>x.r1-R.rv>N.GARDE+6+v*3); if(k<0) k=L.length-1; const f=L.indexOf(R.force); return Math.max(k,f); }
const lieuSurFil=(R,but,mini)=>{ for(const x of R.L){ if(x.e!==but.e) continue; const p=x.r0+(x.s>0?but.u:but.e.L-but.u); if(p>R.rv-45&&!(p<mini)) return p; } return null; };
/* La rue d'arrivée peut avoir été rendue puis relue : on la retrouve à la même latitude et longitude. */
function retrouver(R,it){ const b=it.but,s=GEO.versScene(R.o,it.geo.lat,it.geo.lon),E=[]; (rues(R).get(net(b.nomRue))||[]).forEach(g=>E.push(...g.E)); const c=accrocher(E,s.x,s.z); if(!c||c.d>60) return false; b.e=c.e; b.u=c.u; return true; }
function lancer(st){ const R=st.T.reseau,it=st.iti,b=it.but; it.etat='calcul'; it.plan=null; if(b.e.mort&&!retrouver(R,it)){ it.etat='attente'; it.t=0; return; }
  const p=lieuSurFil(R,b,it.mini),i=amorce(st),x=R.L[i]; if(p!=null&&p>R.rv+12&&p<=x.r1){ it.plan={L:[],direct:true}; it.etat='pret'; it.idx=new Map(); R.guide=null; it.temps=0; return; }
  const g=(function*(){ const r=yield* I.calcul(R,x,b); if(st.iti!==it||it.but!==b) return; if(!r){ it.etat=R.charge<hyp(...N.point(b.e,b.u).map((q,j)=>q-(j?st.monde.p.z:st.monde.p.x)))+1500?'attente':'aucun'; it.t=0; if(it.etat==='aucun'&&!it.averti) it.averti=dire(st,'Aucun trajet trouvé dans ce sens de circulation. Faites demi-tour à l’arrêt, puis le calcul reprendra.','warn'); return; }
    const k=R.L.indexOf(x); if(k<0||k<amorce(st)&&x.r1-R.rv<N.GARDE){ it.etat='refaire'; return; } it.plan=r; it.temps=r.temps; it.idx=new Map(); r.L.forEach((q,j)=>{ const a=it.idx.get(q.e)||[null,null]; a[q.s>0?0:1]=j; it.idx.set(q.e,a); });
    R.guide=(y,L)=>{ const a=it.idx.get(y.e),j=a&&a[y.s>0?0:1],n=j!=null&&r.L[j+1]; return n?L.find(o=>o.e===n.e&&o.s===n.s):null; };
    let m=k; for(let j=1;j<r.L.length&&m+1<R.L.length&&R.L[m+1].e===r.L[j].e&&R.L[m+1].s===r.L[j].s;j++) m++; if(m-k<r.L.length-1&&m<R.L.length-1) RESEAU.couper(st,m); it.etat='pret'; if(!it.dit){ it.dit=true; dire(st,'Itinéraire : '+b.nom+', '+I.km(I.reste(st)),'ok'); } })();
  (R.lot=R.lot||[]).unshift({g,ok(){},non(e){ it.etat='aucun'; R.derniere=String(e); }}); }
/* Distance qui reste, le long du trajet */
I.reste=function(st){ const R=st.T.reseau,it=st.iti; if(!it) return null; if(it.s!=null) return Math.max(0,it.s-st.car.s); if(!it.plan||it.plan.direct) return it.reste; for(const x of R.L){ if(x.r1<R.rv) continue; const a=it.idx.get(x.e),j=a&&a[x.s>0?0:1]; if(j!=null) return it.reste=x.r1-R.rv+it.plan.L[j].reste; } return it.reste; };
/* Temps qui reste, d'après les vitesses autorisées [CALCULÉ] */
I.minutes=function(st){ const it=st.iti,d=I.reste(st); if(d==null) return null; const p=it.plan; return Math.max(1,Math.ceil((p&&p.dist>0?p.temps*Math.min(1,d/p.dist):d/11)/60)); };
/* Prochaine manœuvre annoncée par le GPS : { d, t } en mètres et en toutes lettres */
I.suivante=function(st){ const R=st.T.reseau,it=st.iti; if(!it) return null; if(it.etat!=='pret') return {d:null,t:it.etat==='aucun'?'Demi-tour conseillé':it.etat==='attente'?'La carte se charge jusqu’à l’adresse':'Calcul de l’itinéraire'}; const s=st.car.s,rond=x=>x&&N.anneau(x.e,x.s),A=R.J.filter(j=>j.s!=null&&j.s>s+2&&(it.s==null||j.s<it.s)),nom=RESEAU.nomDe;
  for(let i=0;i<A.length;i++){ const j=A[i],q=R.L[j.i],d=j.s-s; if(rond(j.pris)){ if(rond(q)) continue; let n=0; for(const k of A.slice(i+1)){ if(k.L.some(o=>!rond(o)&&o.e.rg>0)) n++; if(!rond(k.pris)) return {d,t:'Rond-point, '+(n===1?'1re':n+'e')+' sortie : '+nom(k.pris.e)}; } return {d,t:'Rond-point'}; } if(rond(q)) return {d,t:'Sortez : '+nom(j.pris.e)}; const k=RESEAU.sens(j.pris); if(j.L.length>1&&k!=='S') return {d,t:(k==='L'?'À gauche : ':'À droite : ')+nom(j.pris.e)}; }
  const r=I.reste(st); return {d:r,t:it.s!=null?'Arrivée : '+it.but.nom:'Continuez tout droit'}; };
I.maj=function(st){ const it=st.iti; if(!it) return; const R=st.T.reseau,c=st.car,b=it.but,t=st.t; if(R.rv<it.mini) it.mini=0; const p=lieuSurFil(R,b,it.mini),av=it.s; it.s=p==null?null:N.indice(R,p);
  if(av!=null&&(it.s==null||c.s>it.s+35)&&c.s>av+30){ it.s=null; it.mini=R.rv; it.etat='refaire'; dire(st,'Adresse dépassée : nouveau calcul','warn'); }
  if(it.etat==='pret'){ if(it.s!=null&&Math.abs(c.v)<.3&&Math.abs(c.s-it.s)<25&&!it.o.engin){ const f=it.o.arrive; I.annuler(st); dire(st,'Vous êtes arrivé : '+b.nom,'ok'); f&&f(); return; }
    if(it.s==null){ const x=R.L[R.L.length-1],a=it.idx.get(x.e); if(!(a&&a[x.s>0?0:1]!=null)&&!it.plan.L.some(q=>q.e===x.e&&q.s===x.s)){ it.etat='refaire'; dire(st,'Autre rue prise : nouveau calcul de l’itinéraire'); } } }
  if(it.etat==='refaire') lancer(st); else if((it.etat==='attente'||it.etat==='aucun')&&t-(it.t||0)>4){ if(it.t) lancer(st); it.t=t; } };
/* Adresse donnée avant le départ : cherchée à mesure que la carte arrive, du plus proche au plus loin */
I.viser=async function(st,texte,o){ const R=st.T.reseau,q=I.lire(texte); for(;;){ if(R.fini||st.ended) return null; const p=GEO.position(st),tout=!R.manque,L=await I.chercher(R,texte,p.x,p.z).catch(()=>[]); if(R.fini||st.ended||st.iti) return null; const x=L.ailleurs?null:q.ville?L.find(r=>net(r.ville).includes(q.ville))||(tout?L[0]:null):L.find(r=>tout||r.d<R.charge); if(x) return I.vers(st,x,o); if(tout){ dire(st,'Adresse introuvable à moins de 20 km : '+texte+'. Cherchez-la dans le téléphone.','warn'); return null; } await new Promise(r=>setTimeout(r,2500)); } };
window.ITI=I;
})();
