/* Langues : le français est la source. Chaque ligne : français|anglais (US)|japonais|italien|arabe|ourdou.
   Les cours et les examens restent en français, langue de l'examen ; un bandeau le signale. */
const LANGUES={fr:['Français','fr'],en:['English (US)','en-US'],ja:['日本語','ja'],it:['Italiano','it'],ar:['العربية','ar'],ur:['اردو','ur']}, CODES=['en','ja','it','ar','ur'];
let LANG='fr'; const TR={};
`Entrée|Home|ホーム|Inizio|الرئيسية|سرورق
Cours|Lessons|講座|Corsi|الدروس|اسباق
Simulateur|Simulator|シミュレーター|Simulatore|المحاكي|سمیولیٹر
Formation VTC|VTC training|VTC講座|Formazione VTC|تكوين VTC|VTC تربیت
Outils VTC|VTC tools|VTCツール|Strumenti VTC|أدوات VTC|VTC ٹولز
Outils VTC numériques interactifs|Interactive digital VTC tools|VTCインタラクティブ・デジタルツール|Strumenti digitali interattivi VTC|أدوات VTC الرقمية التفاعلية|VTC کے انٹرایکٹو ڈیجیٹل ٹولز
Car History|Car History|自動車の歴史|Storia dell’auto|تاريخ السيارات|گاڑیوں کی تاریخ
Prenez le volant, faites des courses et gérez votre activité, sans danger.|Take the wheel, do rides and run your business, safely.|安全に運転し、乗務し、事業を管理しましょう。|Mettiti al volante, fai corse e gestisci la tua attività, senza pericolo.|تولَّ القيادة وأنجز الرحلات وأدر نشاطك دون خطر.|بغیر خطرے کے گاڑی چلائیں، سواریاں لیں اور اپنا کام سنبھالیں۔
Pour aller plus loin|Go further|さらに進む|Per approfondire|للمزيد|مزید آگے
Examens|Exams|試験|Esami|الامتحانات|امتحانات
Métier|Business|仕事|Professione|المهنة|پیشہ
Marques fictives|Fictional brands|架空ブランド|Marchi di fantasia|علامات تجارية خيالية|فرضی برانڈز
Marques fictives : les voitures portent les emblèmes J3DS et Velocity VTC Coopt, deux marques inventées pour le jeu. Sinon, une partie d’entre elles portent le nom de leur vrai modèle.|Fictional brands: cars carry the J3DS and Velocity VTC Coopt emblems, two brands invented for the game. Otherwise, some of them show the name of their real model.|架空ブランド：車にはゲーム用に作られた2つのブランド、J3DS と Velocity VTC Coopt のエンブレムが付きます。オフの場合、一部の車に実在のモデル名が表示されます。|Marchi di fantasia: le auto portano gli emblemi J3DS e Velocity VTC Coopt, due marchi inventati per il gioco. Altrimenti, alcune mostrano il nome del loro vero modello.|علامات خيالية: تحمل السيارات شعاري J3DS وVelocity VTC Coopt، وهما علامتان ابتُكرتا للعبة. وإلا فإن بعضها يحمل اسم طرازه الحقيقي.|فرضی برانڈز: گاڑیوں پر J3DS اور Velocity VTC Coopt کے نشان ہوتے ہیں، جو کھیل کے لیے بنائے گئے۔ ورنہ کچھ گاڑیوں پر ان کے اصل ماڈل کا نام ہوتا ہے۔
Formation|Training|講座一覧|Formazione|التكوين|تربیت
Code de la route|Traffic rules|交通規則|Codice della strada|قانون السير|ٹریفک قوانین
Passagers|Passengers|乗客|Passeggeri|الركاب|مسافر
Planète|Planet|地球|Pianeta|الكوكب|سیارہ
Calculs|Calculations|計算|Calcoli|الحسابات|حساب کتاب
Le poste de conduite, dans votre navigateur|The driver’s seat, in your browser|ブラウザで体験する運転席|Il posto di guida, nel tuo browser|مقعد القيادة داخل متصفحك|ڈرائیور کی نشست، آپ کے براؤزر میں
Une course, six étapes|One ride, six steps|1回の乗務、6つの段階|Una corsa, sei tappe|رحلة واحدة، ست مراحل|ایک سواری، چھ مرحلے
Avant service|Before duty|乗務前|Prima del servizio|قبل الخدمة|ڈیوٹی سے پہلے
Tour du véhicule, papiers, propreté.|Walk-around, papers, cleanliness.|車両点検、書類、清掃。|Giro del veicolo, documenti, pulizia.|جولة حول السيارة، الأوراق، النظافة.|گاڑی کا جائزہ، کاغذات، صفائی۔
Course reçue|Ride received|依頼を受信|Corsa ricevuta|استلام الرحلة|سواری موصول
Lire, vérifier la réservation, accepter.|Read, check the booking, accept.|読む、予約を確認、引き受ける。|Leggere, verificare la prenotazione, accettare.|القراءة، التحقق من الحجز، القبول.|پڑھیں، بکنگ جانچیں، قبول کریں۔
Prise en charge|Pickup|お迎え|Presa in carico|استقبال الراكب|مسافر کو بٹھانا
Accueil, bagages, ceintures.|Welcome, luggage, seat belts.|挨拶、荷物、シートベルト。|Accoglienza, bagagli, cinture.|الترحيب، الأمتعة، الأحزمة.|استقبال، سامان، سیٹ بیلٹ۔
Trajet|Drive|走行|Tragitto|المسار|سفر
Anticiper, respecter, rassurer.|Anticipate, follow the rules, reassure.|先を読む、守る、安心させる。|Anticipare, rispettare, rassicurare.|التوقّع، الاحترام، الطمأنة.|پیش بینی، پابندی، اطمینان۔
Dépose|Drop-off|降車|Arrivo|إنزال الراكب|مسافر کو اتارنا
S’arrêter au bon endroit, vérifier les oublis.|Stop in the right place, check for forgotten items.|正しい場所に停車、忘れ物を確認。|Fermarsi nel posto giusto, controllare gli oggetti dimenticati.|التوقف في المكان المناسب، التحقق من المنسيات.|درست جگہ رکیں، بھولی چیزیں دیکھیں۔
Bilan|Review|振り返り|Bilancio|الحصيلة|جائزہ
Ce qui va, ce qui se corrige.|What went well, what to improve.|良かった点、直す点。|Cosa va bene, cosa migliorare.|ما هو جيد وما يجب تصحيحه.|کیا ٹھیک ہے، کیا بہتر کرنا ہے۔
Choisir sa voiture|Choose your car|車を選ぶ|Scegliere l’auto|اختر سيارتك|اپنی گاڑی چنیں
Berline électrique|Electric sedan|電気セダン|Berlina elettrica|سيارة سيدان كهربائية|الیکٹرک سیڈان
Van 7 places|7-seat van|7人乗りバン|Van 7 posti|فان بسبعة مقاعد|7 نشستوں والی وین
Véhicule adapté PMR|Wheelchair-accessible vehicle|車いす対応車|Veicolo per disabili|مركبة مجهّزة لذوي الإعاقة|معذور افراد کے لیے گاڑی
Autonomie, recharge et récupération au freinage.|Range, charging and regenerative braking.|航続距離、充電、回生ブレーキ。|Autonomia, ricarica e recupero in frenata.|المدى والشحن واستعادة الطاقة عند الكبح.|رینج، چارجنگ اور بریک سے توانائی کی بحالی۔
Groupes et bagages : chargement et gabarit.|Groups and luggage: loading and vehicle size.|団体と荷物：積載と車体サイズ。|Gruppi e bagagli: carico e ingombro.|المجموعات والأمتعة: التحميل والأبعاد.|گروپ اور سامان: لوڈنگ اور گاڑی کا سائز۔
Rampe, ancrage du fauteuil, accompagnement.|Ramp, wheelchair anchoring, assistance.|スロープ、車いす固定、介助。|Rampa, ancoraggio della sedia, accompagnamento.|المنحدر، تثبيت الكرسي، المرافقة.|ریمپ، وہیل چیئر باندھنا، مدد۔
Disponible|Available|利用可能|Disponibile|متاح|دستیاب
Prévu|Planned|予定|Previsto|مُخطّط|منصوبے میں
BMW, Mercedes, Toyota, Lexus et d’autres marques se choisissent dans le simulateur.|BMW, Mercedes, Toyota, Lexus and other makes are chosen in the simulator.|BMW、メルセデス、トヨタ、レクサスなどの車はシミュレーターで選べます。|BMW, Mercedes, Toyota, Lexus e altre marche si scelgono nel simulatore.|تُختار سيارات بي إم دبليو ومرسيدس وتويوتا ولكزس وغيرها داخل المحاكي.|بی ایم ڈبلیو، مرسڈیز، ٹویوٹا، لیکسس اور دیگر گاڑیاں سمیولیٹر میں چنی جاتی ہیں۔
Apprendre et s’entraîner|Learn and practice|学ぶ・練習する|Imparare ed esercitarsi|التعلّم والتدرّب|سیکھیں اور مشق کریں
La formation, fiche par fiche|Training, one sheet at a time|1枚ずつ進める講座|La formazione, scheda per scheda|التكوين، بطاقة ببطاقة|تربیت، ایک ایک سبق
46 fiches en trois étapes : comprendre, voir, essayer.|46 sheets in three steps: understand, see, try.|46枚、3段階：理解する、見る、試す。|46 schede in tre tappe: capire, vedere, provare.|46 بطاقة في ثلاث مراحل: الفهم، المشاهدة، التجربة.|46 اسباق، تین مرحلے: سمجھیں، دیکھیں، آزمائیں۔
Panneaux et situations|Signs and situations|標識と場面|Segnali e situazioni|الإشارات والمواقف|اشارے اور حالات
124 panneaux dessinés et 14 situations au volant.|124 drawn signs and 14 driving situations.|標識124枚と運転場面14件。|124 segnali disegnati e 14 situazioni al volante.|124 إشارة مرسومة و14 موقفًا أثناء القيادة.|124 اشارے اور ڈرائیونگ کے 14 حالات۔
Les sept épreuves théoriques|The seven written tests|7つの学科試験|Le sette prove teoriche|الاختبارات النظرية السبعة|سات تحریری امتحان
Une épreuve à la fois ou l’examen blanc entier, copie corrigée.|One test at a time or the full mock exam, with corrections.|1科目ずつ、または模擬試験全体。採点付き。|Una prova alla volta o l’esame completo, con correzione.|اختبار واحد في كل مرة أو الامتحان التجريبي كاملًا، مع التصحيح.|ایک وقت میں ایک پرچہ یا پورا فرضی امتحان، تصحیح کے ساتھ۔
Gérer son activité|Running your business|事業を管理する|Gestire la propria attività|إدارة نشاطك|اپنا کاروبار چلانا
Neuf ateliers de calcul : prix, marge, trésorerie.|Nine calculation workshops: price, margin, cash.|9つの計算演習：料金、利益、資金繰り。|Nove laboratori di calcolo: prezzo, margine, liquidità.|تسع ورشات حساب: السعر، الهامش، السيولة.|حساب کی نو مشقیں: قیمت، منافع، نقدی۔
À propos du site|About this site|このサイトについて|Informazioni sul sito|حول الموقع|سائٹ کے بارے میں
Simulateur pédagogique : il ne remplace ni une auto-école, ni une formation agréée, ni l’examen officiel.|Training simulator: it does not replace a driving school, approved training or the official exam.|教育用シミュレーターです。教習所、認定講座、公式試験に代わるものではありません。|Simulatore didattico: non sostituisce l’autoscuola, la formazione riconosciuta né l’esame ufficiale.|محاكٍ تعليمي: لا يغني عن مدرسة القيادة ولا عن التكوين المعتمد ولا عن الامتحان الرسمي.|تعلیمی سمیولیٹر: یہ ڈرائیونگ اسکول، منظور شدہ تربیت یا سرکاری امتحان کا متبادل نہیں۔
Prenez le volant et essayez sans danger ce qui est difficile sur la route.|Take the wheel and safely try what is difficult on the road.|ハンドルを握り、路上で難しいことを安全に試しましょう。|Mettiti al volante e prova senza pericolo ciò che è difficile su strada.|تولَّ القيادة وجرّب بأمان ما هو صعب على الطريق.|اسٹیئرنگ سنبھالیں اور سڑک کی مشکل باتیں محفوظ طریقے سے آزمائیں۔
Des situations difficiles avec un client, au volant ou en texte.|Difficult situations with a customer, at the wheel or as text.|運転中またはテキストで体験する、難しい接客場面。|Situazioni difficili con un cliente, al volante o in testo.|مواقف صعبة مع زبون، أثناء القيادة أو نصيًا.|گاہک کے ساتھ مشکل حالات، ڈرائیونگ میں یا تحریر میں۔
Choisissez un lieu sur le globe et conduisez dans son paysage.|Pick a place on the globe and drive in its landscape.|地球儀で場所を選び、その風景の中を運転します。|Scegli un luogo sul globo e guida nel suo paesaggio.|اختر مكانًا على الكرة الأرضية وقُد في طبيعته.|گلوب پر جگہ چنیں اور اس کے منظر میں گاڑی چلائیں۔
Les démarches, la gestion et les calculs de votre activité.|The paperwork, management and calculations of your business.|事業の手続き、経営、計算。|Le pratiche, la gestione e i calcoli della tua attività.|إجراءات نشاطك وإدارته وحساباته.|آپ کے کاروبار کی کارروائیاں، انتظام اور حساب۔
Neuf ateliers et huit calculateurs : prix, marge, trésorerie.|Nine workshops and eight calculators: price, margin, cash.|9つの演習と8つの計算機：料金、利益、資金繰り。|Nove laboratori e otto calcolatori: prezzo, margine, liquidità.|تسع ورشات وثماني حاسبات: السعر، الهامش، السيولة.|نو مشقیں اور آٹھ کیلکولیٹر: قیمت، منافع، نقدی۔
Ici, vous êtes évalué. Pour apprendre, passez par les cours ; pour pratiquer, par le simulateur.|Here you are assessed. To learn, use the lessons; to practice, use the simulator.|ここは評価の場です。学ぶには講座へ、練習にはシミュレーターへ。|Qui vieni valutato. Per imparare, usa i corsi; per esercitarti, il simulatore.|هنا يتم تقييمك. للتعلّم اذهب إلى الدروس، وللتدرّب إلى المحاكي.|یہاں آپ کا جائزہ لیا جاتا ہے۔ سیکھنے کے لیے اسباق، مشق کے لیے سمیولیٹر۔
Histoire de l’automobile|History of the automobile|自動車の歴史|Storia dell’automobile|تاريخ السيارات|گاڑیوں کی تاریخ
La formation VTC et ses modules|VTC training and modules|VTC講座とモジュール|La formazione VTC e i moduli|تكوين VTC ووحداته|وی ٹی سی تربیت اور ماڈیولز
Contact|Contact|お問い合わせ|Contatti|اتصل بنا|رابطہ
Connexion|Sign in|ログイン|Accedi|تسجيل الدخول|لاگ ان
Mon compte|My account|マイアカウント|Il mio account|حسابي|میرا اکاؤنٹ
Administration|Administration|管理|Amministrazione|الإدارة|انتظامیہ
Sources et limites|Sources and limits|出典と限界|Fonti e limiti|المصادر والحدود|ذرائع اور حدود
☰ Menu|☰ Menu|☰ メニュー|☰ Menu|☰ القائمة|☰ مینو
← Retour|← Back|← 戻る|← Indietro|→ رجوع|→ واپس
Fermer|Close|閉じる|Chiudi|إغلاق|بند کریں
Annuler|Cancel|キャンセル|Annulla|إلغاء|منسوخ کریں
Langue|Language|言語|Lingua|اللغة|زبان
Thème clair|Light theme|ライトテーマ|Tema chiaro|المظهر الفاتح|ہلکی تھیم
Théorique|Written|学科|Teorico|النظري|تحریری
Pratique d’admission|Driving test|実技|Prova pratica|الاختبار العملي|عملی امتحان
Carte pro|Pro license|業務許可証|Tessera professionale|البطاقة المهنية|پیشہ ورانہ کارڈ
Courses|Rides|乗務|Corse|الرحلات|سواریاں
Gestion|Business|経営|Gestione|الإدارة المالية|انتظامِ کاروبار
Conduite|Driving|運転|Guida|القيادة|ڈرائیونگ
VTC SIMULATOR · projet J3DS · outil d’entraînement, données fictives. Ne remplace ni une auto-école, ni une formation agréée, ni l’examen officiel.|VTC SIMULATOR · J3DS project · practice tool with fictional data. It does not replace a driving school, approved training or the official exam.|VTC SIMULATOR · J3DSプロジェクト · 練習用ツール、データは架空です。教習所、認定講座、公式試験に代わるものではありません。|VTC SIMULATOR · progetto J3DS · strumento di esercitazione, dati fittizi. Non sostituisce l’autoscuola, la formazione riconosciuta né l’esame ufficiale.|VTC SIMULATOR · مشروع J3DS · أداة تدريب ببيانات خيالية. لا تغني عن مدرسة القيادة ولا عن التكوين المعتمد ولا عن الامتحان الرسمي.|VTC SIMULATOR · J3DS منصوبہ · مشق کا ٹول، فرضی معلومات۔ یہ ڈرائیونگ اسکول، منظور شدہ تربیت یا سرکاری امتحان کا متبادل نہیں۔
Cette page est en français, la langue de l’examen.|This page is in French, the language of the exam.|このページは試験の言語であるフランス語で書かれています。|Questa pagina è in francese, la lingua dell’esame.|هذه الصفحة بالفرنسية، وهي لغة الامتحان.|یہ صفحہ فرانسیسی میں ہے، جو امتحان کی زبان ہے۔
Certains textes de cette page restent en français.|Some text on this page is still in French.|このページの一部はフランス語のままです。|Alcuni testi di questa pagina restano in francese.|بعض نصوص هذه الصفحة لا تزال بالفرنسية.|اس صفحے کی کچھ تحریریں ابھی فرانسیسی میں ہیں۔
Bienvenue sur VTC SIMULATOR|Welcome to VTC SIMULATOR|VTC SIMULATORへようこそ|Benvenuto su VTC SIMULATOR|مرحبًا بك في VTC SIMULATOR|VTC SIMULATOR میں خوش آمدید
Le métier de chauffeur VTC, du code à la course|Becoming a private-hire driver, from the rules to the ride|VTCドライバーの仕事を、交通規則から乗務まで|Il mestiere di autista VTC, dal codice della strada alla corsa|مهنة سائق VTC، من قانون السير إلى الرحلة|وی ٹی سی ڈرائیور کا پیشہ، ٹریفک قوانین سے سواری تک
Apprenez, entraînez-vous et conduisez, à votre rythme.|Learn, practice and drive at your own pace.|自分のペースで学び、練習し、運転しましょう。|Impara, esercitati e guida al tuo ritmo.|تعلّم وتدرّب وقُد حسب وتيرتك.|اپنی رفتار سے سیکھیں، مشق کریں اور گاڑی چلائیں۔
Faire la course guidée|Take the guided ride|ガイド付き乗務を始める|Fai la corsa guidata|ابدأ الرحلة الموجّهة|رہنمائی والی سواری کریں
Ouvrir les cours|Open the lessons|講座を開く|Apri i corsi|افتح الدروس|اسباق کھولیں
C’est quoi, ce site ?|What is this site?|このサイトは何ですか？|Che cos’è questo sito?|ما هذا الموقع؟|یہ سائٹ کیا ہے؟
Un simulateur gratuit pour préparer l’examen de chauffeur VTC en France et découvrir le métier : des cours, des examens d’entraînement et une voiture à conduire en 3D.|A free simulator to prepare for the French private-hire driver (VTC) exam and discover the job: lessons, practice exams and a car to drive in 3D.|フランスのVTC（ハイヤー）ドライバー試験の準備と仕事の理解のための無料シミュレーターです。講座、練習試験、3Dで運転できる車があります。|Un simulatore gratuito per preparare l’esame di autista VTC in Francia e scoprire il mestiere: corsi, esami di prova e un’auto da guidare in 3D.|محاكٍ مجاني للتحضير لامتحان سائق VTC في فرنسا واكتشاف المهنة: دروس وامتحانات تدريبية وسيارة تقودها بتقنية ثلاثية الأبعاد.|فرانس میں وی ٹی سی ڈرائیور کے امتحان کی تیاری اور پیشے کو جاننے کے لیے ایک مفت سمیولیٹر: اسباق، مشقی امتحانات اور تھری ڈی میں چلانے کے لیے گاڑی۔
Pourquoi a-t-il été fait ?|Why was it made?|なぜ作られたのですか？|Perché è stato creato?|لماذا أُنشئ؟|یہ کیوں بنائی گئی؟
Un élève en formation VTC l’a créé pour réviser autrement : comprendre avant de retenir, et essayer sans danger ce qui est difficile sur la route. Il le partage avec sa promotion.|A VTC trainee created it to study differently: understand before memorizing, and safely try what is hard on the road. He shares it with his class.|VTC講座の受講生が、暗記の前に理解し、路上で難しいことを安全に試すという新しい学び方のために作り、同期の仲間と共有しています。|Un allievo del corso VTC l’ha creato per studiare in modo diverso: capire prima di memorizzare e provare senza pericolo ciò che è difficile su strada. Lo condivide con i compagni di corso.|أنشأه متدرّب في تكوين VTC ليراجع بطريقة مختلفة: الفهم قبل الحفظ، وتجربة ما يصعب على الطريق دون خطر. وهو يشاركه مع زملاء دفعته.|وی ٹی سی کے ایک زیرِ تربیت طالبِ علم نے اسے مختلف انداز سے پڑھنے کے لیے بنایا: یاد کرنے سے پہلے سمجھنا، اور سڑک کی مشکل چیزیں بغیر خطرے کے آزمانا۔ وہ اسے اپنے ہم جماعتوں کے ساتھ بانٹتے ہیں۔
Pour qui ?|Who is it for?|誰のためのものですか？|Per chi?|لمن هو؟|کس کے لیے؟
Pour les candidats à l’examen, les chauffeurs qui débutent et les curieux. Aucun compte n’est obligatoire.|For exam candidates, new drivers and curious people. No account is required.|受験者、新人ドライバー、興味のある方のためです。アカウントは必須ではありません。|Per i candidati all’esame, gli autisti alle prime armi e i curiosi. Nessun account è obbligatorio.|للمترشحين للامتحان والسائقين المبتدئين والفضوليين. لا يلزم أي حساب.|امتحان کے امیدواروں، نئے ڈرائیوروں اور دلچسپی رکھنے والوں کے لیے۔ اکاؤنٹ لازمی نہیں۔
Ce qu’il ne fait pas|What it does not do|できないこと|Che cosa non fa|ما لا يفعله|یہ کیا نہیں کرتی
Il ne remplace ni une formation agréée, ni les textes officiels. Les questions sont créées pour s’entraîner et les personnages sont inventés.|It does not replace approved training or the official texts. The questions were written for practice and the characters are invented.|認定講座や公式文書に代わるものではありません。問題は練習用に作成され、登場人物は架空です。|Non sostituisce una formazione riconosciuta né i testi ufficiali. Le domande sono create per esercitarsi e i personaggi sono inventati.|لا يغني عن التكوين المعتمد ولا عن النصوص الرسمية. الأسئلة أُعدّت للتدريب والشخصيات خيالية.|یہ منظور شدہ تربیت یا سرکاری متن کا متبادل نہیں۔ سوالات مشق کے لیے بنائے گئے ہیں اور کردار فرضی ہیں۔
Votre parcours|Your path|あなたの学習ルート|Il tuo percorso|مسارك|آپ کا سفر
Votre prénom|Your first name|名前|Il tuo nome|اسمك|آپ کا نام
Prénom|First name|名前|Nome|الاسم|نام
Suivez les étapes dans l’ordre, ou choisissez librement.|Follow the steps in order, or choose freely.|順番に進めても、自由に選んでもかまいません。|Segui le tappe in ordine oppure scegli liberamente.|اتبع الخطوات بالترتيب أو اختر بحرية.|مراحل ترتیب سے مکمل کریں یا آزادی سے چنیں۔
1. Formation|1. Training|1. 講座|1. Formazione|1. التكوين|1. تربیت
2. Examen théorique|2. Written exam|2. 学科試験|2. Esame teorico|2. الامتحان النظري|2. تحریری امتحان
3. Examen pratique|3. Driving test|3. 実技試験|3. Esame pratico|3. الامتحان العملي|3. عملی امتحان
4. Carte professionnelle|4. Professional license|4. 業務許可証|4. Tessera professionale|4. البطاقة المهنية|4. پیشہ ورانہ کارڈ
5. Activité de chauffeur|5. Working as a driver|5. ドライバーの仕事|5. Attività di autista|5. نشاط السائق|5. ڈرائیور کا کام
Conduite libre|Free driving|自由運転|Guida libera|قيادة حرة|آزاد ڈرائیونگ
Parcours VTC en 46 fiches, panneaux, calculs et préparation des 7 épreuves.|VTC course in 46 sheets, road signs, calculations and preparation for the 7 tests.|46シートのVTC講座、標識、計算、7科目の準備。|Percorso VTC in 46 schede, segnali, calcoli e preparazione delle 7 prove.|مسار VTC في 46 بطاقة وإشارات وحسابات وتحضير للاختبارات السبعة.|46 اسباق، نشانیاں، حساب اور 7 پرچوں کی تیاری۔
7 épreuves écrites chronométrées (QCM et QRC), bilan d’admissibilité.|7 timed written tests (multiple choice and short answers), pass summary.|時間制限付き筆記7科目（選択式と記述式）と合否の結果。|7 prove scritte a tempo (scelta multipla e risposte brevi), esito finale.|7 اختبارات كتابية موقوتة (اختيار من متعدد وأسئلة قصيرة) مع حصيلة القبول.|وقت کے ساتھ 7 تحریری پرچے (کثیر انتخابی اور مختصر جواب) اور نتیجہ۔
Course VTC simulée : préparation, conduite ≥ 20 min, relation client, facturation.|Simulated VTC ride: preparation, 20+ min of driving, customer relations, billing.|模擬乗務：準備、20分以上の運転、接客、請求。|Corsa VTC simulata: preparazione, guida ≥ 20 min, relazione con il cliente, fattura.|رحلة VTC محاكاة: التحضير، قيادة 20 دقيقة على الأقل، علاقة الزبون، الفوترة.|فرضی سواری: تیاری، کم از کم 20 منٹ ڈرائیونگ، گاہک سے برتاؤ، بل۔
Visite médicale, préfecture, création de l’entreprise, registre VTC.|Medical check, prefecture, setting up the business, VTC register.|健康診断、県庁、起業、VTC登録。|Visita medica, prefettura, creazione dell’impresa, registro VTC.|الفحص الطبي، المحافظة، إنشاء الشركة، سجل VTC.|طبی معائنہ، پریفیکچر، کاروبار کا قیام، وی ٹی سی رجسٹر۔
Courses, clients, revenus et gestion de votre activité.|Rides, customers, income and running your business.|乗務、顧客、収入、経営。|Corse, clienti, ricavi e gestione della tua attività.|الرحلات والزبائن والدخل وإدارة نشاطك.|سواریاں، گاہک، آمدنی اور کاروبار۔
Entraînez-vous sur toutes les routes, de jour, de nuit, sous la pluie, ou sur le parcours de tous les panneaux.|Practice on every road, by day, at night, in the rain, or on the all-signs course.|昼、夜、雨、または全標識コースで、あらゆる道を練習。|Esercitati su tutte le strade, di giorno, di notte, con la pioggia o sul percorso di tutti i segnali.|تدرّب على كل الطرق نهارًا وليلًا وتحت المطر أو على مسار كل الإشارات.|دن، رات، بارش میں یا تمام نشانیوں والے راستے پر مشق کریں۔
Continuer la formation|Continue training|講座を続ける|Continua la formazione|تابع التكوين|تربیت جاری رکھیں
Passer l’examen|Take the exam|試験を受ける|Fai l’esame|اجتز الامتحان|امتحان دیں
Revoir mes résultats|See my results|結果を見る|Rivedi i miei risultati|عرض نتائجي|میرے نتائج دیکھیں
Accessible après l’admissibilité|Available after passing the written exam|学科合格後に利用可能|Accessibile dopo l’idoneità|متاح بعد النجاح النظري|تحریری کامیابی کے بعد دستیاب
Accessible après l’admission|Available after passing the driving test|実技合格後に利用可能|Accessibile dopo l’ammissione|متاح بعد النجاح العملي|عملی کامیابی کے بعد دستیاب
Accessible après la carte pro|Available after the pro license|許可証取得後に利用可能|Accessibile dopo la tessera|متاح بعد البطاقة المهنية|کارڈ کے بعد دستیاب
Passer l’épreuve|Take the test|試験を受ける|Fai la prova|اجتز الاختبار|امتحان دیں
Faire les démarches|Do the paperwork|手続きをする|Avvia le pratiche|قم بالإجراءات|کارروائی کریں
Prendre le volant|Take the wheel|ハンドルを握る|Mettiti al volante|تولَّ القيادة|گاڑی چلائیں
Conduire|Drive|運転する|Guida|قُد|چلائیں
Une question, une erreur dans un cours, une idée ? Écrivez-nous.|A question, a mistake in a lesson, an idea? Write to us.|質問、講座の誤り、アイデアがあればお送りください。|Una domanda, un errore in un corso, un’idea? Scrivici.|سؤال أو خطأ في درس أو فكرة؟ اكتب إلينا.|کوئی سوال، سبق میں غلطی یا خیال؟ ہمیں لکھیں۔
Votre adresse e-mail|Your email address|メールアドレス|Il tuo indirizzo e-mail|بريدك الإلكتروني|آپ کا ای میل پتہ
Adresse e-mail|Email address|メールアドレス|Indirizzo e-mail|البريد الإلكتروني|ای میل پتہ
Votre message|Your message|メッセージ|Il tuo messaggio|رسالتك|آپ کا پیغام
Votre adresse sert seulement à vous répondre.|Your address is only used to reply to you.|アドレスは返信のためだけに使用します。|Il tuo indirizzo serve solo per risponderti.|يُستخدم بريدك للرد عليك فقط.|آپ کا پتہ صرف جواب دینے کے لیے استعمال ہوگا۔
Envoyer le message|Send message|送信|Invia il messaggio|أرسل الرسالة|پیغام بھیجیں
Message envoyé. Merci.|Message sent. Thank you.|送信しました。ありがとうございます。|Messaggio inviato. Grazie.|أُرسلت الرسالة. شكرًا.|پیغام بھیج دیا گیا۔ شکریہ۔
Envoi en cours…|Sending…|送信中…|Invio in corso…|جارٍ الإرسال…|بھیجا جا رہا ہے…
Disponible sur le site en ligne|Available on the online site|オンライン版で利用できます|Disponibile sul sito online|متاح على الموقع المتصل بالإنترنت|آن لائن سائٹ پر دستیاب
Cette copie fonctionne sans serveur. Votre progression reste sur cet appareil et rien n’est envoyé.|This copy runs without a server. Your progress stays on this device and nothing is sent.|この版はサーバーなしで動作します。進み具合はこの端末に残り、何も送信されません。|Questa copia funziona senza server. I tuoi progressi restano su questo dispositivo e nulla viene inviato.|تعمل هذه النسخة دون خادم. يبقى تقدّمك على هذا الجهاز ولا يُرسل أي شيء.|یہ نقل سرور کے بغیر چلتی ہے۔ آپ کی پیش رفت اسی آلے پر رہتی ہے اور کچھ نہیں بھیجا جاتا۔
Se connecter|Sign in|ログイン|Accedi|سجّل الدخول|لاگ ان کریں
Accès réservé|Restricted access|関係者専用|Accesso riservato|دخول مخصّص|محدود رسائی
Mot de passe|Password|パスワード|Password|كلمة المرور|پاس ورڈ
Mot de passe oublié ?|Forgot password?|パスワードをお忘れですか？|Password dimenticata?|هل نسيت كلمة المرور؟|پاس ورڈ بھول گئے؟
Mot de passe oublié|Forgot password|パスワードを忘れた場合|Password dimenticata|نسيت كلمة المرور|پاس ورڈ بھول گئے
Nouveau mot de passe|New password|新しいパスワード|Nuova password|كلمة مرور جديدة|نیا پاس ورڈ
Afficher le mot de passe|Show password|パスワードを表示|Mostra la password|إظهار كلمة المرور|پاس ورڈ دکھائیں
Masquer le mot de passe|Hide password|パスワードを隠す|Nascondi la password|إخفاء كلمة المرور|پاس ورڈ چھپائیں
Continuer|Continue|続ける|Continua|متابعة|جاری رکھیں
Créer mon compte|Create my account|アカウントを作成|Crea il mio account|أنشئ حسابي|میرا اکاؤنٹ بنائیں
J’ai déjà un compte|I already have an account|アカウントを持っています|Ho già un account|لديّ حساب بالفعل|میرا اکاؤنٹ پہلے سے ہے
Au moins 12 caractères. Une phrase est facile à retenir.|At least 12 characters. A sentence is easy to remember.|12文字以上。文にすると覚えやすくなります。|Almeno 12 caratteri. Una frase è facile da ricordare.|12 حرفًا على الأقل. الجملة سهلة التذكّر.|کم از کم 12 حروف۔ ایک جملہ یاد رکھنا آسان ہے۔
Nous gardons votre prénom, votre adresse et la progression que vous choisissez d’envoyer. Vous pouvez tout supprimer.|We keep your first name, your address and the progress you choose to send. You can delete everything.|名前、アドレス、送信を選んだ進み具合を保存します。すべて削除できます。|Conserviamo il tuo nome, il tuo indirizzo e i progressi che scegli di inviare. Puoi cancellare tutto.|نحتفظ باسمك وبريدك والتقدّم الذي تختار إرساله. يمكنك حذف كل شيء.|ہم آپ کا نام، پتہ اور وہ پیش رفت رکھتے ہیں جو آپ بھیجنا چاہیں۔ آپ سب کچھ حذف کر سکتے ہیں۔
Vérification|Verification|確認|Verifica|التحقّق|تصدیق
Recevoir mon code|Get my code|コードの受け取り方法|Ricevi il codice|استلام الرمز|کوڈ حاصل کریں
Par e-mail|By email|メール|Per e-mail|بالبريد الإلكتروني|ای میل سے
Par SMS|By text message|SMS|Per SMS|برسالة نصية|ایس ایم ایس سے
Le SMS demande un numéro confirmé dans votre compte.|Text messages require a confirmed number in your account.|SMSを使うには、アカウントで番号を確認する必要があります。|L’SMS richiede un numero confermato nel tuo account.|تتطلب الرسالة النصية رقمًا مؤكدًا في حسابك.|ایس ایم ایس کے لیے آپ کے اکاؤنٹ میں تصدیق شدہ نمبر ضروری ہے۔
Envoyer le code|Send the code|コードを送信|Invia il codice|أرسل الرمز|کوڈ بھیجیں
Envoyer un autre code|Send another code|別のコードを送信|Invia un altro codice|أرسل رمزًا آخر|دوسرا کوڈ بھیجیں
Code reçu|Code received|受け取ったコード|Codice ricevuto|الرمز المستلم|موصول ہونے والا کوڈ
8 lettres et chiffres, valables 10 minutes. Pensez à regarder dans les courriers indésirables.|8 letters and digits, valid for 10 minutes. Check your spam folder too.|英数字8文字、有効期限10分。迷惑メールもご確認ください。|8 lettere e cifre, valide 10 minuti. Controlla anche la posta indesiderata.|8 أحرف وأرقام، صالحة 10 دقائق. تحقّق أيضًا من البريد غير المرغوب فيه.|8 حروف اور ہندسے، 10 منٹ تک درست۔ اسپام فولڈر بھی دیکھیں۔
Valider le code|Confirm the code|コードを確認|Conferma il codice|تأكيد الرمز|کوڈ کی تصدیق کریں
Recommencer|Start over|やり直す|Ricomincia|ابدأ من جديد|دوبارہ شروع کریں
Si un compte existe avec cette adresse, un code vient d’être envoyé.|If an account exists with this address, a code has just been sent.|このアドレスのアカウントがある場合、コードを送信しました。|Se esiste un account con questo indirizzo, è stato appena inviato un codice.|إذا كان هناك حساب بهذا العنوان، فقد أُرسل رمز للتو.|اگر اس پتے سے اکاؤنٹ موجود ہے تو کوڈ بھیج دیا گیا ہے۔
Changer le mot de passe|Change password|パスワードを変更|Cambia la password|غيّر كلمة المرور|پاس ورڈ تبدیل کریں
Mot de passe changé. Connectez-vous.|Password changed. Please sign in.|パスワードを変更しました。ログインしてください。|Password cambiata. Accedi.|تم تغيير كلمة المرور. سجّل الدخول.|پاس ورڈ بدل گیا۔ لاگ ان کریں۔
Un nouveau code vient d’être envoyé.|A new code has just been sent.|新しいコードを送信しました。|È stato inviato un nuovo codice.|أُرسل رمز جديد للتو.|نیا کوڈ بھیج دیا گیا ہے۔
Téléphone|Phone|電話番号|Telefono|الهاتف|فون
Téléphone mobile|Mobile phone|携帯電話番号|Cellulare|الهاتف المحمول|موبائل فون
Se déconnecter|Sign out|ログアウト|Esci|تسجيل الخروج|لاگ آؤٹ
Ma progression|My progress|学習の進み具合|I miei progressi|تقدّمي|میری پیش رفت
Votre progression est gardée sur cet appareil. Vous seul décidez de la copier sur votre compte.|Your progress is kept on this device. Only you decide to copy it to your account.|進み具合はこの端末に保存されます。アカウントへのコピーはご自身で決められます。|I progressi sono conservati su questo dispositivo. Solo tu decidi se copiarli sul tuo account.|يُحفظ تقدّمك على هذا الجهاز. وأنت وحدك تقرّر نسخه إلى حسابك.|آپ کی پیش رفت اسی آلے پر محفوظ ہے۔ اسے اکاؤنٹ میں نقل کرنے کا فیصلہ صرف آپ کا ہے۔
L’administrateur ne voit ni vos réponses, ni vos notes, ni vos résultats.|The administrator cannot see your answers, notes or results.|管理者は回答、メモ、結果を見ることができません。|L’amministratore non vede né le tue risposte, né i tuoi appunti, né i tuoi risultati.|لا يرى المسؤول إجاباتك ولا ملاحظاتك ولا نتائجك.|منتظم آپ کے جوابات، نوٹس یا نتائج نہیں دیکھ سکتا۔
Copier vers mon compte|Copy to my account|アカウントにコピー|Copia sul mio account|انسخ إلى حسابي|میرے اکاؤنٹ میں نقل کریں
Reprendre depuis mon compte|Restore from my account|アカウントから復元|Riprendi dal mio account|استعد من حسابي|میرے اکاؤنٹ سے بحال کریں
Reprendre depuis mon compte ?|Restore from my account?|アカウントから復元しますか？|Riprendere dal mio account?|هل تريد الاستعادة من حسابك؟|اکاؤنٹ سے بحال کریں؟
La progression de cet appareil sera remplacée par celle de votre compte.|The progress on this device will be replaced by the one in your account.|この端末の進み具合は、アカウントの内容に置き換えられます。|I progressi di questo dispositivo saranno sostituiti da quelli del tuo account.|سيُستبدل تقدّم هذا الجهاز بالتقدّم المحفوظ في حسابك.|اس آلے کی پیش رفت آپ کے اکاؤنٹ والی سے بدل جائے گی۔
Remplacer|Replace|置き換える|Sostituisci|استبدل|بدل دیں
Dernière copie :|Last copy:|最後のコピー：|Ultima copia:|آخر نسخة:|آخری نقل:
Progression copiée sur votre compte.|Progress copied to your account.|アカウントにコピーしました。|Progressi copiati sul tuo account.|نُسخ تقدّمك إلى حسابك.|پیش رفت اکاؤنٹ میں نقل ہو گئی۔
Progression reprise sur cet appareil.|Progress restored on this device.|この端末に復元しました。|Progressi ripristinati su questo dispositivo.|استُعيد التقدّم على هذا الجهاز.|پیش رفت اس آلے پر بحال ہو گئی۔
Aucune progression sur votre compte.|No progress in your account.|アカウントに保存された進み具合はありません。|Nessun progresso sul tuo account.|لا يوجد تقدّم في حسابك.|اکاؤنٹ میں کوئی پیش رفت نہیں۔
Recevoir les codes par SMS|Get codes by text message|SMSでコードを受け取る|Ricevi i codici per SMS|استلام الرموز برسالة نصية|کوڈ ایس ایم ایس سے حاصل کریں
Confirmer ce numéro|Confirm this number|この番号を確認|Conferma questo numero|أكّد هذا الرقم|اس نمبر کی تصدیق کریں
Supprimer mon compte|Delete my account|アカウントを削除|Elimina il mio account|احذف حسابي|میرا اکاؤنٹ حذف کریں
Votre compte et la progression copiée en ligne sont effacés. La progression de cet appareil reste.|Your account and the progress copied online are erased. The progress on this device stays.|アカウントとオンラインの進み具合が消去されます。この端末の内容は残ります。|Il tuo account e i progressi copiati online vengono cancellati. Quelli di questo dispositivo restano.|يُحذف حسابك والتقدّم المنسوخ على الإنترنت. ويبقى تقدّم هذا الجهاز.|آپ کا اکاؤنٹ اور آن لائن نقل شدہ پیش رفت مٹ جائے گی۔ اس آلے کی پیش رفت باقی رہے گی۔
Supprimer votre compte ?|Delete your account?|アカウントを削除しますか？|Eliminare il tuo account?|هل تريد حذف حسابك؟|اپنا اکاؤنٹ حذف کریں؟
Cette suppression est définitive.|This cannot be undone.|この操作は取り消せません。|L’eliminazione è definitiva.|هذا الحذف نهائي.|یہ عمل واپس نہیں ہو سکتا۔
Supprimer|Delete|削除|Elimina|احذف|حذف کریں
Élèves inscrits|Registered students|登録済みの受講生|Allievi iscritti|المتدرّبون المسجّلون|رجسٹرڈ طلبہ
Le prénom et l’adresse, rien d’autre : les résultats appartiennent aux élèves.|First name and address, nothing else: results belong to the students.|名前とアドレスのみ。結果は受講生本人のものです。|Il nome e l’indirizzo, nient’altro: i risultati appartengono agli allievi.|الاسم والبريد فقط: النتائج ملك للمتدرّبين.|صرف نام اور پتہ: نتائج طلبہ کی ملکیت ہیں۔
Adresse ou mot de passe incorrect.|Incorrect address or password.|アドレスまたはパスワードが正しくありません。|Indirizzo o password non corretti.|البريد أو كلمة المرور غير صحيحة.|پتہ یا پاس ورڈ غلط ہے۔
Code incorrect ou expiré. Vérifiez-le ou demandez-en un autre.|Incorrect or expired code. Check it or ask for another one.|コードが間違っているか期限切れです。確認するか、再送してください。|Codice errato o scaduto. Controllalo o chiedine un altro.|الرمز غير صحيح أو منتهي الصلاحية. تحقّق منه أو اطلب رمزًا آخر.|کوڈ غلط یا پرانا ہے۔ دوبارہ دیکھیں یا نیا کوڈ مانگیں۔
Cette demande a expiré. Recommencez.|This request has expired. Start over.|この申請は期限切れです。最初からやり直してください。|Questa richiesta è scaduta. Ricomincia.|انتهت صلاحية هذا الطلب. ابدأ من جديد.|یہ درخواست ختم ہو چکی۔ دوبارہ شروع کریں۔
Trop d’essais. Réessayez dans quelques minutes.|Too many attempts. Try again in a few minutes.|試行回数が多すぎます。数分後にお試しください。|Troppi tentativi. Riprova tra qualche minuto.|محاولات كثيرة. أعد المحاولة بعد بضع دقائق.|بہت زیادہ کوششیں۔ چند منٹ بعد دوبارہ کوشش کریں۔
Patientez 45 secondes avant de demander un autre code.|Wait 45 seconds before asking for another code.|次のコードを請求するまで45秒お待ちください。|Attendi 45 secondi prima di chiedere un altro codice.|انتظر 45 ثانية قبل طلب رمز آخر.|دوسرا کوڈ مانگنے سے پہلے 45 سیکنڈ انتظار کریں۔
Le code n’a pas pu être envoyé. Essayez l’autre moyen ou réessayez plus tard.|The code could not be sent. Try the other option or try again later.|コードを送信できませんでした。別の方法を選ぶか、後でお試しください。|Non è stato possibile inviare il codice. Prova l’altro metodo o riprova più tardi.|تعذّر إرسال الرمز. جرّب الوسيلة الأخرى أو أعد المحاولة لاحقًا.|کوڈ نہیں بھیجا جا سکا۔ دوسرا طریقہ آزمائیں یا بعد میں کوشش کریں۔
Vérifiez l’adresse e-mail.|Check the email address.|メールアドレスを確認してください。|Controlla l’indirizzo e-mail.|تحقّق من البريد الإلكتروني.|ای میل پتہ چیک کریں۔
Le mot de passe doit avoir au moins 12 caractères.|The password must have at least 12 characters.|パスワードは12文字以上にしてください。|La password deve avere almeno 12 caratteri.|يجب أن تتكوّن كلمة المرور من 12 حرفًا على الأقل.|پاس ورڈ کم از کم 12 حروف کا ہونا چاہیے۔
Vérifiez le numéro de téléphone.|Check the phone number.|電話番号を確認してください。|Controlla il numero di telefono.|تحقّق من رقم الهاتف.|فون نمبر چیک کریں۔
Écrivez votre prénom.|Enter your first name.|名前を入力してください。|Scrivi il tuo nome.|اكتب اسمك.|اپنا نام لکھیں۔
Écrivez un message d’au moins 10 caractères.|Write a message of at least 10 characters.|10文字以上のメッセージを入力してください。|Scrivi un messaggio di almeno 10 caratteri.|اكتب رسالة من 10 أحرف على الأقل.|کم از کم 10 حروف کا پیغام لکھیں۔
Votre session est terminée. Reconnectez-vous.|Your session has ended. Sign in again.|セッションが終了しました。再度ログインしてください。|La sessione è terminata. Accedi di nuovo.|انتهت جلستك. سجّل الدخول مجددًا.|آپ کا سیشن ختم ہو گیا۔ دوبارہ لاگ ان کریں۔
Cette page est réservée à l’administration.|This page is for administrators only.|このページは管理者専用です。|Questa pagina è riservata all’amministrazione.|هذه الصفحة مخصّصة للإدارة.|یہ صفحہ صرف انتظامیہ کے لیے ہے۔
L’envoi par SMS n’est pas activé sur ce site.|Text messages are not enabled on this site.|このサイトではSMS送信が有効になっていません。|L’invio per SMS non è attivo su questo sito.|إرسال الرسائل النصية غير مفعّل في هذا الموقع.|اس سائٹ پر ایس ایم ایس فعال نہیں ہے۔
La messagerie du site n’est pas encore activée.|The site’s messaging is not enabled yet.|サイトのメッセージ機能はまだ有効ではありません。|La messaggistica del sito non è ancora attiva.|مراسلة الموقع غير مفعّلة بعد.|سائٹ کی پیغام رسانی ابھی فعال نہیں۔
Le service ne répond pas. Réessayez plus tard.|The service is not responding. Try again later.|サービスが応答しません。後でお試しください。|Il servizio non risponde. Riprova più tardi.|الخدمة لا تستجيب. أعد المحاولة لاحقًا.|سروس جواب نہیں دے رہی۔ بعد میں کوشش کریں۔
Examen théorique|Written exam|学科試験|Esame teorico|الامتحان النظري|تحریری امتحان
Examen pratique d’admission|Driving test|実技試験|Esame pratico di ammissione|الامتحان العملي للقبول|عملی امتحان
Sept épreuves écrites. Passez-en une seule, ou toutes à la suite.|Seven written tests. Take just one, or all in a row.|筆記7科目。1科目だけでも、続けて全部でも受けられます。|Sette prove scritte. Fanne una sola o tutte di seguito.|سبعة اختبارات كتابية. اجتز واحدًا فقط أو كلها تباعًا.|سات تحریری پرچے۔ ایک دیں یا سب ایک ساتھ۔
Préparation, conduite, relation client et facturation, notées sur 20.|Preparation, driving, customer relations and billing, graded out of 20.|準備、運転、接客、請求を20点満点で採点。|Preparazione, guida, relazione con il cliente e fattura, con voto su 20.|التحضير والقيادة وعلاقة الزبون والفوترة، بعلامة من 20.|تیاری، ڈرائیونگ، گاہک سے برتاؤ اور بل، 20 میں سے نمبر۔
Meilleure moyenne|Best average|最高平均点|Media migliore|أفضل معدل|بہترین اوسط
Meilleure note|Best grade|最高得点|Voto migliore|أفضل علامة|بہترین نمبر
Admissible|Written exam passed|学科合格|Idoneo|مقبول في النظري|تحریری میں کامیاب
Admis|Passed|合格|Ammesso|ناجح|کامیاب
à faire|to do|未実施|da fare|لم يُنجز|باقی ہے
pas encore|not yet|まだ|non ancora|ليس بعد|ابھی نہیں
oui|yes|はい|sì|نعم|ہاں
Ouvrir le théorique|Open the written exam|学科試験を開く|Apri il teorico|افتح النظري|تحریری امتحان کھولیں
Reprendre ma copie|Resume my paper|答案を再開|Riprendi il mio compito|تابع ورقتي|اپنا پرچہ جاری رکھیں
Ouvrir la pratique|Open the driving test|実技を開く|Apri la prova pratica|افتح العملي|عملی امتحان کھولیں
Déroulement et critères|How it works and criteria|流れと基準|Svolgimento e criteri|السير والمعايير|طریقہ اور معیار
Les démarches, de la visite médicale à la vignette.|The paperwork, from the medical check to the vehicle sticker.|健康診断からステッカーまでの手続き。|Le pratiche, dalla visita medica al contrassegno.|الإجراءات من الفحص الطبي إلى الملصق.|طبی معائنے سے اسٹیکر تک کی کارروائی۔
Acceptez une demande, conduisez le client, éditez la note.|Accept a request, drive the customer, issue the receipt.|依頼を受け、お客様を運び、領収書を発行します。|Accetta una richiesta, accompagna il cliente, emetti la ricevuta.|اقبل طلبًا وأوصل الزبون وأصدر الإيصال.|درخواست قبول کریں، گاہک کو پہنچائیں، رسید دیں۔
Chiffre d’affaires, marge, résultat et trésorerie de vos courses.|Revenue, margin, profit and cash from your rides.|乗務の売上、粗利、損益、資金。|Fatturato, margine, risultato e liquidità delle tue corse.|رقم المعاملات والهامش والنتيجة والسيولة لرحلاتك.|آپ کی سواریوں کی آمدنی، منافع، نتیجہ اور نقدی۔
Course guidée, conduite libre et exposition des panneaux.|Guided ride, free driving and road sign display.|ガイド付き乗務、自由運転、標識の展示。|Corsa guidata, guida libera ed esposizione dei segnali.|رحلة موجّهة وقيادة حرة وعرض الإشارات.|رہنمائی والی سواری، آزاد ڈرائیونگ اور نشانیوں کی نمائش۔
Étapes faites|Steps done|完了した手順|Tappe fatte|الخطوات المنجزة|مکمل مراحل
Courses faites|Rides done|乗務数|Corse fatte|الرحلات المنجزة|مکمل سواریاں
Points de permis|License points|免許の点数|Punti patente|نقاط الرخصة|لائسنس پوائنٹس
CA HT|Revenue before tax|売上（税抜）|Fatturato al netto IVA|رقم المعاملات دون ضريبة|ٹیکس سے پہلے آمدنی
Résultat avant impôt|Profit before tax|税引前利益|Risultato prima delle imposte|النتيجة قبل الضريبة|ٹیکس سے پہلے منافع
Véhicule|Vehicle|車両|Veicolo|المركبة|گاڑی
Heure|Time|時刻|Ora|الساعة|وقت
Destination|Destination|目的地|Destinazione|الوجهة|منزل
Vitesse|Speed|速度|Velocità|السرعة|رفتار
Limite|Limit|制限|Limite|الحد|حد
Reste|Left|残り|Resta|المتبقي|باقی
À surveiller|Watch for|注意|Da osservare|انتبه إلى|دھیان دیں
Étapes|Steps|手順|Tappe|الخطوات|مراحل
Places|Seats|座席|Posti|المقاعد|نشستیں
Équip.|Controls|装備|Dotaz.|التجهيزات|آلات
Feux|Lights|ライト|Luci|الأضواء|لائٹس
Klaxon|Horn|クラクション|Clacson|المنبّه|ہارن
Vue 2D|2D view|2D表示|Vista 2D|عرض ثنائي|2D منظر
Vue 3D|3D view|3D表示|Vista 3D|عرض ثلاثي|3D منظر
Volant : glissez|Wheel: slide|ハンドル：スライド|Volante: scorri|المقود: اسحب|اسٹیئرنگ: گھسیٹیں
Frein|Brake|ブレーキ|Freno|الفرامل|بریک
Accél.|Gas|アクセル|Gas|الوقود|ایکسلریٹر
Menu|Menu|メニュー|Menu|القائمة|مینو
Reprendre|Resume|再開|Riprendi|متابعة|جاری رکھیں
Quitter|Quit|終了|Esci|خروج|چھوڑیں
Quitter la conduite ?|Quit driving?|運転を終了しますか？|Uscire dalla guida?|إنهاء القيادة؟|ڈرائیونگ چھوڑیں؟
La course s’arrête ici.|The ride stops here.|乗務はここで終わります。|La corsa finisce qui.|تتوقف الرحلة هنا.|سواری یہیں ختم ہو جائے گی۔
Démarrer|Start|始動|Avvia|تشغيل|اسٹارٹ
Couper le contact|Switch off|電源を切る|Spegni|إطفاء المحرك|گاڑی بند کریں
Frein de stationnement|Parking brake|駐車ブレーキ|Freno di stazionamento|فرامل التوقف|پارکنگ بریک
Démarrage|Starting|始動|Avviamento|التشغيل|آغاز
Voir et être vu|See and be seen|視界とライト|Vedere ed essere visti|الرؤية والظهور|دیکھنا اور دکھائی دینا
Essuie-glaces|Wipers|ワイパー|Tergicristalli|المسّاحات|وائپر
Lave-glace|Washer|ウォッシャー|Lavavetri|غسل الزجاج|شیشہ دھونا
Croisement|Low beam|ロービーム|Anabbaglianti|الأضواء المنخفضة|لو بیم
Feux de route|High beam|ハイビーム|Abbaglianti|الأضواء العالية|ہائی بیم
Désembuage|Defog|曇り取り|Disappannamento|إزالة الضباب|دھند صاف کریں
Plafonnier|Dome light|室内灯|Luce interna|الإضاءة الداخلية|اندرونی لائٹ
Vitres|Windows|窓|Finestrini|النوافذ|کھڑکیاں
Portes, coffre et alarme|Doors, trunk and alarm|ドア、トランク、警報|Porte, bagagliaio e allarme|الأبواب والصندوق والإنذار|دروازے، ڈگی اور الارم
Verrouillage|Locks|ロック|Chiusura|القفل|تالا
Alarme|Alarm|警報|Allarme|الإنذار|الارم
Coffre|Trunk|トランク|Bagagliaio|الصندوق|ڈگی
Capot|Hood|ボンネット|Cofano|غطاء المحرك|بونٹ
Boîte à gants|Glove box|グローブボックス|Vano portaoggetti|صندوق القفازات|گلوو باکس
Air et température|Air and temperature|空調|Aria e temperatura|الهواء والحرارة|ہوا اور درجہ حرارت
Climatisation|Air conditioning|エアコン|Climatizzatore|التكييف|اے سی
Moins chaud|Cooler|温度を下げる|Più fresco|أبرد|کم گرم
Plus chaud|Warmer|温度を上げる|Più caldo|أدفأ|زیادہ گرم
Moins d’air|Less air|風量を減らす|Meno aria|هواء أقل|کم ہوا
Plus d’air|More air|風量を増やす|Più aria|هواء أكثر|زیادہ ہوا
Rétroviseurs et siège|Mirrors and seat|ミラーと座席|Specchietti e sedile|المرايا والمقعد|شیشے اور نشست
Compris|Understood|理解|Capito|مفهوم|سمجھ لیا
Pratique|Driving|実技|Pratica|العملي|عملی
Activité|Work|仕事|Attività|النشاط|کام
Total|Total|合計|Totale|المجموع|کل
Je choisis ma voiture|Choose my car|車を選ぶ|Scelgo la mia auto|أختار سيارتي|میں اپنی گاڑی چنتا ہوں
Berline hybride|Hybrid sedan|ハイブリッドセダン|Berlina ibrida|سيارة سيدان هجينة|ہائبرڈ سیڈان
Citadine électrique|Electric city car|電動シティカー|Citycar elettrica|سيارة مدينة كهربائية|برقی شہری گاڑی
GT huit cylindres|Eight-cylinder GT|8気筒GT|GT otto cilindri|جي تي بثماني أسطوانات|آٹھ سلنڈر جی ٹی
Hypercar seize cylindres|Sixteen-cylinder hypercar|16気筒ハイパーカー|Hypercar sedici cilindri|سيارة خارقة بست عشرة أسطوانة|سولہ سلنڈر ہائپر کار
Hypercar ultralégère|Ultralight hypercar|超軽量ハイパーカー|Hypercar ultraleggera|سيارة خارقة فائقة الخفة|انتہائی ہلکی ہائپر کار
Simulation fantaisiste — à ne pas reproduire|Fantasy simulation — do not reproduce|ファンタジーシミュレーション — まねしないでください|Simulazione di fantasia — da non riprodurre|محاكاة خيالية — لا تقلدها|خیالی نقلی — اس کی نقل نہ کریں
Simulation fantaisiste|Fantasy simulation|ファンタジー走行|Simulazione di fantasia|محاكاة خيالية|تصوراتی سمیولیشن
Électrique|Electric|電気|Elettrica|كهربائية|برقی
Diesel|Diesel|ディーゼル|Diesel|ديزل|ڈیزل
Hybride|Hybrid|ハイブリッド|Ibrida|هجينة|ہائبرڈ
GPL|LPG|LPG|GPL|غاز البترول المسال|ایل پی جی
Exception|Exotic|特別な車|Eccezione|سيارات استثنائية|غیر معمولی
Voitures inventées pour le jeu|Cars invented for the game|ゲーム用の架空の車|Auto inventate per il gioco|سيارات مبتكرة للعبة|کھیل کے لیے بنائی گئی گاڑیاں
Critères VTC remplis|Meets VTC criteria|VTCの基準を満たす|Criteri VTC rispettati|مطابقة لمعايير VTC|VTC معیار پورے
Modèle approximatif.|Approximate model.|おおよその再現モデルです。|Modello approssimativo.|نموذج تقريبي.|تقریبی ماڈل۔
Choisir ma voiture|Choose my car|車を選ぶ|Scegliere la mia auto|اختيار سيارتي|میری گاڑی چنیں
Dehors|Outside|車外|Fuori|الخارج|باہر`.split('\n').forEach(l=>{ const [k,...v]=l.split('|'); TR[k]=v; });
const plat=s=>s.replace(/\s+/g,' ').trim(), SRC=new WeakMap(), ATTR=['aria-label','placeholder','title','alt'];
const t9=s=>{ if(LANG==='fr') return s; const v=TR[plat(s)]; return v?v[CODES.indexOf(LANG)]:s; };
function traduire(n){
  if(n.nodeType===3){ const p=n.parentNode; if(!p||/^(TEXTAREA|SCRIPT|STYLE)$/.test(p.nodeName)) return; const m=SRC.get(n), src=m&&n.nodeValue===m.mis?m.fr:n.nodeValue, k=plat(src); if(!k||!TR[k]) return; const x=LANG==='fr'?src:src.match(/^\s*/)[0]+t9(k)+src.match(/\s*$/)[0]; SRC.set(n,{fr:src,mis:x}); if(n.nodeValue!==x) n.nodeValue=x; return; }
  if(n.nodeType!==1||n.id==='langue') return; ATTR.forEach(a=>{ if(!n.hasAttribute(a)) return; const v=n.getAttribute(a),m=SRC.get(n)||{},c=m[a],src=c&&v===c.mis?c.fr:v; if(!TR[plat(src)]) return; const x=t9(src); m[a]={fr:src,mis:x}; SRC.set(n,m); if(v!==x) n.setAttribute(a,x); });
  n.childNodes.forEach(traduire);
}
/* Pages entièrement traduites, puis pages dont l'ossature seule l'est. */
const PLEINES=['accueil','contact','connexion','admin','examens','outils','metier','simulateur'];
function langPage(v){ const a=$('#app'),plein=PLEINES.includes(v)||LANG==='fr'; a.lang=plein?LANGUES[LANG][1]:'fr'; a.dir=plein&&/ar|ur/.test(LANG)?'rtl':'ltr'; const b=$('#avis'); b.hidden=plein&&!(v==='accueil'&&LANG!=='fr'); b.textContent=plein?'Certains textes de cette page restent en français.':'Cette page est en français, la langue de l’examen.'; }
function choisirLangue(l){ LANG=LANGUES[l]?l:'fr'; try{ localStorage.setItem('vtc-langue',LANG); }catch(e){} const h=document.documentElement; h.lang=LANGUES[LANG][1]; h.dir=/ar|ur/.test(LANG)?'rtl':'ltr'; h.dataset.l=LANG; $('#langue').value=LANG; traduire(document.body); if(!(window.Drive&&Drive.isRunning())){ document.title=$('#tabs a[aria-current]')?$('#tabs a[aria-current]').textContent+' · VTC SIMULATOR':document.title; langPage((location.hash||'#accueil').slice(1).split('-')[0]); } }
new MutationObserver(L=>L.forEach(m=>{ if(m.type==='attributes') traduire(m.target); else if(LANG!=='fr') m.addedNodes.forEach(traduire); })).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:ATTR});
