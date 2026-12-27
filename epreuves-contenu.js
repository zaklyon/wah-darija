// Contenu des épreuves (epreuves.js). Phrases rédigées avec les mots et les tournures déjà présents dans le cours.
// Rien ici n'a encore été relu par une personne de Mostaganem : voir docs/langue.md.
const EPREUVES=(()=>{
// ---- La mission au marché. Produit : [id, français, darija, arabe] ; au poids : trois quantités
const POIDS=[['batata','pommes de terre','batata','بطاطا'],['tomatich','tomates','tomatich','طوماطيش'],['sardin','sardines','sardin','سردين']];
const QTE=[[.5,'½ kg','noss kilo','نصّ كيلو'],[1,'1 kg','kilo','كيلو'],[2,'2 kg','zouj kilo','زوج كيلو']];
const PIECE=[['khobz','pain','el-khobz','الخبز'],['7lib','lait','el-7lib','الحليب'],['bid','œufs','el-bid','البيض'],['sokkor','sucre','es-sokkor','السكّر'],['latay','thé','latay','لاتاي'],['qahwa','café','el-qahwa','القهوة'],['ma','eau','el-ma','الما']];
const MARCHE={
 // Yemma demande, puis on répète la commande au marchand
 dit:{debut:['Allo! Lazem ndirou el-qedya.','ألو! لازم نديرو القضية.','Allô ! Il faut qu’on fasse les courses.'],fin:['Sa77it, beslama!','صحّيت، بسلامة!','Merci, au revoir !']},
 jib:x=>x.q?[`Jib ${x.q[2]} ${x.p[2]}`,`جيب ${x.q[3]} ${x.p[3]}`]:[`Jib ${x.p[2]}`,`جيب ${x.p[3]}`],
 veux:x=>x.q?[`3tini ${x.q[2]} ${x.p[2]}`,`عطيني ${x.q[3]} ${x.p[3]}`]:[`3tini ${x.p[2]}`,`عطيني ${x.p[3]}`],
 accueil:['Sba7 el-kheir! Chta bghit?','صباح الخير! شتا بغيت؟','Bonjour ! Que veux-tu ?'],
 manque:x=>[`Ma kanch ${x.p[2]}`,`ما كانش ${x.p[3]}`,`Il n’y a pas de ${x.p[1]}`],peutManquer:['khobz','7lib','sokkor','batata'],
 // Le total, dit par le marchand. Uniquement des nombres dont la forme est dans le cours, et que la voix prononce assez nettement pour être reconnus
 prix:[[120,'mya w 3echrin','مية و عشرين'],[130,'mya w tlatin','مية و تلاتين'],[150,'mya w khemsin','مية و خمسين'],[200,'myatin','ميتين'],[220,'myatin w 3echrin','ميتين و عشرين'],[250,'myatin w khemsin','ميتين و خمسين'],[1000,'alf','ألف'],[1200,'alf w myatin','ألف و ميتين'],[2000,'alfin','ألفين']],
 total:p=>[`Kolchi b ${p[1]} dinar`,`كلشي ب${p[2]} دينار`,`Le tout à ${p[0]} dinars`],
 marchander:['Nqes li chwiya, rah ghali','نقص لي شويّة، راه غالي','Baisse-moi un peu le prix, c’est cher'],accord:p=>[`Sa7a, ${p[1]}`,`صحّا، ${p[2]}`,`D’accord, ${p[0]}`],
 billets:[10,20,50,100,200,500,1000],POIDS,QTE,PIECE};
// ---- Le chemin. g = gauche, d = droite, t = tout droit ; rep = le repère à dépasser avant de tourner
const REPERES=[['jame3','La mosquée','el-jame3','الجامع'],['7anout','L’épicerie','el-7anout','الحانوت'],['souk','Le marché','es-souk','السوق']];
const CHEMIN={REPERES,
 t:[['Rou7 nichan','روح نيشان','Va tout droit'],['Zid nichan','زيد نيشان','Continue tout droit']],
 d:['Dour 3la l-yemna','دور على اليمنى','Tourne à droite'],g:['Dour 3la l-yesra','دور على اليسرى','Tourne à gauche'],
 apres:(s,r)=>[`Dour 3la l-${s=='d'?'yemna':'yesra'} men ba3d ${r[2]}`,`دور على ${s=='d'?'اليمنى':'اليسرى'} من بعد ${r[3]}`,`Tourne à ${s=='d'?'droite':'gauche'} après ${r[1].replace(/^L/,'l')}`],
 fin:['7bess hna, wsolna','حبس هنا، وصلنا','Arrête-toi ici, nous sommes arrivés']};
// ---- En direct : ce que dit l'autre quand tu tardes
const DIRECT={relance:['Allo? Rak tesme3?','ألو؟ راك تسمع؟','Allô ? Tu m’entends ?'],qui:{'k-yemma':['Ta grand-mère','t’appelle'],'k-souk':['Le marchand','te sert'],'k-taxi':['Le chauffeur','te parle'],'k-table':['Ta tante','te ressert'],'k-pharmacie':['Le pharmacien','t’écoute'],'k-ami':['Ton ami','te retrouve'],'k-mariage':['Une invitée','t’interroge'],'k-debat':['Ton oncle','discute avec toi']}};
// ---- La machine à phrases : [verbe, complément, personne, temps, négation]. Toutes ces phrases ont une voix
const V=[['khdem',2],['chrob',2],['kla',1],['chra',0],['ra7',0],['khrej',1],['fhem',1],['chaf',1]],T=['pres','past','fut'],MACHINE=[];
V.forEach(([v,c],i)=>{for(let k=0;k<8;k++)MACHINE.push({v,c,p:(k*3+i)%8,t:T[(k+i)%3],neg:(k+(i>>1))%3==0?1:0})});
// ---- À deux : les questions de la fiche de relecture. [ce qu'on fait dire, nos deux formes, la leçon]
const QUESTIONS=[['Ils sont malades',['rahoum morda','rahoum mrad'],'accord'],['Ta maison (à une femme)',['darek','darki'],'poss'],['Ton frère (à une femme)',['khouk','khouki'],'poss'],['Nous oublions',['nensou','nensaw'],'pr-fin'],['Nous lisons',['neqrou','neqraw'],'pr-fin'],['J’ai dit',['golt','gelt'],'pa-creux'],['Assieds-toi ! (à une femme)',['go3di','g3odi'],'ordre'],['Le poisson est plus cher que la viande',['el-7out ghla men el-l7em','el-7out aghla men el-l7em'],'comparer'],['Trois filles',['tlata bnat','telt bnat'],'pluriel']];
return{MARCHE,CHEMIN,DIRECT,MACHINE,VERBES:V,QUESTIONS}})();
if(typeof module!='undefined')module.exports=EPREUVES;
