/* VTC SIMULATOR : modèles de marque proposés au volant et dans la circulation.
   Demande du propriétaire du 28/12/2026 : vraies marques, avec un choix par motorisation. Les noms servent à désigner les modèles ;
   aucun logo, aucun fichier de constructeur. Les carrosseries sont construites par vehicules.js à partir des dimensions ci-dessous.
   Relevé du 28/12/2026. Une valeur absente de la source est estimée et nommée dans la dernière colonne : elle est affichée comme estimée.
   Colonnes : id | marque | modèle | génération | production depuis | énergie | forme | longueur | largeur sans rétroviseurs | hauteur | empattement | porte-à-faux avant (mm)
   | masse à vide (kg) | puissance (ch) | vitesse maxi (km/h) | 0 à 100 km/h (s) | Cx | places | portes | roues motrices | pneus | source | valeurs estimées
   Énergie : e électrique, d diesel, h hybride, g GPL, x voiture d'exception. */
const MARQUES_REELLES=`i4|BMW|i4 eDrive40|G26, restylée|2024|e|fast|4783|1852|1448|2856|862|2050|340|190|5.7|.24|5|5|ar|225/55R17|bmw-i4-g26-lci-facelift-2024-83.9-kwh-340hp-edrive40-51922|
i5|BMW|i5 eDrive40|G60|2023|e|tri|5060|1900|1515|2995|945|2130|340|193|6.0|.23|5|4|ar|245/45R19|https://www.encycarpedia.com/fr/bmw/23-i5-edrive40-berline|Cx, porte-à-faux
cla|Mercedes-Benz|CLA 250+|C174, électrique|2025|e|fast|4723|1855|1468|2790|916|1980|272|210|6.7|.21|5|4|ar|225/45R18|mercedes-benz-cla-sedan-c174-cla-250-85-kwh-272hp-eq-technology-53915|
eqe|Mercedes-Benz|EQE 350+|V295|2024|e|fast|4946|1961|1510|3120|896|2340|292|210|6.5|.22|5|4|ar|255/45R19|mercedes-benz-eqe-v295-eqe-350-105-kwh-292hp-51773|Cx
bz4x|Toyota|bZ4X|73 kWh, restylé|2025|e|suvc|4690|1860|1650|2850|915|2135|224|160|7.4|.29|5|5|av|235/50R20|toyota-bz4x-facelift-2025-73-kwh-224hp-bev-54888|Cx, pneus
rz|Lexus|RZ 450e|première génération|2023|e|suvc|4805|1895|1635|2850|935|2080|313|160|5.6|.28|5|5|4|235/50R20|lexus-rz-450e-71.4-kwh-313hp-direct4-45703|Cx, masse, porte-à-faux, pneus
model3|Tesla|Model 3|Grande Autonomie, restylée|2024|e|fast|4720|1850|1441|2875|868|1747|320|201|5.2|.22|5|4|ar|235/45R18|tesla-model-3-highland-facelift-2023-long-range-79-kwh-320hp-52933|Cx
modely|Tesla|Model Y|Grande Autonomie, restylé|2025|e|suvc|4790|1920|1624|2890|889|1901|299|201|5.6|.23|5|5|ar|255/45R19|tesla-model-y-juniper-facelift-2025-long-range-79-kwh-299hp-53838|Cx
id7|Volkswagen|ID.7 Pro|première génération|2023|e|fast|4961|1862|1536|2966|906|2097|286|180|6.5|.23|5|5|ar|235/50R19|volkswagen-id.7-pro-82-kwh-286hp-50072|
ioniq6|Hyundai|IONIQ 6|77 kWh, première génération|2022|e|fast|4855|1880|1495|2950|850|1950|229|185|7.4|.21|5|4|ar|225/55R18|hyundai-ioniq-6-longrange-77.4-kwh-229hp-bev-46599|
320d|BMW|320d|G20, restylée|2022|d|tri|4713|1827|1440|2851|803|1570|190|235|6.9|.25|5|4|ar|225/50R17|bmw-3-series-sedan-g20-lci-facelift-2022-320d-190hp-mild-hybrid-steptronic-45820|
520d|BMW|520d|G60|2023|d|tri|5060|1900|1515|2995|945|1775|197|233|7.3|.24|5|4|ar|225/55R18|bmw-5-series-sedan-g60-520d-197hp-mild-hybrid-steptronic-48717|
c220d|Mercedes-Benz|C 220 d|W206|2021|d|tri|4751|1820|1437|2865|800|1680|200|245|7.3|.24|5|4|ar|225/50R17|mercedes-benz-c-class-w206-c-220d-200hp-eq-boost-9g-tronic-42348|
e220d|Mercedes-Benz|E 220 d|W214|2023|d|tri|4949|1880|1468|2961|850|1915|197|238|7.6|.24|5|4|ar|225/60R17|mercedes-benz-e-class-w214-e-220d-197hp-mild-hybrid-9g-tronic-48453|Cx, porte-à-faux
v220d|Mercedes-Benz|Classe V 220 d|Long, V447, restylé|2024|d|van|5140|1928|1901|3200|895|2210|163|195|11.1|.31|8|5|ar|225/55R17|mercedes-benz-v-class-long-v447-facelift-2024-v-220d-163hp-9g-tronic-54362|Cx
proace|Toyota|Proace Verso|Long 2.0 D-4D, deuxième génération|2020|d|van|5309|1920|1890|3275|881|2074|144|180|13.0|.33|9|5|av|225/55R17|toyota-proace-verso-ii-lwb-2.0-d-4d-144hp-automatic-47307|Cx, porte-à-faux, vitesse maxi, 0 à 100 km/h
a6|Audi|A6 2.0 TDI|C9|2025|d|tri|4999|1875|1452|2923|938|1910|204|244|7.8|.26|5|4|av|225/55R18|audi-a6-limousine-c9-2.0-tdi-204hp-mild-hybrid-plus-s-tronic-54162|
passat|Volkswagen|Passat 2.0 TDI|150 ch, B9, break|2023|d|break|4917|1849|1497|2841|957|1678|150|223|9.3|.25|5|5|av|215/55R17|volkswagen-passat-variant-b9-2.0-tdi-150hp-dsg-50499|
superb|Skoda|Superb 2.0 TDI|150 ch, quatrième génération|2024|d|fast|4912|1849|1511|2837|957|1620|150|225|9.2|.24|5|5|av|215/55R17|skoda-superb-iv-2.0-tdi-150hp-dsg-51302|Cx, masse, porte-à-faux
p508|Peugeot|508 BlueHDi 130|deuxième génération, restylée|2023|d|fast|4750|1859|1403|2793|930|1482|130|208|11.1|.26|5|5|av|215/55R17|peugeot-508-ii-phase-ii-2023-1.5-bluehdi-130hp-eat8-47829|Cx, porte-à-faux
corolla|Toyota|Corolla hybride|berline 1.8, E210, restylée|2023|h|tri|4630|1780|1435|2700|935|1385|140|180|9.3|.28|5|4|av|205/55R16|toyota-corolla-xii-e210-facelift-2022-1.8-140hp-hybrid-e-cvt-48728|Cx
prius|Toyota|Prius hybride|rechargeable, XW60|2023|h|fast|4600|1780|1430|2750|950|1570|223|177|6.8|.27|5|5|av|195/50R19|toyota-prius-v-xw60-2.0-223hp-plug-in-hybrid-e-cvt-48352|Cx, porte-à-faux, vitesse maxi, 0 à 100 km/h
camry|Toyota|Camry hybride|2.5, XV70, restylée|2020|h|tri|4885|1840|1445|2825|965|1585|218|180|8.3|.27|5|4|av|235/45R18|toyota-camry-viii-xv70-facelift-2020-2.5-218hp-hybrid-e-cvt-46721|Cx, porte-à-faux
rav4|Toyota|RAV4 hybride|2.5, XA50, restylé|2021|h|suv|4600|1855|1685|2690|925|1700|218|180|8.4|.32|5|5|av|225/60R18|toyota-rav4-v-facelift-2021-2.5-218hp-full-hybrid-ecvt-51416|Cx, porte-à-faux
es300h|Lexus|ES 300h|XZ10|2018|h|tri|4975|1865|1445|2870|1005|1740|218|180|8.9|.26|5|4|av|235/45R18|lexus-es-vii-xz10-300h-218hp-hybrid-e-cvt-33046|
nx350h|Lexus|NX 350h|AZ20|2021|h|suv|4660|1865|1660|2690|1007|1810|244|200|8.7|.34|5|5|av|235/60R18|lexus-nx-ii-az20-350h-244hp-hybrid-e-cvt-44648|
330e|BMW|330e|G20, restylée|2024|h|tri|4713|1827|1446|2851|803|1835|292|230|5.9|.25|5|4|ar|225/45R18|bmw-3-series-sedan-g20-lci-facelift-2022-330e-292hp-plug-in-hybrid-steptronic-51864|porte-à-faux
530e|BMW|530e|G60|2023|h|tri|5060|1900|1515|2995|945|2005|299|230|6.3|.24|5|4|ar|245/45R19|bmw-5-series-sedan-g60-530e-299hp-plug-in-hybrid-steptronic-49722|
c300e|Mercedes-Benz|C 300 e|W206|2021|h|tri|4751|1820|1442|2865|800|2005|313|245|6.1|.25|5|4|ar|225/45R18|mercedes-benz-c-class-w206-c-300e-313hp-plug-in-hybrid-9g-tronic-44914|Cx
e300e|Mercedes-Benz|E 300 e|W214|2023|h|tri|4949|1880|1480|2961|850|2210|313|236|6.4|.24|5|4|ar|245/40R19|mercedes-benz-e-class-w214-e-300e-313hp-plug-in-hybrid-9g-tronic-48462|Cx, porte-à-faux
jogger|Dacia|Jogger Eco-G 120|7 places, restylé|2025|g|mono|4550|1784|1684|2898|833|1321|122|180|11.0|.32|7|5|av|205/60R16|dacia-jogger-facelift-2025-1.2-eco-g-120-114-122hp-lpg-7-seat-56035|Cx
bigster|Dacia|Bigster Eco-G 140|première génération|2025|g|suv|4570|1813|1662|2702|854|1478|140|180|10.0|.33|5|5|av|215/60R18|dacia-bigster-1.2-tce-eco-g-140hp-mild-hybrid-lpg-53508|Cx
cayenne|Porsche|Cayenne Coupé Electric|première génération|2026|x|suvc|4985|1980|1650|3023|930|2525|408|230|4.8|.23|4|5|4|255/55R20|https://newsroom.porsche.com/en/2026/products/porsche-the-new-cayenne-coupe-electric-42213.html|masse et empattement repris du Cayenne Electric, porte-à-faux, places
chiron|Bugatti|Chiron|première génération|2016|x|hyper|4544|2038|1212|2711|930|1995|1500|420|2.5|.36|2|2|4|285/30R20|https://www.auto-data.net/en/bugatti-chiron-8.0-w16-1500hp-awd-dsg-23587|Cx, porte-à-faux, pneus
jesko|Koenigsegg|Jesko Absolut|première génération|2020|x|hyper|4845|2030|1210|2700|1000|1390|1600|500|3.5|.278|2|2|ar|265/35R20|https://www.koenigsegg.com/technical-specifications-jesko-absolut|porte-à-faux, vitesse maxi, 0 à 100 km/h
venom|Hennessey|Venom F5|première génération|2021|x|hyper|4666|1960|1131|2800|950|1385|1842|437|3.5|.39|2|2|ar|265/35R19|https://www.hennesseyspecialvehicles.com/venom-f5/full-specifications/|porte-à-faux, 0 à 100 km/h`;
