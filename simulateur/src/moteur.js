/* ============================================================
   VTC SIMULATEUR — Moteur de conduite 3D (Three.js r128)
   Berline hybride générique, routes procédurales :
   ville, périurbain, campagne, montagne, autoroute. Règles du Code de la route,
   trafic, piétons, feux, priorités, notation d'examen pratique.
   ============================================================ */
(function(){
'use strict';
const ENV={VILLE:0,PERI:1,CAMP:2,MONT:3,AUTO:4};
const ENV_NAMES=['Ville','Zone périurbaine','Route de campagne','Route de montagne','Autoroute'];
const CH=120, VIEW_AHEAD=620, VIEW_BEHIND=160;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
function RNG(seed){ let s=(seed>>>0)||7; return ()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; }; }
const kmh=v=>v*3.6;

/* ---------------- Géométrie de la route ---------------- */
function med(a){ return 1.5*a; }
function laneRight(a){ return med(a)+3.5*(0.5+a); }
function laneLeft(a){ return med(a)+1.75; }
function edgeR(a){ return med(a)+3.5*(1+a); }
function bau(a){ return 2.6*a; }

function buildTrack(zones, seed, o){
  const rnd=RNG(seed);
  let total=0; const zs=[]; zones.forEach(z=>{ zs.push({env:z.env,s0:total,s1:total+z.len,ferme:!!z.ferme,ouverte:!!z.ouverte,cote:!!z.cote,name:z.name||ENV_NAMES[z.env]}); total+=z.len; });
  const N=Math.ceil(total)+300;
  const X=new Float32Array(N),Z=new Float32Array(N),Y=new Float32Array(N),TH=new Float32Array(N),K=new Float32Array(N),A=new Float32Array(N),SL=new Float32Array(N);
  const EN=new Uint8Array(N), SOLID=new Uint8Array(N), LIM=new Uint16Array(N);
  let th=0,x=0,z=0,y=0,k=0,kT=0,sl=0,slT=0,a=0,segLeft=0,zi=0,hz=0,curveSign=rnd()<0.5?1:-1;
  for(let i=0;i<N;i++){
    while(zi<zs.length-1 && i>=zs[zi].s1) zi++;
    const zn=zs[zi], env=zn.env;
    if(i===zn.s0) hz=th;
    if(segLeft<=0){
      let L,kk=0,ss=0; const r=rnd(); const drift=th-hz;
      const pickSign=()=>{ let sg=(curveSign=-curveSign); if(Math.abs(drift)>0.8) sg=drift>0?-1:1; return sg; };
      if(env===ENV.VILLE){ if(r<0.6){L=150+rnd()*200;kk=0;} else {L=50+rnd()*70;kk=pickSign()/(180+rnd()*250);} ss=(rnd()-0.5)*0.02; }
      else if(env===ENV.PERI){ if(r<0.5){L=150+rnd()*250;} else {L=60+rnd()*120;kk=pickSign()/(150+rnd()*300);} ss=(rnd()-0.5)*0.03; }
      else if(env===ENV.CAMP){ if(r<0.4){L=150+rnd()*300;} else {L=60+rnd()*160;kk=pickSign()/(90+rnd()*300);} ss=(rnd()-0.5)*0.06; }
      else if(env===ENV.MONT){ if(r<0.25){L=40+rnd()*70;} else {const R=35+rnd()*60; L=R*(0.6+rnd()*0.9); kk=pickSign()/R;} const up=(i-zn.s0)<(zn.s1-zn.s0)*0.55; ss=(up?1:-1)*(0.045+rnd()*0.035); }
      else if(zn.ferme){ if(r<0.55){L=900+rnd()*900;} else {L=500+rnd()*600;kk=pickSign()/(2600+rnd()*2000);} ss=(rnd()-0.5)*0.012; }
      else { if(r<0.5){L=500+rnd()*700;} else {L=300+rnd()*500;kk=pickSign()/(1300+rnd()*1500);} ss=(rnd()-0.5)*0.035; }
      if(zn.cote) ss=0; segLeft=Math.round(L); kT=kk; slT=ss;
    }
    segLeft--;
    const kr = env===ENV.MONT?0.09:0.05;
    k+=(kT-k)*kr; sl+=(slT-sl)*0.015;
    const aT=env===ENV.AUTO?1:0; a+=clamp(aT-a,-1/260,1/260);
    X[i]=x;Z[i]=z;Y[i]=y;TH[i]=th;K[i]=k;A[i]=a;SL[i]=sl;EN[i]=env;
    th+=k; x+=Math.sin(th); z+=Math.cos(th); y+=sl;
  }
  const T={hiver:!!(o&&o.winter),N,X,Z,Y,TH,K,A,SL,EN,SOLID,LIM,zones:zs,length:total,signs:[],inters:[],cws:[],radars:[],pns:[],humps:[],gantries:[],works:[],lims:[]};
  genEvents(T,rnd,o||{});
  zs[zs.length-1].s1=N;
  return T;
}

function genEvents(T,rnd,o){
  const SG=window.SIGNS;
  const sign=(s,code,nm,extra)=>{ if(s<2||s>=T.N-2) return; const idx=SG.find(code,nm); if(idx<0) return;
    // éviter les chevauchements
    for(const g of T.signs){ if(Math.abs(g.s-s)<14){ s=g.s+16; } }
    T.signs.push(Object.assign({s,idx,code,name:SG.list[idx].name},extra||{})); return s; };
  const lim=(s,v,show)=>{ T.lims.push({s,v}); if(show) sign(s,'B14',v+' km'); };
  const markSolid=(a,b)=>{ for(let i=Math.max(0,a|0);i<Math.min(T.N,b|0);i++) T.SOLID[i]=1; };
  const zs=T.zones;
  zs.forEach((zn,zi)=>{
    const {env,s0,s1}=zn; const L=s1-s0; const next=zs[zi+1];
    if(zn.cote){ lim(s0+1,80,false); sign(s0+60,'B14','80 km'); sign(s0+400,'A1a'); }
    else if(env===ENV.VILLE){
      sign(s0+8,'EB10','',{townName:zn.name}); lim(s0+8,50,false);
      // zone 30
      let z30=null;
      if(L>1100 && rnd()<0.8){ const x=s0+300+rnd()*(L-900); z30=[x,x+380]; sign(x,'B30'); lim(x,30,false); sign(x+50,'A13a'); T.cws.push({s:x+120}); sign(x+118,'C20a'); sign(x+380,'B51'); lim(x+380,50,false); }
      let c=s0+140;
      while(c<s1-160){
        if(z30 && c>z30[0]-40 && c<z30[1]+20){ c=z30[1]+60; continue; }
        const r=rnd(); let kind = r<0.3?'feu': r<0.48?'stop': r<0.66?'cedez': r<0.86?'pd':'ab2';
        const sides = rnd()<0.6?[1,-1]:(rnd()<0.5?[1]:[-1]);
        const it={s:c,kind,sides,off:rnd()*20,env,crossers:[],spawnT:{}};
        T.inters.push(it);
        if(kind==='stop') sign(c-10,'AB4'); else if(kind==='cedez') sign(c-10,'AB3a');
        else if(kind==='pd') sign(c-50,'AB1'); else if(kind==='ab2') sign(c-50,'AB2');
        if(kind!=='feu' && rnd()<0.25){ sign(c-26, rnd()<0.5?'B2a':'B2b'); }
        if(rnd()<0.75 || kind==='feu') T.cws.push({s:c-6.5,inter:true});
        markSolid(c-28,c+8);
        // décor entre intersections
        const gap=190+rnd()*170;
        if(rnd()<0.45){ const cw=c+gap*0.5; T.cws.push({s:cw}); sign(cw-2,'C20a'); markSolid(cw-20,cw+3); }
        if(rnd()<0.6){ const pool=['B6a1','B6d','C1a','B16','CE14'] /* uniquement des panneaux compatibles avec la rue empruntée */; sign(c+30+rnd()*40,pool[(rnd()*pool.length)|0]); }
        c+=gap;
      }
      sign(s1-8,'EB20','',{townName:zn.name}); lim(s1-8, next&&next.env===ENV.PERI?70:80,false);
    }
    else if(env===ENV.PERI){
      lim(s0+30,70,true);
      let c=s0+300;
      while(c<s1-250){
        const r=rnd(); const kind=r<0.35?'feu':r<0.6?'cedez':r<0.8?'stop':'ab2';
        const it={s:c,kind,sides:rnd()<0.5?[1,-1]:[rnd()<0.5?1:-1],off:rnd()*20,env,crossers:[],spawnT:{}}; T.inters.push(it);
        if(kind==='feu') sign(c-150,'A17'); else if(kind==='cedez'){ sign(c-150,'AB3b'); sign(c-10,'AB3a'); } else if(kind==='stop'){ sign(c-150,'AB5'); sign(c-10,'AB4'); } else sign(c-150,'AB2');
        markSolid(c-60,c+10);
        if(rnd()<0.5){ const cw=c+120; T.cws.push({s:cw}); sign(cw-150,'A13b'); sign(cw-2,'C20a'); markSolid(cw-40,cw+4); }
        c+=420+rnd()*350;
      }
    }
    else if(env===ENV.CAMP || env===ENV.MONT){
      const isM=env===ENV.MONT;
      if(isM){ lim(s0+40,70,true); if(o.winter) sign(s0+90,'B26'); }
      else lim(s0+40, rnd()<0.25?90:80, true);
      // virages : signalisation automatique + ligne continue
      let i=s0+60, lastCurve=-999;
      while(i<s1-30){
        if(Math.abs(T.K[i])>1/260 && i-lastCurve>220){
          const dir=T.K[i]>0?-1:1; // k>0 = virage à gauche
          let j=i; while(j<s1 && Math.abs(T.K[j])>1/400) j++;
          let opp=false; for(let q=j;q<Math.min(s1,j+110);q++){ if(T.K[q]*T.K[i]<0 && Math.abs(T.K[q])>1/260){opp=true;break;} }
          const code= opp ? (dir>0?'A1c':'A1d') : (dir>0?'A1a':'A1b');
          sign(Math.max(s0+10,i-(isM?90:150)),code);
          markSolid(i-60,j+20); lastCurve=j;
          i=j+40; continue;
        }
        i+=5;
      }
      // intersections de campagne
      let c=s0+400;
      while(c<s1-300){
        const r=rnd(); const kind=r<0.6?'ab2':r<0.75?'pd':r<0.9?'cedez':'stop';
        T.inters.push({s:c,kind,sides:rnd()<0.4?[1,-1]:[rnd()<0.5?1:-1],off:0,env,crossers:[],spawnT:{}});
        if(kind==='ab2') sign(c-150,'AB2'); else if(kind==='pd') sign(c-150,'AB1'); else if(kind==='cedez'){ sign(c-150,'AB3b'); sign(c-10,'AB3a'); } else { sign(c-150,'AB5'); sign(c-10,'AB4'); }
        markSolid(c-50,c+10);
        c+=700+rnd()*900;
      }
      // dangers et décor
      const pool = isM ? ['A19','A24','A15a1','A15b','A16','CE2a'] : ['A15b','A15a1','A21','A24','A2b','A8','A7','A15c','CE15a','CE16','CE17'];
      let d=s0+250;
      while(d<s1-200){
        const code=pool[(rnd()*pool.length)|0];
        const ss=sign(d,code);
        if(ss){
          if(code==='A8'||code==='A7') T.pns.push({s:ss+150,barrier:code==='A7'});
          if(code==='A2b'){ T.humps.push({s:ss+60}); }
          if(code==='A16'){ sign(ss+250,'C26a'); }
        }
        d+=280+rnd()*380;
      }
      // interdiction de dépasser
      if(!isM && L>1500 && rnd()<0.7){ const b=s0+L*0.45; sign(b,'B3'); markSolid(b,b+500); sign(b+500,'B34'); }
      if(isM){ const m=s0+L*0.5; sign(m,'B14','50 km'); lim(m,50,false); sign(m+400,'B14','70 km'); lim(m+400,70,false); }
      // radar
      if(!isM && L>1200){ const rs=s0+L*0.7; sign(rs-400,'','radar'); T.radars.push({s:rs}); }
    }
    else if(env===ENV.AUTO&&zn.ferme){ lim(s0+1,zn.ouverte?130:999,!!zn.ouverte); }
    else if(env===ENV.AUTO){
      lim(s0+20,90,true);
      sign(s0+270,'C207'); lim(s0+270,130,false);
      let g=s0+800; const dests=['Aéroport','Centre','Gare TGV','Lyon','Station','Zone d’activités'];
      while(g<s1-600){ T.gantries.push({s:g,text:'Sortie '+(10+((rnd()*30)|0))+'  '+dests[(rnd()*dests.length)|0]+'  '+(1+((rnd()*2)|0))+' km'}); g+=1500+rnd()*1200; }
      if(L>2600){ const w=s0+L*0.4; sign(w,'AK5'); sign(w+150,'B14','90 km'); lim(w+150,90,false); T.works.push({s0:w+150,s1:w+800}); sign(w+820,'B31'); lim(w+820,130,false); }
      if(L>2000){ const rs=s0+L*0.25; sign(rs-400,'','radar'); T.radars.push({s:rs}); }
      if(L>3000){ sign(s0+L*0.6,'CE15a'); sign(s0+L*0.6+60,'CE16'); }
      sign(s1-60,'C208'); lim(s1-60, 90, false);
      if(next && next.env!==ENV.VILLE){ sign(s1+30,'B14','80 km'); lim(s1+30,80,false); }
    }
  });
  // limites par mètre
  T.lims.sort((a,b)=>a.s-b.s); T.signs.sort((a,b)=>a.s-b.s); T.inters.sort((a,b)=>a.s-b.s); T.cws.sort((a,b)=>a.s-b.s);
  let li=0, cur={[ENV.VILLE]:50,[ENV.PERI]:70,[ENV.CAMP]:80,[ENV.MONT]:70,[ENV.AUTO]:90}[T.zones[0].env]||50; // limite cohérente dès le départ
  for(let i=0;i<T.N;i++){ while(li<T.lims.length && T.lims[li].s<=i){ cur=T.lims[li].v; li++; } T.LIM[i]=cur; }
}

/* Parcours « Atelier panneaux » : tous les panneaux du catalogue, un tous les 120 m */
function buildSignTrack(seed){
  const n=window.SIGNS.list.length; const len=n*120+600;
  const T=buildTrack([{env:ENV.CAMP,len}],seed,{});
  T.signs=[]; T.inters=[]; T.cws=[]; T.radars=[]; T.pns=[]; T.humps=[]; T.gantries=[]; T.works=[]; T.lims=[{s:0,v:80}];
  window.SIGNS.list.forEach((sg,i)=>T.signs.push({s:300+i*120,idx:i,code:sg.code,name:sg.name}));
  T.LIM.fill(80); T.SOLID.fill(0);
  return T;
}

/* Route réelle : tracé, altitudes, vitesses, rues et bâtiments préparés par scripts/lieu-reel.py à partir de données ouvertes.
   Estimé, faute de donnée : largeur de chaussée (7 m), priorité de la D 10 aux carrefours, place exacte des panneaux d'agglomération, hauteur de la plupart des bâtiments. */
/* « suite » : mètres ajoutés après la zone documentée, sans mur ni coupure. Ce prolongement est inventé et annoncé comme tel (T.fin). */
function buildReel(L,suite){
  suite=suite||0; const n=L.y.length,len=(n-1)*L.pas,N=len+suite+300,F=()=>new Float32Array(N),X=F(),Y=F(),Z=F(),TH=F(),K=F(),A=F(),SL=F(),EN=new Uint8Array(N),SOLID=new Uint8Array(N),LIM=new Uint16Array(N);
  const cat=(g,i,f)=>{ const q=k=>k<0?2*g(0)-g(1):k>n-1?2*g(n-1)-g(n-2):g(k),a=q(i-1),b=q(i),c=q(i+1),d=q(i+2); return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))); };
  for(let i=0;i<N;i++){ const m=Math.min(i,len),k=Math.min(n-2,Math.floor(m/L.pas)),f=m/L.pas-k; X[i]=cat(q=>L.xz[q*2]/100,k,f); Z[i]=cat(q=>L.xz[q*2+1]/100,k,f); Y[i]=cat(q=>L.y[q]/100,k,f); }
  for(let i=0,p=null;i<N;i++){ if(i<len){ let t=Math.atan2(X[i+1]-X[i],Z[i+1]-Z[i]); if(p!==null){ while(t-p>Math.PI) t-=2*Math.PI; while(t-p<-Math.PI) t+=2*Math.PI; } p=TH[i]=t; SL[i]=Y[i+1]-Y[i]; } else { if(i>len){ const u=i-len,f=suite?Math.min(1,u/200):0; X[i]=X[i-1]+Math.sin(p); Z[i]=Z[i-1]+Math.cos(p); Y[i]=Y[i-1]+SL[i-1]; p+=f*(.0032*Math.sin(u/110)+.0018*Math.sin(u/43)); SL[i]=f*.025*Math.sin(u/260); } TH[i]=p; } } // après la zone documentée : ligne droite plate, ou campagne inventée en conduite libre
  for(let i=1;i<N-1;i++) K[i]=(TH[i+1]-TH[i-1])/2;
  const zones=L.zones.map(z=>({env:z[3]<=50?ENV.VILLE:ENV.CAMP,s0:z[0],s1:z[1],name:z[2]})); const vit=L.zones.map(z=>z[3]),der=zones[zones.length-1]; der.s1=N; if(suite){ der.s1=len; zones.push({env:ENV.CAMP,s0:len,s1:N,name:'Hors zone documentée : décor inventé'}); vit.push(80); } zones.forEach((z,k)=>{ for(let i=z.s0;i<Math.min(N,z.s1);i++){ EN[i]=z.env; LIM[i]=vit[k]; } });
  const T={hiver:false,N,X,Z,Y,TH,K,A,SL,EN,SOLID,LIM,zones,length:len+suite,fin:len,signs:[],inters:[],cws:[],radars:[],pns:[],humps:[],gantries:[],works:[],lims:zones.map((z,k)=>({s:z.s0,v:vit[k]})),geo:L.geo,reel:L};
  L.inter.forEach(q=>{ T.inters.push({s:q[0],kind:'ab2',sides:q[1],off:0,env:EN[q[0]],crossers:[],spawnT:{}}); for(let i=q[0]-28;i<q[0]+8;i++) SOLID[i]=1; });
  for(let i=40;i<len-40;i++) if(Math.abs(K[i])>1/260) SOLID[i]=1; // virage serré : ligne continue [ESTIMÉ]
  const pan=(s,code,nm,x)=>{ const i=window.SIGNS.find(code,nm); if(i>=0&&s>5&&s<len+suite) T.signs.push(Object.assign({s,idx:i,code,name:window.SIGNS.list[i].name},x||{})); };
  zones.forEach((z,i)=>{ if(z.env===ENV.VILLE){ pan(z.s0+2,'EB10','',{townName:z.name}); pan(z.s1-2,'EB20','',{townName:z.name}); } }); T.signs.sort((a,b)=>a.s-b.s);
  return T;
}
const reelH=(T,s,off)=>{ if(T.reseau){ const p=pose(T,s); return T.sol(p.x-Math.cos(p.th)*off,p.z+Math.sin(p.th)*off)-p.y; } const R=T.reel.relief,q=clamp(s/R.pas,0,R.h.length-1.001),i=q|0,f=q-i,h=j=>lerp(R.h[i][j],R.h[i+1][j],f)/10,D=R.cotes; if(Math.abs(off)<30) return h(off<0?2:3)*Math.max(0,Math.abs(off)-9)/21; for(let j=0;j<D.length-1;j++) if(off>=D[j]&&off<=D[j+1]) return lerp(h(j),h(j+1),(off-D[j])/(D[j+1]-D[j])); return h(off<0?0:D.length-1); };
const TERRE=[.56,.51,.38];
function profReel(T,env,s,side,e){ if(T.reseau){ const g=env===ENV.VILLE?profVille(T,s,side,e).slice(0,4):[[e,0,C.gravel],[e+1.1,-.02,C.gravel]],f=g[g.length-1]; return g.concat([[f[0]+3.2,-.8,env===ENV.VILLE?C.side:C.grass]]); } const h=o=>reelH(T,s,side*o),V=env===ENV.VILLE,g=V?profVille(T,s,side,e).slice(0,4):[[e,0,C.gravel],[e+1.2,0,C.gravel],[e+3,-.35,C.grass],[9,.05,C.grass]],b=V?g[3][1]:0,c=V?C.side:TERRE; return g.concat([[30,h(30)+b,V?C.grass:c],[75,h(75)+b,V?C.grass2:TERRE],[150,h(150)+b,V?TERRE:C.pine]]); }
/* Bâtiments réels : emprise au sol de la carte, murs et toit simplifiés. Les façades trop proches de la chaussée du modèle ont été reculées à la préparation. */
function batir(st,T,s0,s1,lam,basic,OB){ T.reel.bat.forEach((b,n)=>{ if(b[0]<s0||b[0]>=s1) return; const g=b[6],m=g.length/2,P=[]; for(let i=0;i<m;i++) P.push([g[i*2]/10,g[i*2+1]/10]); let air=0; for(let i=0;i<m;i++){ const p=P[i],q=P[(i+1)%m]; air+=p[0]*q[1]-q[0]*p[1]; } if(air<0) P.reverse(); air=Math.abs(air)/2;
    const u=((n*7919)%97)/97,H=b[5]>0?b[5]*.72:air<45?2.6:air>420?6:u<.45?3.1:5.8,p0=pose(T,b[0]),y0=p0.y+reelH(T,b[0],(b[3]+b[4])/2)-.6,mur=FAC[(u*FAC.length)|0],toit=hex([0x8a4a35,0x7a4636,0x5a5f66,0x94553d][(u*4)|0]);
    for(let i=0;i<m;i++){ const p=P[i],q=P[(i+1)%m],l=Math.hypot(q[0]-p[0],q[1]-p[1]); if(l<.2) continue; const A=(k,y,o)=>[p[0]+(q[0]-p[0])*k+(q[1]-p[1])/l*(o||0),y0+y,p[1]+(q[1]-p[1])*k-(q[0]-p[0])/l*(o||0)]; lam.quad(A(0,-1.5),A(1,-1.5),A(1,H+.6),A(0,H+.6),mur);
      if(l>3.4&&air>=45) for(let e=0;e<(H>4?2:1);e++){ const k=Math.floor(l/3.2); for(let j=0;j<k;j++){ const c=(j+.5)/k,w=.5/l,y=1.5+e*2.7; if(e===0&&j===(n+i)%k&&l>5){ basic.quad(A(c-w,.62,.03),A(c+w,.62,.03),A(c+w,2.7,.03),A(c-w,2.7,.03),BOUT[(n+i)%BOUT.length]); continue; } basic.quad(A(c-w,y,.03),A(c+w,y,.03),A(c+w,y+1.25,.03),A(c-w,y+1.25,.03),st.night&&((n+i+j+e)%3===0)?VITJ:VIT); } } }
    const h0=y0+H+.6,q=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);
    if(m===4){ const M=(a,b)=>[(P[a][0]+P[b][0])/2,h0+hf,(P[a][1]+P[b][1])/2],L1=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),L2=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]),hf=Math.min(3.4,Math.min(L1,L2)*.42),V=i=>[P[i][0],h0,P[i][1]]; if(L1>=L2){ const a=M(1,2),c=M(3,0); lam.quad(V(0),V(1),a,c,toit); lam.quad(V(2),V(3),c,a,toit); lam.tri(V(1),V(2),a,mur); lam.tri(V(3),V(0),c,mur); } else { const a=M(0,1),c=M(2,3); lam.quad(V(1),V(2),c,a,toit); lam.quad(V(3),V(0),a,c,toit); lam.tri(V(0),V(1),a,mur); lam.tri(V(2),V(3),c,mur); } }
    else { const cx=P.reduce((a,p)=>a+p[0],0)/m,cz=P.reduce((a,p)=>a+p[1],0)/m; q.forEach(t=>{ const v=t.map(i=>[P[i][0],h0,P[i][1]]); lam.tri(v[0],v[1],v[2],toit); }); }
    OB.push({s:(b[1]+b[2])/2,d:(b[3]+b[4])/2,l:(b[2]-b[1])/2,w:(b[4]-b[3])/2,n:'un bâtiment',k:'mur'}); }); }
