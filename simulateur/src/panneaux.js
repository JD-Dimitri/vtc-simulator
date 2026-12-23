/* ============================================================
   Bibliothèque de panneaux de signalisation français (dessinés en canvas)
   ============================================================ */
(function(){
const RED='#d2232a', BLUE='#1f5fae', YEL='#f6c400', BLK='#111', WHT='#fff', GRN='#1f8a3c';

function tri(c,bg){ // triangle pointe en haut
  c.save(); c.lineJoin='round';
  c.beginPath(); c.moveTo(128,14); c.lineTo(244,222); c.lineTo(12,222); c.closePath();
  c.fillStyle=RED; c.fill();
  c.beginPath(); c.moveTo(128,52); c.lineTo(212,204); c.lineTo(44,204); c.closePath();
  c.fillStyle=bg||WHT; c.fill(); c.restore();
}
function triInv(c){
  c.beginPath(); c.moveTo(12,30); c.lineTo(244,30); c.lineTo(128,238); c.closePath(); c.fillStyle=RED; c.fill();
  c.beginPath(); c.moveTo(48,48); c.lineTo(208,48); c.lineTo(128,200); c.closePath(); c.fillStyle=WHT; c.fill();
}
function circ(c,ring,fill,ringW){
  c.beginPath(); c.arc(128,128,120,0,7); c.fillStyle=ring; c.fill();
  c.beginPath(); c.arc(128,128,120-(ringW||22),0,7); c.fillStyle=fill; c.fill();
}
function circR(c){ circ(c,RED,WHT,24); }
function circB(c){ circ(c,WHT,BLUE,8); }
function sq(c,col,border){ c.fillStyle=border||WHT; rr(c,8,8,240,240,22); c.fill(); c.fillStyle=col; rr(c,18,18,220,220,14); c.fill(); }
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function bar(c,col){ c.save(); c.strokeStyle=col||RED; c.lineWidth=22; c.beginPath(); c.moveTo(48,48); c.lineTo(208,208); c.stroke(); c.restore(); }
function endBars(c){ c.save(); c.beginPath(); c.arc(128,128,100,0,7); c.clip(); c.strokeStyle='#222'; c.lineWidth=7; for(let i=-4;i<=4;i++){ c.beginPath(); c.moveTo(60+i*14,220+i*0); c.lineTo(220+i*14-0,40); c.stroke(); } c.restore(); }
function txt(c,s,x,y,size,col,font){ c.fillStyle=col||BLK; c.font=(font||'bold ')+size+'px Arial, Helvetica, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(s,x,y); }
function poly(c,pts,col){ c.beginPath(); c.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]); c.closePath(); c.fillStyle=col||BLK; c.fill(); }
function line(c,pts,w,col){ c.save(); c.lineCap='round'; c.lineJoin='round'; c.strokeStyle=col||BLK; c.lineWidth=w; c.beginPath(); c.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]); c.stroke(); c.restore(); }
function arrowUp(c,x,y,h,w,col){ // flèche verticale vers le haut, pointe en (x,y)
  col=col||BLK; poly(c,[x,y, x+w,y+w*1.1, x+w*0.38,y+w*1.1, x+w*0.38,y+h, x-w*0.38,y+h, x-w*0.38,y+w*1.1, x-w,y+w*1.1],col);
}
function car(c,x,y,s,col){ // silhouette voiture vue de côté
  c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=col||BLK;
  c.beginPath(); c.moveTo(-40,10); c.lineTo(-40,-4); c.lineTo(-28,-8); c.lineTo(-16,-22); c.lineTo(16,-22); c.lineTo(28,-8); c.lineTo(40,-4); c.lineTo(40,10); c.closePath(); c.fill();
  c.beginPath(); c.arc(-24,12,8,0,7); c.arc(24,12,8,0,7); c.fill(); c.restore();
}
function carFront(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=col||BLK;
  c.beginPath(); c.moveTo(-30,20); c.lineTo(-30,-4); c.lineTo(-20,-24); c.lineTo(20,-24); c.lineTo(30,-4); c.lineTo(30,20); c.closePath(); c.fill();
  c.fillRect(-30,20,12,10); c.fillRect(18,20,12,10); c.fillStyle=WHT; c.fillRect(-16,-18,32,12); c.restore(); }
function truck(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=col||BLK; c.fillRect(-44,-26,58,34); poly(c,[16,-16,34,-16,44,-2,44,8,16,8],col||BLK); c.beginPath(); c.arc(-30,12,8,0,7); c.arc(30,12,8,0,7); c.fill(); c.restore(); }
function person(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=col||BLK; c.strokeStyle=col||BLK; c.lineCap='round';
  c.beginPath(); c.arc(0,-44,9,0,7); c.fill(); c.lineWidth=11; c.beginPath(); c.moveTo(0,-32); c.lineTo(-3,-4); c.stroke();
  c.lineWidth=8; c.beginPath(); c.moveTo(-3,-4); c.lineTo(-16,24); c.moveTo(-3,-4); c.lineTo(12,22); c.moveTo(0,-28); c.lineTo(-16,-12); c.moveTo(0,-28); c.lineTo(14,-14); c.stroke(); c.restore(); }
function bike(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s,s); c.strokeStyle=col||BLK; c.lineWidth=6; c.beginPath(); c.arc(-26,10,16,0,7); c.stroke(); c.beginPath(); c.arc(26,10,16,0,7); c.stroke();
  c.beginPath(); c.moveTo(-26,10); c.lineTo(-6,-14); c.lineTo(20,-14); c.lineTo(26,10); c.moveTo(-6,-14); c.lineTo(2,10); c.lineTo(20,-14); c.stroke(); c.fillStyle=col||BLK; c.beginPath(); c.arc(-2,-40,8,0,7); c.fill(); c.lineWidth=9; c.beginPath(); c.moveTo(-2,-30); c.lineTo(-8,-14); c.moveTo(-2,-28); c.lineTo(18,-18); c.stroke(); c.restore(); }
function deer(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=BLK; c.strokeStyle=BLK; c.lineCap='round';
  c.beginPath(); c.ellipse(0,0,30,13,-0.2,0,7); c.fill(); c.lineWidth=7; c.beginPath(); c.moveTo(-20,6); c.lineTo(-30,34); c.moveTo(-10,8); c.lineTo(-4,34); c.moveTo(16,4); c.lineTo(26,32); c.moveTo(24,0); c.lineTo(40,26); c.stroke();
  c.lineWidth=9; c.beginPath(); c.moveTo(24,-6); c.lineTo(38,-30); c.stroke(); c.beginPath(); c.ellipse(44,-32,10,6,0.3,0,7); c.fill(); c.lineWidth=4; c.beginPath(); c.moveTo(38,-38); c.lineTo(30,-58); c.lineTo(22,-64); c.moveTo(32,-52); c.lineTo(40,-62); c.moveTo(42,-38); c.lineTo(48,-60); c.lineTo(56,-66); c.stroke(); c.restore(); }
function cow(c,x,y,s){ c.save(); c.translate(x,y); c.scale(s,s); c.fillStyle=BLK; c.fillRect(-34,-16,60,28); c.fillRect(-32,10,9,22); c.fillRect(-16,10,9,22); c.fillRect(6,10,9,22); c.fillRect(18,10,8,22); c.beginPath(); c.ellipse(34,-14,13,10,0.3,0,7); c.fill(); c.fillRect(-42,-14,8,22); c.restore(); }
function horse(c,x,y,s){ cow(c,x,y+6,s*0.95); person(c,x-2,y-14,s*0.7); }
function rocks(c){ poly(c,[150,70,196,190,104,190],BLK); c.fillStyle=WHT; c.beginPath(); c.moveTo(150,96); c.lineTo(180,182); c.lineTo(150,182); c.closePath(); c.fill();
  c.fillStyle=BLK; [[100,120,10],[84,150,13],[110,160,9],[92,178,12]].forEach(p=>{c.beginPath(); c.arc(p[0],p[1],p[2],0,7); c.fill();}); }
