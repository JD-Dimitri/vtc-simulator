/* VTC SIMULATOR : lecture directe de cartes mondiales ouvertes, sans serveur du projet.
   - Archives PMTiles 3 (https://github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md) : on ne lit que les octets utiles.
   - Tuiles vectorielles MVT 2 (https://github.com/mapbox/vector-tile-spec).
   - Altitudes « terrarium » : altitude = rouge × 256 + vert + bleu / 256 − 32768.
   Aucune donnée personnelle n'est envoyée : la requête ne contient que le numéro de la tuile. */
(function(){
'use strict';
const G=typeof window==='undefined'?globalThis:window;
const DEPOT='https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/', ALT='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
const M={octets:0,requetes:0,DEPOT,ALT};
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
/* Réessaie les coupures de réseau, jamais une absence (404). */
M.lire=async function(url,a,n,signal){ for(let k=0;;k++){ try{ const r=await fetch(url,{signal,headers:n?{Range:`bytes=${a}-${a+n-1}`}:{}}); if(r.status===404||r.status===403) return null; if(!r.ok||(n&&r.status!==206)) throw Error('réponse '+r.status); const b=await r.arrayBuffer(); M.octets+=b.byteLength; M.requetes++; return b; } catch(x){ if(k>=3||x.name==='AbortError') throw x; await attendre(400*2**k); } } };
const degzip=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
/* Entier variable, jusqu'à 53 bits */
const V=(d)=>{ let r=0,m=1,b; do{ b=d.b[d.p++]; r+=(b&127)*m; m*=128; }while(b>127); return r; };

/* Numéro d'une tuile sur la courbe de Hilbert */
M.numero=function(z,x,y){ let a=0; for(let i=0;i<z;i++) a+=4**i; let d=0; for(let s=2**(z-1);s>=1;s/=2){ const rx=(x&s)?1:0,ry=(y&s)?1:0; d+=s*s*((3*rx)^ry); if(!ry){ if(rx){ x=s-1-(x&(s-1)); y=s-1-(y&(s-1)); } else { x&=s-1; y&=s-1; } [x,y]=[y,x]; } else { x&=s-1; y&=s-1; } } return a+d; };
const repertoire=b=>{ const d={b,p:0},n=V(d),E=[]; let id=0; for(let i=0;i<n;i++){ id+=V(d); E.push({id,suite:0,long:0,pos:0}); } for(const e of E) e.suite=V(d); for(const e of E) e.long=V(d); E.forEach((e,i)=>{ const v=V(d); e.pos=v===0&&i?E[i-1].pos+E[i-1].long:v-1; }); return E; };
const chercher=(E,id)=>{ let a=0,b=E.length-1; while(a<=b){ const m=(a+b)>>1; if(E[m].id===id) return E[m]; if(E[m].id<id) a=m+1; else b=m-1; } const e=E[b]; return e&&(e.suite===0||id-e.id<e.suite)?e:null; };
M.archive=function(url){ let tete=null; const reps=new Map();
  const ouvrir=()=>tete=tete||(async()=>{ const b=await M.lire(url,0,16384); if(!b) throw Error('archive absente'); const D=new DataView(b),q=i=>Number(D.getBigUint64(i,true)); if(new TextDecoder().decode(b.slice(0,7))!=='PMTiles'||D.getUint8(7)!==3) throw Error('archive illisible'); const h={rac:q(8),racN:q(16),meta:q(24),metaN:q(32),feu:q(40),don:q(56),repC:D.getUint8(97),tuC:D.getUint8(98),min:D.getUint8(100),max:D.getUint8(101)}; h.racine=repertoire(h.repC===2?await degzip(b.slice(h.rac,h.rac+h.racN)):new Uint8Array(b,h.rac,h.racN)); return h; })().catch(x=>{ tete=null; throw x; });
  const rep=(h,e)=>{ if(!reps.has(e.pos)){ if(reps.size>48) reps.delete(reps.keys().next().value); reps.set(e.pos,(async()=>{ const b=await M.lire(url,h.feu+e.pos,e.long); return repertoire(h.repC===2?await degzip(b):new Uint8Array(b)); })().catch(x=>{ reps.delete(e.pos); throw x; })); } return reps.get(e.pos); };
  return {url,ouvrir,async meta(){ const h=await ouvrir(),b=await M.lire(url,h.meta,h.metaN); return JSON.parse(new TextDecoder().decode(h.repC===2?await degzip(b):b)); },
    async tuile(z,x,y,signal){ const h=await ouvrir(),id=M.numero(z,x,y); let E=h.racine; for(let k=0;k<4;k++){ const e=chercher(E,id); if(!e) return null; if(e.suite){ const b=await M.lire(url,h.don+e.pos,e.long,signal); return b&&(h.tuC===2?await degzip(b):new Uint8Array(b)); } E=await rep(h,e); } return null; }}; };

/* Tuile MVT : { couche: [{type, props, geo:[[x,y,…],…]}] }, coordonnées de 0 à 1 dans la tuile */
M.mvt=(b,couches)=>{ const g=M.lireMvt(b,couches); let r; do r=g.next(); while(!r.done); return r.value; };
/* La même lecture par petites étapes : une tuile de ville dense ne doit pas figer l'image */
M.lireMvt=function*(b,couches){ const R={},d={b,p:0},txt=new TextDecoder();
  const champs=(fin,f)=>{ while(d.p<fin){ const t=V(d),n=Math.floor(t/8),w=t&7; if(w===2){ const l=V(d),e=d.p+l; f(n,w,e); d.p=e; } else if(w===0) f(n,w,V(d)); else { const k=w===5?4:8; f(n,w,d.p); d.p+=k; } } };
  const C=[]; champs(b.length,(n,w,fin)=>{ if(n===3) C.push([d.p,fin]); });
  for(const [debut,fin] of C){ d.p=debut; let nom='',ext=4096; const cles=[],vals=[],F=[];
    champs(fin,(m,_,e)=>{ if(m===1) nom=txt.decode(b.subarray(d.p,e)); else if(m===5) ext=e; else if(m===3) cles.push(txt.decode(b.subarray(d.p,e))); else if(m===2) F.push([d.p,e]); else if(m===4){ let v=null; champs(e,(q,x,y)=>{ if(q===1) v=txt.decode(b.subarray(d.p,y)); else if(q===2) v=new DataView(b.buffer,b.byteOffset+y,4).getFloat32(0,true); else if(q===3) v=new DataView(b.buffer,b.byteOffset+y,8).getFloat64(0,true); else if(q===6) v=y%2?-(y+1)/2:y/2; else if(q===7) v=!!y; else v=y; }); vals.push(v); } });
    if(couches&&!couches.includes(nom)) continue; const S=R[nom]=R[nom]||[]; let n=0;
    for(const [p,e] of F){ if(!(++n&15)) yield; d.p=p; const o={type:0,props:{},geo:[]}; let g=null; champs(e,(m,_,y)=>{ if(m===3) o.type=y; else if(m===2){ while(d.p<y){ const c=V(d),v=V(d); o.props[cles[c]]=vals[v]; } } else if(m===4) g=[d.p,y]; });
      if(g){ d.p=g[0]; let x=0,y=0,l=null; while(d.p<g[1]){ const c=V(d),op=c&7,k=c>>3; if(op===7) continue; for(let i=0;i<k;i++){ const u=V(d),v=V(d); x+=u%2?-(u+1)/2:u/2; y+=v%2?-(v+1)/2:v/2; if(op===1) o.geo.push(l=[]); l.push(x/ext,y/ext); } } } S.push(o); } } return R; };

/* Projection des tuiles (Mercator) */
M.tuileDe=(lat,lon,z)=>{ const n=2**z,s=Math.sin(lat*Math.PI/180); return [(lon+180)/360*n,(.5-Math.log((1+s)/(1-s))/(4*Math.PI))*n]; };
M.geoDe=(x,y,z)=>{ const n=2**z; return [Math.atan(Math.sinh(Math.PI*(1-2*y/n)))*180/Math.PI,x/n*360-180]; };
/* Tuiles qui touchent un disque, des plus proches aux plus lointaines */
M.autour=function(lat,lon,rayon,z){ const [cx,cy]=M.tuileDe(lat,lon,z),n=2**z,t=40075017*Math.cos(lat*Math.PI/180)/n,r=rayon/t,L=[]; for(let y=Math.floor(cy-r);y<=cy+r;y++) for(let x=Math.floor(cx-r);x<=cx+r;x++){ const dx=Math.max(x-cx,0,cx-x-1),dy=Math.max(y-cy,0,cy-y-1),q=Math.hypot(dx,dy); if(q<=r&&y>=0&&y<n) L.push({x:(x+n)%n,y,z,d:q*t}); } return L.sort((a,b)=>a.d-b.d); };
/* La dernière version publiée : le dépôt n'en garde que deux, une adresse figée finirait par disparaître. */
M.version=async()=>{ const b=await M.lire(DEPOT+'?list-type=2&delimiter=/&prefix=tiles/'); return [...new TextDecoder().decode(b).matchAll(/tiles\/(\d{4}-\d\d-\d\d\.\d+)\//g)].map(x=>x[1]).sort().pop(); };
M.theme=(version,nom)=>M.archive(`${DEPOT}tiles/${version}/${nom}.pmtiles`);
G.TUILES=M;
})();