/* Rangs de vigne : décor procédural, la parcelle réelle n'est pas dans les données */
function vignes(T,s0,s1,lam,OB){ const f=hex(0x55752f),g=hex(0x688a3a); for(let s=s0;s<s1;s+=6){ if(T.EN[Math.floor(s)]!==ENV.CAMP||T.inters.some(i=>Math.abs(i.s-s)<16)) continue; for(const sd of [1,-1]){ for(let o=13;o<64;o+=o<34?2.2:5){ const a=pose(T,s),b=pose(T,Math.min(s+5.7,T.N-2)); if(Math.abs(a.th-b.th)*o>3&&o>25) break; if(OB.some(x=>x.k==='mur'&&Math.abs(x.s-s-3)<x.l+5&&Math.abs(x.d-sd*o)<x.w+2)) continue; const h0=reelH(T,s,sd*o),h1=reelH(T,s+5.7,sd*o),Q=(p,d,h)=>[p.x-Math.cos(p.th)*d,p.y+h,p.z+Math.sin(p.th)*d],c=(o|0)%2?f:g; lam.quad(Q(a,sd*o-.22,h0-.1),Q(b,sd*o-.22,h1-.1),Q(b,sd*o-.16,h1+1.25),Q(a,sd*o-.16,h0+1.25),c); lam.quad(Q(a,sd*o+.22,h0-.1),Q(b,sd*o+.22,h1-.1),Q(b,sd*o+.16,h1+1.25),Q(a,sd*o+.16,h0+1.25),c); lam.quad(Q(a,sd*o-.16,h0+1.25),Q(b,sd*o-.16,h1+1.25),Q(b,sd*o+.16,h1+1.25),Q(a,sd*o+.16,h0+1.25),g); } } } }

/* ---------------- Constructeur de géométrie fusionnée ---------------- */
class GB{
  constructor(){ this.p=[]; this.c=[]; }
  tri(a,b,c,col){ this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]); for(let i=0;i<3;i++) this.c.push(col[0],col[1],col[2]); }
  quad(a,b,c,d,col){ this.tri(a,b,c,col); this.tri(a,c,d,col); }
  box(cx,cy,cz,th,w,h,l,col,colTop){ // w selon r (latéral), l selon f (longitudinal)
    const fx=Math.sin(th),fz=Math.cos(th),rx=-Math.cos(th),rz=Math.sin(th);
    const P=(sx,sy,sz)=>[cx+rx*sx*w/2+fx*sz*l/2, cy+sy*h, cz+rz*sx*w/2+fz*sz*l/2];
    const v=[P(-1,0,-1),P(1,0,-1),P(1,0,1),P(-1,0,1),P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1)];
    const ct=colTop||col, cs=[col[0]*0.85,col[1]*0.85,col[2]*0.85];
    this.quad(v[4],v[5],v[6],v[7],ct); this.quad(v[0],v[3],v[2],v[1],col);
    this.quad(v[0],v[1],v[5],v[4],col); this.quad(v[2],v[3],v[7],v[6],col);
    this.quad(v[1],v[2],v[6],v[5],cs); this.quad(v[3],v[0],v[4],v[7],cs);
  }
  cone(cx,cy,cz,r,h,col,seg){ seg=seg||6; const top=[cx,cy+h,cz]; const dark=[col[0]*0.8,col[1]*0.8,col[2]*0.8];
    for(let i=0;i<seg;i++){ const a0=i/seg*6.283,a1=(i+1)/seg*6.283; this.tri([cx+Math.cos(a0)*r,cy,cz+Math.sin(a0)*r],top,[cx+Math.cos(a1)*r,cy,cz+Math.sin(a1)*r], i%2?col:dark); } }
  build(){ if(!this.p.length) return null; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3)); g.computeVertexNormals(); return g; }
}
const hex=h=>[((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255];
const C={asph:hex(0x3b3d41),asphW:hex(0x26282b),asphV:hex(0x45464a),line:hex(0xe9e9e4),side:hex(0x85837e),curb:hex(0xa09d97),grass:hex(0x4a7232),grass2:hex(0x587f38),field1:hex(0xa89548),field2:hex(0x6f8a3c),soil:hex(0x7a6247),rock:hex(0x7d7a75),rock2:hex(0x9a958c),snow:hex(0xf2f4f7),pine:hex(0x2f5a33),tree:hex(0x3f7a35),trunk:hex(0x5a4030),conc:hex(0xb9b6ae),rail:hex(0xc4c8cc),gravel:hex(0x8d8778),bau:hex(0x4a4c50)};

/* Paysage du pays choisi : les couleurs du sol sont remplacées avant la construction de la route. */
const SOLS={grass:C.grass,grass2:C.grass2,field1:C.field1,field2:C.field2,side:C.side}; const SABLE=hex(0xcdb98c), SABLE2=hex(0xa8966c);
function paysage(st){ st.paysage=NATURE.paysages[st.opts.paysage]?st.opts.paysage:'france'; const q=NATURE.paysages[st.paysage].sol; ['grass','grass2','field1','field2'].forEach((k,i)=>{ C[k]=q?hex(q[i]):SOLS[k]; }); }
const essence=(st,env,rnd)=>{ const p=NATURE.paysages[st.paysage],L=env===ENV.VILLE?p.ville:env===ENV.MONT?p.mont:p.camp; return L[(rnd()*L.length)|0]; };
const zoneDe=(T,s)=>T.zones.find(z=>s>=z.s0-.01&&s<=z.s1+.01)||T.zones[T.zones.length-1];
/* Hauteur du terrain à une distance donnée de la chaussée : l'arbre a toujours le pied sur le sol. */
function solA(T,env,s,side,off,e){ if(T.reseau&&!(env===ENV.VILLE&&off<e+3.2)) return reelH(T,s,side*off); const q=T.reel?profReel(T,env,s,side,e):env===ENV.VILLE?profVille(T,s,side,e):relief(T,env,s,profile(T,env,s,side,e)); for(let i=0;i<q.length-1;i++) if(off<=q[i+1][0]) return lerp(q[i][1],q[i+1][1],clamp((off-q[i][0])/Math.max(.01,q[i+1][0]-q[i][0]),0,1)); return q[q.length-1][1]; }

/* ---------------- Moteur ---------------- */
const Drive={};
let R=null; // état du run
Drive.isRunning=()=>!!R;

Drive.start=function(opts){
  if(R) Drive.stop(true);
  const root=opts.root;
  root.innerHTML='';
  root.classList.add('drive-on');
  const st={opts,root,mode:opts.mode||'free',t:0,paused:false,ended:false};
  R=st; st.voiture=VOITURES.trouver(opts.voiture);
  paysage(st);
  const seed=opts.seed||((Math.random()*1e9)|0);
  st.T = opts.reseau ? RESEAU.construire(opts.reseau,opts.point) : opts.lieu ? buildReel(LIEUX_REELS[opts.lieu],opts.suite) : opts.signTrack ? buildSignTrack(seed) : buildTrack(opts.zones,seed,{winter:opts.winter});
  st.rnd=RNG(seed^0x5bd1e995);
  st.weather=opts.weather||'sec'; st.night=!!opts.night;
  // DOM
  const cv3=document.createElement('canvas'); cv3.className='d3';
  cv3.setAttribute('role','img'); cv3.setAttribute('aria-label','Vue du poste de conduite en trois dimensions'); root.appendChild(cv3);
  st.api={ENV,setGear,toggleBlink,horn,endRun,enableTilt,disableTilt,resumeAudio,pose,idx,lightState,toast,meteo,laneRight,getPed,clamp,lerp,curve,kmh,edgeR,wpos,mt,getCar,texte:textTex,fini:(q,r)=>{ if(R===q&&!q.ended) endRun(q,r); },dialogue(q,d){ q.dialog=d?Object.assign({t0:q.t},d):null; renderDialog(q); if(d&&q.audio) q.audio.ding(); }};
  window.HABITACLE.controles(st);
  // Three
  const renderer=new THREE.WebGLRenderer({canvas:cv3,antialias:opts.qualite!=='eco',powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,opts.qualite==='eco'?1:opts.qualite==='haute'?2:1.5));
  renderer.autoClear=false;
  st.renderer=renderer;
  const scene=new THREE.Scene(); st.scene=scene;
  const skyCol=st.night?0x10141f:(st.weather==='pluie'?0x8e99a3:0xc9d9e4);
  scene.background=new THREE.Color(skyCol);
  scene.fog=new THREE.Fog(skyCol, st.weather==='pluie'?40:120, st.weather==='pluie'?380:VIEW_AHEAD-40);
  const amb=new THREE.HemisphereLight(st.night?0x334466:0xdfefff, st.night?0x141210:0x8f887c, st.night?1.0:0.72); scene.add(amb);
  const sun=new THREE.DirectionalLight(0xffffff, st.night?0.06:(st.weather==='pluie'?0.3:0.62)); sun.position.set(-0.4,1,0.3); scene.add(sun); st.soleil=sun;
  if(st.night){ const hl=new THREE.SpotLight(0xfff4dd,1.3,90,0.36,0.7,1.5); scene.add(hl); scene.add(hl.target); st.headlight=hl; }
  st.cam=new THREE.PerspectiveCamera(60,1,0.08,VIEW_AHEAD+50);
  st.mcam=new THREE.PerspectiveCamera(24,3.6,0.5,300);
  st.mats={
    lam:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),
    basic:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:true}),
    road:window.HABITACLE.enrobe(st),
    signBack:new THREE.MeshLambertMaterial({color:0x8a8d92,side:THREE.DoubleSide}),
    post:new THREE.MeshLambertMaterial({color:0x9aa0a6,side:THREE.DoubleSide}),
    lensOff:new THREE.MeshBasicMaterial({color:0x222222}),
    red:new THREE.MeshBasicMaterial({color:0xff2a1a}), yel:new THREE.MeshBasicMaterial({color:0xffb300}), grn:new THREE.MeshBasicMaterial({color:0x2dff5a})
  };
  NATURE.ciel.poser(st); if(opts.zones&&opts.zones.some(z=>z.cote)) NATURE.mer(st);
  st.signMats={}; st.chunks=new Map(); st.planeGeo=new THREE.PlaneGeometry(1,1);
  st.boxGeo=new THREE.BoxGeometry(1,1,1);
  // Véhicule joueur
  st.car={s:opts.reseau?opts.reseau.s0:opts.startS||20,d:laneRight(0),psi:0,v:0,steer:0,steerIn:0,gear:opts.gear||'D',throttle:0,brake:0,park:(opts.gear||'D')==='P',
    soc:0.62,fuelL:0,fuelTank:43,evDist:0,dist:0,engineOn:false,blink:0,lights:st.night,horn:false,ePower:0,lastA:0,bump:0,odo:48213+((Math.random()*20000)|0)};
  st.car.d=laneRight(st.T.A[Math.floor(st.car.s)]);
  st.eq=null; EQUIP.etat(st); st.fauter=(t,p,k)=>fault(st,t,p,k); st.bord=null; if(window.VIE&&VIE.equipage) MONTEE.commencer(st);
  st.ai=[]; st.peds=[]; st.carPool=[]; st.pedPool=[];
  // notation
  st.faults=[]; st.ded=0; st.elim=null; st.comfort=0; st.harsh=0; st.fines=[]; st.points=0; st.signsSeen=new Set(); st.toasts=[];
  st.track={exc:null,lastLaneIdx:null,blinkRecent:{L:-99,R:-99},leftLaneT:0,slowT:0,lightsOffT:0,solidT:0,distT:0,offroadT:0,nextSign:0,nextCw:0,nextInter:0,radarsDone:new Set(),humpsDone:new Set(),cwDone:new Set(),interDone:new Set(),stopOk:{}};
  st.dialog=null; st.dialogQ=(opts.events||[]).map(e=>Object.assign({},e)); st.dialogLog=[];
  st.keys={}; st.touch={steerId:null,x0:0,raw:0,steer:0,gas:false,brake:false};
  st.tilt={on:false,zero:null,raw:0,lastEvt:0,sens:28,inv:1};
  st.onMotion=e=>{ const g=e.accelerationIncludingGravity; if(!g||g.x==null||g.y==null) return; const t=st.tilt; t.lastEvt=performance.now();
    if(Math.hypot(g.x,g.y)<2.5) return; // téléphone presque à plat : angle non fiable
    const a=Math.atan2(g.x,g.y)*180/Math.PI; if(t.zero==null) t.zero=a;
    let d=a-t.zero; while(d>180) d-=360; while(d<-180) d+=360;
    d = IS_IOS ? d : -d; // Android : rotation horaire = angle négatif
    t.raw += (d-t.raw)*0.4; };
  st.endS = st.T.reseau?1e9:st.T.length-10; st.jeter=ch=>disposeChunk(st,ch); if(st.T.reseau){ DECOR.poser(st); st.T.sol=st.monde.sol; }
  setupInput(st);
  setupAudio(st);
  st.resize=()=>resize(st); window.addEventListener('resize',st.resize); resize(st);
  st.last=performance.now();
  st.voir=()=>updateChunks(st); st.pas=dt=>step(st,dt); const loop=(now)=>{ if(R!==st) return; st.raf=requestAnimationFrame(loop); let dt=Math.max(0.001,Math.min(0.05,(now-st.last)/1000)); /* la première image peut porter une heure antérieure à la fin de la préparation : le temps ne recule jamais, et une durée nulle rendrait les vitesses de tête incalculables */ st.last=now; if(st.rejeu) RALENTI.jouer(st,dt); if(!st.paused && !st.ended){ dt*=RALENTI.tempo(st); const n=clamp(Math.ceil(Math.abs(st.car.v)*dt/1.5),1,8); for(let i=0;i<n&&!st.ended;i++) step(st,dt/n); } /* à grande vitesse, plusieurs pas : aucun obstacle n'est traversé */ render(st,dt); };
  st.raf=requestAnimationFrame(loop);
  return st;
};