function plane(c){ c.save(); c.translate(128,150); c.fillStyle=BLK; c.fillRect(-6,-48,12,90); poly(c,[-56,0,56,0,6,-18,-6,-18]); poly(c,[-22,40,22,40,4,30,-4,30]); c.restore(); }
function train(c){ c.save(); c.translate(128,166); c.fillStyle=BLK; c.fillRect(-48,-30,64,40); c.fillRect(10,-52,34,62); c.fillRect(-40,-50,12,22); c.fillRect(-56,10,110,8); [-34,-6,28].forEach(x=>{c.beginPath();c.arc(x,24,10,0,7);c.fill();}); c.restore(); }
function tram(c){ c.save(); c.translate(128,160); c.fillStyle=BLK; rr(c,-50,-34,100,56,10); c.fill(); c.fillStyle=WHT; c.fillRect(-40,-24,22,18); c.fillRect(-10,-24,22,18); c.fillRect(20,-24,20,18); c.fillStyle=BLK; c.fillRect(-2,-56,4,22); c.fillRect(-20,-58,40,4); c.restore(); }
function fence(c){ c.save(); c.translate(128,160); c.fillStyle=BLK; c.fillRect(-56,-20,112,12); c.fillRect(-56,8,112,12); for(let i=-48;i<=48;i+=24){c.fillRect(i-4,-34,8,66);} c.fillStyle=WHT; for(let i=-52;i<56;i+=24){c.fillRect(i,-20,10,12); c.fillRect(i+12,8,10,12);} c.restore(); }
function lightTri(c){ c.fillStyle=BLK; rr(c,108,78,40,112,10); c.fill(); [['#e33',98],['#f4b400',134],['#2a2',170]].forEach(([col,y])=>{ c.beginPath(); c.arc(128,y,13,0,7); c.fillStyle=col; c.fill(); }); }

const S=[];
function add(code,name,cat,draw,meaning){ S.push({code,name,cat,draw,meaning:meaning||''}); }

/* ---------- A : Danger ---------- */
add('A1a','Virage à droite','Danger',c=>{tri(c); line(c,[110,196,110,140,118,110,152,88],16);},'Ralentir avant le virage.');
add('A1b','Virage à gauche','Danger',c=>{tri(c); line(c,[146,196,146,140,138,110,104,88],16);});
add('A1c','Succession de virages, le premier à droite','Danger',c=>{tri(c); line(c,[112,198,112,170,148,150,108,120,112,100,142,84],13);});
add('A1d','Succession de virages, le premier à gauche','Danger',c=>{tri(c); line(c,[144,198,144,170,108,150,148,120,144,100,114,84],13);});
add('A2a','Cassis ou dos-d’âne','Danger',c=>{tri(c); c.fillStyle=BLK; c.beginPath(); c.moveTo(60,190); c.lineTo(196,190); c.lineTo(196,182); c.quadraticCurveTo(128,120,60,182); c.closePath(); c.fill();});
add('A2b','Ralentisseur de type dos-d’âne','Danger',c=>{tri(c); c.fillStyle=BLK; c.beginPath(); c.moveTo(64,192); c.lineTo(192,192); c.quadraticCurveTo(128,140,64,192); c.fill(); c.fillRect(60,192,136,6);});
add('A3','Chaussée rétrécie','Danger',c=>{tri(c); line(c,[96,198,96,160,112,140,112,90],10); line(c,[160,198,160,160,144,140,144,90],10);});
add('A3a','Chaussée rétrécie par la droite','Danger',c=>{tri(c); line(c,[100,198,100,90],10); line(c,[160,198,160,160,132,140,132,90],10);});
add('A3b','Chaussée rétrécie par la gauche','Danger',c=>{tri(c); line(c,[156,198,156,90],10); line(c,[96,198,96,160,124,140,124,90],10);});
add('A4','Chaussée particulièrement glissante','Danger',c=>{tri(c); car(c,128,124,0.9); line(c,[84,172,100,150,112,176,128,152,140,178,156,154,170,176],6);});
add('A6','Pont mobile','Danger',c=>{tri(c); c.fillStyle=BLK; c.fillRect(64,170,128,10); poly(c,[70,170,120,170,120,110,112,110]); poly(c,[136,170,186,170,144,110,136,110]); c.fillStyle='#4a8fd6'; c.fillRect(64,184,128,10);});
add('A7','Passage à niveau muni de barrières','Danger',c=>{tri(c); fence(c);},'Passage à niveau avec barrières ou demi-barrières.');
add('A8','Passage à niveau sans barrière','Danger',c=>{tri(c); train(c);});
add('A9','Traversée de voies de tramway','Danger',c=>{tri(c); tram(c);});
add('A13a','Endroit fréquenté par les enfants','Danger',c=>{tri(c); person(c,110,160,1.05); person(c,152,166,0.85);},'Proximité d’école, aire de jeux.');
add('A13b','Passage pour piétons','Danger',c=>{tri(c); person(c,128,158,1.15); c.fillStyle=BLK; for(let i=0;i<5;i++)c.fillRect(72+i*24,188,14,10);});
add('A14','Autres dangers','Danger',c=>{tri(c); c.fillStyle=BLK; c.fillRect(118,88,20,70); c.beginPath(); c.arc(128,180,12,0,7); c.fill();},'La nature du danger est précisée par un panonceau.');
add('A15a1','Passage d’animaux domestiques','Danger',c=>{tri(c); cow(c,124,160,1.1);});
add('A15b','Passage d’animaux sauvages','Danger',c=>{tri(c); deer(c,116,160,1.15);});
add('A15c','Passage de cavaliers','Danger',c=>{tri(c); horse(c,124,166,1);});
add('A16','Descente dangereuse','Danger',c=>{tri(c); poly(c,[62,196,196,196,62,120],BLK); txt(c,'10%',140,146,30,BLK);},'Pourcentage de la pente indiqué.');
add('A17','Annonce de feux tricolores','Danger',c=>{tri(c); lightTri(c);});
add('A18','Circulation dans les deux sens','Danger',c=>{tri(c); arrowUp(c,104,86,110,16); c.save(); c.translate(152,196); c.rotate(Math.PI); arrowUp(c,0,0,110,16); c.restore();},'La route redevient à double sens.');
add('A19','Risque de chute de pierres','Danger',c=>{tri(c); rocks(c);});
add('A20','Débouché sur un quai ou une berge','Danger',c=>{tri(c); car(c,118,140,0.8); c.fillStyle=BLK; c.fillRect(64,160,90,8); c.fillStyle='#4a8fd6'; c.fillRect(64,178,128,18);});
add('A21','Débouché de cyclistes','Danger',c=>{tri(c); bike(c,128,166,1);});
add('A23','Traversée d’une aire de danger aérien','Danger',c=>{tri(c); plane(c);});
add('A24','Vent latéral','Danger',c=>{tri(c); c.fillStyle=BLK; c.fillRect(82,96,8,104); c.fillStyle=RED; poly(c,[90,100,176,112,176,140,90,140],RED); c.fillStyle=WHT; c.fillRect(110,106,16,30); c.fillRect(144,110,16,28);});

/* ---------- AB : Intersection et priorité ---------- */
add('AB1','Intersection où s’applique la priorité à droite','Priorité',c=>{tri(c); c.fillStyle=BLK; c.fillRect(118,86,20,112); c.fillRect(70,138,116,20);},'Je cède le passage aux véhicules venant de ma droite.');
add('AB2','Intersection avec une route non prioritaire','Priorité',c=>{tri(c); c.fillStyle=BLK; c.fillRect(114,80,28,120); c.fillRect(72,140,112,12);},'Je suis prioritaire à la prochaine intersection.');
add('AB3a','Cédez le passage','Priorité',c=>{triInv(c);},'Céder le passage aux usagers de la route abordée.');
add('AB3b','Annonce de cédez le passage','Priorité',c=>{triInv(c); txt(c,'150 m',128,82,30,BLK);},'Cédez le passage à 150 m.');
add('AB4','Stop','Priorité',c=>{c.save(); c.translate(128,128); c.beginPath(); for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4; c.lineTo(Math.cos(a)*122,Math.sin(a)*122);} c.closePath(); c.fillStyle=WHT; c.fill(); c.beginPath(); for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4; c.lineTo(Math.cos(a)*112,Math.sin(a)*112);} c.closePath(); c.fillStyle=RED; c.fill(); c.restore(); txt(c,'STOP',128,132,70,WHT);},'Arrêt absolu à la limite de la chaussée, puis céder le passage.');
add('AB5','Annonce du stop','Priorité',c=>{triInv(c); txt(c,'STOP',128,96,30,RED);},'Stop à 150 m environ.');
add('AB6','Route à caractère prioritaire','Priorité',c=>{c.save(); c.translate(128,128); c.rotate(Math.PI/4); c.fillStyle=WHT; c.fillRect(-86,-86,172,172); c.fillStyle=BLK; c.fillRect(-82,-82,164,164); c.fillStyle=WHT; c.fillRect(-76,-76,152,152); c.fillStyle=YEL; c.fillRect(-52,-52,104,104); c.restore();},'Je suis prioritaire aux intersections jusqu’au panneau de fin.');
add('AB7','Fin du caractère prioritaire','Priorité',c=>{c.save(); c.translate(128,128); c.rotate(Math.PI/4); c.fillStyle=BLK; c.fillRect(-82,-82,164,164); c.fillStyle=WHT; c.fillRect(-76,-76,152,152); c.fillStyle=YEL; c.fillRect(-52,-52,104,104); c.restore(); line(c,[54,202,202,54],12,BLK);});
add('AB25','Carrefour à sens giratoire','Priorité',c=>{tri(c); c.save(); c.translate(128,150); c.strokeStyle=BLK; c.lineWidth=10; for(let i=0;i<3;i++){ c.beginPath(); c.arc(0,0,30,i*2.09+0.3,i*2.09+1.6); c.stroke(); const a=i*2.09+1.6; c.save(); c.translate(Math.cos(a)*30,Math.sin(a)*30); c.rotate(a+Math.PI/2); poly(c,[0,-14,14,4,-14,4]); c.restore(); } c.restore();},'Céder le passage aux véhicules circulant sur l’anneau.');

