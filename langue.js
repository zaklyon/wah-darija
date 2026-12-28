// Moteur de langue : conjugue et compose des phrases en darija de l'Ouest (testé dans tests/langue.test.mjs).
//
// Personnes, dans l'ordre : je, tu (homme), tu (femme), il, elle, nous, vous, ils/elles.
// Sûreté de chaque verbe :
//   A = forme caractéristique relevée dans une étude de Mostaganem ou d'Oran
//   R = construit avec la règle décrite par ces études, sans attestation de ce verbe-ci
// La règle de l'Ouest : devant -i et -ou, un verbe comme khdem double sa première consonne
// (tekkhedmi, nekkhedmou). Sources et passages : docs/langue.md.
const WahLangue=(()=>{
const PERS=['je','tu (à un homme)','tu (à une femme)','il','elle','nous','vous','ils / elles'];
const PDZ=['ana','nta','nti','houwa','hiya','7na','ntouma','houma'],PAR=['أنا','نتَ','نتِ','هو','هي','حنا','نتوما','هوما'];
const S1=['t','t','ti',0,'et','na','tou','ou'],A1=['ت','ت','تي','','ت','نا','تو','و'];
const PRE=['n','t','t','y','t','n','t','y'],AP=['ن','ت','ت','ي','ت','ن','ت','ي'];
const plur=i=>i>4,suf=i=>i==2?'i':plur(i)?'ou':'',asuf=i=>i==2?'ي':plur(i)?'و':'';
const l8=f=>PERS.map((_,i)=>f(i));

// ---- Modèles de conjugaison. Chaque modèle rend {past,pres,imp} en latin et en arabe.
// a = passé devant consonne, v = passé devant voyelle, p = présent, d = présent devant -i/-ou, pre = voyelle du préfixe
const sain=({a,v,p=a,d,ar,pre='e',o})=>({
 past:l8(i=>i==3?a:i==4||i==7?v+S1[i]:a+S1[i]),pastA:l8(i=>ar+A1[i]),
 pres:l8(i=>PRE[i]+pre+(suf(i)?d+suf(i):p)),presA:l8(i=>AP[i]+ar+asuf(i)),
 imp:[p,(o||d.replace(/^(kkh|cch|ggh)/,x=>x.slice(1)).replace(/^(.)\1/,'$1'))+'i',(o||d.replace(/^(kkh|cch|ggh)/,x=>x.slice(1)).replace(/^(.)\1/,'$1'))+'ou'],impA:[ar,ar+'ي',ar+'و']});
// c = passé court, l = passé long, p = présent
const creux=({c,l,p,ca,la,pa})=>({past:l8(i=>i==3?l:i==4||i==7?l+S1[i]:c+S1[i]),pastA:l8(i=>(i==3||i==4||i==7?la:ca)+A1[i]),
 pres:l8(i=>PRE[i]+p+suf(i)),presA:l8(i=>AP[i]+pa+asuf(i)),imp:[p,p+'i',p+'ou'],impA:[pa,pa+'ي',pa+'و']});
// r = racine sans voyelle finale (chr), f = 'i' ou 'a' au présent, pl = 'ou' ou 'aw' au pluriel du présent
const final=({r,f='i',pl='ou',ra,pre='e',rp=r,rpa=ra,imp=1})=>{const A=f=='i'?'ي':'ى';return{
 past:[r+'it',r+'it',r+'iti',r+'a',r+'at',r+'ina',r+'itou',r+'aw'],pastA:['يت','يت','يتي','ا','ات','ينا','يتو','او'].map(x=>ra+x),
 pres:l8(i=>PRE[i]+pre+rp+(plur(i)?pl:i==2&&f=='a'?'ay':f)),presA:l8(i=>AP[i]+rpa+(plur(i)?(pl=='aw'?'او':'و'):i==2&&f=='a'?'اي':A)),
 imp:imp?[rp+f,rp+(f=='a'?'ay':'i'),rp+pl]:null,impA:[rpa+A,rpa+(f=='a'?'اي':'ي'),rpa+(pl=='aw'?'او':'و')]}};
const double=({b,ar})=>({past:[b+'it',b+'it',b+'iti',b,b+'et',b+'ina',b+'itou',b+'ou'],pastA:['يت','يت','يتي','','ت','ينا','يتو','و'].map(x=>ar+x),
 pres:l8(i=>PRE[i]+b+suf(i)),presA:l8(i=>AP[i]+ar+asuf(i)),imp:[b,b+'i',b+'ou'],impA:[ar,ar+'ي',ar+'و']});
// b devant consonne, v devant voyelle ; t = verbe en t- (t3allem), dont le préfixe prend une voyelle
const long=({b,v,ar,t})=>({past:l8(i=>i==3?b:i==4||i==7?v+S1[i]:b+S1[i]),pastA:l8(i=>ar+A1[i]),
 pres:l8(i=>PRE[i]+(t&&PRE[i]!='n'?'e':'')+(suf(i)?v+suf(i):b)),presA:l8(i=>AP[i]+ar+asuf(i)),imp:[b,v+'i',v+'ou'],impA:[ar,ar+'ي',ar+'و']});

// ---- Français : présent (6 formes ou radical en -er), participe, auxiliaire
const er=(inf,o={})=>{const r=inf.slice(0,-2),n=/g$/.test(r)?r+'e':/c$/.test(r)?r.slice(0,-1)+'ç':r;return{inf,pr:[r+'e',r+'es',r+'e',n+'ons',r+'ez',r+'ent'],pp:r+'é',...o}};
const F=(inf,pr,pp,o={})=>({inf,pr:pr.split(' '),pp,...o});

// ---- Verbes. co = compléments [français, darija, arabe, français après une négation]
const V={};const verbe=(id,sur,formes,fr,co,o={})=>{V[id]={id,sur,fr,co,cl,...formes,...o}};let cl='reg';
const DAR=['à la maison','f ed-dar','في الدار'],SOUK=['au marché','f es-souk','في السوق'],KHO=['avec mon frère','m3a khouya','مع خويا'],KHT=['avec ma sœur','m3a khti','مع ختي'],
 PAIN=['du pain','el-khobz','الخبز','de pain'],EAU=["de l'eau",'el-ma','الما',"d'eau"],CAFE=['un café','qahwa','قهوة','de café'],THE=['du thé','latay','لاتاي','de thé'],RIEN=['','',''],CLE=['la clé','el-mefta7','المفتاح'],BLED=['au bled','lel-blad','للبلاد'],MER=['à la mer','lel-b7ar','للبحر'],VITE=['tôt','bekri','بكري'];
// Réguliers
cl='reg';
verbe('khdem','A',sain({a:'khdem',v:'khedm',d:'kkhedm',ar:'خدم'}),er('travailler'),[RIEN,DAR,SOUK,KHO,['à Mosta','f Mosta','في مستا']]);
verbe('kteb','A',sain({a:'kteb',v:'ketb',d:'kketb',ar:'كتب'}),F('écrire','écris écris écrit écrivons écrivez écrivent','écrit'),[['une lettre','briya','برية','de lettre'],['le numéro','en-nimiro','النيميرو'],['à ma sœur','l khti','لختي']]);
verbe('fhem','A',sain({a:'fhem',v:'fehm',d:'ffehm',ar:'فهم'}),F('comprendre','comprends comprends comprend comprenons comprenez comprennent','compris'),[RIEN,['la darija','ed-darja','الدارجة'],['la question','es-sou2al','السؤال']]);
verbe('hder','A',sain({a:'hder',v:'hedr',d:'hhedr',ar:'هدر'}),er('parler'),[['darija','ed-darja','الدارجة'],['avec ma mère','m3a yemma','مع يمّا'],['doucement','bel-3qel','بالعقل'],['un peu','chwiya','شويّة']]);
verbe('chrob','A',sain({a:'chreb',v:'cherb',p:'chrob',d:'cchorb',ar:'شرب'}),F('boire','bois bois boit buvons buvez boivent','bu'),[EAU,CAFE,THE]);
verbe('khrej','A',sain({a:'khrej',v:'kherj',d:'kkhorj',ar:'خرج'}),F('sortir','sors sors sort sortons sortez sortent','sorti',{e:1}),[RIEN,VITE,KHT,['de la maison','men ed-dar','من الدار']]);
verbe('dkhel','A',sain({a:'dkhel',v:'dekhl',p:'dkhol',d:'ddokhl',ar:'دخل'}),er('entrer',{e:1}),[['dans la maison','lel-dar','للدار'],['dans la boutique','lel-7anout','للحانوت']]);
verbe('g3ed','A',sain({a:'g3ed',v:'ge3d',p:'g3od',d:'ggo3d',ar:'ڨعد'}),er('rester',{e:1}),[DAR,['ici','hna','هنا'],['avec ma grand-mère','m3a 7anna','مع حنّا']]);
verbe('rged','A',sain({a:'rged',v:'regd',p:'rgoud',d:'rrogd',ar:'رڨد'}),F('dormir','dors dors dort dormons dormez dorment','dormi'),[RIEN,VITE,['chez mon oncle','3end khali','عند خالي']]);
verbe('ftar','A',sain({a:'ftar',v:'fetr',d:'ffetr',ar:'فطر'}),er('déjeuner'),[RIEN,DAR,KHO]);
verbe('l3eb','R',sain({a:'l3eb',v:'le3b',d:'lle3b',ar:'لعب'}),er('jouer'),[['au ballon','el-baloun','البالون'],['avec les enfants','m3a ed-drari','مع الدراري']]);
verbe('rje3','R',sain({a:'rje3',v:'rej3',d:'rrej3',ar:'رجع'}),er('rentrer',{e:1}),[['à la maison','lel-dar','للدار'],BLED,VITE]);
verbe('sme3','A',sain({a:'sme3',v:'sem3',d:'ssem3',ar:'سمع'}),F('entendre','entends entends entend entendons entendez entendent','entendu'),[['la musique','el-mousiqa','الموسيقى'],['les voisins','ej-jiran','الجيران']]);
verbe('qder','R',sain({a:'qder',v:'qedr',d:'qqedr',ar:'قدر'}),F('pouvoir','peux peux peut pouvons pouvez peuvent','pu'),[],{aide:1});
verbe('3ref','R',sain({a:'3ref',v:'3erf',d:'3erf',pre:'a',ar:'عرف'}),F('connaître','connais connais connaît connaissons connaissez connaissent','connu'),[['la route','et-trig','الطريڨ'],['ton frère','khouk','خوك'],['Mosta','Mosta','مستا']],{note:"À Mosta, le pluriel de ce verbe n'est pas décrit dans les études consultées : na3erfou et na33erfou sont acceptés."});
verbe('rkeb','R',sain({a:'rkeb',v:'rekb',d:'rrekb',ar:'ركب'}),er('monter',{e:1}),[['dans le bus','f el-kar','في الكار'],['dans la voiture','f el-loto','في اللوطو']]);
verbe('ghsel','R',sain({a:'ghsel',v:'ghesl',d:'gghesl',ar:'غسل'}),er('laver'),[['les vêtements','el-7wayej','الحوايج'],['la voiture','el-loto','اللوطو']]);
// Creux
cl='creux';
verbe('chaf','A',creux({c:'chef',l:'chaf',p:'chouf',ca:'شف',la:'شاف',pa:'شوف'}),F('voir','vois vois voit voyons voyez voient','vu'),[['la mer','el-b7ar','البحر'],['mon père','bouya','بويا'],['le film','el-film','الفيلم']]);
verbe('dar','R',creux({c:'der',l:'dar',p:'dir',ca:'در',la:'دار',pa:'دير'}),F('faire','fais fais fait faisons faites font','fait'),[['le ménage','el-ménage','الميناج'],['la vaisselle','el-mma3en','الماعن'],THE],{co2:1});
verbe('gal','A',creux({c:'gol',l:'gal',p:'goul',ca:'ڨل',la:'ڨال',pa:'ڨول'}),F('dire','dis dis dit disons dites disent','dit'),[['la vérité','el-7eqq','الحقّ'],['tout','kolchi','كلشي'],['la même chose','nefs el-7aja','نفس الحاجة']]);
verbe('jab','R',creux({c:'jeb',l:'jab',p:'jib',ca:'جب',la:'جاب',pa:'جيب'}),er('apporter'),[PAIN,['les gâteaux','el-7elwa','الحلوة'],['les papiers','el-wraq','الوراق']]);
verbe('ra7','A',creux({c:'ro7',l:'ra7',p:'rou7',ca:'رح',la:'راح',pa:'روح'}),F('aller','vais vas va allons allez vont','allé',{e:1}),[MER,['au marché','lel-souk','للسوق'],BLED,['chez ma tante','3end khalti','عند خالتي'],["à l'hôpital",'l es-sbitar','للسبيطار']]);
verbe('kan','R',(k=>(k.pastA[5]='كنّا',k))(creux({c:'koun',l:'kan',p:'koun',ca:'كن',la:'كان',pa:'كون'})),F('être','suis es est sommes êtes sont','été'),[DAR,SOUK,['au travail','f el-khedma','في الخدمة'],['avec mes amis','m3a s7abi','مع صحابي']],{im:['étais','étais','était','étions','étiez','étaient'],passeSeul:1});
verbe('ba3','R',creux({c:'be3',l:'ba3',p:'bi3',ca:'بع',la:'باع',pa:'بيع'}),F('vendre','vends vends vend vendons vendez vendent','vendu'),[['la voiture','el-loto','اللوطو'],['la maison','ed-dar','الدار'],['du poisson','el-7out','الحوت','de poisson']]);
verbe('khaf','R',creux({c:'khef',l:'khaf',p:'khaf',ca:'خف',la:'خاف',pa:'خاف'}),F('avoir peur','ai:peur as:peur a:peur avons:peur avez:peur ont:peur','eu peur',{im:['avais peur','avais peur','avait peur','avions peur','aviez peur','avaient peur'],np:1}),[RIEN,['de la mer','men el-b7ar','من البحر'],['du chien','men el-kelb','من الكلب']]);
verbe('sag','R',creux({c:'sog',l:'sag',p:'soug',ca:'سڨ',la:'ساڨ',pa:'سوڨ'}),F('conduire','conduis conduis conduit conduisons conduisez conduisent','conduit'),[['la voiture','el-loto','اللوطو'],['doucement','bel-3qel','بالعقل']]);
// En -i / -a
cl='fin';
verbe('chra','A',final({r:'chr',ra:'شر'}),F('acheter','achète achètes achète achetons achetez achètent','acheté'),[PAIN,['du poisson','el-7out','الحوت','de poisson'],['une maison','dar','دار','de maison'],['des légumes','el-khodra','الخضرة','de légumes']]);
verbe('bgha','A',final({r:'bgh',ra:'بغ'}),F('vouloir','veux veux veut voulons voulez veulent','voulu'),[CAFE,EAU,['deux kilos','zouj kilo','زوج كيلو']],{aide:1});
verbe('mcha','R',final({r:'mch',ra:'مش'}),er('marcher'),[['dans la rue','f ez-zenqa','في الزنقة'],['doucement','bel-3qel','بالعقل'],['beaucoup','bezzaf','بزّاف']],{note:"Au passé, mchit veut aussi dire « je suis allé(e) »."});
verbe('3ta','A',final({r:'3t',ra:'عط',pre:'a'}),er('donner'),[["l'argent",'ed-drahem','الدراهم'],CLE,['le numéro','en-nimiro','النيميرو']]);
verbe('seqsa','A',final({r:'seqs',ra:'سقس',pre:''}),er('demander'),[['le prix','ech-chouma','الشومة'],['le chemin','3la et-trig','على الطريڨ']],{co:[['à mon père','bouya','بويا'],['aux voisins','ej-jiran','الجيران'],['au vendeur','moul el-7anout','مول الحانوت']]});
verbe('kra','R',final({r:'kr',ra:'كر'}),er('louer'),[['une voiture','loto','لوطو','de voiture'],['une maison','dar','دار','de maison']]);
verbe('neqqa','R',final({r:'neqq',ra:'نقّ',pre:''}),{inf:'nettoyer',pr:'nettoie nettoies nettoie nettoyons nettoyez nettoient'.split(' '),pp:'nettoyé'},[['la cuisine','el-kouzina','الكوزينة'],['la maison','ed-dar','الدار']]);
verbe('dda','R',final({r:'dd',ra:'دّ'}),er('emporter'),[['les papiers','el-wraq','الوراق'],['le petit','es-sghir','الصغير']],{co:[['les papiers','el-wraq','الوراق'],CLE,PAIN]});
verbe('nsa','A',final({r:'ns',ra:'نس',f:'a'}),er('oublier'),[CLE,['le rendez-vous','er-rendez-vous','الرونديفو'],['les papiers','el-wraq','الوراق']]);
verbe('qra','A',final({r:'qr',ra:'قر',f:'a'}),er('étudier'),[RIEN,['à la maison','f ed-dar','في الدار'],['avec ma sœur','m3a khti','مع ختي']]);
verbe('bda','A',final({r:'bd',ra:'بد',f:'a',pl:'aw'}),F('commencer','commence commences commence commençons commencez commencent','commencé'),[['le travail','el-khedma','الخدمة'],VITE,['maintenant','derwek','ضروك']],{co:[['le travail','el-khedma','الخدمة'],VITE]});
verbe('lqa','R',final({r:'lq',ra:'لق',f:'a',pl:'aw',imp:0}),er('trouver'),[CLE,['du travail','khedma','خدمة','de travail'],['la maison','ed-dar','الدار']]);
verbe('stenna','R',final({r:'stenn',ra:'ستنّ',f:'a',pl:'aw'}),F('attendre','attends attends attend attendons attendez attendent','attendu'),[['le bus','el-kar','الكار'],['mon frère','khouya','خويا'],['un peu','chwiya','شويّة']]);
// À part
cl='part';
verbe('kla','A',{past:['klit','klit','kliti','kla','klat','klina','klitou','klaw'],pastA:['كليت','كليت','كليتي','كلا','كلات','كلينا','كليتو','كلاو'],pres:['nakoul','takoul','takli','yakoul','takoul','naklou','taklou','yaklou'],presA:['ناكل','تاكل','تاكلي','ياكل','تاكل','ناكلو','تاكلو','ياكلو'],imp:['koul','koli','kolou'],impA:['كول','كولي','كولو']},{inf:'manger',pr:'mange manges mange mangeons mangez mangent'.split(' '),pp:'mangé'},[PAIN,['du poisson','el-7out','الحوت','de poisson'],['avec la famille','m3a el-3ayla','مع العايلة'],['le couscous','et-t3am','الطعام']]);
verbe('ja','A',{past:['djit','djit','djiti','dja','djat','djina','djitou','djaw'],pastA:['جيت','جيت','جيتي','جا','جات','جينا','جيتو','جاو'],pres:['ndji','tdji','tdji','ydji','tdji','ndjou','tdjou','ydjou'],presA:['نجي','تجي','تجي','يجي','تجي','نجو','تجو','يجو'],imp:['arwa7','arwa7i','arwa7ou'],impA:['أرواح','أرواحي','أرواحو']},F('venir','viens viens vient venons venez viennent','venu',{e:1}),[RIEN,KHO,['à la maison','lel-dar','للدار'],['en bus','f el-kar','في الكار']]);
// Doublés
cl='long';
verbe('7ebb','A',double({b:'7ebb',ar:'حبّ'}),er('aimer'),[['Mosta','Mosta','مستا'],['le café','el-qahwa','القهوة'],['la mer','el-b7ar','البحر']]);
verbe('7ell','A',double({b:'7ell',ar:'حلّ'}),F('ouvrir','ouvre ouvres ouvre ouvrons ouvrez ouvrent','ouvert'),[['la porte','el-bab','الباب'],['la fenêtre','et-taqa','الطاقة'],['la boutique','el-7anout','الحانوت']]);
verbe('7ett','R',double({b:'7ett',ar:'حطّ'}),{inf:'poser',pr:'pose poses pose posons posez posent'.split(' '),pp:'posé'},[CLE,['le pain','el-khobz','الخبز'],['le sac','es-sak','الصاك']]);
// Longs
cl='long';
verbe('kemmel','A',long({b:'kemmel',v:'kemml',ar:'كمّل'}),F('finir','finis finis finit finissons finissez finissent','fini'),[['le travail','el-khedma','الخدمة'],['le café','el-qahwa','القهوة']]);
verbe('7awwes','A',long({b:'7awwes',v:'7awws',ar:'حوّس'}),{inf:'chercher',pr:'cherche cherches cherche cherchons cherchez cherchent'.split(' '),pp:'cherché'},[['du travail','3la khedma','على خدمة','de travail'],['la gare','3la la gare','على لاڨار'],['la clé','3la el-mefta7','على المفتاح']],{note:"Avec 3la, 7awwes veut dire « chercher ». Seul, il veut dire « se promener »."});
verbe('3ayyet','R',long({b:'3ayyet',v:'3ayyt',ar:'عيّط'}),{inf:'appeler',pr:'appelle appelles appelle appelons appelez appellent'.split(' '),pp:'appelé'},[['ma mère','l yemma','ليمّا'],['mon frère','l khouya','لخويا'],['le médecin','lel-tbib','للطبيب']]);
verbe('teyyeb','R',long({b:'teyyeb',v:'teyyb',ar:'طيّب'}),er('préparer'),[['le couscous','et-t3am','الطعام'],['le dîner','el-3cha','العشا'],['un café','qahwa','قهوة','de café']]);
verbe('3awen','R',long({b:'3awen',v:'3awn',ar:'عاون'}),er('aider'),[['ma mère','yemma','يمّا'],['les voisins','ej-jiran','الجيران'],['mon père','bouya','بويا']]);
verbe('safer','R',long({b:'safer',v:'safr',ar:'سافر'}),er('voyager'),[RIEN,BLED,['avec ma famille','m3a el-3ayla','مع العايلة'],['en voiture','f el-loto','في اللوطو']]);
verbe('t3allem','R',long({b:'t3allem',v:'t3allm',ar:'تعلّم',t:1}),F('apprendre','apprends apprends apprend apprenons apprenez apprennent','appris'),[['la darija','ed-darja','الدارجة'],['avec ma grand-mère','m3a 7anna','مع حنّا']]);
// Formes concurrentes, acceptées telles quelles
const AUSSI={
 nensou:'nensaw',tensou:'tensaw',yensou:'yensaw',neqrou:'neqraw',teqrou:'teqraw',yeqrou:'yeqraw',nebdaw:'nebdou',tebdaw:'tebdou',yebdaw:'yebdou',nelqaw:'nelqou',telqaw:'telqou',yelqaw:'yelqou',nestennaw:'nestennou',testennaw:'testennou',yestennaw:'yestennou',
 tensay:'tensi|tensa',teqray:'teqri|teqra',tebday:'tebdi|tebda',telqay:'telqi|telqa',testennay:'testenni|testenna',
 koli:'kouli',kolou:'koulou|koulu',djaw:'djaou|djou',go3di:'g3odi',go3dou:'g3odou',chorbi:'chrobi',chorbou:'chrobou',khorji:'kherji|khorji|khrji',khorjou:'kherjou|khrjou',nekkhorjou:'nekkherjou',tekkhorjou:'tekkherjou',yekkhorjou:'yekkherjou',tekkhorji:'tekkherji',
 na3erfou:'na33erfou|ne3erfou',ta3erfou:'ta33erfou',ya3erfou:'ya33erfou',ta3erfi:'ta33erfi',golt:'gelt|goult',golti:'gelti|goulti',golna:'gelna|goulna',goltou:'geltou|goultou',ro7t:'re7t|rou7t',jebt:'jibt',
 klaw:'klaou',chraw:'chraou',bghaw:'bghaou',nsaw:'nsaou',arwa7:'aji ?|arwah'.split('|')[1],nekhrej:'nekhroj',tekhrej:'tekhroj',yekhrej:'yekhroj'};
// Sans doublement : l'usage d'autres régions, compris partout. Accepté, avec la remarque de l'Ouest.
const simple=f=>f.replace(/^([nty][ea]?)(kkh|cch|ggh)/,(m,a,b)=>a+b.slice(1)).replace(/^([nty][ea]?)([bcdfghjklmnqrstz7])\2/,'$1$2');

// ---- Être : ra-
const RA=['rani','rak','raki','rah','raha','rana','rakoum','rahoum'],RAA=['راني','راك','راكي','راه','راها','رانا','راكم','راهم'];
// Négation : ma … ch. Après une voyelle, simple -ch.
const nier=f=>'ma '+f+'ch',nierA=f=>'ما '+f+'ش';

// ---- Français d'une phrase
const SUJ=['je','tu','tu','il','elle','nous','vous','ils'],IX=[0,1,1,2,2,3,4,5],REF=['me','te','te','se','se','nous','vous','se'];
const voy=s=>/^[aeiouyhéèêâîôûœ]/i.test(s);
const AV='ai as a avons avez ont'.split(' '),ET='suis es est sommes êtes sont'.split(' '),AL='vais vas va allons allez vont'.split(' ');
const accord=(pp,i,e)=>e?pp+({2:'e',4:'e',5:'s',6:'s',7:'s'}[i]||''):pp;
const jE=(s,v)=>s=='je'&&voy(v)?"j'"+v:s+' '+v;
const ne=(v,neg)=>neg?(voy(v)?"n'":'ne ')+v+' pas':v;
const de=s=>voy(s)?"d'"+s:'de '+s;
const frV=(v,i,t,neg)=>{const f=v.fr,x=IX[i];let a,b='';
 const pr=j=>f.pr[j].replace(':',' ');
 const couper=(s)=>{const m=s.match(/^(\S+) (peur)$/);return m?[m[1],m[2]]:[s,'']};
 if(t=='pres'||t=='cont'){[a,b]=couper(pr(x));if(t=='cont'&&v.id!='kan'){a=ET[x];b='en train '+de(f.inf)}}
 else if(t=='past'){if(v.im){a=v.im[x]}else{a=(f.e?ET:AV)[x];b=accord(f.pp,i,f.e)}}
 else if(t=='impf'){const s=(v.im||f.im)?(v.im||f.im)[x]:f.pr[3].replace(/ons$/,'')+['ais','ais','ait','ions','iez','aient'][x];[a,b]=couper(s)}
 else if(t=='fut'){a=AL[x];b=f.inf}
 else if(t=='bgha'){a='veux veux veut voulons voulez veulent'.split(' ')[x];b=f.inf}
 else if(t=='qder'){a='peux peux peut pouvons pouvez peuvent'.split(' ')[x];b=f.inf}
 else if(t=='lazem'){a='dois dois doit devons devez doivent'.split(' ')[x];b=f.inf}
 return ne(a,neg)+(b?' '+b:'')};
const maj=s=>s.charAt(0).toUpperCase()+s.slice(1);
const imperF=(v,k,neg)=>{let s=v.fr.pr[k==2?4:1].replace(':',' ');if(k<2&&/[ae]s$/.test(s)&&(/er$/.test(v.fr.inf)||/^ouvr/.test(s)))s=s.slice(0,-1);if(v.id=='khaf')return ne(k==2?'ayez':'aie',neg)+' peur';return ne(s,neg)};

// ---- Sujets nommés : [français, darija, arabe, personne]
const SUJETS=[['mon frère','khouya','خويا',3],['ma sœur','khti','ختي',4],['ma mère','yemma','يمّا',4],['mon père','bouya','بويا',3],['mon grand-père','djeddi','جدّي',3],['ma grand-mère','7anna','حنّا',4],['mes amis','s7abi','صحابي',7],['les voisins','ej-jiran','الجيران',7]];
// Repères de temps par temps verbal
const QUAND={past:[['hier','el-bare7','البارح'],['ce matin','es-sba7','الصباح']],pres:[['chaque jour','koul nhar','كلّ نهار'],['toujours','dayman','دايمن']],cont:[['maintenant','derwek','ضروك']],fut:[['demain','ghedwa','غدوة'],['cette semaine','had es-simana','هاد السيمانة']],impf:[['avant','bekri','بكري']],lazem:[['demain','ghedwa','غدوة'],["aujourd'hui",'el-youm','اليوم']],bgha:[["aujourd'hui",'el-youm','اليوم']],qder:[['demain','ghedwa','غدوة']]};
const TEMPS={pres:'présent',past:'passé',fut:'futur',cont:'en train de',impf:'imparfait',imp:'ordre',impneg:'interdiction',bgha:'vouloir',qder:'pouvoir',lazem:'devoir'};

// Groupe verbal : [formes acceptées, arabe]. La première forme est celle qu'on enseigne.
const tous=f=>[f,...(AUSSI[f]||'').split('|').filter(Boolean)];
const groupe=(v,i,t,neg)=>{const p=tous(v.pres[i]),pa=v.presA[i],s=simple(v.pres[i]);const P=s!=v.pres[i]?[...p,s]:p;
 const n=L=>L.map(nier);
 if(t=='pres')return neg?[n(P),nierA(pa)]:[P,pa];
 if(t=='past'){const q=tous(v.past[i]),qa=v.pastA[i];return neg?[n(q),nierA(qa)]:[q,qa]}
 if(t=='cont')return neg?[P.map(x=>nier(RA[i])+' '+x),nierA(RAA[i])+' '+pa]:[P.map(x=>RA[i]+' '+x),RAA[i]+' '+pa];
 if(t=='fut')return neg?[P.map(x=>'ma ghadich '+x),'ما غاديش '+pa]:[P.map(x=>'ghadi '+x),'غادي '+pa];
 if(t=='impf'){const k=V.kan;return neg?[P.map(x=>nier(k.past[i])+' '+x),nierA(k.pastA[i])+' '+pa]:[P.map(x=>k.past[i]+' '+x),k.pastA[i]+' '+pa]}
 if(t=='lazem')return neg?[P.map(x=>'ma lazemch '+x),'ما لازمش '+pa]:[P.map(x=>'lazem '+x),'لازم '+pa];
 const a=V[t];const aa=[...new Set([...tous(a.pres[i]),simple(a.pres[i])])],ax=t=='bgha'&&!neg?[a.past[i],...aa]:aa,ab=t=='bgha'&&!neg?a.pastA[i]:a.presA[i];
 return neg?[aa.flatMap(y=>P.map(x=>nier(y)+' '+x)),nierA(a.presA[i])+' '+pa]:[ax.flatMap(y=>P.map(x=>y+' '+x)),ab+' '+pa]};

// ---- Une phrase. o = {v,p,t,neg,c (indice du complément),q (repère de temps),s (sujet nommé)}
const phrase=o=>{const v=V[o.v],t=o.t,neg=!!o.neg,c=v.co[o.c]||RIEN,j=(a,...b)=>[a,...b].filter(Boolean).join(' ');
 if(t=='imp'||t=='impneg'){const k={1:0,2:1,6:2}[o.p],N=t=='impneg';
  const G=N?groupe(v,o.p,'pres',true):[tous(v.imp[k]),v.impA[k]];
  return{fr:maj(j(imperF(v,k,N),N?c[3]||c[0]:c[0]))+' !',a:[' (à un homme)',' (à une femme)',' (à plusieurs)'][k],dz:G[0].map(x=>j(x,c[1])),ar:j(G[1],c[2]),o}}
 const s=o.s!=null?SUJETS[o.s]:null,i=s?s[3]:o.p,q=o.q!=null?QUAND[t]?.[o.q]:null,[G,A]=groupe(v,i,t,neg);
 const sf=s?s[0]:SUJ[i],vf=frV(v,i,t,neg),cf=neg?c[3]||c[0]:c[0];
 const fr=maj((q&&q[0]!='toujours'?q[0]+', ':'')+j(s?sf+' '+vf:jE(sf,vf),q?.[0]=='toujours'&&!neg?'toujours':'',cf));
 const dz=[];for(const g of G){const b=j(s?.[1],g,c[1]);if(q){dz.push(q[1]+' '+b,b+' '+q[1]);if(s)dz.push(j(s[1],q[1],g,c[1]))}else dz.push(b);if(!s){dz.push(j(q?.[1],PDZ[i],g,c[1]));if(q)dz.push(j(PDZ[i],q[1],g,c[1]))}else dz.push(j(q?.[1],g,s[1],c[1]))}
 const plus=[];if(t=='cont'){const h=[...tous(v.pres[i]),simple(v.pres[i])];for(const x of h)plus.push(j(q?.[1],s?.[1],neg?nier(x):x,c[1]))}
 if(t=='pres'&&v.id!='kan'){for(const x of tous(v.pres[i]))plus.push(j(q?.[1],s?.[1],neg?nier(RA[i]):RA[i],x,c[1]))}
 if(t=='fut'&&q)for(const x of [...tous(v.pres[i]),simple(v.pres[i])]){const g=j(s?.[1],neg?nier(x):x,c[1]);plus.push(q[1]+' '+g,g+' '+q[1])}
 return{fr,a:s?'':['',' (à un homme)',' (à une femme)','','','',' (à plusieurs)',''][i],dz:[...new Set(dz)],aussi:[...new Set(plus)],ar:j(q?.[2],s?.[2],A,c[2]),o:{...o,p:i}}};
// Traductions françaises acceptées pour une phrase
const traductions=o=>{const f=phrase(o),L=[f.fr];const n=x=>x.replace(/^(.*?, )?Nous |^(.*?, )nous /i,(m,a,b)=>(a||b||'')+'on ');
 if(['pres','cont'].includes(o.t))L.push(phrase({...o,t:o.t=='pres'?'cont':'pres',q:null}).fr);
 if(o.t=='past'&&o.v=='ra7')L.push(f.fr.replace(/allée?s?/,x=>x.replace('all','parti').replace('partié','parti')));
 if(o.p==5&&o.s==null){const x=IX[3],g=f.fr,v=V[o.v];const il=phrase({...o,p:3}).fr.replace(/\bIl\b/,'On').replace(/, il /,', on ');L.push(il)}
 if(o.p==7&&o.s==null)L.push(f.fr.replace(/\bIls\b/,'Elles').replace(/, ils /,', elles '));
 if(o.p==0&&V[o.v].fr.e&&o.t=='past')L.push(f.fr+'e');
 return[...new Set(L)]};

// ---- Petits systèmes réguliers, sur les huit personnes : [darija acceptée, arabe, français]
const P=(dz,ar,fr)=>dz.map((x,i)=>({p:i,dz:x.split('|'),ar:ar[i],fr:fr[i]}));
const TABLES={
 pronoms:P(['ana|anaya','nta|ntaya','nti|ntiya','houwa','hiya','7na|7naya','ntouma','houma'],PAR,['moi','toi (homme)','toi (femme)','lui','elle','nous','vous','eux, elles']),
 ra:P(RA,RAA,['je suis','tu es (homme)','tu es (femme)','il est','elle est','nous sommes','vous êtes','ils sont']),
 raneg:P(RA.map(nier),RAA.map(nierA),['je ne suis pas','tu n\'es pas (homme)','tu n\'es pas (femme)','il n\'est pas','elle n\'est pas','nous ne sommes pas','vous n\'êtes pas','ils ne sont pas']),
 avoir:P(['3andi','3andek','3andek|3andki','3andah|3andou','3andha','3andna','3andkoum','3andhoum'],['عندي','عندك','عندك','عندَه','عندها','عندنا','عندكم','عندهم'],["j'ai",'tu as (homme)','tu as (femme)','il a','elle a','nous avons','vous avez','ils ont']),
 avoirneg:P(['ma 3andich','ma 3andekch','ma 3andekch|ma 3andkich','ma 3andahch|ma 3andouch','ma 3andhach','ma 3andnach','ma 3andkoumch','ma 3andhoumch'],['عنديش','عندكش','عندكش','عندَهش','عندهاش','عندناش','عندكمش','عندهمش'].map(x=>'ما '+x),["je n'ai pas","tu n'as pas (homme)","tu n'as pas (femme)","il n'a pas","elle n'a pas","nous n'avons pas","vous n'avez pas","ils n'ont pas"]),
 nta3:P(['nta3i|ta3i','nta3ek|ta3ek','nta3ek|nta3ki|ta3ek','nta3ah|ta3ah|nta3ou','nta3ha|ta3ha','nta3na|ta3na','nta3koum|ta3koum','nta3houm|ta3houm'],['نتاعي','نتاعك','نتاعك','نتاعَه','نتاعها','نتاعنا','نتاعكم','نتاعهم'],['à moi','à toi (homme)','à toi (femme)','à lui','à elle','à nous','à vous','à eux']),
 m3a:P(['m3aya','m3ak','m3ak|m3aki','m3ah','m3aha','m3ana','m3akoum','m3ahoum'],['معايا','معاك','معاك','معاه','معاها','معانا','معاكم','معاهم'],['avec moi','avec toi (homme)','avec toi (femme)','avec lui','avec elle','avec nous','avec vous','avec eux']),
 "3la":P(['3liya','3lik','3lik|3liki','3lih','3liha','3lina','3likoum','3lihoum'],['عليّا','عليك','عليك','عليه','عليها','علينا','عليكم','عليهم'],['sur moi','sur toi (homme)','sur toi (femme)','sur lui','sur elle','sur nous','sur vous','sur eux']),
 l:P(['li|liya','lek|lik','lek|lik|liki','lah|lih|lou','lha|liha','lna|lina','lkoum|likoum','lhoum|lihoum'],['لي','لك','لك','لَه','لها','لنا','لكم','لهم'],['à moi (me)','à toi (te), homme','à toi (te), femme','à lui (lui)','à elle (lui)','à nous (nous)','à vous (vous)','à eux (leur)']),
 frere:P(['khouya','khouk','khouk|khouki','khouh','khouha','khouna','khoukoum','khouhoum'],['خويا','خوك','خوك','خوه','خوها','خونا','خوكم','خوهم'],['mon frère','ton frère (homme)','ton frère (femme)','son frère (à lui)','son frère (à elle)','notre frère','votre frère','leur frère']),
 maison:P(['dari','darek','darek|darki','darah|darou','darha','darna','darkoum','darhoum'],['داري','دارك','دارك','دارَه','دارها','دارنا','داركم','دارهم'],['ma maison','ta maison (homme)','ta maison (femme)','sa maison (à lui)','sa maison (à elle)','notre maison','votre maison','leur maison']),
 // « j'ai vu … » : le pronom se colle au verbe
 cheft:P([null,'cheftek','cheftek|cheftki','cheftah|cheftou','cheftha',null,'cheftkoum','chefthoum'].map(x=>x||''),['','شفتك','شفتك','شفتَه','شفتها','','شفتكم','شفتهم'],['',"je t'ai vu","je t'ai vue","je l'ai vu","je l'ai vue",'','je vous ai vus','je les ai vus']).filter(x=>x.dz[0]),
 chafni:P(['chafni','chafek','chafek|chafki','chafah|chafou','chafha','chafna','chafkoum','chafhoum'],['شافني','شافك','شافك','شافَه','شافها','شافنا','شافكم','شافهم'],["il m'a vu","il t'a vu","il t'a vue","il l'a vu","il l'a vue",'il nous a vus','il vous a vus','il les a vus'])};
// Adjectifs : [français m, f, pl, darija m, f, pl, arabe m, f, pl]
const ADJ={fatigue:['fatigué','fatiguée','fatigués','3ayyan','3ayyana','3ayyanin','عيّان','عيّانة','عيّانين'],malade:['malade','malade','malades','mrid','mrida','morda|mrad','مريض','مريضة','مرضى'],content:['content','contente','contents','fer7an','fer7ana','fer7anin','فرحان','فرحانة','فرحانين'],fache:['fâché','fâchée','fâchés','za3fan','za3fana','za3fanin','زعفان','زعفانة','زعفانين'],inquiet:['inquiet','inquiète','inquiets','mqelleq','mqelqa','mqelqin','مقلّق','مقلقة','مقلقين'],
 occupe:['occupé','occupée','occupés','mechghoul','mechghoula','mechghoulin','مشغول','مشغولة','مشغولين']};
const AFFAME={faim:['faim','ji3an','ji3ana','ji3anin','جيعان','جيعانة','جيعانين'],soif:['soif','3atchan','3atchana','3atchanin','عطشان','عطشانة','عطشانين'],froid:['froid','berdan','berdana','berdanin','بردان','بردانة','بردانين']};
const genre=i=>i==2||i==4?1:i>4?2:0;
// Être + adjectif, avec accord
const etat=o=>{const i=o.s!=null?SUJETS[o.s][3]:o.p,s=o.s!=null?SUJETS[o.s]:null,g=genre(i),f=AFFAME[o.adj],m=f?[1,2,3].map(k=>f[k]):[3,4,5].map(k=>ADJ[o.adj][k]),a=f?[4,5,6].map(k=>f[k]):[6,7,8].map(k=>ADJ[o.adj][k]);
 const vf=f?ne(AV[IX[i]],o.neg)+' '+f[0]:ne(ET[IX[i]],o.neg)+' '+ADJ[o.adj][g],sf=s?s[0]:SUJ[i],r=o.neg?nier(RA[i]):RA[i],ra=o.neg?nierA(RAA[i]):RAA[i];
 const dz=m[g].split('|').flatMap(x=>[[s?.[1],r,x].filter(Boolean).join(' '),...(s?[]:[PDZ[i]+' '+r+' '+x])]);
 return{fr:maj(s?sf+' '+vf:jE(sf,vf)),a:s?'':['',' (à un homme)',' (à une femme)','','','',' (à plusieurs)',''][i],dz,ar:[s?.[2],ra,a[g]].filter(Boolean).join(' '),o:{...o,p:i}}};
return{PERS,PDZ,PAR,V,SUJETS,QUAND,TEMPS,TABLES,ADJ,AFFAME,RA,RAA,phrase,traductions,etat,simple,nier,tous,maj,genre}})();
if(typeof module!='undefined')module.exports=WahLangue;
