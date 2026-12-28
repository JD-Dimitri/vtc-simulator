/* VTC SIMULATOR : ce qui change d'un modèle à l'autre au poste de conduite.
   Premier lot : BMW, Mercedes-Benz, Toyota, Lexus. Relevé du 28/12/2026. Un équipement sans source n'est pas ajouté.
   pos  positions du sélecteur
   pal  commande de décélération ou de rapports : 'recup' (niveaux de récupération), 'plages' (S1 à S6), 'rapports' (boîte automatique)
   ou   où se trouve cette commande : 'volant' (deux palettes), 'unique' (une seule palette), 'levier' (+ et − sur le levier)
   niv  niveaux de récupération [nom, décélération en m/s² au lever de pied], du plus faible au plus fort ; dep : niveau au démarrage
   auto niveau « D Auto » disponible ; boost bouton de récupération renforcée ; rap nombre de rapports
   res  réservoir (L) ; bat batterie utilisable (kWh) ; tr côté de la trappe ; prise [côté, avant ou arrière]
   est  valeurs sans source propre au modèle, affichées comme estimées ; src sources ; absent équipements cherchés sans source suffisante */
const POSTES=(()=>{
const AD='https://www.auto-data.net/en/',MB='https://www.mbusa.com/en/owners/manuals/e-class-wagon-2024-01-s214-mbux/direct-select-lever/function-of-the-direct-select-lever',SIA='https://assets.sia.toyota.com/publications/en/om-s/',B3='https://www.press.bmwgroup.com/canada/article/attachment/T0391113EN/550340',BI='https://bmwi.bimmerpost.com/forums/showthread/2081153/b-drive-mode',IX='https://www.autouserguide.com/bmw/2025-bmw-ix-transmission-user-guide/',CLA='https://media.mercedes-benz.ch/download/14c5191a-9aab-4d5e-9b47-6a665a602359/250313-pi-mercedes-benz-cla-eng.pdf',EQE='https://media.mbusa.com/releases/the-eqe-the-new-business-avant-garde',ES='https://www.autouserguide.com/lexus/2023-lexus-es-300h-hybrid-transmission-user-guide/',EU='https://s3.amazonaws.com/cd-content.cd-1.prod.tweddle.com/';
const MBN=[['D+',0],['D',1],['D−',3]],PB='palettes au volant',CT='côté de la trappe',CP='emplacement de la prise',FR='force de récupération';
return {
i4:{pos:'PRNDB',bat:81.3,prise:['d','ar'],est:[CP,FR],src:[BI,IX,AD+'bmw-i4-g26-lci-facelift-2024-83.9-kwh-340hp-edrive40-51922'],absent:['réglage de la récupération dans le menu']},
i5:{pos:'PRNDB',bat:81.2,prise:['d','ar'],est:[FR],src:[BI,IX,'https://evguide.uk/guides/charge-port-location-guide','https://www.encycarpedia.com/fr/bmw/23-i5-edrive40-berline'],absent:[PB]},
cla:{pos:'PRND',pal:'recup',ou:'unique',niv:MBN,dep:1,auto:1,bat:85,prise:['d','ar'],est:[CP],src:[CLA,MB,AD+'mercedes-benz-cla-sedan-c174-cla-250-85-kwh-272hp-eq-technology-53915']},
eqe:{pos:'PRND',pal:'recup',ou:'volant',niv:MBN,dep:1,auto:1,bat:96,prise:['d','ar'],est:[FR],src:[EQE,MB,AD+'mercedes-benz-eqe-v295-eqe-350-105-kwh-292hp-51773']},
bz4x:{pos:'PRND',boost:1.5,bat:73,prise:['g','av'],est:[FR,'batterie : capacité brute'],src:[SIA+'OM24V6QRG/pdf/OM24V6QRG.pdf','https://www.toyota.com/bz4x/2023/faq/',AD+'toyota-bz4x-facelift-2025-73-kwh-224hp-bev-54888'],absent:['modes ECO et neige']},
rz:{pos:'PRND',pal:'recup',ou:'volant',niv:[['D1',.4],['D2',.9],['D3',1.4],['D4',1.9]],dep:1,bat:71.4,prise:['g','av'],est:[CP,FR,'batterie : capacité brute'],src:[SIA+'OM46110U/pdf/OM46110U.pdf',AD+'lexus-rz-450e-71.4-kwh-313hp-direct4-45703']},
'320d':{pos:'PRND',pal:'rapports',ou:'volant',rap:8,res:59,tr:'d',est:[CT],src:[B3,AD+'bmw-3-series-sedan-g20-lci-facelift-2022-320d-190hp-mild-hybrid-steptronic-45820']},
'330e':{pos:'PRND',pal:'rapports',ou:'volant',rap:8,res:40,bat:19.5,tr:'d',prise:['g','av'],est:[CT,'prise : avant ou arrière'],src:[B3,'https://www.manualslib.com/manual/3911675/Bmw-320e.html',AD+'bmw-3-series-sedan-g20-lci-facelift-2022-330e-292hp-plug-in-hybrid-steptronic-51864']},
'520d':{pos:'PRND',rap:8,res:60,tr:'d',est:[CT,'positions du sélecteur'],src:[AD+'bmw-5-series-sedan-g60-520d-197hp-mild-hybrid-steptronic-48717'],absent:[PB]},
'530e':{pos:'PRND',rap:8,res:60,bat:18.7,tr:'d',prise:['g','av'],est:[CT,CP,'positions du sélecteur'],src:['https://www.bmw.co.uk/en/all-models/5-series/saloon/bmw-5-series-saloon-phev-technical-data.html/bmw-530e-m-sport-pro-saloon/steptronic-transmission-with-gearshift-paddles.bmw',AD+'bmw-5-series-sedan-g60-530e-299hp-plug-in-hybrid-steptronic-49722'],absent:[PB]},
c220d:{pos:'PRND',rap:9,res:40,tr:'d',est:[CT],src:[MB,AD+'mercedes-benz-c-class-w206-c-220d-200hp-eq-boost-9g-tronic-42348'],absent:[PB]},
e220d:{pos:'PRND',rap:9,res:66,tr:'d',est:[CT],src:[MB,AD+'mercedes-benz-e-class-w214-e-220d-197hp-mild-hybrid-9g-tronic-48453'],absent:[PB]},
v220d:{pos:'PRND',rap:9,res:70,tr:'g',est:[CT],src:[MB,AD+'mercedes-benz-v-class-long-v447-facelift-2024-v-220d-163hp-9g-tronic-54362'],absent:[PB,'portes latérales coulissantes','troisième rangée']},
c300e:{pos:'PRND',rap:9,res:50,bat:19.53,tr:'d',prise:['g','ar'],est:[CT,CP],src:[MB,AD+'mercedes-benz-c-class-w206-c-300e-313hp-plug-in-hybrid-9g-tronic-44914'],absent:[PB]},
e300e:{pos:'PRND',rap:9,res:50,bat:19.5,tr:'d',prise:['g','ar'],est:[CT,CP,'batterie utilisable'],src:[MB,AD+'mercedes-benz-e-class-w214-e-300e-313hp-plug-in-hybrid-9g-tronic-48462'],absent:[PB]},
proace:{pos:'PRNDM',pal:'rapports',ou:'volant',rap:8,res:69,tr:'g',est:[CT],src:[EU+'ad4da4a2-1a3b-4cd1-82f5-3b8e5fc512dc/pdf/en_gb/6d605cc0_4353_4a72_9899_197197efb4e4.pdf',AD+'toyota-proace-verso-ii-lwb-2.0-d-4d-144hp-automatic-47307'],absent:['portes latérales coulissantes','troisième rangée']},
corolla:{pos:'PRNDB',res:43,tr:'g',est:[CT],src:[SIA+'OM24E1QRG/pdf/OM24E1QRG.pdf',AD+'toyota-corolla-xii-e210-facelift-2022-1.8-140hp-hybrid-e-cvt-48728']},
prius:{pos:'PRNDB',res:40,bat:13.6,tr:'g',prise:['d','ar'],est:[CT,CP,'batterie : capacité brute'],src:[SIA+'OM23W3QRG/pdf/OM23W3QRG.pdf',AD+'toyota-prius-v-xw60-2.0-223hp-plug-in-hybrid-e-cvt-48352'],absent:['choix des modes de conduite']},
camry:{pos:'PRNDS',pal:'plages',ou:'levier',res:50,tr:'g',est:[CT],src:[EU+'af638848-ce5b-4297-ad01-ed0635eba8d1/pdf/en_gb/c195bcf8_39f9_49af_a893_11b5ed5e4ec9.pdf',AD+'toyota-camry-viii-xv70-facelift-2020-2.5-218hp-hybrid-e-cvt-46721']},
rav4:{pos:'PRNDS',pal:'plages',ou:'levier',res:55,tr:'g',est:[CT],src:[SIA+'OM24V1QRG/pdf/OM24V1QRG.pdf',AD+'toyota-rav4-v-facelift-2021-2.5-218hp-full-hybrid-ecvt-51416'],absent:['mode électrique et mode piste']},
es300h:{pos:'PRNDS',pal:'plages',ou:'volant',res:50,tr:'g',est:[CT],src:[ES,AD+'lexus-es-vii-xz10-300h-218hp-hybrid-e-cvt-33046']},
nx350h:{pos:'PRNDS',pal:'plages',ou:'volant',res:55,tr:'g',est:[CT],src:[SIA+'OM78634U/pdf/OM78634U.pdf',AD+'lexus-nx-ii-az20-350h-244hp-hybrid-e-cvt-44648']}
}; })();