Drive.stop=function(silent){
  const st=R; if(!st) return; R=null;
  cancelAnimationFrame(st.raf);
  window.removeEventListener('resize',st.resize);
  window.removeEventListener('devicemotion',st.onMotion); window.removeEventListener('keydown',st.kd); window.removeEventListener('keyup',st.ku);
  try{ st.audio && st.audio.ctx.close(); }catch(e){}
  try{ window.VIE&&VIE.fin(st); }catch(e){}
  st.chunks.forEach(ch=>disposeChunk(st,ch)); if(st.T.reseau) st.T.reseau.fini=true;
  try{ st.renderer.dispose(); }catch(e){}
  if(st.ui) st.ui.fin(); try{ st.renderer.forceContextLoss(); }catch(e){}
  st.root.classList.remove('drive-on','dit'); st.root.innerHTML='';
};

function resize(st){
  const w=st.root.clientWidth||window.innerWidth, h=st.root.clientHeight||window.innerHeight;
  st.W=w; st.H=h; st.renderer.setSize(w,h,false); st.portrait=h>w;
  window.HABITACLE.taille(st);
}

/* ---------------- Entrées ---------------- */
function setupInput(st){
  st.kd=e=>{ if(!R) return; if(e.target.closest&&e.target.closest('.p-tel')){ if(e.key==='Escape') st.montreTel(false); return; } /* saisie dans le téléphone : aucune commande de la voiture */ const k=e.key.toLowerCase(); st.keys[k]=true;
    if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if(k==='a') toggleBlink(st,'L'); if(k==='e') toggleBlink(st,'R'); if(k==='w') toggleBlink(st,'W');
    if(window.HABITACLE.touche&&!e.repeat) HABITACLE.touche(st,k);
    if(k==='l'&&!e.repeat) EQUIP.actions.feux(st); if(k==='h') horn(st,true); if(!e.repeat&&(k===','||k===';')&&Vo2(st)) PALETTES.changer(st,k===','?-1:1);
    if(k==='r') setGear(st,'R'); if(k==='d'&&e.shiftKey) setGear(st,'D'); if(k==='b') setGear(st,st.car.gear==='B'?'D':'B'); if(!e.repeat&&MANUELLE.oui(st)){ if(k===','||k===';') MANUELLE.cran(st,k===','?-1:1); else if(/^[1-6]$/.test(k)) setGear(st,k); else if(k==='0') setGear(st,'N'); }
    if(k==='escape') togglePause(st);
  };
  st.ku=e=>{ const k=e.key.toLowerCase(); st.keys[k]=false; if(k==='h') horn(st,false); };
  window.addEventListener('keydown',st.kd); window.addEventListener('keyup',st.ku);
}
const Vo2=st=>PALETTES.sorte(st.voiture);
function setGear(st,g){ const c=st.car; if(MANUELLE.oui(st)){ MANUELLE.passer(st,g); updateCtl(st); return; } if(!COMMANDES.positions(st.voiture).includes(g)){ toast(st,'Pas de position '+g+' sur le sélecteur de cette voiture','warn'); return; } if(g==='P'&&Math.abs(c.v)>1){ toast(st,'Arrêtez-vous avant de passer sur P','warn'); return; } if((g==='R'&&c.v>1)||(g!=='R'&&c.gear==='R'&&c.v<-0.5)){ toast(st,'Arrêtez-vous avant de changer de sens de marche','warn'); return; } if(g!=='P') COMMANDES.quitterP(st); c.gear=g; if(g==='R') EQUIP.etat(st).camAuto=true; updateCtl(st); }
function toggleBlink(st,s){ const c=st.car; c.blinkState = c.blinkState===s?null:s; if(c.blinkState==='L'||c.blinkState==='R') st.track.blinkRecent[c.blinkState]=st.t; c.blinkT0=st.t; updateCtl(st); }
function horn(st,on){ st.car.horn=on; if(on && st.T.EN[Math.floor(st.car.s)]===ENV.VILLE && st.mode!=='free'){ const near=st.ai.some(a=>a.dir>0&&a.s>st.car.s&&a.s-st.car.s<12)||st.peds.some(p=>Math.abs(p.s-st.car.s)<15); if(!near) fault(st,'Usage injustifié de l’avertisseur sonore en agglomération',0.5,'klaxon'); } if(st.audio) st.audio.horn(on); }
function togglePause(st){ st.paused=!st.paused; if(st.ui) st.ui.pause(st.paused); }
function steerSpan(st){ return Math.max(st.W,st.H)*0.22; }
function curve(x){ return Math.sign(x)*Math.pow(Math.abs(x),1.6); }
const IS_IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function enableTilt(st){
  const t=st.tilt;
  const start=()=>{
    t.on=true; t.zero=null; t.lastEvt=0; t.raw=0;
    window.addEventListener('devicemotion',st.onMotion);
    toast(st,'Volant par inclinaison : tenez le téléphone face à vous, puis inclinez-le comme un volant','info');
    updateCtl(st);
    clearTimeout(t.check); t.check=setTimeout(()=>{ if(t.on && !t.lastEvt){ disableTilt(st); toast(st,'Capteurs d’inclinaison bloqués dans cette fenêtre : ouvrez la version fichier dans le navigateur du téléphone','bad'); showTiltHelp(st); } },2200);
  };
  try{
    if(typeof DeviceMotionEvent!=='undefined' && typeof DeviceMotionEvent.requestPermission==='function'){
      DeviceMotionEvent.requestPermission().then(r=>{ if(r==='granted') start(); else { toast(st,'Accès aux capteurs refusé','bad'); showTiltHelp(st);} }).catch(()=>{ toast(st,'Accès aux capteurs impossible ici','bad'); showTiltHelp(st); });
    } else if(typeof DeviceMotionEvent==='undefined'){ toast(st,'Cet appareil ne fournit pas de capteur d’inclinaison','bad'); }
    else start();
  }catch(e){ toast(st,'Capteurs indisponibles','bad'); }
}
function disableTilt(st,manual){ st.tilt.on=false; window.removeEventListener('devicemotion',st.onMotion); st.car.steerIn=0; if(manual) toast(st,'Volant par inclinaison désactivé','info'); updateCtl(st); }
function showTiltHelp(st){ toast(st,'Capteurs de mouvement bloqués ici : ouvrez le fichier dans Chrome ou Safari','warn'); }
function updateCtl(st){ if(st.ui) st.ui.maj(); }

/* ---------------- Audio ---------------- */
function setupAudio(st){
  try{
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const master=ctx.createGain(); master.gain.value=0.25; master.connect(ctx.destination);
    const eng=ctx.createOscillator(); eng.type='sawtooth'; const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=400; const eg=ctx.createGain(); eg.gain.value=0;
    eng.connect(lp); lp.connect(eg); eg.connect(master); eng.start();
    const ev=ctx.createOscillator(); ev.type='sine'; const evg=ctx.createGain(); evg.gain.value=0; ev.connect(evg); evg.connect(master); ev.start();
    const h1=ctx.createOscillator(), h2=ctx.createOscillator(); h1.type=h2.type='square'; h1.frequency.value=415; h2.frequency.value=330; const hg=ctx.createGain(); hg.gain.value=0; h1.connect(hg); h2.connect(hg); hg.connect(master); h1.start(); h2.start();
    st.audio={ctx,sortie:master,volume(x){ master.gain.setTargetAtTime(.25*x,ctx.currentTime,.05); },
      update(c){ const t=ctx.currentTime; const rpm=c.regime||0; const cy=st.voiture.cyl; eng.frequency.setTargetAtTime(rpm/120*cy,t,0.06); if(cy>4) lp.frequency.setTargetAtTime(500+c.throttle*1700,t,0.1); eg.gain.setTargetAtTime(c.engineOn?(cy>4?.12+.16*c.throttle:.18):0,t,0.12); ev.frequency.setTargetAtTime(200+Math.abs(c.v)*30,t,0.1); evg.gain.setTargetAtTime(Math.abs(c.v)>0.5?0.015:0,t,0.2); },
      tick(){ const o=ctx.createOscillator(), g=ctx.createGain(); o.type='square'; o.frequency.value=1800; g.gain.value=0.08; o.connect(g); g.connect(master); o.start(); g.gain.setTargetAtTime(0,ctx.currentTime+0.01,0.01); o.stop(ctx.currentTime+0.05); },
      horn(on){ hg.gain.setTargetAtTime(on?0.25:0,ctx.currentTime,0.01); },
      note(f,d,v){ const t=ctx.currentTime,g=ctx.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.03); g.gain.setTargetAtTime(0,t+d,.05); g.connect(master); [1,1.004,2].forEach(k=>{ const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=f*k; o.connect(g); o.start(); o.stop(t+d+.4); }); },
      ding(){ const o=ctx.createOscillator(), g=ctx.createGain(); o.frequency.value=880; g.gain.value=0.15; o.connect(g); g.connect(master); o.start(); g.gain.setTargetAtTime(0,ctx.currentTime+0.1,0.15); o.stop(ctx.currentTime+0.8); }
    };
  }catch(e){ st.audio=null; }
}
function resumeAudio(st){ try{ if(st.audio && st.audio.ctx.state==='suspended') st.audio.ctx.resume(); }catch(e){} }

/* ---------------- Utilitaires de pose ---------------- */
function idx(T,s){ return clamp(Math.floor(s),0,T.N-2); }
function pose(T,s){ const i=idx(T,s), f=clamp(s-i,0,1); return {x:lerp(T.X[i],T.X[i+1],f), y:lerp(T.Y[i],T.Y[i+1],f), z:lerp(T.Z[i],T.Z[i+1],f), th:lerp(T.TH[i],T.TH[i+1],f), a:lerp(T.A[i],T.A[i+1],f), sl:T.SL[i]}; }
function wpos(T,s,d,h){ const p=pose(T,s); return [p.x-Math.cos(p.th)*d, p.y+(h||0), p.z+Math.sin(p.th)*d]; }
function lightState(it,t){ if(it.force) return it.force; // pour notre axe
  const cyc=30, x=((t+it.off)%cyc+cyc)%cyc;
  if(x<12) return 'G'; if(x<15) return 'Y'; return 'Rd'; // vert 12, jaune 3, rouge 15 (dont 3 s de rouge intégral)
}
function crossLight(it,t){ const cyc=30, x=((t+it.off)%cyc+cyc)%cyc; if(x>=16.5 && x<26.5) return 'G'; if(x>=26.5 && x<29.5) return 'Y'; return 'Rd'; }