/* ---------- B : Interdiction ---------- */
add('B0','Circulation interdite à tout véhicule dans les deux sens','Interdiction',c=>{circR(c);});
add('B1','Sens interdit à tout véhicule','Interdiction',c=>{c.beginPath(); c.arc(128,128,120,0,7); c.fillStyle=WHT; c.fill(); c.beginPath(); c.arc(128,128,112,0,7); c.fillStyle=RED; c.fill(); c.fillStyle=WHT; c.fillRect(46,110,164,36);});
add('B2a','Interdiction de tourner à gauche','Interdiction',c=>{circR(c); line(c,[150,190,150,120,110,100],18); poly(c,[84,104,120,80,120,124]); bar(c);});
add('B2b','Interdiction de tourner à droite','Interdiction',c=>{circR(c); line(c,[106,190,106,120,146,100],18); poly(c,[172,104,136,80,136,124]); bar(c);});
add('B2c','Interdiction de faire demi-tour','Interdiction',c=>{circR(c); c.save(); c.strokeStyle=BLK; c.lineWidth=16; c.beginPath(); c.moveTo(150,190); c.lineTo(150,110); c.arc(122,110,28,0,Math.PI,true); c.lineTo(94,150); c.stroke(); poly(c,[74,140,114,140,94,176]); c.restore(); bar(c);});
add('B3','Interdiction de dépasser','Interdiction',c=>{circR(c); carFront(c,96,132,1.15,RED); carFront(c,160,132,1.15,BLK);},'Interdit de dépasser les véhicules à moteur autres que les deux-roues sans side-car.');
add('B3a','Interdiction de dépasser pour les poids lourds','Interdiction',c=>{circR(c); truck(c,96,134,0.8,RED); carFront(c,166,132,1,BLK);});
add('B4','Arrêt au poste de douane','Interdiction',c=>{circR(c); c.fillStyle=BLK; c.fillRect(62,112,132,32); txt(c,'DOUANE',128,129,26,WHT);});
add('B5a','Arrêt au poste de gendarmerie ou de police','Interdiction',c=>{circR(c); c.fillStyle=BLK; c.fillRect(62,112,132,32); txt(c,'STOP',128,129,26,WHT);});
add('B6a1','Stationnement interdit','Interdiction',c=>{circ(c,RED,BLUE,22); bar(c);},'L’arrêt reste autorisé.');
add('B6d','Arrêt et stationnement interdits','Interdiction',c=>{circ(c,RED,BLUE,22); c.save(); c.strokeStyle=RED; c.lineWidth=22; c.beginPath(); c.moveTo(48,48); c.lineTo(208,208); c.moveTo(208,48); c.lineTo(48,208); c.stroke(); c.restore();});
add('B7a','Accès interdit aux véhicules à moteur, sauf cyclomoteurs','Interdiction',c=>{circR(c); carFront(c,128,132,1.4);});
add('B7b','Accès interdit à tous les véhicules à moteur','Interdiction',c=>{circR(c); carFront(c,128,100,0.9); c.save(); c.translate(128,166); c.fillStyle=BLK; c.beginPath(); c.arc(-22,10,10,0,7); c.arc(22,10,10,0,7); c.fill(); c.fillRect(-22,-8,44,10); c.restore();});
add('B8','Accès interdit aux véhicules de transport de marchandises','Interdiction',c=>{circR(c); truck(c,128,136,1.1);});
add('B9a','Accès interdit aux piétons','Interdiction',c=>{circR(c); person(c,128,146,1.3);});
add('B9b','Accès interdit aux cycles','Interdiction',c=>{circR(c); bike(c,128,146,1.2);});
add('B10a','Longueur maximale','Interdiction',c=>{circR(c); truck(c,128,110,0.8); line(c,[66,158,190,158],5); poly(c,[62,158,78,148,78,168]); poly(c,[194,158,178,148,178,168]); txt(c,'10 m',128,186,30);});
add('B11','Largeur maximale','Interdiction',c=>{circR(c); poly(c,[70,128,92,108,92,148]); poly(c,[186,128,164,108,164,148]); txt(c,'2 m',128,130,40);});
add('B12','Hauteur maximale','Interdiction',c=>{circR(c); poly(c,[128,60,108,82,148,82]); poly(c,[128,196,108,174,148,174]); txt(c,'3,5 m',128,130,38);});
add('B13','Poids total maximal','Interdiction',c=>{circR(c); txt(c,'5,5 t',128,130,50);});
['30','50','70','80','90','110','130'].forEach(v=>add('B14','Limitation de vitesse '+v+' km/h','Interdiction',c=>{circR(c); txt(c,v,128,134,v.length>2?84:104);},'Vitesse maximale : '+v+' km/h.'));
add('B15','Cédez le passage à la circulation venant en sens inverse','Interdiction',c=>{circR(c); arrowUp(c,96,68,124,18,RED); c.save(); c.translate(160,190); c.rotate(Math.PI); arrowUp(c,0,0,124,18,BLK); c.restore();});
add('B16','Signaux sonores interdits','Interdiction',c=>{circR(c); c.fillStyle=BLK; poly(c,[70,110,100,110,150,76,150,180,100,146,70,146]); bar(c);});
add('B17','Interdiction de circuler sans maintenir un intervalle','Interdiction',c=>{circR(c); truck(c,88,100,0.55); truck(c,170,100,0.55); line(c,[80,150,176,150],5); txt(c,'70 m',128,180,32);});
add('B18c','Interdit aux véhicules transportant des marchandises dangereuses','Interdiction',c=>{circR(c); truck(c,128,120,0.9); c.fillStyle='#f39200'; c.fillRect(100,150,56,26);});
add('B19','Autres interdictions','Interdiction',c=>{circR(c); txt(c,'…',128,118,80);},'Précisée par une inscription.');

/* ---------- B : Obligation ---------- */
add('B21-1','Obligation de tourner à droite avant le panneau','Obligation',c=>{circB(c); line(c,[110,190,110,120,150,98],18,WHT); poly(c,[180,90,140,66,146,120],WHT);});
add('B21-2','Obligation de tourner à gauche avant le panneau','Obligation',c=>{circB(c); line(c,[146,190,146,120,106,98],18,WHT); poly(c,[76,90,116,66,110,120],WHT);});
add('B21a1','Contournement obligatoire par la droite','Obligation',c=>{circB(c); c.save(); c.translate(128,128); c.rotate(Math.PI*0.75); arrowUp(c,0,-62,124,30,WHT); c.restore();});
add('B21a2','Contournement obligatoire par la gauche','Obligation',c=>{circB(c); c.save(); c.translate(128,128); c.rotate(-Math.PI*0.75); arrowUp(c,0,-62,124,30,WHT); c.restore();});
add('B21b','Direction obligatoire : tout droit','Obligation',c=>{circB(c); arrowUp(c,128,50,150,34,WHT);});
add('B21c1','Directions obligatoires : tout droit ou à droite','Obligation',c=>{circB(c); arrowUp(c,108,52,148,26,WHT); line(c,[108,170,108,140,150,110],16,WHT); poly(c,[182,104,146,86,148,130],WHT);});
add('B21d1','Directions obligatoires : à droite ou à gauche','Obligation',c=>{circB(c); line(c,[128,200,128,140,170,110],16,WHT); line(c,[128,140,86,110],16,WHT); poly(c,[200,100,160,80,168,128],WHT); poly(c,[56,100,96,80,88,128],WHT);});
add('B21e','Obligation de tourner à droite','Obligation',c=>{circB(c); line(c,[100,196,100,128,150,128],20,WHT); poly(c,[192,128,150,96,150,160],WHT);});
add('B22a','Piste ou bande cyclable obligatoire','Obligation',c=>{circB(c); bike(c,128,144,1.3,WHT);});
add('B22b','Chemin obligatoire pour piétons','Obligation',c=>{circB(c); person(c,128,150,1.4,WHT);});
add('B25','Vitesse minimale obligatoire','Obligation',c=>{circB(c); txt(c,'30',128,134,100,WHT);});
add('B26','Chaînes à neige obligatoires','Obligation',c=>{circB(c); c.strokeStyle=WHT; c.lineWidth=10; c.beginPath(); c.arc(128,128,64,0,7); c.stroke(); for(let i=0;i<8;i++){ const a=i*Math.PI/4; c.beginPath(); c.moveTo(128+Math.cos(a)*40,128+Math.sin(a)*40); c.lineTo(128+Math.cos(a+0.4)*70,128+Math.sin(a+0.4)*70); c.stroke(); }},'Sur au moins deux roues motrices.');
add('B27a','Voie réservée aux transports en commun','Obligation',c=>{sq(c,BLUE); txt(c,'BUS',128,128,74,WHT);});
add('B30','Entrée de zone à vitesse limitée (zone 30)','Obligation',c=>{c.fillStyle=WHT; c.fillRect(20,10,216,236); c.strokeStyle='#333'; c.lineWidth=4; c.strokeRect(20,10,216,236); c.save(); c.translate(128,104); c.scale(0.58,0.58); c.translate(-128,-128); circR(c); txt(c,'30',128,134,104); c.restore(); txt(c,'ZONE',128,212,44);});

