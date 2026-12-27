// Contenu des épreuves (epreuves.js). Phrases rédigées avec les mots et les tournures déjà présents dans le cours.
// Rien ici n'a encore été relu par une personne de Mostaganem : voir docs/langue.md.
const EPREUVES=(()=>{
// ---- Les personnages. Chacun a sa voix : un timbre inventé, qui n'est celui de personne (outils/personnages.md)
const PERSOS={mami:'Ta grand-mère',yemma:'Yemma',tante:'Ta tante',oncle:'Ton oncle',ami:'Ton ami',marchand:'Le marchand',chauffeur:'Le chauffeur',pharmacienne:'La pharmacienne',serveur:'Le serveur',voisine:'La voisine',invitee:'Une invitée',passante:'Une passante'};
// ---- Les courses : on écoute, on demande, on paie. Produit : [id, français, darija, arabe, qui le demande]
const QTE=[[.5,'½ kg','noss kilo','نصّ كيلو'],[1,'1 kg','kilo','كيلو'],[2,'2 kg','zouj kilo','زوج كيلو']];
const dit2=(m,ar)=>x=>x.q?[`${m} ${x.q[2]} ${x.p[2]}`,`${ar} ${x.q[3]} ${x.p[3]}`]:[`${m} ${x.p[2]}`,`${ar} ${x.p[3]}`];
const manque=x=>[`Ma kanch ${x.p[2]}`,`ما كانش ${x.p[3]}`,`Il n’y a pas de ${x.p[1]}`];
// Uniquement des nombres dont la forme est dans le cours, et que la voix prononce assez nettement pour être reconnus
const PRIX=[[120,'mya w 3echrin','مية و عشرين'],[130,'mya w tlatin','مية و تلاتين'],[150,'mya w khemsin','مية و خمسين'],[200,'myatin','ميتين'],[220,'myatin w 3echrin','ميتين و عشرين'],[250,'myatin w khemsin','ميتين و خمسين'],[1000,'alf','ألف'],[1200,'alf w myatin','ألف و ميتين'],[2000,'alfin','ألفين']];
const PAYER={total:p=>[`Kolchi b ${p[1]} dinar`,`كلشي ب${p[2]} دينار`,`Le tout à ${p[0]} dinars`],accord:p=>[`Sa7a, ${p[1]}`,`صحّا، ${p[2]}`,`D’accord, ${p[0]}`],marchander:['Nqes li chwiya, rah ghali','نقص لي شويّة، راه غالي','Baisse-moi un peu le prix, c’est cher'],billets:[10,20,50,100,200,500,1000]};
const COURSES=[
{id:'c-marche',t:'Les courses de yemma',sous:'Écoute sa liste, négocie, paie',lieu:'Au marché',titre:'Yemma t’a laissé un message',vend:'marchand',nego:1,
 dem:()=>'yemma',debut:['Allo! Lazem ndirou el-qedya.','ألو! لازم نديرو القضية.','Allô ! Il faut qu’on fasse les courses.'],fin:['Sa77it, beslama!','صحّيت، بسلامة!','Merci, au revoir !'],
 jib:dit2('Jib','جيب'),veux:dit2('3tini','عطيني'),accueil:['Sba7 el-kheir! Chta bghit?','صباح الخير! شتا بغيت؟','Bonjour ! Que veux-tu ?'],peutManquer:['khobz','7lib','sokkor'],prix:PRIX,
 POIDS:[['batata','pommes de terre','batata','بطاطا'],['tomatich','tomates','tomatich','طوماطيش'],['sardin','sardines','sardin','سردين']],
 PIECE:[['khobz','pain','el-khobz','الخبز'],['7lib','lait','el-7lib','الحليب'],['bid','œufs','el-bid','البيض'],['sokkor','sucre','es-sokkor','السكّر'],['latay','thé','latay','لاتاي'],['qahwa','café','el-qahwa','القهوة'],['ma','eau','el-ma','الما']]},
{id:'c-cafe',t:'La tournée au café',sous:'Trois personnes parlent, tu commandes',lieu:'Au café',titre:'Chacun te dit ce qu’il veut',consigne:'Yemma, ton oncle et ton ami parlent l’un après l’autre. Retiens les trois commandes.',vend:'serveur',tour:1,
 dem:x=>x.p[4],debut:null,fin:null,jib:x=>[`Ana, bghit ${x.p[2]}`,`أنا، بغيت ${x.p[3]}`],veux:x=>[`3tini ${x.p[2]}`,`عطيني ${x.p[3]}`],accueil:['Merhba! Chta techorbou?','مرحبا! شتا تشربو؟','Bienvenue ! Que voulez-vous boire ?'],peutManquer:['limo','the1'],prix:PRIX.filter(p=>p[0]<=250&&p[0]!=220),POIDS:[],
 PIECE:[['the0','thé sans sucre','latay bla sokkor','لاتاي بلا سكّر','yemma'],['the1','thé à la menthe','latay b en-na3na3','لاتاي بالنعناع','yemma'],['eau','eau','el-ma','الما','yemma'],['cafe0','café sans sucre','qahwa bla sokkor','قهوة بلا سكّر','oncle'],['cafe1','café avec du sucre','qahwa b es-sokkor','قهوة بالسكّر','oncle'],['cafe2','café au lait','qahwa b el-7lib','قهوة بالحليب','oncle'],['limo','limonade','limounad','ليموناد','ami'],['lait','lait','el-7lib','الحليب','ami'],['the2','thé avec du sucre','latay b es-sokkor','لاتاي بالسكّر','ami']]},
{id:'c-couscous',t:'Le couscous de mami',sous:'Trouve tous les ingrédients',lieu:'Au marché',titre:'Mami prépare le couscous',vend:'marchand',nego:1,
 dem:()=>'mami',debut:['Allo, wlidi! Ghadi ndir et-t3am.','ألو، وليدي! غادي ندير الطعام.','Allô, mon petit ! Je vais faire le couscous.'],fin:['Rabbi ykhellik!','ربّي يخلّيك!','Que Dieu te garde !'],
 jib:dit2('Jib','جيب'),veux:dit2('3tini','عطيني'),accueil:['Sba7 el-kheir! Chta bghit?','صباح الخير! شتا بغيت؟','Bonjour ! Que veux-tu ?'],peutManquer:['smid','djaj','zit'],prix:PRIX,
 POIDS:[['l7em','viande','l7em','لحم'],['bsel','oignons','bsel','بصل']],PIECE:[['smid','semoule','es-smid','السميد'],['djaj','poulet','el-djaj','الدجاج'],['7ommos','pois chiches','el-7ommos','الحمّص'],['zit','huile','ez-zit','الزيت'],['mel7','sel','el-mel7','الملح']]}];
// ---- Les trajets. g = gauche, d = droite, t = tout droit ; un repère se dépasse avant de tourner
const DIRE={t:[['Rou7 nichan','روح نيشان','Va tout droit'],['Zid nichan','زيد نيشان','Continue tout droit']],d:['Dour 3la l-yemna','دور على اليمنى','Tourne à droite'],g:['Dour 3la l-yesra','دور على اليسرى','Tourne à gauche'],
 apres:(s,r)=>[`Dour 3la l-${s=='d'?'yemna':'yesra'} men ba3d ${r[2]}`,`دور على ${s=='d'?'اليمنى':'اليسرى'} من بعد ${r[3]}`,`Tourne à ${s=='d'?'droite':'gauche'} après ${r[1].replace(/^L/,'l')}`]};
const REP={jame3:['jame3','La mosquée','el-jame3','الجامع'],'7anout':['7anout','L’épicerie','el-7anout','الحانوت'],souk:['souk','Le marché','es-souk','السوق'],gare:['gare','La gare','la gare','لاڨار'],qahwa:['qahwa','Le café','el-qahwa','القهوة']};
const CHEMINS=[
{id:'g-ami',nom:'Rejoins ton ami',sous:'Il te guide au téléphone',lieu:'En ville',v:'ami',REPERES:[REP.jame3,REP['7anout'],REP.souk],...DIRE,fin:['7bess hna, wsolt','حبس هنا، وصلت','Arrête-toi ici, tu es arrivé']},
{id:'g-mer',nom:'Le chemin de la mer',sous:'Une passante t’explique',lieu:'En ville',v:'passante',REPERES:[REP.gare,REP.qahwa,REP.jame3],...DIRE,fin:['Hadi trig el-b7ar','هادي طريڨ البحر','C’est la route de la mer']},
{id:'g-taxi',nom:'Guide le taxi',sous:'Cette fois, c’est toi qui parles',lieu:'En ville',v:'chauffeur',guide:1,REPERES:[REP.jame3,REP['7anout'],REP.souk],...DIRE,debut:['Win raye7, khouya?','وين رايح، خويا؟','Où vas-tu, mon frère ?'],fin:['Saye, wsolna.','صايي، وصلنا.','Ça y est, on est arrivés.']}];
// ---- Les rendez-vous : jour, heure, lieu. m = [phrase, arabe, français, jour, heure, lieu, confirmation, arabe]
const RDV={JOURS:['Aujourd’hui','Demain','Vendredi','Samedi'],HEURES:[5,6,7,8,9,10],LIEUX:['Devant la mosquée','Au café','À la gare','À la maison','Chez mami'],
 L:[{v:'ami',m:[['Nitlaqaw ghedwa 3la el-khemsa, 7da el-jame3','نتلاقاو غدوة على الخمسة، حدا الجامع','On se retrouve demain à cinq heures, devant la mosquée',1,5,0],['Nitlaqaw el-youm 3la et-tmenya, f el-qahwa','نتلاقاو اليوم على التمنية، في القهوة','On se retrouve aujourd’hui à huit heures, au café',0,8,1],['Nitlaqaw nhar es-sebt 3la el-3echra, f la gare','نتلاقاو نهار السبت على العشرة، في لاڨار','On se retrouve samedi à dix heures, à la gare',3,10,2]]},
  {v:'tante',m:[['Arwa7 nhar ej-jem3a 3la es-setta, l ed-dar','أرواح نهار الجمعة على الستّة، للدار','Viens vendredi à six heures, à la maison',2,6,3],['Arwa7 ghedwa 3la es-seb3a, 3end 7anna','أرواح غدوة على السبعة، عند حنّا','Viens demain à sept heures, chez mami',1,7,4],['Arwa7 el-youm 3la et-tes3a, l ed-dar','أرواح اليوم على التسعة، للدار','Viens aujourd’hui à neuf heures, à la maison',0,9,3]]},
  {v:'oncle',m:[['Nestennak ghedwa 3la et-tmenya, f la gare','نستنّاك غدوة على التمنية، في لاڨار','Je t’attends demain à huit heures, à la gare',1,8,2],['Nestennak nhar ej-jem3a 3la el-khemsa, 7da el-jame3','نستنّاك نهار الجمعة على الخمسة، حدا الجامع','Je t’attends vendredi à cinq heures, devant la mosquée',2,5,0],['Nestennak nhar es-sebt 3la es-seb3a, f el-qahwa','نستنّاك نهار السبت على السبعة، في القهوة','Je t’attends samedi à sept heures, au café',3,7,1]]}],
 // Ce qu'on redit pour confirmer
 J:[['el-youm','اليوم'],['ghedwa','غدوة'],['nhar ej-jem3a','نهار الجمعة'],['nhar es-sebt','نهار السبت']],H:{5:['el-khemsa','الخمسة'],6:['es-setta','الستّة'],7:['es-seb3a','السبعة'],8:['et-tmenya','التمنية'],9:['et-tes3a','التسعة'],10:['el-3echra','العشرة']},
 confirme:([,,,j,h],R)=>[`Sa7a, ${R.J[j][0]} 3la ${R.H[h][0]}`,`صحّا، ${R.J[j][1]} على ${R.H[h][1]}`,`D’accord, ${R.JOURS[j].toLowerCase()} à ${h} heures`]};
// ---- En direct : [voix, ce que la personne fait, au téléphone ?]. Et ce qu'elle dit quand tu tardes
const DIRECT={relance:{tel:['Allo? Rak tesme3?','ألو؟ راك تسمع؟','Allô ? Tu m’entends ?'],face:['Rak tesme3?','راك تسمع؟','Tu m’entends ?']},
 qui:{'k-yemma':['mami','t’appelle',1],'k-souk':['marchand','te sert'],'k-taxi':['chauffeur','te parle'],'k-table':['tante','te ressert'],'k-pharmacie':['pharmacienne','t’écoute'],'k-ami':['ami','te retrouve'],'k-mariage':['invitee','t’interroge'],'k-debat':['oncle','discute avec toi'],
  'k-rentre':['yemma','t’appelle',1],'k-cafe':['serveur','prend ta commande'],'k-voisine':['voisine','te reconnaît'],'k-plage':['ami','t’appelle',1],'k-gare':['oncle','t’appelle',1],'k-malade':['oncle','te reçoit'],'k-perdu':['passante','t’aide'],'k-3id':['tante','t’appelle',1]}};
// ---- La machine à phrases : [verbe, complément, personne, temps, négation]. Toutes ces phrases ont une voix
const V=[['khdem',2],['chrob',2],['kla',1],['chra',0],['ra7',0],['khrej',1],['fhem',1],['chaf',1]],T=['pres','past','fut'],MACHINE=[];
V.forEach(([v,c],i)=>{for(let k=0;k<8;k++)MACHINE.push({v,c,p:(k*3+i)%8,t:T[(k+i)%3],neg:(k+(i>>1))%3==0?1:0})});
// ---- À deux : les questions de la fiche de relecture. [ce qu'on fait dire, nos deux formes, la leçon]
const QUESTIONS=[['Ils sont malades',['rahoum morda','rahoum mrad'],'accord'],['Ta maison (à une femme)',['darek','darki'],'poss'],['Ton frère (à une femme)',['khouk','khouki'],'poss'],['Nous oublions',['nensou','nensaw'],'pr-fin'],['Nous lisons',['neqrou','neqraw'],'pr-fin'],['J’ai dit',['golt','gelt'],'pa-creux'],['Assieds-toi ! (à une femme)',['go3di','g3odi'],'ordre'],['Le poisson est plus cher que la viande',['el-7out ghla men el-l7em','el-7out aghla men el-l7em'],'comparer'],['Trois filles',['tlata bnat','telt bnat'],'pluriel']];
return{PERSOS,COURSES,QTE,PAYER,manque,CHEMINS,RDV,DIRECT,MACHINE,VERBES:V,QUESTIONS}})();
if(typeof module!='undefined')module.exports=EPREUVES;