/* ---------------- Chunks (décor) ---------------- */
function buildChunk(st,ci){
  const T=st.T, s0=ci*CH, s1=Math.min(T.N-2,s0+CH);
  if(s0>=T.N-2) return null;
  const rnd=RNG(ci*7919+13);
  const road=new GB(), lam=new GB(), basic=new GB();
  const rain=st.weather==='pluie';
  const asp=rain?C.asphW:C.asph;
  const step=2;
  const interNear=(s,r)=>T.inters.some(it=>Math.abs(it.s-s)<r);
  for(let s=s0;s<s1;s+=step){
    const sA=s, sB=Math.min(s+step,T.N-2);
    const pA=pose(T,sA), pB=pose(T,sB);
    const env=T.EN[Math.floor(sA)];
    const P=(p,d,h)=>[p.x-Math.cos(p.th)*d, p.y+(h||0), p.z+Math.sin(p.th)*d];
    const eA=edgeR(pA.a)+bau(pA.a), eB=edgeR(pB.a)+bau(pB.a);
    // chaussée
    road.quad(P(pA,-eA),P(pA,eA),P(pB,eB),P(pB,-eB), env===ENV.VILLE?(rain?C.asphW:C.asphV):asp);
    const mid=(sA+sB)/2, ml=(x0,x1,col,h)=>road.quad(P(pA,x0,h||0.015),P(pA,x1,h||0.015),P(pB,x1,h||0.015),P(pB,x0,h||0.015),col||C.line);
    const a=pA.a;
    // marquages
    const solid=T.SOLID[Math.floor(mid)];
    if(a<0.05){
      if((solid || (mid%13)<3)&&!(T.SENS&&T.SENS[Math.floor(mid)]&&env!==ENV.AUTO)&&!(T.reseau&&T.inters.some(it=>Math.abs(it.s-mid)<6))) ml(-0.06,0.06); // une rue à sens unique n'a pas de ligne axiale
    } else {
      // terre-plein central
      road.quad(P(pA,-med(pA.a),0.01),P(pA,med(pA.a),0.01),P(pB,med(pB.a),0.01),P(pB,-med(pB.a),0.01),C.grass);
      if(a>0.5){ ml(med(a)+0.2,med(a)+0.35); ml(-med(a)-0.35,-med(a)-0.2); if((mid%13)<3){ ml(med(a)+3.43,med(a)+3.57); ml(-med(a)-3.57,-med(a)-3.43);} }
    }
    const ER=edgeR(a);
    if(env!==ENV.VILLE && !interNear(mid,6)){ ml(ER-0.2,ER-0.05); ml(-ER+0.05,-ER+0.2); }
    if(bau(a)>0.3){ road.quad(P(pA,ER,0.012),P(pA,eA,0.012),P(pB,eB,0.012),P(pB,ER,0.012),C.bau); road.quad(P(pA,-eA,0.012),P(pA,-ER,0.012),P(pB,-ER,0.012),P(pB,-eB,0.012),C.bau); }
    // terrain latéral
    for(const side of [1,-1]){
      const prof=T.reel?profReel(T,env,sA,side,eA):env===ENV.VILLE?profVille(T,sA,side,eA):relief(T,env,sA,profile(T,env,mid,side,eA));
      const profB=T.reel?profReel(T,env,sB,side,eB):env===ENV.VILLE?profVille(T,sB,side,eB):relief(T,env,sB,profile(T,env,mid,side,eB));
      for(let q=0;q<prof.length-1;q++){
        const o0=prof[q][0]*side,o1=prof[q+1][0]*side, h0=prof[q][1],h1=prof[q+1][1];
        const ob0=profB[q][0]*side,ob1=profB[q+1][0]*side, hb0=profB[q][1],hb1=profB[q+1][1];
        const col=prof[q+1][2];
        lam.quad(P(pA,o0,h0),P(pA,o1,h1),P(pB,ob1,hb1),P(pB,ob0,hb0),col);
      }
    }
    // glissières, séparateur
    if(a>0.5 && ((s|0)%4===0)){ const p=pose(T,mid); const c=P(p,0,0); lam.box(c[0],c[1],c[2],p.th,0.5,0.8,step*2,C.conc); }
    if((a>0.5||(env===ENV.MONT)) && ((s|0)%4===0)){ const p=pose(T,mid); for(const sd of (a>0.5?[1,-1]:[mt(mid)?-1:1])){ const c=P(p,sd*(eA+0.9),0.45); lam.box(c[0],c[1],c[2],p.th,0.08,0.32,step*2+0.05,C.rail); const cp=P(p,sd*(eA+0.95),0); if((s|0)%8===0) lam.box(cp[0],cp[1],cp[2],p.th,0.12,0.75,0.12,C.rail); } }
  }
  // arbres et herbe ; chaque obstacle est noté pour les collisions
  const OB=[],ob=(s,d,r,n)=>{ const o={s,d,r,l:r,n,k:'poteau',pieces:[]}; OB.push(o); return o; },morceau=(o,b,f)=>{ const i=b.p.length; f(); o.pieces.push([b,i,b.p.length]); }; st._ob=OB;
  const ARB=[],TOU=[],rare=NATURE.paysages[st.paysage].rare||1, PL=(P,s,env,sd,off,e,k)=>{ if(T.reseau){ const w=P(sd*off,0); if(st.monde.rue(w[0],w[2])[0]<(env===ENV.VILLE?3.8:5)||OB.some(o=>o.k==='mur'&&Math.abs(o.s-s)<o.l+1.5&&Math.abs(o.d-sd*off)<o.w+1.5)) return; } const h=solA(T,env,s,sd,off,e),c=P(sd*off,h),esp=essence(st,env,rnd),D=NATURE.especes[esp]; const o=ob(s,sd*off,.2,'un arbre'); o.arb={x:c[0],y:c[1],z:c[2],esp,h:(D[1]+rnd()*(D[2]-D[1]))*(k||1),r:rnd()*6.283}; ARB.push(o.arb); };
  const TUFFE=(P,s,env,sd,e)=>{ const off=e+1.5+Math.pow(rnd(),1.6)*14,c=P(sd*off,solA(T,env,s,sd,off,e)); if(T.reseau&&st.monde.rue(c[0],c[2])[0]<4.5) return; TOU.push({x:c[0],y:c[1],z:c[2],s:.16+rnd()*.30,r:rnd()*6.283}); };
  if(T.reseau){ st.monde.obstacles(s0,s1,OB); if(!T.rase) for(let s=s0+2;s<s1;s+=3){ const p=pose(T,s),P=(d,h)=>[p.x-Math.cos(p.th)*d,p.y+(h||0),p.z+Math.sin(p.th)*d]; for(const sd of [1,-1]) for(let i=0;i<2;i++){ const off=9+Math.pow(rnd(),1.4)*70,w=P(sd*off,0); if(st.monde.est(w[0],w[2])==='foret') PL(P,s,ENV.CAMP,sd,off,4,1); } } } // bois réels de la carte, essences et places tirées au sort
  else if(T.reel){ batir(st,T,s0,s1,lam,basic,OB); vignes(T,s0,s1,lam,OB); }
  // décor ponctuel
  for(let s=s0+rnd()*10;s<s1;s+=4){
    const env=T.EN[Math.floor(s)], p=pose(T,s), a=p.a, e=edgeR(a)+bau(a);
    const P=(d,h)=>[p.x-Math.cos(p.th)*d, p.y+(h||0), p.z+Math.sin(p.th)*d];
    if(env===ENV.VILLE){
      if(interNear(s,14)) continue;
      if(((s|0)%28)<4){ for(const sd of [1,-1]){ const c=P(sd*5.9,0); const o=ob(s,sd*5.9,.1,'un lampadaire'); morceau(o,lam,()=>lam.box(c[0],c[1],c[2],p.th,0.15,5.5,0.15,hex(0x50555c))); const h=P(sd*5.3,5.4); morceau(o,basic,()=>basic.box(h[0],h[1],h[2],p.th,1.2,0.18,0.4,st.night?[1,0.93,0.7]:hex(0xcfd3d6))); } }
      if(((s|0)%14)<4&&rnd()<(T.reel?.12:.55)*rare){ const sd=rnd()<0.5?1:-1; if(!T.cws.some(x=>Math.abs(x.s-s)<8)&&!(sd>0&&T.signs.some(x=>x.s-s>-3&&x.s-s<26))) PL(P,s,env,sd,e+.62,e,.86); } // jamais devant un panneau ni un passage piéton
    } else if(env===ENV.PERI){
      if(rnd()<0.05){ const sd=rnd()<0.5?1:-1; const dep=8+rnd()*4; const c=P(sd*(e+12+rnd()*15),0); const col=hex([0xefe6d2,0xe2d6bd,0xf3efe6][(rnd()*3)|0]); lam.box(c[0],c[1],c[2],p.th,dep,5,9,col); lam.cone(c[0],c[1]+5,c[2],6.6,2.6,hex(0x9a4a32),4); }
      if(rnd()<0.16*rare) PL(P,s,env,rnd()<0.5?1:-1,e+6+rnd()*22,e); for(let i=0;i<9*rare;i++) TUFFE(P,s,env,rnd()<.5?1:-1,e);
    } else if(env===ENV.CAMP&&T.reel){ for(let i=0;i<8;i++) TUFFE(P,s,env,rnd()<.5?1:-1,e-.6); if(rnd()<.02) PL(P,s,env,rnd()<.5?1:-1,e+5.6,e);
    } else if(env===ENV.CAMP){
      const mer=zoneDe(T,s).cote; if(rnd()<0.24*rare){ const sd=mer?-1:rnd()<0.5?1:-1; PL(P,s,env,sd,e+6+Math.pow(rnd(),1.5)*60,e); } for(let i=0;i<14*rare;i++) TUFFE(P,s,env,mer||rnd()<.5?-1:1,e);
      if(rnd()<0.006){ const sd=mer?-1:rnd()<0.5?1:-1; const c=P(sd*(e+30+rnd()*30),0.3); lam.box(c[0],c[1],c[2],p.th,12,6,18,hex(0xd8cdb8)); lam.cone(c[0],c[1]+6,c[2],12,4,hex(0x8a3d2a),4); }
      if(!mer&&((s|0)%60)<4){ const c=P(e+6,0); morceau(ob(s,e+6,.12,'un poteau électrique'),lam,()=>lam.box(c[0],c[1],c[2],p.th,0.2,8,0.2,hex(0x6a5040))); }
    } else if(env===ENV.MONT){
      const cliff=mt(s);
      for(let i=0;i<2;i++) if(rnd()<0.75*rare){ const sd=rnd()<.65?(cliff?-1:1):(cliff?1:-1); PL(P,s,env,sd,e+5+rnd()*52,e,.85); } for(let i=0;i<9*rare;i++) TUFFE(P,s,env,cliff?-1:1,e);
      if(rnd()<0.06){ const sd=cliff?1:-1; const c=P(sd*(e+1.5+rnd()*2),0); lam.box(c[0],c[1],c[2],p.th+rnd(),0.8+rnd(),0.5+rnd()*0.6,0.8+rnd(),C.rock2); }
    } else if(env===ENV.AUTO){
      if(rnd()<0.20*rare) PL(P,s,env,rnd()<0.5?1:-1,e+16+rnd()*46,e); for(let i=0;i<9*rare;i++) TUFFE(P,s,env,rnd()<.5?1:-1,e+1);
      if(((s|0)%40)<4){ for(const sd of [1,-1]){ const c=P(sd*(e+0.3),0); basic.box(c[0],c[1],c[2],p.th,0.15,1.0,0.15,hex(0xffffff)); } }
    }
  }
  if(!T.reel&&T.EN[Math.floor(s0)]===ENV.VILLE) facades(st,T,s0,s1,rnd,lam,basic);
  const group=new THREE.Group();
  const add=(gb,mat)=>{ const g=gb.build(); if(g){ const m=new THREE.Mesh(g,mat); group.add(m); gb.m=m; } };
  // intersections (routes transversales, lignes, passages piétons)
  const inter=new GB(), interL=new GB();
  T.inters.forEach(it=>{ if(it.s<s0-10||it.s>=s1+10) return; if(it.s<s0||it.s>=s1) return;
    const p=pose(T,it.s); const env=it.env; const e=edgeR(p.a);
    const fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th),rz=Math.sin(p.th);
    const W=(q,d,h)=>[p.x+fx*q+rx*d, p.y+(h||0)+0.005, p.z+fz*q+rz*d];
    if(!T.reseau) it.sides.forEach(sd=>{ const Rh=x=>T.reel?reelH(T,it.s,sd*x)+(x>e+1?.03:0):0,pt=T.reel?[e,9,18,30,45,60,75,90]:[e,90]; for(let i=0;i<pt.length-1;i++) inter.quad(W(-3.6,sd*pt[i],Rh(pt[i])),W(3.6,sd*pt[i],Rh(pt[i])),W(3.6,sd*pt[i+1],Rh(pt[i+1])),W(-3.6,sd*pt[i+1],Rh(pt[i+1])),env===ENV.VILLE?C.asphV:C.asph); // rue réelle : elle suit la pente du terrain
      for(let x=e+2;x<88;x+=8) inter.quad(W(-0.06,sd*x,Rh(x)+0.02),W(0.06,sd*x,Rh(x)+0.02),W(0.06,sd*(x+3),Rh(x+3)+0.02),W(-0.06,sd*(x+3),Rh(x+3)+0.02),C.line);
      // ligne d'arrêt sur la transversale (côté entrant)
      const q0=sd>0?0.2:-3.4, q1=sd>0?3.4:-0.2; inter.quad(W(q0,sd*(e+1.6),0.02),W(q1,sd*(e+1.6),0.02),W(q1,sd*(e+2.0),0.02),W(q0,sd*(e+2.0),0.02),C.line);
      if(env===ENV.VILLE){ for(const qq of [-3.6,3.6]){ for(let x=e;x<90;x+=6){ } } }
    });
    // ligne d'effet sur notre voie
    const ls=-8.5;
    if(it.kind==='stop'||it.kind==='feu'||it.eteint){ inter.quad(W(ls-0.5,0.1,0.02),W(ls,0.1,0.02),W(ls,e-0.1,0.02),W(ls-0.5,e-0.1,0.02),C.line); }
    if(it.kind==='cedez'){ for(let d=0.3;d<e-0.4;d+=1.0) inter.quad(W(ls-0.5,d,0.02),W(ls,d,0.02),W(ls,d+0.5,0.02),W(ls-0.5,d+0.5,0.02),C.line); }
    if(it.kind==='feu'||it.eteint){ // poteau + feu
      const o1=ob(it.s-9,e+.9,.1,'un feu tricolore'),o2=ob(it.s-9,-e-.9,.1,'un feu tricolore');
      const c=W(ls-0.5,e+0.9,0); morceau(o1,interL,()=>interL.box(c[0],c[1],c[2],p.th,0.14,3.2,0.14,hex(0x2a2d30)));
      const hd=W(ls-0.5,e+0.9,3.2); morceau(o1,interL,()=>interL.box(hd[0],hd[1],hd[2],p.th,0.36,1.1,0.25,hex(0x1a1a1a)));
      const lens=[]; ['Rd','Y','G'].forEach((col,k)=>{ const m=new THREE.Mesh(st.boxGeo,st.mats.lensOff); const q=W(ls-0.65,e+0.9,4.05-k*0.36); m.position.set(q[0],q[1],q[2]); m.scale.set(0.24,0.24,0.06); m.rotation.y=p.th; group.add(m); o1.pieces.push(m); lens.push({m,col}); });
      // feu répétiteur à gauche
      const c2=W(ls-0.5,-e-0.9,0); morceau(o2,interL,()=>interL.box(c2[0],c2[1],c2[2],p.th,0.14,3.0,0.14,hex(0x2a2d30)));
      ['Rd','Y','G'].forEach((col,k)=>{ const m=new THREE.Mesh(st.boxGeo,st.mats.lensOff); const q=W(ls-0.65,-e-0.9,3.6-k*0.34); m.position.set(q[0],q[1],q[2]); m.scale.set(0.22,0.22,0.06); m.rotation.y=p.th; group.add(m); o2.pieces.push(m); lens.push({m,col}); });
      (st.lightRefs=st.lightRefs||[]).push({it,lens,ci});
    }
  });
  // passages piétons
  T.cws.forEach(cw=>{ if(cw.s<s0||cw.s>=s1) return; const p=pose(T,cw.s); const e=edgeR(p.a);
    const fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th),rz=Math.sin(p.th);
    const W=(q,d,h)=>[p.x+fx*q+rx*d, p.y+(h||0)+0.02, p.z+fz*q+rz*d];
    for(let d=-e+0.3; d<e-0.4; d+=1.0) inter.quad(W(-1.5,d),W(1.5,d),W(1.5,d+0.5),W(-1.5,d+0.5),C.line);
  });
  // ralentisseurs
  T.humps.forEach(h=>{ if(h.s<s0||h.s>=s1) return; const p=pose(T,h.s); const e=edgeR(p.a); const fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th),rz=Math.sin(p.th); const W=(q,d,hh)=>[p.x+fx*q+rx*d, p.y+hh, p.z+fz*q+rz*d];
    inter.quad(W(-2,-e,0.02),W(-2,e,0.02),W(0,e,0.1),W(0,-e,0.1),hex(0x55575b)); inter.quad(W(0,-e,0.1),W(0,e,0.1),W(2,e,0.02),W(2,-e,0.02),hex(0x55575b));
    for(let d=-e+0.5; d<e; d+=1.4) inter.quad(W(-0.4,d,0.11),W(0.4,d,0.11),W(0.4,d+0.5,0.11),W(-0.4,d+0.5,0.11),C.line);
  });
  // passages à niveau
  T.pns.forEach(pn=>{ if(pn.s<s0||pn.s>=s1) return; const p=pose(T,pn.s); const e=edgeR(p.a); const fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th),rz=Math.sin(p.th); const W=(q,d,hh)=>[p.x+fx*q+rx*d, p.y+hh, p.z+fz*q+rz*d];
    for(const q of [-0.75,0.75]) inter.quad(W(q-0.05,-40,0.03),W(q+0.05,-40,0.03),W(q+0.05,40,0.03),W(q-0.05,40,0.03),hex(0x8a8f95));
    for(const sd of [1,-1]){ const c=W(-4,sd*(e+1),0); interL.box(c[0],c[1],c[2],p.th,0.12,2.6,0.12,hex(0xeeeeee));
      if(pn.barrier){ const b=W(-4,sd*(e+1),2.6); interL.box(b[0],b[1],b[2],p.th,0.1,3.5,0.1,hex(0xd2232a)); }
      else { const x1=W(-4,sd*(e+1),2.3); basic.box(x1[0],x1[1],x1[2],p.th+0.0,1.2,0.15,0.05,hex(0xd2232a)); } }
  });
  // portiques autoroute
  T.gantries.forEach(gt=>{ if(gt.s<s0||gt.s>=s1) return; const p=pose(T,gt.s); const e=edgeR(p.a); const fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th),rz=Math.sin(p.th); const W=(q,d,hh)=>[p.x+fx*q+rx*d, p.y+hh, p.z+fz*q+rz*d];
    for(const d of [med(p.a)+0.3,e+1.2]){ const c=W(0,d,0); interL.box(c[0],c[1],c[2],p.th,0.4,6.2,0.4,hex(0x9aa0a6)); }
    const bm=W(0,(med(p.a)+e)/2+0.4,6.2); interL.box(bm[0],bm[1],bm[2],p.th,e-med(p.a)+1.3,0.4,0.4,hex(0x9aa0a6));
    const tex=textTex(gt.text); const m=new THREE.Mesh(st.planeGeo,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,fog:true}));
    const q=W(-0.3,(med(p.a)+e)/2+0.4,4.9); m.position.set(q[0],q[1],q[2]); m.scale.set(6.4,1.9,1); m.rotation.y=p.th+Math.PI; group.add(m);
  });
  // travaux : cônes
  T.works.forEach(w=>{ for(let s=Math.max(w.s0,s0); s<Math.min(w.s1,s1); s+=12){ const p=pose(T,s); const e=edgeR(p.a)+0.8; const c=[p.x-Math.cos(p.th)*e,p.y,p.z+Math.sin(p.th)*e]; lam.cone(c[0],c[1],c[2],0.22,0.75,hex(0xff6a00),6); } });
  // radars
  T.radars.forEach(r=>{ if(r.s<s0||r.s>=s1) return; const p=pose(T,r.s); const e=edgeR(p.a)+bau(p.a)+1.2; const c=[p.x-Math.cos(p.th)*e,p.y,p.z+Math.sin(p.th)*e]; interL.box(c[0],c[1],c[2],p.th,0.2,2.2,0.2,hex(0x777777)); interL.box(c[0],c[1]+2.2,c[2],p.th,0.6,0.8,0.7,hex(0x8d9399)); });
  add(road,st.mats.road); add(lam,st.mats.lam); add(basic,st.mats.basic); add(inter,st.mats.road); add(interL,st.mats.lam);
  // panneaux
  T.signs.forEach(sg=>{ if(sg.s<s0||sg.s>=s1) return; const p=pose(T,sg.s); const a=p.a; const env=T.EN[Math.floor(sg.s)];
    const big=a>0.5; const sz=big?1.4:(env===ENV.VILLE?0.75:0.95);
    const isRect=['EB10','EB20','KD22'].includes(sg.code);
    const d=edgeR(a)+bau(a)+(env===ENV.VILLE?1.6:1.1);
    const hgt=env===ENV.VILLE?2.3:(big?2.2:1.7);
    const base=wpos(T,sg.s,d,0); const os=ob(sg.s,d,.05,'un panneau');
    const post=new THREE.Mesh(st.boxGeo,st.mats.post); post.position.set(base[0],base[1]+hgt/2,base[2]); post.scale.set(0.07,hgt+sz*0.5,0.07); group.add(post);
    const mat=signMat(st,sg); const m=new THREE.Mesh(st.planeGeo,mat);
    m.position.set(base[0]-Math.sin(p.th)*0.05,base[1]+hgt+sz*0.35,base[2]-Math.cos(p.th)*0.05); m.rotation.y=p.th+Math.PI; m.scale.set(isRect?sz*1.6:sz,sz,1); group.add(m);
    const back=new THREE.Mesh(st.planeGeo,dosMat(st,sg)); back.position.set(base[0]+Math.sin(p.th)*0.01,m.position.y,base[2]+Math.cos(p.th)*0.01); back.rotation.y=p.th; back.scale.set(isRect?sz*1.6:sz,sz,1); group.add(back); os.pieces.push(post,m,back);
  });
  const ch={ci,group,obst:OB,lam}; NATURE.planter(st,ch,ARB,TOU); st.scene.add(group);
  return ch;
}
const FAC=[0xe6dcc6,0xded2b8,0xeae3d3,0xd6cbb4,0xe2d5bf,0xcfc6b6].map(hex), BOUT=[0x5a2320,0x1f3a4d,0x24452f,0x2b2b2e,0x5b4a2a].map(hex), ZINC=hex(0x59626c), VIT=hex(0x32414f), VITJ=[1,0.82,0.5], CADRE=hex(0xf4efe4), FERR=hex(0x25282c);
function facades(st,T,s0,s1,rnd,lam,basic){
  const bt0=NATURE.paysages[st.paysage].bati||{},murs=bt0.m?bt0.m.map(hex):FAC,toit=bt0.t?hex(bt0.t):ZINC,ht=bt0.h||2.6,G=st.opts.geo,zv=zoneDe(T,s0),pop=G?(zv.name===G.ville?G.pop:G.versPop):0,ea=bt0.e||[4,6],e0=pop&&pop<1e5?Math.max(1,ea[0]-2):ea[0],e1=!pop?ea[1]:pop<1e5?ea[0]:pop>5e6&&bt0.h<=.6?ea[1]+5:ea[1]; // taille des immeubles selon la population
  for(const sd of [1,-1]) for(let s=s0;s<s1-4;){
    let wid=11+rnd()*6; if(s+wid>s1-6) wid=s1-s; const m=s+wid/2; const et=e0+((rnd()*(e1-e0+1))|0), fc=murs[(rnd()*murs.length)|0], bt=BOUT[(rnd()*BOUT.length)|0];
    s+=wid;
    const croise=T.inters.some(it=>it.sides.indexOf(sd)>=0 && Math.abs(it.s-m)<wid/2+4.5);
    const p=pose(T,m), fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th)*sd,rz=Math.sin(p.th)*sd;
    const at=(l,d,y)=>[p.x+fx*l+rx*d,p.y+y,p.z+fz*l+rz*d];
    const F=(gb,l0,l1,y0,y1,d,c)=>gb.quad(at(l0,d,y0),at(l1,d,y0),at(l1,d,y1),at(l0,d,y1),c);
    const bx=(l,d,y,w,h,L,c)=>{ const q=at(l,d,y); lam.box(q[0],q[1],q[2],p.th,w,h,L,c); };
    if(croise){ continue; }
    (st._ob||[]).push({s:m,d:sd*12.7,l:wid/2+.1,w:6,n:'un immeuble',k:'mur'});
    const H=4+et*3.05, w=wid+0.15;
    bx(0,6.8+6,0,12,H,w,fc); bx(0,7.5+5.2,H,10.4,ht,w-0.3,toit); bx(0,6.75,H-0.35,0.7,0.35,w,CADRE); bx(0,6.72,3.75,0.4,0.22,w,CADRE);
    F(lam,-w/2+0.25,w/2-0.25,0.15,3.7,6.76,bt); // boutique
    const nb=Math.max(2,Math.round(wid/2.7)), pas=(wid-0.8)/nb;
    for(let k=0;k<nb;k++){ const l=-wid/2+0.4+pas*(k+0.5);
      F(basic,l-pas*0.4,l+pas*0.4,k===1?0.2:0.75,2.95,6.735,st.night?[0.46,0.35,0.2]:hex(0x5b6f7c));
      for(let e=0;e<et;e++){ const y=4.35+e*3.05; F(lam,l-0.72,l+0.72,y-0.12,y+2.12,6.785,CADRE); F(basic,l-0.56,l+0.56,y,y+1.98,6.77,st.night&&rnd()<0.45?VITJ:VIT); F(lam,l-0.03,l+0.03,y,y+1.98,6.76,CADRE);
        if(e===1||e===et-1) F(lam,l-0.85,l+0.85,y-0.1,y+0.02,6.5,FERR); }
      if(ht>2) F(basic,l-0.45,l+0.45,H+0.5,H+1.9,7.42,VIT); }
    for(const e of [1,et-1]){ const y=4.25+e*3.05; bx(0,6.55,y-0.12,0.55,0.12,w-0.6,CADRE); F(lam,-w/2+0.3,w/2-0.3,y+0.86,y+0.92,6.3,FERR); for(let l=-w/2+0.3;l<w/2-0.3;l+=0.42) F(lam,l,l+0.035,y,y+0.9,6.3,FERR); }
    bx(0,30+rnd()*4,0,14,H+rnd()*6,w,murs[(rnd()*murs.length)|0]);
  }
}
function mt(s){ return (Math.floor(s/600)%2)===0; } // côté de la falaise en montagne
function terrainH(T,env,off){ return env===ENV.CAMP?Math.min(0.5,off*0.01):0; }
function profVille(T,s,side,e){ // hauteur du trottoir : 15 cm, ramenée à 0 devant une rue transversale
  let h=0.15; for(const it of T.inters){ if(it.sides.indexOf(side)<0) continue; const d=Math.abs(it.s-s); if(d<9) h=Math.min(h,0.15*clamp((d-5)/3,0,1)-(d<5?0.03:0)); }
  return [[e,0,C.curb],[e+0.02,h,C.curb],[e+0.22,h,C.curb],[e+3.2,h,C.side],[90,h,C.side]];
}
function profile(T,env,s,side,e){
  if(env===ENV.VILLE) return [[e,0.15,C.curb],[e+0.2,0.15,C.side],[e+3.2,0.15,C.side],[e+3.3,0.15,hex(0x55585c)],[90,0.15,hex(0x55585c)]];
  if(env===ENV.PERI) return [[e,0,C.gravel],[e+1.2,0,C.gravel],[e+4,-0.4,C.grass],[30,0.2,C.grass2],[140,1,C.grass]];
  if(env===ENV.CAMP&&side>0&&zoneDe(T,s).cote) return [[e,0,C.gravel],[e+1.4,0,C.gravel],[e+4,-1.3,C.grass2],[e+9,-2.6,SABLE],[e+22,-3.5,SABLE],[e+30,-4.4,SABLE2],[150,-12,SABLE2]];
  if(env===ENV.CAMP){ const fld=((Math.floor(s/90)+(side>0?0:1))%3); const fc=fld===0?C.field1:fld===1?C.field2:C.grass2; return [[e,0,C.gravel],[e+1.2,0,C.gravel],[e+3,-0.5,C.grass],[e+6,0,C.grass],[45,0.5,fc],[150,3,fc]]; }
  if(env===ENV.MONT){ const up=(side>0)===mt(s); if(up) return [[e,0,C.gravel],[e+1,0.1,C.gravel],[e+3,1.2,C.rock],[e+10,8,T.hiver?C.snow:C.grass],[e+30,26,T.hiver?C.snow:C.grass2],[e+70,60,T.hiver?C.snow:C.rock],[150,95,C.snow]]; return [[e,0,C.gravel],[e+1.3,0,C.gravel],[e+4,-2.5,C.grass],[e+16,-16,C.grass2],[e+60,-48,C.pine],[150,-70,C.grass]]; }
  return [[e,0,C.gravel],[e+0.8,0,C.grass],[e+5,-0.9,C.grass],[e+14,0,C.grass2],[60,1,C.grass],[150,2,C.grass2]];
}
function relief(T,env,s,pr){ // la montagne monte et descend progressivement aux limites de zone et aux changements de versant
  if(env!==ENV.MONT) return pr; const z=T.zones.find(z=>s>=z.s0-0.01&&s<=z.s1+0.01)||T.zones[T.zones.length-1]; const m=((s%600)+600)%600;
  const k=x=>{ x=clamp(x,0,1); return x*x*(3-2*x); }; const f=Math.min(k((s-z.s0)/220),k((z.s1-s)/220),k(Math.min(m,600-m)/90)); return pr.map(p=>[p[0],p[1]*f,p[2]]);
}
function dosMat(st,sg){ // dos du panneau : même silhouette que la face, en métal gris
  const key='dos|'+sg.idx; if(st.signMats[key]) return st.signMats[key]; const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.translate(256,0); g.scale(-1,1); g.drawImage(window.SIGNS.canvas(sg.idx),0,0); g.globalCompositeOperation='source-in'; g.fillStyle=st.night?'#3a3d40':'#84898d'; g.fillRect(0,0,256,256);
  return st.signMats[key]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,alphaTest:0.4,side:THREE.FrontSide,fog:true});
}
function signMat(st,sg){
  const key=sg.idx+'|'+(sg.townName||'');
  if(st.signMats[key]) return st.signMats[key];
  let cv=window.SIGNS.canvas(sg.idx);
  if(sg.townName){ const c2=document.createElement('canvas'); c2.width=c2.height=256; const g=c2.getContext('2d'); g.drawImage(cv,0,0); g.fillStyle='#fff'; g.fillRect(24,96,208,64); g.fillStyle='#111'; g.font='bold 30px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(sg.townName.toUpperCase().slice(0,12),128,128); if(sg.code==='EB20'){ g.strokeStyle='#d2232a'; g.lineWidth=10; g.beginPath(); g.moveTo(20,184); g.lineTo(236,72); g.stroke(); } cv=c2; }
  const tex=new THREE.CanvasTexture(cv); tex.anisotropy=4;
  const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.4,side:THREE.FrontSide,fog:true});
  st.signMats[key]=m; return m;
}
function textTex(t){ const c=document.createElement('canvas'); c.width=512; c.height=150; const g=c.getContext('2d'); g.fillStyle='#1f5fae'; g.fillRect(0,0,512,150); g.strokeStyle='#fff'; g.lineWidth=6; g.strokeRect(6,6,500,138); g.fillStyle='#fff'; g.font='bold 40px Arial'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,256,78); const tx=new THREE.CanvasTexture(c); return tx; }
function disposeChunk(st,ch){ if(!ch) return; NATURE.oublier(st,ch); st.scene.remove(ch.group); ch.group.traverse(o=>{ if(o.isInstancedMesh&&o.dispose) o.dispose(); if(o.material&&o.material.userData&&o.material.userData.partage) return; if(o.geometry && !o.geometry.userData.partage && o.geometry!==st.planeGeo && o.geometry!==st.boxGeo) o.geometry.dispose(); if(o.material && o.material.map && !Object.values(st.signMats).includes(o.material)){ o.material.map.dispose(); o.material.dispose(); } }); if(st.lightRefs) st.lightRefs=st.lightRefs.filter(l=>l.ci!==ch.ci); }
function updateChunks(st){
  const c0=Math.floor((st.car.s-VIEW_BEHIND)/CH), c1=Math.floor((st.car.s+VIEW_AHEAD)/CH);
  let built=0;
  for(let c=Math.max(0,c0);c<=c1;c++){ if(!st.chunks.has(c)){ if(built>=1 && st.chunks.size>2) break; const ch=buildChunk(st,c); st.chunks.set(c,ch); built++; } }
  st.chunks.forEach((ch,c)=>{ if(c<c0-1||c>c1+1){ disposeChunk(st,ch); st.chunks.delete(c); } });
}

