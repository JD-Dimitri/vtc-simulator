/* VTC SIMULATOR : modes de conduite. Liste par modèle : donnees/postes.js, champ mod, seulement quand une notice ou un document du constructeur les cite.
   Sens de l'effet, d'après ces documents : ECO adoucit la réponse de l'accélérateur et limite la climatisation, Sport répond plus vite et garde les rapports plus longtemps.
   Ampleur de l'effet : [ESTIMÉ]. La voiture revient au premier mode écrit par défaut à chaque démarrage.
   Sorte : eco, confort, normal ou sport. r : vitesse de réponse de l'accélérateur ; g : part de l'accélérateur au plus ; clim : part du chauffage et du froid. */
(function(){
'use strict';
const SORTES={eco:{r:1.1,g:.78,clim:.7},confort:{r:1.7,g:1,clim:1},normal:{r:2.2,g:1,clim:1},sport:{r:4,g:1,clim:1}},M={SORTES};
M.liste=st=>((st.voiture||{}).poste||{}).mod||[];
const defaut=st=>Math.max(0,M.liste(st).findIndex(x=>x[1]==='normal'));
M.rang=st=>{ const e=EQUIP.etat(st); return e.mode==null?defaut(st):e.mode; };
M.actuel=st=>M.liste(st)[M.rang(st)]||null;
M.sorte=st=>{ const m=M.actuel(st); return m?m[1]:'normal'; };
M.reponse=st=>SORTES[M.sorte(st)].r;
/* Pied au plancher plus d'une seconde : les Dacia quittent ECO le temps de l'appui, d'après leur notice (champ plein) */
M.gaz=(st,g,dt)=>{ const c=st.car,k=SORTES[M.sorte(st)].g; c._plein=g>.95?(c._plein||0)+dt:0; return g*(k<1&&(st.voiture.poste||{}).plein&&c._plein>1?1:k); };
M.clim=st=>SORTES[M.sorte(st)].clim;
M.sport=st=>M.sorte(st)==='sport';
M.changer=(st,i)=>{ const L=M.liste(st),e=EQUIP.etat(st); if(!L.length) return false; if(e.contact<2){ if(st.audio) st.audio.tick(); st.api.toast(st,'Démarrez pour choisir un mode de conduite','warn'); return false; } e.mode=i==null?(M.rang(st)+1)%L.length:i; EQUIP.bruit(st,'clic'); st.api.toast(st,'Mode '+L[e.mode][0]+' : '+{eco:'accélération plus douce, climatisation réduite',confort:'réponse souple',normal:'réglage de base',sport:'réponse plus vive'}[L[e.mode][1]],'info'); return true; };
window.MODES=M;
})();