/* ---------- Fins de prescription ---------- */
add('B31','Fin de toutes les interdictions précédemment signalées','Fin',c=>{circ(c,'#888',WHT,6); endBars(c);});
add('B33','Fin de limitation de vitesse','Fin',c=>{circ(c,'#888',WHT,6); txt(c,'70',128,134,104,'#777'); line(c,[56,200,200,56],12,'#222');});
add('B34','Fin d’interdiction de dépasser','Fin',c=>{circ(c,'#888',WHT,6); carFront(c,96,132,1.1,'#888'); carFront(c,160,132,1.1,'#888'); line(c,[56,200,200,56],12,'#222');});
add('B39','Fin d’obligation des chaînes à neige','Fin',c=>{circB(c); c.strokeStyle=WHT; c.lineWidth=10; c.beginPath(); c.arc(128,128,60,0,7); c.stroke(); line(c,[56,200,200,56],14,RED);});
add('B51','Sortie de zone 30','Fin',c=>{c.fillStyle=WHT; c.fillRect(20,10,216,236); c.strokeStyle='#333'; c.lineWidth=4; c.strokeRect(20,10,216,236); c.save(); c.translate(128,104); c.scale(0.58,0.58); c.translate(-128,-128); circ(c,'#888',WHT,6); txt(c,'30',128,134,104,'#777'); c.restore(); txt(c,'ZONE',128,212,44,'#777'); line(c,[40,230,216,30],10,'#222');});

/* ---------- C : Indication ---------- */
add('C1a','Lieu aménagé pour le stationnement','Indication',c=>{sq(c,BLUE); txt(c,'P',128,134,170,WHT);});
add('C4a','Vitesse conseillée','Indication',c=>{sq(c,BLUE); txt(c,'70',128,134,110,WHT);});
add('C8','Emplacement d’arrêt d’urgence','Indication',c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(60,40,40,176); c.fillRect(100,170,100,46); carFront(c,148,150,0.9,WHT);});
add('C12','Circulation à sens unique','Indication',c=>{sq(c,BLUE); arrowUp(c,128,40,180,44,WHT);});
add('C13a','Impasse','Indication',c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(104,90,48,140); c.fillStyle=RED; c.fillRect(70,60,116,34);});
add('C13b','Impasse avec issue pour piétons et cyclistes','Indication',c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(104,110,48,120); c.fillStyle=RED; c.fillRect(70,84,116,30); person(c,96,64,0.5,WHT); bike(c,160,58,0.5,WHT);});
add('C18','Priorité sur la circulation venant en sens inverse','Indication',c=>{sq(c,BLUE); arrowUp(c,92,50,156,22,WHT); c.save(); c.translate(160,206); c.rotate(Math.PI); arrowUp(c,0,0,156,22,RED); c.restore();});
add('C20a','Passage pour piétons','Indication',c=>{sq(c,BLUE); poly(c,[128,40,222,200,34,200],WHT); person(c,128,158,1,BLK); c.fillStyle=BLK; for(let i=0;i<4;i++)c.fillRect(84+i*24,184,14,8);});
add('C24a','Voies affectées','Indication',c=>{sq(c,BLUE); arrowUp(c,90,50,150,20,WHT); arrowUp(c,166,50,150,20,WHT); line(c,[128,60,128,210],6,WHT);});
add('C25a','Début d’une voie supplémentaire','Indication',c=>{sq(c,BLUE); arrowUp(c,90,50,160,20,WHT); line(c,[150,210,150,170,170,140,170,80],16,WHT); poly(c,[170,46,190,80,150,80],WHT);});
add('C26a','Voie de détresse','Indication',c=>{sq(c,BLUE); line(c,[110,210,110,60],16,WHT); line(c,[110,160,170,90],14,WHT); poly(c,[186,60,186,104,150,86],WHT); c.fillStyle=RED; c.fillRect(150,50,46,20);});
add('C27','Surélévation de chaussée','Indication',c=>{sq(c,BLUE); poly(c,[40,200,90,150,166,150,216,200],WHT);});
add('C50','Indications diverses','Indication',c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(46,80,164,96); txt(c,'INFO',128,129,48,BLUE);});
add('C107','Route à accès réglementé (voie express)','Indication',c=>{sq(c,GRN); carFront(c,128,138,1.8,WHT);},'Vitesse max 110 km/h (100 sous la pluie) si chaussées séparées.');
add('C108','Fin de route à accès réglementé','Indication',c=>{sq(c,GRN); carFront(c,128,138,1.8,WHT); line(c,[40,216,216,40],14,RED);});
add('C113','Piste ou bande cyclable conseillée','Indication',c=>{sq(c,BLUE); bike(c,128,140,1.3,WHT);});
add('C207','Début de section d’autoroute','Indication',c=>{sq(c,BLUE); c.fillStyle=WHT; poly(c,[50,216,112,52,120,52,98,216],WHT); poly(c,[206,216,144,52,136,52,158,216],WHT); c.fillRect(70,132,116,14);},'Vitesse max 130 km/h (110 sous la pluie).');
add('C208','Fin de section d’autoroute','Indication',c=>{sq(c,BLUE); poly(c,[50,216,112,52,120,52,98,216],WHT); poly(c,[206,216,144,52,136,52,158,216],WHT); line(c,[40,216,216,40],14,RED);});

/* ---------- CE : Services ---------- */
function ce(c,drawIn){ sq(c,BLUE); c.fillStyle=WHT; c.fillRect(44,36,168,140); drawIn(c); }
add('CE1','Poste de secours','Services',c=>{ce(c,c=>{c.fillStyle=RED; c.fillRect(112,58,32,96); c.fillRect(80,90,96,32);});});
add('CE2a','Poste d’appel d’urgence','Services',c=>{ce(c,c=>{c.fillStyle=BLK; c.fillRect(100,62,56,90); c.fillStyle=WHT; c.fillRect(110,74,36,20); txt(c,'SOS',128,128,24,BLK);});});
add('CE15','Poste de distribution de carburant','Services',c=>{ce(c,c=>{c.fillStyle=BLK; c.fillRect(96,62,46,96); c.fillStyle=WHT; c.fillRect(104,72,30,24); line(c,[142,80,164,96,164,140,152,150],6,BLK);});});
add('CE15c','Station de recharge pour véhicules électriques','Services',c=>{ce(c,c=>{c.fillStyle=BLK; c.fillRect(96,62,46,96); poly(c,[124,74,108,112,124,112,114,146,138,100,122,100,134,74],'#ffd400');});});
add('CE16','Restaurant','Services',c=>{ce(c,c=>{line(c,[104,60,104,150],8); line(c,[96,60,96,90,112,90,112,60],5); line(c,[150,60,150,150],8); c.fillStyle=BLK; c.beginPath(); c.ellipse(150,82,10,22,0,0,7); c.fill();});});
add('CE17','Hôtel ou motel','Services',c=>{ce(c,c=>{c.fillStyle=BLK; c.fillRect(70,110,116,14); c.fillRect(70,84,10,60); c.fillRect(176,104,10,40); c.beginPath(); c.arc(96,100,10,0,7); c.fill(); c.fillRect(108,96,68,14);});});
add('CE14','Installations accessibles aux personnes handicapées','Services',c=>{sq(c,BLUE); c.fillStyle=WHT; c.beginPath(); c.arc(128,64,16,0,7); c.fill(); c.strokeStyle=WHT; c.lineWidth=12; c.beginPath(); c.arc(124,150,40,0.3,5.6); c.stroke(); line(c,[124,84,124,140,166,140,176,180],12,WHT);});