/* ---------------- Véhicules et piétons ---------------- */
/* Les carrosseries sont dans vehicules.js. Le tirage du modèle suit le lieu d'apparition : une même conduite rejoue les mêmes véhicules. */
const tirage=x=>{ const v=Math.sin(x*12.9898)*43758.5453; return v-Math.floor(v); };
function typeTrafic(env,s,truck){ const r=tirage(s); if(env===ENV.VILLE) return r<.07?'bus':r<.11?'police':r<.15?'ambulance':r<.18?'pompiers':'car'; if(truck) return r<.10?'pompiers':env===ENV.AUTO&&r<.25?'bus':'truck'; return r<.03?'gendarmerie':r<.06?'ambulance':'car'; }
function vehicule(st,type,o){ const mesh=getCar(st,type),u=mesh.userData; return Object.assign({mesh,type,truck:u.masse>6000,len:u.len,wait:0},o); }
function getCar(st,type){ const pool=st.carPool; for(let i=0;i<pool.length;i++){ if(pool[i].userData.type===type && !pool[i].visible){ pool[i].visible=true; return pool[i]; } } const g=VEHICULES.creer(st,type); g.userData.type=type; pool.push(g); return g; }
function makePed(st){ const pers=window.VIE&&VIE.pieton(st,null); if(pers) return pers; const g=new THREE.Group(); const cols=[0x2e4a7d,0x7d2e2e,0x2e6e3e,0x555555,0xc08a2a,0x6a3e8a]; const m=new THREE.MeshLambertMaterial({color:cols[(Math.random()*cols.length)|0]});
  const skin=st._skin||(st._skin=new THREE.MeshLambertMaterial({color:0xc8a07a})); const leg=st._leg||(st._leg=new THREE.MeshLambertMaterial({color:0x22252a}));
  const b=new THREE.Mesh(st.boxGeo,m); b.scale.set(0.45,0.65,0.28); b.position.y=1.15; g.add(b);
  const h=new THREE.Mesh(st.boxGeo,skin); h.scale.set(0.22,0.24,0.22); h.position.y=1.62; g.add(h);
  const l=new THREE.Mesh(st.boxGeo,leg); l.scale.set(0.38,0.82,0.22); l.position.y=0.41; g.add(l);
  st.scene.add(g); return g; }
function getPed(st){ const p=st.pedPool.find(x=>!x.visible&&(!window.VIE||!VIE.pret||x.userData.h)); if(p){ p.visible=true; return p; } const g=makePed(st); st.pedPool.push(g); return g; }

/* Change le temps pendant la conduite : ciel, brume, lumière, chaussée. L'adhérence et la limite suivent st.weather. */
function meteo(st,w){
  const p=w==='pluie',col=st.night?0x10141f:p?0x8e99a3:0xc9d9e4; st.weather=st.opts.weather=w;
  st.scene.background.setHex(col); st.scene.fog.color.setHex(col); st.scene.fog.near=p?40:120; st.scene.fog.far=p?380:VIEW_AHEAD-40;
  st.soleil.intensity=st.night?0.06:p?0.3:0.62; NATURE.ciel.changer(st); HABITACLE.meteo(st); if(st.monde) st.monde.brume();
  st.chunks.forEach(ch=>disposeChunk(st,ch)); st.chunks.clear();
}
function spawnTraffic(st,dt){
  if(st.opts.sansTrafic) return; SCENES.trafic(st,dt);
  const T=st.T, c=st.car, env=T.EN[idx(T,c.s)];
  const dens = env===ENV.AUTO?1.0: env===ENV.VILLE?0.8: env===ENV.PERI?0.6: env===ENV.CAMP?0.45:0.3;
  const sameAhead=st.ai.filter(a=>a.dir>0 && a.s>c.s).length, opp=st.ai.filter(a=>a.dir<0).length;
  st.spawnT=(st.spawnT||0)-dt;
  if(st.spawnT>0) return; st.spawnT=0.7;
  const lim=Math.min(130,T.LIM[idx(T,c.s)]);
  if(sameAhead<Math.round(3*dens) && st.rnd()<0.5){
    const s=c.s+260+st.rnd()*220; if(s<T.N-30){ const a=T.A[idx(T,s)]; const left=a>0.5&&st.rnd()<0.35; const truck=env===ENV.AUTO&&st.rnd()<0.3&&!left;
      const vd=(lim/3.6)*(truck?0.72:(0.82+st.rnd()*0.15))*(left?1.12:1);
      if(!st.ai.some(o=>Math.abs(o.s-s)<25)) st.ai.push(vehicule(st,left?'car':typeTrafic(env,s,truck),{s,dir:1,d:left?laneLeft(a):laneRight(a),lane:left?'L':'R',v:vd,vd}));
    }
  }
  if(env===ENV.AUTO && st.rnd()<0.25 && !st.ai.some(o=>o.dir>0 && o.s<c.s && o.s>c.s-140)){
    const s=c.s-120; if(s>5){ const a=T.A[idx(T,s)]; const vd=(lim/3.6)*1.05; st.ai.push(vehicule(st,'car',{s,dir:1,d:laneLeft(a),lane:'L',v:vd,vd})); }
  }
  if(opp<Math.round(4*dens) && st.rnd()<0.6){
    const s=c.s+380+st.rnd()*200; if(s<T.N-30 && !(T.SENS&&T.SENS[idx(T,s)]) && !st.ai.some(o=>o.dir<0&&Math.abs(o.s-s)<35)){ const a=T.A[idx(T,s)]; const truck=env!==ENV.VILLE&&st.rnd()<0.15; const vd=(Math.min(130,T.LIM[idx(T,s)])/3.6)*(0.85+st.rnd()*0.12); const lane=a>0.5&&st.rnd()<0.4?'L':'R';
      st.ai.push(vehicule(st,lane==='L'?'car':typeTrafic(env,s,truck),{s,dir:-1,d:-(lane==='L'?laneLeft(a):laneRight(a)),lane,v:vd,vd})); }
  }
}
function updateAI(st,dt){
  const T=st.T, c=st.car;
  for(const a of st.ai){
    if(a.mesh.userData.gyro&&!a.police) VEHICULES.gyrophares(a.mesh,a.urgent==null?(a.urgent=tirage(a.s+7)<.5):a.urgent,st.t);
    if(a.lib||a.hs){ CHOCS.tiers(st,a,dt); continue; }
    if(a.scn){ SCENETTES.rouler(st,a,dt); continue; }
    const i=idx(T,a.s); const A_=T.A[i];
    let vd=Math.min(a.vd, (Math.min(130,T.LIM[i])/3.6)*(a.truck?0.75:1.0)*(a.lane==='L'?1.1:1));
    // trouver le leader
    let gap=1e9, vl=0;
    for(const b of st.ai){ if(b===a||b.dir!==a.dir) continue; if(Math.sign(b.d)!==Math.sign(a.d)) continue; if(Math.abs(b.d-a.d)>(a.deux||b.deux?1.32:1.8)) continue; const ds=(b.s-a.s)*a.dir; if(ds>0&&ds<gap){gap=ds-(a.len+b.len)/2; vl=b.v;} }
    if(a.dir>0 && Math.abs(c.d-a.d)<(a.deux?SCENES.ecart(a):2.0)){ const ds=c.s-a.s; if(ds>0 && ds-(a.len+4.5)/2<gap){ gap=ds-(a.len+4.5)/2; vl=Math.max(0,c.v);} }
    if(a.dir<0 && Math.abs(c.d-a.d)<2.0){ const ds=a.s-c.s; if(ds>0 && ds-(a.len+4.5)/2<gap){ gap=ds-(a.len+4.5)/2; vl=-c.v;} }
    if(a.arret!=null){ const ds=(a.arret-a.s)*a.dir; if(ds>-3&&ds<120&&ds<gap){ gap=Math.max(.1,ds); vl=0; } }
    // feux, stops, piétons
    if(!a.urgence) for(const it of T.inters){ const line=it.s-8.5*a.dir; const ds=(line-a.s)*a.dir; if(ds<-0.5||ds>90) continue;
      let stop=false;
      if(it.kind==='feu'){ const L=lightState(it,st.t); if(!it.agent&&(L==='Rd'||(L==='Y'&&ds>a.v*a.v/6+2))) stop=true; }
      else if(it.kind==='stop'){ if(!a.stoppedAt||a.stoppedAt!==it){ stop=true; if(ds<a.len/2+4.5&&a.v<0.3){ a.wait+=dt; if(a.wait>1.5 && (!crossBusy(st,it) || a.wait>6)){ a.stoppedAt=it; a.wait=0; } } } }
      else if(it.kind==='cedez'){ if(crossBusy(st,it) && ds<40){ if(a.v<0.3) a.wait+=dt; if(a.wait<6) stop=true; } else if(ds<40) a.wait=0; }
      if(stop && ds-a.len/2<gap){ gap=Math.max(0.1,ds-a.len/2-0.5); vl=0; }
    }
    for(const p of st.peds){ const ds=(p.s-a.s)*a.dir; if(ds<0||ds>50) continue; const pd=p.d; const onMyHalf = a.dir>0 ? (pd>-1 && pd<edgeR(A_)+1.5) : (pd<1 && pd>-edgeR(A_)-1.5);
      if(p.state==='crossing' || p.route || (p.state==='wait' && ds<30)){ if(ds-a.len/2-2<gap){ gap=Math.max(0.1,ds-a.len/2-2.5); vl=0; } } }
    // IDM
    const s0=2.5, Tg=1.4, am=1.6, bm=2.2;
    const dv=a.v-vl; const sstar=s0+Math.max(0,a.v*Tg+a.v*dv/(2*Math.sqrt(am*bm)));
    let acc=am*(1-Math.pow(Math.max(0,a.v)/Math.max(1,vd),4)-Math.pow(sstar/Math.max(0.1,gap),2));
    if(a.freine>0){ a.freine-=dt; acc=-7; } // incident d'entraînement
    acc=clamp(acc,-9,am); a.v=Math.max(0,a.v+acc*dt);
    a.s+=a.v*a.dir*dt;
    // changements de voie sur autoroute
    if(A_>0.5 && a.dir>0){
      if(a.lane==='R' && gap<45 && vl<a.v*0.92 && !laneBusy(st,a,'L')){ a.lane='L'; }
      else if(a.lane==='L' && !laneBusy(st,a,'R',60)) { a.lane='R'; }
    }
    if(A_<0.5) a.lane='R';
    const td=a.deux?SCENES.vise(st,a):a.dir*(a.lane==='L'?laneLeft(A_):laneRight(A_));
    { const la=(a.type==='moto'?1.9:1.2)*Math.min(1,a.deux?a.v/1.5:1); a.d+=clamp(td-a.d,-la*dt,la*dt); }
    // pose
    const p=pose(T,a.s); const w=wpos(T,a.s,a.d,0);
    a.mesh.position.set(w[0],w[1],w[2]); a.mesh.rotation.set(0,p.th+(a.dir<0?Math.PI:0),0);
  }
  // nettoyage
  st.ai=st.ai.filter(a=>{ const keep=(a.s>c.s-200 && a.s<c.s+800 && a.s>1 && a.s<T.N-3)&&!(T.reseau&&((a.dir<0&&T.SENS[idx(T,a.s)])||a.s>T.reseau.ns-6)); if(!keep) a.mesh.visible=false; return keep; });
}
function laneBusy(st,a,lane,ahead){ ahead=ahead||30; return st.ai.some(b=>b!==a&&b.dir===a.dir&&b.lane===lane&&b.s>a.s-25&&b.s<a.s+ahead) || (st.car.s>a.s-20&&st.car.s<a.s+ahead && ((lane==='L')===(st.car.d<laneRight(st.T.A[idx(st.T,a.s)])-1.75))); }
function crossBusy(st,it){ return it.crossers.some(x=>x.prio && Math.abs(x.p)<30 && x.v>0.5); }

function updateCrossers(st,dt){
  const T=st.T, c=st.car;
  for(const it of T.inters){
    const dist=it.s-c.s;
    const active = dist>-40 && dist<200;
    if(!active){ if(it.crossers.length){ it.crossers.forEach(x=>x.mesh.visible=false); it.crossers=[]; } continue; }
    const e=edgeR(T.A[idx(T,it.s)]);
    for(const sd of T.reseau||it.scene==='accident'||it.ferme?[]:it.sides){ // monde réel : pas encore de voiture sur les rues transversales
      // sd=+1 : la route transversale part à droite ; les véhicules venant de la droite y circulent
      it.spawnT[sd]=(it.spawnT[sd]||st.rnd()*3)-dt;
      const rate = it.kind==='ab2'?0.12 : it.env===ENV.VILLE?0.22:0.12;
      if(it.spawnT[sd]<=0){ it.spawnT[sd]=1/rate*(0.5+st.rnd());
        if(it.crossers.filter(x=>x.from===sd).length<2){
          const from=sd; // vient de ce côté et traverse vers l'autre
          const prio = it.kind==='stop'||it.kind==='cedez' ? true : it.kind==='pd' ? from>0 : it.kind==='feu' ? null : false;
          const v=(it.env===ENV.VILLE?9:13)*(0.85+st.rnd()*0.3);
          it.crossers.push({from,p:from*85,v,vd:v,prio,mesh:getCar(st,'car'),waited:0});
        }
      }
    }
    for(const x of it.crossers){
      const dir=-x.from; // dp/dt signe
      const lineP = x.from*(e+2.2); // ligne d'arrêt de la transversale
      const before = (x.p-lineP)*x.from>0; // pas encore franchi
      let mustStop=false;
      if(it.kind==='feu'){ const L=crossLight(it,st.t); x.prio = L==='G'; if(before && (L==='Rd'||L==='Y')) mustStop=true; }
      else if(!x.prio){ // doit céder : attend que notre axe soit libre
        const playerNear = (it.s-c.s)<45 && (it.s-c.s)>-5 && c.v>1;
        const aiNear = st.ai.some(a=>{ const ds=(it.s-a.s)*a.dir; return ds>-5&&ds<35&&a.v>1; });
        if(before && (playerNear||aiNear)) mustStop=true;
      } else { // prioritaire : s'arrête quand même si quelqu'un est déjà engagé dans le carrefour
        const inBox = Math.abs(c.s-it.s)<5.5 && Math.abs(c.d)<e+1;
        if(before && inBox && Math.abs(x.p-lineP)<14) mustStop=true;
      }
      // éviter de se rattraper
      let gap=1e9; for(const y of it.crossers){ if(y===x||y.from!==x.from) continue; const ds=(y.p-x.p)*dir; if(ds>0&&ds<gap) gap=ds-4.6; }
      let target=x.vd; if(mustStop){ const ds=(x.p-lineP)*x.from; target = ds<1?0:Math.min(x.vd,Math.sqrt(2*3*Math.max(0,ds-1))); }
      if(gap<12) target=Math.min(target,Math.max(0,(gap-3)*0.8));
      x.v+=clamp(target-x.v,-7*dt,2.5*dt); x.v=Math.max(0,x.v);
      x.p+=dir*x.v*dt;
      const p=pose(T,it.s); const q=x.from>0?1.75:-1.75; const fx=Math.sin(p.th),fz=Math.cos(p.th),rx=-Math.cos(p.th),rz=Math.sin(p.th);
      x.mesh.position.set(p.x+fx*q+rx*x.p, p.y+(T.reel?reelH(T,it.s,x.p):0), p.z+fz*q+rz*x.p); x.mesh.rotation.set(0,p.th+(x.from>0?Math.PI/2:-Math.PI/2),0);
    }
    it.crossers=it.crossers.filter(x=>{ const k=Math.abs(x.p)<90; if(!k) x.mesh.visible=false; return k; });
  }
}
function updatePeds(st,dt){
  const T=st.T,c=st.car;
  for(const cw of T.cws){
    const dist=cw.s-c.s;
    if(dist>62 && dist<110 && !cw.spawned){ cw.spawned=true; const env=T.EN[idx(T,cw.s)]; const pr=env===ENV.VILLE?0.5:0.35;
      if(st.rnd()<pr){ const e=edgeR(T.A[idx(T,cw.s)]); const from=st.rnd()<0.6?1:-1; st.peds.push({cw,s:cw.s+(st.rnd()-0.5)*1.5,d:from*(e+1.4),from,to:-from*(e+1.4),state:'wait',t:0.8+st.rnd()*1.4,v:1.2+st.rnd()*0.4,mesh:getPed(st)}); } }
  }
  for(const p of st.peds){
    if(p.chute) continue;
    if(p.scn){ SCENETTES.marcher(st,p,dt); continue; }
    if(p.state==='wait'){ p.t-=dt; const carClose = st.ai.some(a=>{const ds=(p.s-a.s)*a.dir; return ds>0&&ds<12&&a.v>3;}) || ((p.s-c.s)>0 && (p.s-c.s)<9 && c.v>3); if(p.t<=0 && !carClose) p.state='crossing'; }
    else if(p.state==='crossing'){ p.d+=Math.sign(p.to-p.d)*p.v*dt; if(Math.abs(p.to-p.d)<0.2) p.state='done'; }
    const w=wpos(T,p.s,p.d,T.EN[idx(T,p.s)]===ENV.VILLE&&p.state!=='crossing'?0.15:0); const th=pose(T,p.s).th;
    p.mesh.position.set(w[0],w[1],w[2]); p.mesh.rotation.y=th+(p.to>p.d?-Math.PI/2:Math.PI/2);
    if(p.mesh.userData.h) VIE.anime(p.mesh,p.state==='crossing'?p.v:0); else if(p.state==='crossing') p.mesh.children[2].scale.y=0.82+Math.sin(st.t*10)*0.04;
  }
  st.peds=st.peds.filter(p=>{ const k=!(p.state==='done'&&Math.abs(p.s-c.s)>30&&!p.chute) && p.s>c.s-120; if(!k) p.mesh.visible=false; return k; });
}