/* ---------- E : Localisation ---------- */
add('EB10','Entrée d’agglomération','Localisation',c=>{c.fillStyle=WHT; c.fillRect(6,58,244,140); c.strokeStyle=RED; c.lineWidth=10; c.strokeRect(14,66,228,124); txt(c,'VILLEBOURG',128,128,30);},'Début de l’agglomération : 50 km/h sauf indication contraire.');
add('EB20','Sortie d’agglomération','Localisation',c=>{c.fillStyle=WHT; c.fillRect(6,58,244,140); c.strokeStyle=RED; c.lineWidth=10; c.strokeRect(14,66,228,124); txt(c,'VILLEBOURG',128,128,30); line(c,[20,184,236,72],10,RED);},'Fin de l’agglomération : retour à la vitesse de la route.');

/* ---------- Temporaires (fond jaune) ---------- */
add('AK5','Travaux','Temporaire',c=>{tri(c,YEL); person(c,118,166,1); c.fillStyle=BLK; poly(c,[140,170,176,170,160,150]); line(c,[104,140,84,176],6);});
add('AK14','Autre danger temporaire','Temporaire',c=>{tri(c,YEL); c.fillStyle=BLK; c.fillRect(118,88,20,70); c.beginPath(); c.arc(128,180,12,0,7); c.fill();});
add('AK3','Chaussée rétrécie (temporaire)','Temporaire',c=>{tri(c,YEL); line(c,[96,198,96,160,112,140,112,90],10); line(c,[160,198,160,160,144,140,144,90],10);});
add('AK17','Feux tricolores temporaires','Temporaire',c=>{tri(c,YEL); lightTri(c);});
add('KD','Déviation','Temporaire',c=>{c.fillStyle=YEL; c.fillRect(10,70,236,116); c.strokeStyle=BLK; c.lineWidth=4; c.strokeRect(10,70,236,116); txt(c,'DÉVIATION',116,128,30); poly(c,[212,128,190,106,190,150]);});
add('','Annonce de radar automatique','Indication',c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(70,92,92,60); c.beginPath(); c.arc(116,122,20,0,7); c.fillStyle=BLUE; c.fill(); c.fillStyle=WHT; c.fillRect(162,102,24,20); c.fillRect(104,152,24,50);},'Contrôle automatique de la vitesse.');
add('R11v','Feu tricolore','Signalisation lumineuse',c=>{c.fillStyle='#222'; rr(c,80,10,96,236,18); c.fill(); [['#e33',54],['#f4b400',128],['#2a2',202]].forEach(([col,y])=>{ c.beginPath(); c.arc(128,y,30,0,7); c.fillStyle=col; c.fill(); });},'Rouge : arrêt ; jaune fixe : arrêt sauf danger ; vert : passage autorisé.');

/* ---- Corrections de conformité : formes, sens des flèches, codes (contrôle du 23/12/2026) ---- */
function fix(code,o){ const s=S.find(x=>x.code===code); if(!s) throw new Error('panneau absent '+code); Object.assign(s,o); }
function arr(c,x1,y1,x2,y2,w,col,hd){ // flèche droite de (x1,y1) vers la pointe (x2,y2)
  const a=Math.atan2(y2-y1,x2-x1), L=Math.hypot(x2-x1,y2-y1), h=hd||w*2.1; c.save(); c.translate(x1,y1); c.rotate(a);
  poly(c,[0,-w/2,L-h*0.85,-w/2,L-h*0.85,-h*0.95,L,0,L-h*0.85,h*0.95,L-h*0.85,w/2,0,w/2],col||BLK); c.restore(); }
function bend(c,pts,w,col){ c.save(); c.strokeStyle=col||BLK; c.lineWidth=w; c.lineCap='butt'; c.beginPath(); c.moveTo(pts[0],pts[1]); for(let i=2;i<pts.length;i+=4) c.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3]); c.stroke(); c.restore(); }
function mir(c,f){ c.save(); c.translate(256,0); c.scale(-1,1); f(c); c.restore(); }
function velo(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s,s); c.strokeStyle=col||BLK; c.lineCap='round'; c.lineJoin='round'; c.lineWidth=5; [-30,30].forEach(k=>{ c.beginPath(); c.arc(k,12,19,0,7); c.stroke(); });
  c.beginPath(); c.moveTo(-30,12); c.lineTo(-12,-16); c.lineTo(18,-16); c.lineTo(-2,12); c.lineTo(-30,12); c.moveTo(-2,12); c.lineTo(-15,-24); c.moveTo(-23,-25); c.lineTo(-7,-25); c.moveTo(30,12); c.lineTo(16,-27); c.lineTo(27,-29); c.stroke(); c.restore(); }
function moto(c,x,y,s,col){ c.save(); c.translate(x,y); c.scale(s,s); c.strokeStyle=c.fillStyle=col||BLK; c.lineWidth=6; c.lineCap='round'; [-28,28].forEach(k=>{ c.beginPath(); c.arc(k,12,14,0,7); c.stroke(); });
  poly(c,[-34,-8,-6,-10,4,-16,18,-14,14,4,-2,12,-16,10,-22,-2],col); c.beginPath(); c.moveTo(28,12); c.lineTo(16,-20); c.lineTo(6,-24); c.stroke(); c.restore(); }
function pied(c,x,y,s,col){ // piéton en marche
  c.save(); c.translate(x,y); c.scale(s,s); c.strokeStyle=c.fillStyle=col||BLK; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); c.arc(4,-50,9,0,7); c.fill(); c.lineWidth=15; c.beginPath(); c.moveTo(1,-31); c.lineTo(-2,-8); c.stroke();
  c.lineWidth=9; c.beginPath(); c.moveTo(-1,-6); c.lineTo(12,10); c.lineTo(17,32); c.moveTo(-3,-6); c.lineTo(-9,12); c.lineTo(-24,28); c.stroke(); c.lineWidth=7; c.beginPath(); c.moveTo(3,-33); c.lineTo(15,-18); c.lineTo(25,-15); c.moveTo(-3,-33); c.lineTo(-16,-22); c.lineTo(-19,-8); c.stroke(); c.restore(); }
function debout(c,x,y,s,col,fille){ c.save(); c.translate(x,y); c.scale(s,s); c.strokeStyle=c.fillStyle=col; c.lineCap='round'; c.beginPath(); c.arc(0,-52,10,0,7); c.fill(); c.lineWidth=18; c.beginPath(); c.moveTo(0,-30); c.lineTo(0,-6); c.stroke(); if(fille) poly(c,[-8,-22,8,-22,18,8,-18,8],col); c.lineWidth=8; c.beginPath(); c.moveTo(-5,-4); c.lineTo(-6,34); c.moveTo(5,-4); c.lineTo(6,34); c.moveTo(-9,-34); c.lineTo(-16,-6); c.moveTo(9,-34); c.lineTo(17,-8); c.stroke(); c.restore(); }
function pneu(c){ c.save(); c.translate(128,128); c.strokeStyle=WHT; c.lineWidth=24; c.beginPath(); c.ellipse(0,0,44,62,0,0,7); c.stroke(); c.lineWidth=5; c.strokeStyle=BLUE; for(let i=0;i<8;i++){ const a=i*Math.PI/4+0.2; c.beginPath(); c.moveTo(Math.cos(a)*30,Math.sin(a)*48); c.lineTo(Math.cos(a+0.25)*58,Math.sin(a+0.25)*76); c.stroke(); } c.strokeStyle=WHT; c.lineWidth=5; for(let i=0;i<8;i++){ const a=i*Math.PI/4+0.45; c.beginPath(); c.moveTo(Math.cos(a)*54,Math.sin(a)*72); c.lineTo(Math.cos(a)*66,Math.sin(a)*84); c.stroke(); } c.restore(); }
function finBlanc(c,f){ circ(c,'#222',WHT,7); c.save(); c.beginPath(); c.arc(128,128,113,0,7); c.clip(); f&&f(); c.restore(); }
function bande(c){ line(c,[30,226,226,30],30,'#1c1c1c'); }
function carre2(c,f){ sq(c,BLUE); c.fillStyle=WHT; c.fillRect(48,48,160,160); f(c); } // bord bleu, fond blanc
function panB(c,y,s1,s2){ c.fillStyle='#222'; c.fillRect(62,y,132,s2?66:46); c.fillStyle=WHT; c.fillRect(65,y+3,126,s2?60:40); txt(c,s1,128,y+(s2?20:24),26); if(s2) txt(c,s2,128,y+46,26); }
function triP(c,y){ c.save(); c.translate(128,0); c.scale(.76,.76); c.translate(-128,-26); triInv(c); c.restore(); }
function chantier(c){ c.save(); c.translate(-2,4); c.fillStyle=BLK; c.beginPath(); c.arc(116,104,10,0,7); c.fill(); line(c,[110,120,98,150],15); line(c,[98,152,110,168,106,194],9); line(c,[98,152,88,172,74,194],9); line(c,[112,124,128,142,142,146],7); line(c,[104,128,152,164],5); poly(c,[142,196,158,172,170,168,186,184,192,196]); c.restore(); }
const autoroute=c=>{ sq(c,BLUE); poly(c,[106,36,124,36,121,88,99,88],WHT); poly(c,[132,36,150,36,157,88,135,88],WHT); poly(c,[90,126,118,126,112,214,70,214],WHT); poly(c,[138,126,166,126,186,214,144,214],WHT); poly(c,[34,96,222,96,222,108,210,108,210,122,200,122,196,112,60,112,56,122,46,122,46,108,34,108],WHT); };
const voiture=c=>{ sq(c,BLUE); carFront(c,128,136,2.2,WHT); c.fillStyle=BLUE; poly(c,[92,122,101,96,155,96,164,122],BLUE); c.beginPath(); c.arc(78,146,8,0,7); c.arc(178,146,8,0,7); c.fill(); };