/* ---------------- Notation ---------------- */
function fault(st,txt,pts,key,elim){
  if(st.police&&st.police.ordre&&/^(edge|slow|offroad2|pos|leftlane)$/.test(key||'')) return; // la police a demandé de s'arrêter à droite
  if(!(st.lastFault&&st.lastFault[key]&&st.t-st.lastFault[key]<6)) INFRACTIONS.deFaute(st,key);
  if(st.opts.fantaisie){ // aucune notation ; un choc ou une sortie de route termine l'essai
    if((key==='crash'||/^Sortie de route/.test(txt))&&!st.choc){ st.choc={v:Math.round(st.vAvant*3.6),t:key==='crash'?'Collision avec un véhicule':'Sortie de route'}; st.car.v*=.2; toast(st,st.choc.t+' à '+st.choc.v+' km/h','bad'); setTimeout(()=>{ if(R===st&&!st.ended) endRun(st,'choc'); },1600); } return; }
  const now=st.t; st.lastFault=st.lastFault||{};
  if(key && st.lastFault[key] && now-st.lastFault[key]<6) return;
  if(key) st.lastFault[key]=now;
  st.faults.push({t:now,txt,pts:elim?'Éliminatoire':pts,elim:!!elim,s:st.car.s});
  if(!elim) st.ded+=pts;
  if(st.mode==='exam') toast(st, elim?'⚠ '+txt:'✎ L’examinateur prend une note…', elim?'bad':'note');
  else toast(st,txt,elim?'bad':'warn');
  if(elim && !st.elim){ st.elim=txt; if(st.mode==='exam'){ setTimeout(()=>{ if(R===st && !st.ended) endRun(st,'elim'); },2200); } }
}
function toast(st,txt,kind){ if(st.ui) st.ui.toast(txt,kind||'info'); }

function rules(st,dt){
  const T=st.T,c=st.car,tr=st.track; const i=idx(T,c.s); const env=T.EN[i]; const a=T.A[i];
  const rain=st.weather==='pluie';
  let lim=T.LIM[i]; if(rain){ if(lim===130) lim=110; else if(lim===110) lim=100; else if(lim===90) lim=80; }
  st.limit=lim;
  const v=kmh(c.v);
  // vitesse
  const over=v-lim;
  if(over>3){ if(!tr.exc){ tr.exc={t:0,max:over}; } tr.exc.t+=dt; tr.exc.max=Math.max(tr.exc.max,over);
    if(tr.exc.max>20 && tr.exc.t>1.2 && !tr.exc.big){ tr.exc.big=true; if(st.mode==='exam') fault(st,'Excès de vitesse important (+'+Math.round(over)+' km/h)',0,'excbig',true); } }
  else if(tr.exc){ const e=tr.exc; tr.exc=null; if(e.t>2 && !e.big){ if(e.max<10) fault(st,'Léger dépassement de la vitesse autorisée ('+lim+' km/h)',0.5,'exc'); else fault(st,'Dépassement de la vitesse autorisée de '+Math.round(e.max)+' km/h',1,'exc'); } else if(e.big && st.mode!=='exam') fault(st,'Grand excès de vitesse (+'+Math.round(e.max)+' km/h)',2,'excbig2'); }
  // radars
  for(const r of T.radars){ if(tr.radarsDone.has(r)) continue; if(c.s>=r.s){ tr.radarsDone.add(r); const tol = v<=100?5:v*0.05; const ve=v-tol; if(ve>lim){ flash(st); const ex=ve-lim; let amende= ex<20 ? (lim>50?68:135) : 135; let pts= ex<5?0: ex<20?1: ex<30?2: ex<40?3: ex<50?4:6; if(ex>=50) amende=300; if(st._iw&&st._iw.x){ st._iw.x.etat='flashée'; st._iw.x.police=false; } st.fines.push({type:'Excès de vitesse',vitesse:Math.round(v),retenue:Math.round(ve),limite:lim,amende,points:pts}); st.points+=pts; toast(st,'📸 Flashé ! '+Math.round(ve)+' km/h retenus pour '+lim+' : '+amende+' € et '+pts+' point(s)'+(ex>=50?' — c’est un délit':''),'bad'); } } }
  // marquage, trajectoire
  const half=0.88;
  if(a<0.05){
    if(c.d-half<0&&!(T.SENS&&T.SENS[i])){ const sol=T.SOLID[i]; const overtaking=st.ai.some(o=>o.dir>0&&Math.abs(o.s-c.s)<25&&o.d>0);
      if(sol){ tr.solidT+=dt; if(tr.solidT>0.4) fault(st,'Chevauchement ou franchissement d’une ligne continue',2,'solid'); }
      else if(!overtaking){ tr.solidT=0; tr.leftT=(tr.leftT||0)+dt; if(tr.leftT>2.5) fault(st,'Mauvais placement : circulation à gauche de l’axe',1,'pos'); }
      if(c.d<-0.5 && !(c.blinkState==='L') && !tr.passWarn){ tr.passWarn=true; if(!st.track.blinkRecent || st.t-st.track.blinkRecent.L>4) fault(st,'Dépassement sans clignotant',0.5,'blinkpass'); }
    } else { tr.solidT=0; tr.leftT=0; tr.passWarn=false; }
  }
  const ER=edgeR(a);
  if(c.d+half>ER+0.25 && c.d+half<ER+bau(a)+0.3){ tr.offroadT+=dt; if(tr.offroadT>1.2){ fault(st, a>0.5?'Circulation sur la bande d’arrêt d’urgence':'Trajectoire : roues sur l’accotement',a>0.5?2:0.5,'edge'); } } else tr.offroadT=0;
  if(c.d-half>ER+bau(a)+0.5 || c.d+half<-ER-bau(a)-0.5 || (a>0.5 && c.d-half<med(a)-0.2)){ if(Math.abs(c.v)>4) fault(st,'Sortie de route / perte de contrôle',st.mode==='exam'?0:2,'offroad',st.mode==='exam'); else fault(st,'Sortie de la chaussée',1,'offroad2'); }
  // autoroute : voies, clignotant, dépassement par la droite
  if(a>0.5){
    const laneIdx = c.d < med(a)+3.5 ? 'L' : 'R';
    if(tr.lastLaneIdx && laneIdx!==tr.lastLaneIdx){ const need=laneIdx==='L'?'L':'R'; const okBlink = c.blinkState===need || st.t-tr.blinkRecent[need]<3; if(!okBlink) fault(st,'Changement de voie sans clignotant',1,'lane'); if(c.blinkState===need) { c.blinkState=null; updateCtl(st); } }
    tr.lastLaneIdx=laneIdx;
    if(laneIdx==='L'){ const freeRight=!st.ai.some(o=>o.dir>0&&o.lane==='R'&&o.s>c.s-10&&o.s<c.s+160); if(freeRight) tr.leftLaneT+=dt; else tr.leftLaneT=0; if(tr.leftLaneT>18){ fault(st,'Circulation prolongée sur la voie de gauche sans nécessité',0.5,'leftlane'); tr.leftLaneT=0; } } else tr.leftLaneT=0;
    for(const o of st.ai){ if(o.dir>0 && o.lane==='L' && laneIdx==='R'){ const rel=o.s-c.s; if(o._rel!==undefined && o._rel>0 && rel<=0 && c.v>o.v+1) fault(st,'Dépassement par la droite',1.5,'rightpass'); o._rel=rel; } else o._rel=o.s-c.s; }
    if(v<60 && v>5 && !st.ai.some(o=>o.dir>0&&o.s>c.s&&o.s-c.s<60&&Math.abs(o.d-c.d)<2)){ tr.slowT+=dt; if(tr.slowT>8){ fault(st,'Allure trop lente sur autoroute',0.5,'slow'); tr.slowT=0; } } else tr.slowT=0;
  } else { tr.lastLaneIdx=null; }
  // distance de sécurité
  if(v>45){ let gap=1e9; for(const o of st.ai){ if(o.dir>0&&Math.abs(o.d-c.d)<1.8){ const g=o.s-c.s-(o.len+4.5)/2; if(g>0&&g<gap) gap=g; } } if(gap<c.v*1.2){ tr.distT+=dt; if(tr.distT>3) fault(st,'Distance de sécurité insuffisante (moins de 2 s)',1,'dist'); } else tr.distT=0; }
  // feux la nuit
  if(st.night && !c.lights && c.v>1){ tr.lightsOffT+=dt; if(tr.lightsOffT>4) fault(st,'Circulation de nuit sans les feux de croisement',1,'lights'); } else tr.lightsOffT=0;
  // intersections
  for(const it of T.inters){
    const line=it.s-8.5, ds=line-c.s;
    if(ds<40 && ds>-2){
      if(c.v<0.25 && ds<12 && ds>-1.5) tr.stopOk[it.s]=true;
    }
    if(!tr.interDone.has(it) && c.s>=line){
      tr.interDone.add(it);
      if(c.d<0 || c.v<0) continue;
      if(it.kind==='feu'){ const L=lightState(it,st.t); if(L==='Rd'){ if(!it.agent) fault(st,'Franchissement d’un feu rouge',0,'red',true); } else if(L==='Y'){ const x=((st.t+it.off)%30+30)%30; if(x-12>1.3) fault(st,'Franchissement du feu jaune alors que l’arrêt était possible',1,'yellow'); } }
      if(it.kind==='stop' && !tr.stopOk[it.s]) fault(st,'Non-respect de l’arrêt au panneau STOP',0,'stop',true);
      if(it.kind==='cedez' && v>35) fault(st,'Vitesse excessive à l’approche d’un cédez-le-passage',1,'cedezv');
      if(it.kind==='pd' && v>(it.env===ENV.VILLE?32:55)) fault(st,'Approche trop rapide d’une intersection à priorité à droite',0.5,'pdv');
      // refus de priorité
      const e=edgeR(T.A[idx(T,it.s)]);
      for(const x of it.crossers){ if(!x.prio) continue; const lineP=x.from*(e+2.2); const before=(x.p-lineP)*x.from>-6; if(!before) continue; const distToBox=Math.max(0,Math.abs(x.p)-e); const tt=x.v>0.3?distToBox/x.v:99; const passT=(17)/Math.max(1,c.v); if(Math.abs(x.p)<e+1 || tt<passT*0.9){ fault(st,'Refus de priorité à un véhicule '+(it.kind==='pd'?'venant de droite':'prioritaire'),0,'prio',true); break; } }
    }
  }
  // piétons
  for(const p of st.peds){
    const ds=p.s-(c.s+2.2);
    if(p._prev!==undefined && p._prev>0 && ds<=0){ // l'avant franchit le passage
      if(p.state==='crossing' || (p.state==='wait' && p.t<0.4) || p.passe) fault(st,'Refus de priorité à un piéton engagé ou manifestant l’intention de traverser',0,'ped',true);
    }
    p._prev=ds;
    // le contact lui-même est calculé par CHOCS
  }
  // ralentisseurs
  for(const h of T.humps){ if(!tr.humpsDone.has(h) && c.s>=h.s){ tr.humpsDone.add(h); if(v>32){ c.bump=1; st.harsh+=2; fault(st,'Passage trop rapide sur un ralentisseur',0.5,'hump'); } else c.bump=0.3; } }
  // confort (accélérations brusques)
  const acc=c.lastA; if(Math.abs(acc)>3.6){ st.harshT=(st.harshT||0)+dt; if(st.harshT>0.35){ st.harsh++; st.harshT=-1.5; if(acc<0) fault(st,'Freinage brusque (confort du client)',0.5,'harshb'); else fault(st,'Accélération brusque (confort du client)',0.5,'harsha'); } } else if(st.harshT>0) st.harshT=0;
  // panneaux rencontrés
  while(tr.nextSign<T.signs.length && T.signs[tr.nextSign].s<c.s){ const sg=T.signs[tr.nextSign]; tr.nextSign++; st.signsSeen.add(sg.idx); if(st.opts.signHints){ const S=window.SIGNS.list[sg.idx]; st.lastSign={img:sg.townName?signMat(st,sg).map.image:null,idx:sg.idx,t:st.t,name:S.name,code:S.code,meaning:S.meaning}; } }
}
function flash(st){ const f=st.ctl.flash; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

/* ---------------- Physique du véhicule ---------------- */
/* Charge [ESTIMÉ] : 75 kg par passager, 18 kg par valise au coffre. Elle ralentit les accélérations et pèse dans les côtes. */
function charge(st){ return 75*(Object.keys(VIE.equipage(st)).length-1)+18*((st.acc&&st.acc.val||[]).filter(v=>v.ou==='coffre').length); }
function physics(st,dt){
  const c=st.car,T=st.T,k=st.keys,tc=st.touch;
  if(c.lib) CHOCS.moi(st,dt);
  const libre=!!c.lib; let thr = (k['arrowup']||k['z']||tc.gas)?1:0, brk=(k['arrowdown']||k['s']||tc.brake)?1:0;
  [thr,brk]=COMMANDES.pedales(st,thr,brk); thr=EQUIP.avant(st,dt,thr); thr=AIDES.gaz(st,dt,thr,brk); if(c.hs){ if(thr&&!c._hs){ c._hs=1; toast(st,'La voiture ne peut plus rouler','warn'); } thr=0; } if(c.urgence){ thr=0; brk=1; }
  // progressivité clavier
  thr=MODES.gaz(st,thr,dt); c.throttle=lerp(c.throttle,thr,clamp(dt*(thr>c.throttle?MODES.reponse(st):6),0,1)); c.brake=lerp(c.brake,brk,clamp(dt*(brk>c.brake?3:8),0,1));
  let sIn=0; if(k['arrowleft']||k['q']) sIn-=1; if(k['arrowright']||k['d']&&!k['shift']) sIn+=1;
  const tl=st.tilt; const tiltLive=tl.on && performance.now()-tl.lastEvt<600;
  if(tc.steerId!==null) c.steerIn=tc.steer; else if(tiltLive){ let x=tl.raw*tl.inv; x=Math.abs(x)<1.2?0:x-Math.sign(x)*1.2; c.steerIn=clamp(curve(clamp(x/tl.sens,-1,1)),-1,1); } else if(sIn!==0) c.steerIn=clamp(c.steerIn+sIn*dt*(1.4/(1+Math.abs(c.v)/18)),-1,1); else c.steerIn=c.steerIn*(1-clamp(dt*(tc.steer?2.5:3.5),0,1));
  if(tc.steerId===null) tc.steer*=1-clamp(dt*3,0,1);
  c.steer=lerp(c.steer,c.steerIn,clamp(dt*8,0,1));
  if(libre){ c.engineOn=false; c.regime=0; if(c.bump>0) c.bump=Math.max(0,c.bump-dt*2.5); return; }
  const i=idx(T,c.s); const sl=T.SL[i], kk=T.K[i];
  const Vo=st.voiture,hyb=Vo.type==='hybride',Fo=hyb?null:VOITURES.forces(Vo,c,c.v,st.weather==='pluie'); const m=Vo.m+charge(st), g=9.81, v=c.v;
  const Pmax=90000; let Fd=0;
  const dirSign=c.gear==='R'?-1:1;
  if(c.gear!=='P'&&c.gear!=='N'){ Fd = (hyb?c.throttle*Math.min(4900, Pmax/Math.max(Math.abs(v),3)):Fo.Fd)*dirSign; if(c.gear==='R') Fd=Math.max(Fd,-3000)*(Math.abs(v)>5.5?0:1); }
  const drag=hyb?0.5*1.2*0.24*2.2*v*Math.abs(v):Fo.drag, roll=0.011*m*g*Math.sign(v);
  let Fb = (hyb?c.brake*AIDES.FREIN_HYBRIDE(st.weather==='pluie'):Fo.Fb)*Math.sign(v||1)*m/Vo.m; // freinage limité par l'adhérence : proportionnel au poids, donc même distance chargé ou à vide
  PALETTES.temps(st); MANUELLE.temps(st,dt); MANUELLE.carbu(st,dt); if(Fo) Fd*=PALETTES.part(st)*MANUELLE.part(st)*MANUELLE.partCarb(st); const Fp=c.retenue=PALETTES.frein(st,m),kB=VOITURES.batterie(Vo),pB=Vo.poste&&Vo.poste.bat?150:35; Fb+=Fp; // retenue au lever de pied : position B, palettes, rapport tenu
  const Fg=m*g*sl;
  let F=Fd-drag-(Math.abs(v)>0.05?roll:0)-Fg;
  let acc=F/m;
  if(Math.abs(v)<0.3 && c.brake>0.1){ c.v=0; acc=0; }
  else { const ab=Fb/m; if(Math.abs(v)<=ab*dt && Math.abs(Fd)<Math.abs(Fb)){ c.v=0; acc=0; } else c.v+=(acc-ab)*dt; acc-=ab; }
  // pas de recul en D à l'arrêt (frein de maintien hybride)
  const pente=MANUELLE.roule(st); if(!pente && c.gear!=='R' && c.gear!=='N' && c.v<0 && c.throttle<0.05) c.v=0; // au point mort, la voiture recule dans une côte si rien ne la retient
  if(!pente && c.gear!=='R' && c.gear!=='N' && c.v<-0.3) c.v=-0.3;
  if(c.gear==='R' && c.v>0.2 && c.throttle>0) c.v=0.2;
  // hors piste : freinage par l'herbe
  const ER=edgeR(T.A[i])+bau(T.A[i]);
  if(c.d>ER+0.8 || c.d<-ER-0.8){ c.v*=1-clamp(dt*0.9,0,0.3); }
  c.v=clamp(c.v,-5.5,Vo.vmax);
  c.lastA=lerp(c.lastA,acc,clamp(dt*6,0,1));
  // direction
  const L=Vo.dim?Vo.dim.emp:2.70, dmax=0.58/(1+Math.pow(Math.abs(c.v)/9,1.25));
  const delta=c.steer*dmax;
  let yaw = -c.v*Math.tan(delta)/L; // positif = gauche
  const ymax=(hyb?7.5:Fo.lat)/Math.max(Math.abs(c.v),1); yaw=clamp(yaw,-ymax,ymax); c.lat=Math.abs(yaw*c.v);
  const ds=c.v*Math.cos(c.psi)*dt;
  c.psi += (yaw - kk*ds/dt)*dt;
  { const pm=Math.max(1.2,Math.abs(c._psi||0)); c.psi=clamp(c.psi,-pm,pm); c._psi=c.psi; } // après un tête-à-queue, la voiture repart dans le sens où elle est
  c.d += -c.v*Math.sin(c.psi)*dt;
  c.s += ds; if(c.s<1){ c.s=1; c.v=Math.max(0,c.v); }
  c.dist+=Math.abs(ds); { const b=Math.abs(c.d)+.8>edgeR(T.A[i]); if(T.EN[i]===ENV.VILLE&&b!==c._bord){ if(c._bord!=null&&Math.abs(v)>1.5) c.bump=Math.min(1,Math.abs(v)/9); c._bord=b; } } // bordure de 15 cm
  // hybride
  const Pwheel=Fd*c.v; // W
  const Pkw=Pwheel/1000;
  const evOK = c.soc>0.22 && (COMMANDES.branchable(st)?Math.abs(c.v)<36&&Pkw<80:Math.abs(c.v)<14&&Pkw<16); // hybride rechargeable : tout électrique jusqu'à 130 km/h et 80 kW [ESTIMÉ]
  let engine=false, fuelRate=0;
  if(Vo.type==='electrique') c.soc-=(Pkw>0?Pkw/.9:-Math.min(pB,(c.brake*Fo.Fb*.4+Fp)*Math.abs(c.v)/1000)*.7)/3600/kB*dt;
  else if(Vo.type==='thermique'){ engine=true; const q=Vo.en==='d'?215/835:c.carb==='g'?250/540:250/745; fuelRate=Math.max(0,Pkw)*q/3600+.0004; /* g/kWh ÷ g/L [ESTIMÉ] */ }
  else if(Pkw>0){ if(evOK){ c.soc-=Pkw/0.85/3600/kB*dt; } else { engine=true; const pe=Pkw+(c.soc<0.45?6:0); fuelRate=pe*235/3600/745; c.soc+= (c.soc<0.45?6:0)/3600/kB*dt*0.9; } }
  else { const regen = c.brake>0.05||c.throttle<0.02 ? Math.min(30, (c.brake*9800*0.55+Math.max(300,Fp))*Math.abs(c.v)/1000) : 0; c.soc+=regen*0.7/3600/kB*dt; if(Math.abs(c.v)<0.2 && c.soc<0.35){ engine=true; fuelRate=0.00012; c.soc+=4/3600/kB*dt; } }
  c.soc=clamp(c.soc,0.15,0.82);
  if(st.eq.contact<2){ engine=false; fuelRate=0; } c.regime=engine?900+Math.abs(Pkw)*40+Math.abs(c.v)*25:0;
  if(Vo.type==='thermique'&&engine){ const b=VOITURES.boite(Vo,c.v,c.throttle,c.gear==='S'&&!!(Vo.poste||{}).sport||MODES.sport(st)); c.regime=b.regime; c.rapport=b.rapport; }
  if(MANUELLE.oui(st)){ c.regime=c.tours||0; c.rapport=c.plage||0; } else if(c.plage!=null&&Vo.poste.pal==='rapports'){ c.rapport=c.plage; if(engine) c.regime=Math.max(900,Vo.rouge*Math.abs(c.v)*3.6/Vo.rap[c.plage-1]); } else if(c.plage!=null&&engine) c.regime+=(6-c.plage)*350;
  c.engineOn=engine; c.fuelL+=fuelRate*dt; if(c.carb==='g') c.gplL=(c.gplL||0)+fuelRate*dt; if(!engine && Math.abs(c.v)>0.5) c.evDist+=Math.abs(ds);
  c.ePower = Pkw>0 ? Pkw : -Math.min(30,(c.brake*9800*0.55+Fp)*Math.abs(c.v)/1000);
  if(Vo.type==='electrique') c.kWh=Math.max(0,(c.kWh||0)+(Pkw>0?Pkw/.9:-Math.min(pB,(c.brake*Fo.Fb*.4+Fp)*Math.abs(c.v)/1000)*.7)/3600*dt);
  if(!hyb) c.ePower=Pkw>0?Pkw:Vo.type!=='thermique'?-Math.min(pB,(c.brake*Fo.Fb+Fp)*Math.abs(c.v)/1000):0; if(st.opts.fantaisie) VOITURES.mesurer(st,dt);
  c.odo+=Math.abs(ds)/1000;
  // clignotant auto-annulation
  if((c.blinkState==='L'||c.blinkState==='R') && !st.T.reseau && st.t-c.blinkT0>12){ /* réseau réel : arrêt après le virage (reseau.js), pas à la durée */ c.blinkState=null; updateCtl(st); }
  const bl=Math.floor(st.t*2.6)%2; if(c.blinkState && bl!==st._bl && st.audio) st.audio.tick(); st._bl=bl;
  if(c.blinkState==='L'||c.blinkState==='R') st.track.blinkRecent[c.blinkState]=st.t;
  if(c.bump>0) c.bump=Math.max(0,c.bump-dt*2.5);
}

/* ---------------- Dialogues client ---------------- */
function dialogs(st){
  if(st.dialog){ if(st.t-st.dialog.t0>(st.dialog.timeout||18)){ answer(st,-1); } return; }
  if(st.prise!=null) return; // personne à bord pendant l'approche
  const frac=st.T.reseau?ITI.part(st):st.car.s/st.endS;
  const nx=st.dialogQ.find(d=>!d.done && frac>=d.at);
  if(nx){ nx.done=true; st.dialog=Object.assign({t0:st.t},nx); renderDialog(st); if(st.audio) st.audio.ding(); }
}
function renderDialog(st){
  const el=st.ctl.dialog, d=st.dialog; st.root.classList.toggle('dit',!!d); if(!d){ el.style.display='none'; return; }
  el.style.display='block'; el.classList.toggle('bas',d.id==='police'||!!d.bas||(d.siege!=null&&Math.abs(st.vue.y)>1.2)); el.setAttribute('aria-label',d.id==='police'?'Échange avec l’agent':d.id==='chauffeur'?'Ce que vous dites':'Échange avec le client'); // le visage de l'agent reste visible
  el.innerHTML=`<div class="dq"><b>${d.who||'Client'} :</b> ${d.text}</div>`+(d.ordre||d.choices.map((ch,i)=>i)).map(i=>`<button data-i="${i}">${d.choices[i].t}</button>`).join(''); // l'ordre affiché peut être mélangé, le numéro reste celui du catalogue
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>answer(st,+b.dataset.i)); if(st.croix) st.croix(el,()=>answer(st,-1),'Fermer sans répondre');
}
function answer(st,i){
  const d=st.dialog; if(!d) return; if(d.fin){ st.dialog=null; renderDialog(st); d.fin(i); return; }
  const ch=i>=0?d.choices[i]:null;
  st.dialogLog.push({id:d.id,text:d.text,choice:ch?ch.t:'(pas de réponse)',pts:ch?ch.pts:0,max:Math.max(...d.choices.map(c=>c.pts)),fb:ch?ch.fb:'Vous n’avez pas répondu au client.'});
  if(ch && ch.fb) toast(st,(ch.pts>0?'👍 ':'👎 ')+ch.fb,ch.pts>0?'info':'warn');
  if(ch && ch.action==='lightsOn'){ st.car.lights=true; }
  st.dialog=null; renderDialog(st);
}

/* ---------------- Boucle ---------------- */
function step(st,dt){
  // près d'un obstacle ou pendant un choc, le temps avance par centièmes de seconde : même résultat sur un téléphone lent
  if(dt>.012&&CHOCS.proche(st,dt)){ const n=Math.ceil(dt/.01); for(let i=0;i<n&&!st.ended;i++) pas1(st,dt/n); } else pas1(st,dt);
}
const T_=st=>st.T.reseau;
function pas1(st,dt){
  st.t+=dt; st.vAvant=Math.abs(st.car.v);
  physics(st,dt);
  spawnTraffic(st,dt); updateAI(st,dt); updateCrossers(st,dt); updatePeds(st,dt); if(window.VIE) { VIE.passants(st,dt,st.api); SCENES.maj(st,dt); } MONTEE.maj(st,dt); HALTES.maj(st,dt); GESTES.maj(st,dt); ENFANTS.maj(st,dt); ACCOMPAGNER.maj(st,dt); APRES.maj(st,dt); RADIO.maj(st,dt); ACCESSOIRES.maj(st,dt); CHOCS.maj(st,dt); INFRACTIONS.maj(st,dt); POLICE.maj(st,dt);
  if(st.mode!=='free' || st.opts.rulesInFree!==false) rules(st,dt);
  dialogs(st); if(T_(st)) RESEAU.maj(st,dt);
  if(st.audio) st.audio.update(st.car);
  // arrivée
  const c=st.car;
  if(st.T.fin&&c.s>st.T.fin&&!st.horsZone){ st.horsZone=true; toast(st,'Fin de la zone documentée. La route continue dans un décor inventé, moins détaillé.','warn'); } else if(st.horsZone&&c.s<st.T.fin-20) st.horsZone=false;
  if(c.s>=st.endS-60 && !st.arrivalZone){ st.arrivalZone=true; toast(st,st.mode==='free'?'Fin du parcours : arrêtez-vous à droite':'📍 Point de dépose : arrêtez-vous sur la droite','info'); }
  if(st.arrivalZone && Math.abs(c.v)<0.3 && (st.T.reseau?Math.abs(c.s-st.endS)<25:c.s>st.endS-70)){ st.arrT=(st.arrT||0)+dt; if(st.arrT>1.2&&!ECHANGES.arrive(st)&&!APRES.payer(st)&&!MONTEE.descendre(st,()=>endRun(st,'arrive'))) endRun(st,'arrive'); } else st.arrT=0;
  if(!st.T.reseau&&c.s>=st.endS+40){ fault(st,'Point de dépose dépassé',1,'overshoot'); endRun(st,'arrive'); }
  if(st.opts.maxTime && st.t>st.opts.maxTime) endRun(st,'time');
}
function endRun(st,reason){
  if(st.ended) return; st.ended=true;
  const c=st.car;
  const res={reason,elim:st.elim,faults:st.faults.slice(),ded:st.ded,conduite:Math.max(0,10-st.ded),harsh:st.harsh,dist:c.dist,time:st.t,fuelL:c.fuelL,gplL:MANUELLE.gpl(st)?c.gplL||0:null,kWh:c.kWh||0,voiture:st.voiture.id,evPct:c.dist>0?c.evDist/c.dist:0,
    l100:c.dist>200?c.fuelL/(c.dist/100000):0,fines:st.fines,points:st.points,infr:st.infr||[],dialogs:st.dialogLog,signsSeen:[...st.signsSeen],arrived:reason==='arrive',soc:c.soc,odo:c.odo,prix:st.opts.prix,arrivee:st.opts.arrivee,modif:st.modif||null,fdc:APRES.resultat(st),attente:st.attenteS||0}; if(st.T.reseau){ res.point=RESEAU.ici(st); res.distPrise=st.distPrise; }
  Drive.mes=st.mes; Drive.choc=st.choc||null; setTimeout(()=>{ const cb=st.opts.onEnd; if(!R||R===st) Drive.stop(true); /* une autre course a pu commencer entre-temps : elle continue */ cb && cb(res); },reason==='elim'?0:600);
}
Drive.getState=()=>R;

/* ---------------- Rendu ---------------- */
function render(st,dt){
  if(st.monde) st.monde.maj(dt);
  updateChunks(st);
  if(st.lightRefs) st.lightRefs.forEach(l=>{ const L=l.it.eteint?'':lightState(l.it,st.t); l.lens.forEach(x=>{ x.m.material = x.col===L ? (L==='Rd'?st.mats.red:L==='Y'?st.mats.yel:st.mats.grn) : st.mats.lensOff; }); });
  if(st.eauMer){ const z=st.T.zones.find(z=>z.cote); st.eauMer.position.set(st.cam.position.x,st.T.Y[Math.floor(z.s0)+5]-3.75,st.cam.position.z); }
  if(window.VIE&&VIE.pret) VIE.poser(st,st.paused?0:dt); CHOCS.personnes(st); NATURE.maj(st,dt); window.HABITACLE.rendu(st,dt,wpos);
}

/* Route seule, sans la conduire : aperçu d'une demande de course */
Drive.lieu=id=>buildReel(LIEUX_REELS[id]);
Drive.route=(zones,graine,o)=>buildTrack(zones,graine,o||{});
window.Drive=Drive; window.DRIVE_ENV=ENV;
})();