fix('A1a',{draw:c=>{tri(c); bend(c,[92,196,92,126,164,112],24); poly(c,[80,196,92,184,104,196,104,204,80,204],WHT);}});
fix('A1b',{draw:c=>{tri(c); mir(c,c=>{ bend(c,[92,196,92,126,164,112],24); poly(c,[80,196,92,184,104,196,104,204,80,204],WHT); });}});
const zig=c=>{ poly(c,[88,194,88,126,106,118,146,154,146,132,136,132,152,98,168,132,160,132,160,188,146,190,108,152,108,194]); };
fix('A1c',{draw:c=>{tri(c); c.save(); c.translate(0,4); zig(c); c.restore();}}); fix('A1d',{draw:c=>{tri(c); mir(c,c=>{c.translate(0,4); zig(c);});}});
fix('A2a',{draw:c=>{tri(c); c.fillStyle=BLK; c.beginPath(); c.moveTo(60,194); c.lineTo(60,180); c.quadraticCurveTo(74,178,84,164); c.quadraticCurveTo(100,144,114,166); c.quadraticCurveTo(128,184,142,166); c.quadraticCurveTo(156,144,172,164); c.quadraticCurveTo(182,178,196,180); c.lineTo(196,194); c.fill();}});
fix('A3',{draw:c=>{tri(c); const g=c=>poly(c,[84,196,84,160,100,140,100,98,114,98,114,146,104,162,104,196]); g(c); mir(c,g);}});
fix('A3a',{draw:c=>{tri(c); poly(c,[88,196,88,98,106,98,106,196]); poly(c,[172,196,172,160,152,140,152,98,134,98,134,146,150,164,150,196]);}});
fix('A3b',{draw:c=>{tri(c); mir(c,c=>{poly(c,[88,196,88,98,106,98,106,196]); poly(c,[172,196,172,160,152,140,152,98,134,98,134,146,150,164,150,196]);});}});
fix('A4',{draw:c=>{tri(c); c.save(); c.translate(128,122); c.rotate(-.3); carFront(c,0,0,.85); c.restore(); c.save(); c.lineCap='round'; [0,34].forEach(d=>bend(c,[92+d,196,128+d,186,110+d,172,92+d,160,118+d,150],8)); c.restore();}});
fix('A6',{draw:c=>{tri(c); poly(c,[62,196,62,152,86,152,92,176,92,196]); poly(c,[196,196,196,152,170,152,164,176,164,196]); poly(c,[84,150,92,162,152,122,144,110]); [184,194].forEach(y=>bend(c,[94,y,102,y-8,110,y,118,y+8,126,y,134,y-8,142,y,150,y+8,162,y],4));}});
fix('A7',{draw:c=>{tri(c); for(let i=0;i<6;i++){ const x=66+i*21; poly(c,[x,194,x,130,x+7,118,x+14,130,x+14,194]); } c.fillStyle=BLK; c.fillRect(62,140,132,9); c.fillRect(62,172,132,9);}});
fix('A8',{draw:c=>{tri(c); train(c); c.fillStyle=BLK; [[100,100,11],[114,90,12],[130,86,9]].forEach(p=>{c.beginPath(); c.arc(p[0],p[1],p[2],0,7); c.fill();});}});
fix('A13a',{draw:c=>{tri(c); pied(c,108,164,.95); pied(c,154,174,.7);}});
fix('A13b',{draw:c=>{tri(c); for(let i=0;i<5;i++){ const x=70+i*25; poly(c,[x+4,176,x+14,176,x+12,200,x-4,200]); } pied(c,128,152,1.05); }});
fix('A15b',{draw:c=>{tri(c); c.save(); c.translate(124,150); c.rotate(-.32); c.translate(-124,-150); deer(c,120,154,1.05); c.restore();}});
fix('A16',{draw:c=>{tri(c); poly(c,[60,196,196,196,60,130],BLK); c.save(); c.translate(100,178); c.rotate(.45); txt(c,'10%',0,0,26,WHT); c.restore(); c.save(); c.translate(132,140); c.rotate(.45); car(c,0,0,.62); c.restore();}});
fix('A18',{draw:c=>{tri(c); arr(c,108,96,108,196,15); arr(c,148,196,148,96,15);},meaning:'La route redevient à double sens : je circule à droite et je ne me place plus à gauche.'});
fix('A20',{draw:c=>{tri(c); poly(c,[56,198,72,166,118,166,118,198]); c.save(); c.translate(140,150); c.rotate(.6); car(c,0,0,.62); c.restore(); [184,195].forEach(y=>bend(c,[122,y,132,y-8,142,y,152,y+8,162,y,172,y-8,194,y],4));}});
fix('A21',{draw:c=>{tri(c); velo(c,128,170,1,BLK); c.beginPath(); c.arc(126,100,9,0,7); c.fillStyle=BLK; c.fill(); line(c,[122,114,112,140],13); line(c,[124,118,142,138],6); line(c,[113,144,128,158,126,182],8);}});
fix('A24',{draw:c=>{tri(c); c.fillStyle=BLK; c.fillRect(168,116,8,82); c.save(); poly(c,[172,112,172,146,80,132,76,122],RED); poly(c,[150,113,150,143,132,140,132,115],WHT); poly(c,[112,117,112,137,96,134.5,96,119],WHT); c.strokeStyle=RED; c.lineWidth=3; c.beginPath(); c.moveTo(172,112); c.lineTo(172,146); c.lineTo(80,132); c.lineTo(76,122); c.closePath(); c.stroke(); c.restore();}});
{ const g=S.find(x=>x.code==='AB25'), d=g.draw; g.draw=c=>{ tri(c); c.save(); c.beginPath(); c.rect(70,96,116,104); c.clip(); mir(c,d); c.restore(); }; } // l’anneau se prend par la droite : flèches en sens inverse des aiguilles d’une montre
fix('AB1',{draw:c=>{tri(c); c.save(); c.lineCap='butt'; c.strokeStyle=BLK; c.lineWidth=24; c.beginPath(); c.moveTo(94,112); c.lineTo(162,192); c.moveTo(162,112); c.lineTo(94,192); c.stroke(); c.restore();},meaning:'À la prochaine intersection, je cède le passage aux véhicules venant de ma droite.'});
fix('AB2',{draw:c=>{tri(c); poly(c,[128,82,148,112,140,112,140,198,116,198,116,112,108,112]); c.fillStyle=BLK; c.fillRect(82,146,92,14);},meaning:'Je suis prioritaire à la prochaine intersection, et seulement à celle-ci.'});
fix('AB3b',{draw:c=>{triP(c); panB(c,196,'150 m');},meaning:'Cédez le passage à la distance indiquée : je ralentis et j’observe déjà.'});
fix('AB5',{draw:c=>{triP(c); panB(c,186,'STOP','150 m');},meaning:'Arrêt obligatoire à la distance indiquée : je prépare mon freinage.'});
const g1=c=>{ c.save(); c.strokeStyle=BLK; c.lineWidth=20; c.lineJoin='round'; c.beginPath(); c.moveTo(156,190); c.lineTo(156,124); c.quadraticCurveTo(156,104,136,104); c.lineTo(104,104); c.stroke(); poly(c,[70,104,110,76,110,132]); c.restore(); };
fix('B2a',{draw:c=>{circR(c); g1(c); bar(c);}}); fix('B2b',{draw:c=>{circR(c); mir(c,g1); bar(c);}});
const poste=(a,b)=>c=>{circR(c); c.fillStyle=BLK; rr(c,52,118,152,22,11); c.fill(); txt(c,a,128,92,30); txt(c,b,128,166,b.length>8?17:28);};
fix('B4',{draw:poste('DOUANE','ZOLL')}); fix('B5a',{draw:poste('HALTE','GENDARMERIE')});
fix('B7a',{draw:c=>{circR(c); carFront(c,160,92,.95); moto(c,94,162,.95); bar(c);}});
fix('B7b',{draw:c=>{circR(c); carFront(c,164,88,.85); moto(c,82,132,.72); moto(c,120,176,.8); bar(c);}});
fix('B9a',{draw:c=>{circR(c); pied(c,126,140,1.5);}}); fix('B9b',{draw:c=>{circR(c); velo(c,128,134,1.35);}});
fix('B11',{draw:c=>{circR(c); poly(c,[30,108,58,128,30,148]); poly(c,[226,108,198,128,226,148]); txt(c,'2,5 m',128,130,44);}});
fix('B12',{draw:c=>{circR(c); poly(c,[108,38,148,38,128,68]); poly(c,[108,218,148,218,128,188]); txt(c,'3,5 m',128,130,54);}});
fix('B15',{draw:c=>{circR(c); arr(c,102,66,102,192,24,BLK,40); arr(c,160,186,160,72,16,RED,32);},meaning:'Je laisse passer les véhicules qui arrivent en face (flèche noire) avant de m’engager.'});
fix('B16',{draw:c=>{circR(c); poly(c,[54,96,74,112,150,118,168,104,196,104,196,152,168,152,150,138,74,144,54,160]); bar(c);}});
fix('B17',{draw:c=>{circR(c); txt(c,'70 m',128,108,50); car(c,72,152,.6); car(c,184,152,.6);}});
fix('B18c',{draw:c=>{circR(c); c.fillStyle=BLK; rr(c,88,62,80,82,8); c.fill(); c.fillStyle='#f39a3d'; c.fillRect(97,71,62,64); c.fillStyle=BLK; c.fillRect(82,146,92,10); c.fillRect(120,156,16,14); c.fillRect(94,166,68,7); [92,152].forEach(x=>c.fillRect(x,158,13,24));}});
fix('B19',{draw:c=>{circR(c); txt(c,'INTERDIT',128,98,28); txt(c,'AUX',128,130,28); txt(c,'TROUPEAUX',128,162,24);},meaning:'La nature de l’interdiction est écrite sur le panneau.'});
fix('B21-1',{draw:c=>{circB(c); arr(c,46,128,212,128,26,WHT,46);}}); fix('B21-2',{draw:c=>{circB(c); arr(c,210,128,44,128,26,WHT,46);}});
fix('B21a1',{draw:c=>{circB(c); arr(c,72,72,188,188,26,WHT,46);}}); fix('B21a2',{draw:c=>{circB(c); arr(c,184,72,68,188,26,WHT,46);}});
fix('B21b',{draw:c=>{circB(c); arr(c,128,212,128,44,26,WHT,46);}});
const tourne=c=>{ c.save(); c.strokeStyle=WHT; c.lineWidth=26; c.beginPath(); c.moveTo(90,200); c.lineTo(90,142); c.quadraticCurveTo(90,104,128,104); c.lineTo(160,104); c.stroke(); poly(c,[208,104,166,64,166,144],WHT); c.restore(); };
const ddt=c=>{ arr(c,104,212,104,44,24,WHT,40); c.save(); c.strokeStyle=WHT; c.lineWidth=20; c.beginPath(); c.moveTo(114,206); c.quadraticCurveTo(114,160,150,160); c.lineTo(172,160); c.stroke(); poly(c,[212,160,172,126,172,194],WHT); c.restore(); };
fix('B21e',{code:'B21c1',name:'Direction obligatoire à la prochaine intersection : à droite',draw:c=>{circB(c); tourne(c);}});
{ const L=S.filter(s=>s.code==='B21c1'), vieux=L.find(s=>s.name.startsWith('Directions')); vieux.code='B21d1x'; }
fix('B21d1',{code:'B21e',name:'Directions obligatoires à la prochaine intersection : à droite ou à gauche',draw:c=>{circB(c); c.fillStyle=WHT; c.fillRect(115,104,26,104); arr(c,120,106,216,106,24,WHT,40); arr(c,136,106,40,106,24,WHT,40);}});
fix('B21d1x',{code:'B21d1',name:'Directions obligatoires à la prochaine intersection : tout droit ou à droite',draw:c=>{circB(c); ddt(c);}});
fix('B22a',{draw:c=>{circB(c); velo(c,128,134,1.5,WHT);}});
fix('B22b',{draw:c=>{circB(c); debout(c,104,140,1.5,WHT); debout(c,164,164,.95,WHT,true);}});
fix('B26',{draw:c=>{circB(c); pneu(c);},meaning:'Chaînes à neige obligatoires sur au moins deux roues motrices.'});
fix('B27a',{draw:c=>{circB(c); c.fillStyle=WHT; rr(c,42,92,172,66,10); c.fill(); c.fillStyle=BLUE; for(let i=0;i<5;i++) c.fillRect(54+i*30,102,24,24); c.fillStyle=WHT; [84,172].forEach(x=>{c.beginPath(); c.arc(x,160,17,0,7); c.fillStyle=BLUE; c.fill(); c.beginPath(); c.arc(x,160,12,0,7); c.fillStyle=WHT; c.fill();});},meaning:'Voie réservée aux services réguliers de transport en commun. Un VTC ne l’emprunte pas, sauf autorisation indiquée sur place.'});
const zone=(c,b)=>{ c.fillStyle=b; rr(c,36,6,184,244,16); c.fill(); c.fillStyle=WHT; rr(c,43,13,170,230,11); c.fill(); };
fix('B30',{draw:c=>{zone(c,RED); txt(c,'ZONE',128,50,42); c.save(); c.translate(128,152); c.scale(.56,.56); c.translate(-128,-128); circR(c); txt(c,'30',128,134,112); c.restore();}});
fix('B51',{draw:c=>{zone(c,'#222'); c.save(); rr(c,43,13,170,230,11); c.clip(); line(c,[30,250,226,54],32,'#1c1c1c'); c.restore(); c.fillStyle=WHT; c.fillRect(50,20,156,40); txt(c,'FIN DE ZONE',128,40,23); c.save(); c.translate(128,152); c.scale(.56,.56); c.translate(-128,-128); circ(c,'#a9a9a9','#e4e4e4',26); txt(c,'30',128,134,112); c.restore();}});
fix('B31',{draw:c=>finBlanc(c,()=>bande(c))});
fix('B33',{draw:c=>finBlanc(c,()=>{ bande(c); c.save(); c.font='bold 104px Arial, Helvetica, sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.lineWidth=12; c.strokeStyle=WHT; c.strokeText('70',128,134); c.restore(); txt(c,'70',128,134,104); })});
fix('B34',{draw:c=>finBlanc(c,()=>{ bande(c); [[90,1.05],[166,1.05]].forEach(p=>{ carFront(c,p[0],130,p[1]+.18,WHT); carFront(c,p[0],130,p[1]); }); })});
fix('B39',{code:'B44',name:'Fin d’obligation de l’usage des chaînes à neige',draw:c=>{circB(c); pneu(c); line(c,[50,206,206,50],20,RED);}});
fix('C8',{draw:c=>{sq(c,BLUE); c.fillStyle=WHT; [22,88,154].forEach(y=>c.fillRect(82,y+6,16,46)); c.fillRect(82,212,16,20); bend(c,[126,20,126,60,126,64],14,WHT); line(c,[126,26,126,62,182,92,182,162,126,192,126,230],14,WHT);}});
fix('C13a',{draw:c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(110,96,36,136); c.fillRect(80,42,96,60); c.fillStyle=RED; c.fillRect(86,48,84,48);}});
fix('C13b',{name:'Présignalisation d’une impasse',draw:c=>{sq(c,BLUE); c.fillStyle=WHT; c.fillRect(56,42,30,174); c.fillRect(86,112,80,30); c.fillRect(160,92,50,70); c.fillStyle=RED; c.fillRect(166,98,38,58);},meaning:'La prochaine rue du côté indiqué est sans issue.'});
fix('C18',{draw:c=>{sq(c,BLUE); arr(c,88,48,88,210,20,RED,38); arr(c,170,212,170,42,34,WHT,58);},meaning:'Je suis prioritaire sur les véhicules qui arrivent en face (flèche rouge) ; je reste prudent.'});
fix('C20a',{draw:c=>{sq(c,BLUE); poly(c,[128,34,224,206,32,206],WHT); for(let i=0;i<5;i++){ const x=72+i*24; poly(c,[x+4,180,x+13,180,x+11,200,x-4,200]); } pied(c,128,152,1.05);}});
fix('C24a',{name:'Conditions particulières de circulation par voie',draw:c=>{sq(c,BLUE); arr(c,62,40,62,216,14,WHT,28); arr(c,128,216,128,40,14,WHT,28); arr(c,194,216,194,40,14,WHT,28); c.save(); c.translate(128,136); c.scale(.29,.29); c.translate(-128,-128); circR(c); truck(c,128,136,1.4); c.restore();},meaning:'Chaque flèche représente une voie ; le petit panneau s’applique à la voie où il est placé.'});
fix('C25a',{name:'Rappel aux frontières des limites de vitesse en France',draw:c=>{ c.fillStyle=WHT; rr(c,50,2,156,252,12); c.fill(); c.fillStyle=BLUE; rr(c,56,8,144,240,8); c.fill(); txt(c,'FRANCE',128,30,31,WHT); ['50','80','130'].forEach((v,i)=>{ const y=50+i*66; c.fillStyle=WHT; c.fillRect(66,y,124,58); c.save(); c.translate(98,y+29); c.scale(.2,.2); c.translate(-128,-128); circR(c); txt(c,v,128,134,v.length>2?88:112); c.restore(); });
   poly(c,[136,84,136,72,146,62,156,72,166,64,176,74,184,74,184,84]); poly(c,[136,150,136,138,146,128,156,138,166,130,176,140,184,140,184,150]); line(c,[134,154,186,126],5,RED); c.fillStyle=BLUE; c.fillRect(142,192,36,38); poly(c,[150,226,156,196,159,196,158,226],WHT); poly(c,[170,226,164,196,161,196,162,226],WHT); },meaning:'Rappel des limites générales à l’entrée en France : agglomération, hors agglomération, autoroute.'});
fix('C26a',{name:'Voie de détresse à droite',draw:c=>{sq(c,BLUE); poly(c,[40,32,84,32,132,96,150,160,150,226,122,226,104,140],WHT); poly(c,[150,226,150,120,172,120,172,226],WHT); for(let i=0;i<3;i++)for(let j=0;j<5;j++){ c.fillStyle=(i+j)%2?RED:WHT; c.fillRect(144+i*12,48+j*13,12,13); }},meaning:'Voie de secours pour un véhicule dont les freins ne répondent plus.'});
fix('C27',{draw:c=>{sq(c,BLUE); poly(c,[128,38,222,204,34,204],WHT); c.fillStyle=BLK; c.fillRect(66,184,124,7); c.beginPath(); c.moveTo(82,184); c.quadraticCurveTo(128,140,174,184); c.fill();}});
fix('C50',{draw:c=>{sq(c,BLUE); ['ARRÊT','AUTORISÉ','SUR','TROTTOIR'].forEach((t,i)=>txt(c,t,128,56+i*48,36,WHT));},meaning:'L’indication est écrite sur le panneau (ici, un exemple).'});
fix('C107',{draw:voiture,meaning:'Route réservée aux véhicules à moteur rapides. 110 km/h si les chaussées sont séparées, 100 par temps de pluie, sauf autre indication.'}); fix('C108',{draw:c=>{voiture(c); line(c,[30,226,226,30],24,RED);}});
fix('C113',{draw:c=>{sq(c,BLUE); velo(c,128,134,1.5,WHT);}}); fix('C207',{draw:autoroute}); fix('C208',{draw:c=>{autoroute(c); line(c,[30,226,226,30],24,RED);}});
fix('CE1',{draw:c=>carre2(c,c=>{c.fillStyle=RED; c.fillRect(108,64,40,128); c.fillRect(64,108,128,40);})});
fix('CE2a',{draw:c=>carre2(c,c=>{ c.save(); c.translate(134,112); c.rotate(.75); c.strokeStyle=BLK; c.lineWidth=20; c.lineCap='round'; c.beginPath(); c.moveTo(-36,-8); c.quadraticCurveTo(0,-34,36,-8); c.stroke(); c.fillStyle=BLK; rr(c,-52,-16,30,30,7); c.fill(); rr(c,22,-16,30,30,7); c.fill(); c.restore(); txt(c,'S.O.S.',100,188,28);})});
const pompe=c=>{ c.fillStyle=BLK; rr(c,104,66,56,100,7); c.fill(); c.fillRect(96,174,72,12); c.fillRect(110,160,44,20); c.fillStyle=WHT; c.fillRect(112,76,40,28); line(c,[102,88,86,100,86,150,98,150,98,120],7); };
fix('CE15',{code:'CE15a',name:'Poste de distribution de carburant ouvert 7 jours sur 7 et 24 heures sur 24',draw:c=>carre2(c,pompe)});
fix('CE15c',{name:'Poste de carburant ouvert 7 j/7 et 24 h/24 distribuant aussi du GPL',draw:c=>carre2(c,c=>{ c.save(); c.translate(0,-16); pompe(c); c.restore(); txt(c,'+ GPL',128,192,26); })});
fix('CE16',{name:'Restaurant ouvert 7 jours sur 7',draw:c=>carre2(c,c=>{ line(c,[76,184,166,88],11); line(c,[180,184,90,88],11); c.fillStyle=BLK; c.save(); c.translate(86,84); c.rotate(-.75); c.beginPath(); c.ellipse(0,0,15,24,0,0,7); c.fill(); c.restore(); c.save(); c.translate(172,82); c.rotate(.75); [-12,-4,4,12].forEach(x=>c.fillRect(x-2.5,-24,5,28)); rr(c,-15,0,30,14,6); c.fill(); c.restore(); })});
fix('CE17',{name:'Hôtel ou motel ouvert 7 jours sur 7',draw:c=>carre2(c,c=>{ c.fillStyle=BLK; c.fillRect(66,90,11,88); c.fillRect(66,142,126,14); c.fillRect(181,128,11,50); c.beginPath(); c.arc(94,120,12,0,7); c.fill(); rr(c,110,118,72,20,6); c.fill(); })});
fix('CE14',{draw:c=>carre2(c,c=>{ c.beginPath(); c.arc(122,72,12,0,7); c.fillStyle=BLK; c.fill(); line(c,[122,92,126,136,158,138,172,176,184,172],12); line(c,[124,112,152,114],9); c.strokeStyle=BLK; c.lineWidth=9; c.beginPath(); c.arc(122,156,34,.5,4.4); c.stroke(); })});
fix('AK5',{draw:c=>{tri(c,YEL); chantier(c);}});
const ak3=S.find(s=>s.code==='AK3'); ak3.draw=c=>{tri(c,YEL); const g=c=>poly(c,[84,196,84,160,100,140,100,98,114,98,114,146,104,162,104,196]); g(c); mir(c,g);};
fix('KD',{code:'KD22',name:'Direction de déviation',draw:c=>{ poly(c,[6,92,200,92,250,128,200,164,6,164],BLK); poly(c,[12,98,197,98,240,128,197,158,12,158],YEL); c.save(); c.font='italic bold 38px Arial'; c.restore(); txt(c,'Déviation',106,130,38,BLK,'italic bold '); },meaning:'Je suis cette direction pour contourner la partie fermée.'});
{ const r=S.find(s=>s.name.startsWith('Annonce de radar')); r.name='Zone où la vitesse est contrôlée par un ou des radars automatiques'; r.draw=c=>{ c.fillStyle='#d8c56a'; rr(c,48,2,160,252,10); c.fill(); c.fillStyle='#8d9092'; rr(c,52,6,152,244,8); c.fill(); c.fillStyle='#f3f3f1'; c.fillRect(52,46,152,156); txt(c,'pour votre sécurité',128,26,15,WHT,'italic bold '); txt(c,'contrôles',128,216,17,WHT,'italic bold '); txt(c,'automatiques',128,235,17,WHT,'italic bold '); c.fillStyle=BLK; c.beginPath(); c.arc(70,124,8,0,7); c.fill(); c.strokeStyle=BLK; c.lineWidth=5; [26,44,64].forEach(R=>{ c.beginPath(); c.arc(70,124,R,-.7,.7); c.stroke(); }); moto(c,160,84,.75); carFront(c,160,150,.95); }; }
// panneaux complémentaires, pour compléter les familles
{ const at=(apres,code,name,draw,meaning)=>{ const i=S.findIndex(s=>s.code===apres); S.splice(i+1,0,{code,name,cat:S[i].cat,draw,meaning}); };
  at('B21c1','B21c2','Direction obligatoire à la prochaine intersection : à gauche',c=>{circB(c); mir(c,tourne);},'');
  at('B21d1','B21d2','Directions obligatoires à la prochaine intersection : tout droit ou à gauche',c=>{circB(c); mir(c,ddt);},''); }

const cache={};
function canvasFor(i){ if(cache[i])return cache[i]; const cv=document.createElement('canvas'); cv.width=cv.height=256; const c=cv.getContext('2d'); try{ S[i].draw(c);}catch(e){console.warn(e);} cache[i]=cv; return cv; }
function find(code,name){ return S.findIndex(s=>s.code===code && (!name || s.name.includes(name))); }
window.SIGNS={ list:S, canvas:canvasFor, find };
})();
