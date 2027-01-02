// La méthode : des étapes, et dans chaque étape des leçons de conjugaison (C), de grammaire (G) et de vocabulaire (V, themes.js).
// Une leçon = une compétence suivie par suivi.js. Son identifiant ne change jamais.
//   regle : ce qu'il faut comprendre · piege : l'erreur d'un francophone · ex : [darija, arabe, français]
//   moteur : phrases composées par langue.js · table : petit système sur les huit personnes · liste : questions écrites à la main
//   liste : [consigne, réponses séparées par |, arabe, français, pourquoi, erreurs prévues [[forme, explication]…]]
//   doute : ce qu'une personne de Mostaganem doit confirmer
const METHODE=(()=>{
const ETAPES=[
 {t:'Dire qui l’on est',but:'Te présenter, présenter les tiens, dire comment tu vas.'},
 {t:'Parler au présent',but:'Dire ce que tu fais, ce que tu ne fais pas, et poser des questions.'},
 {t:'Raconter hier',but:'Raconter ce qui s’est passé, avec tous les verbes courants.'},
 {t:'Prévoir et demander',but:'Annoncer, inviter, demander, interdire, dire ce que tu veux.'},
 {t:'Relier ses idées',but:'Faire de vraies phrases : le, lui, avec moi, celui qui, parce que.'},
 {t:'Parler comme à la maison',but:'Comprendre vite, répondre vite, avec les mots de tous les jours.'}];
const L=[];const lecon=(e,id,type,t,o)=>L.push({e,id,type,t,...o});
// ---- 1. Dire qui l'on est
lecon(0,'pers','G','Moi, toi, lui',{but:'Reconnaître et employer les huit personnes.',
 regle:['Le darija a huit personnes. Toi se dit nta à un homme et nti à une femme. Pour vous et eux, il n’y a plus de différence entre hommes et femmes.','On ne met pas ces mots devant chaque verbe, parce que le verbe dit déjà la personne. On les garde pour insister ou comparer : ana, moi ; w nta ?, et toi ?'],
 table:'pronoms',piege:'Dire « ana » à chaque phrase est compris, mais sonne comme « moi, je… » répété sans arrêt.',
 ex:[['Ana men Mosta','أنا من مستا','Moi, je suis de Mosta'],['Mnin nta?','منين نتَ؟','D’où es-tu ? (à un homme)'],['Semmouni Yacine, w nta?','سمّوني ياسين، و نتَ؟','Je m’appelle Yacine, et toi ?']],
 liste:[['Demande à une femme d’où elle est.','mnin nti|nti mnin','منين نتِ','D’où es-tu ? (à une femme)','Nta devient nti quand tu parles à une femme.',[['mnin nta','Nta s’adresse à un homme.']]],['Dis « nous, nous sommes de Mosta », sans verbe.','7na men mosta','حنا من مستا','Nous, nous sommes de Mosta','Au présent, « être de » ne demande aucun verbe.',[['ana men mosta','Ana, c’est moi tout seul.'],['houma men mosta','Houma, ce sont eux.']]],['Réponds « moi oui, elle non ».','ana wah hiya la|ana wah w hiya la','أنا واه، هي لا','Moi oui, elle non','Ces mots servent justement à opposer deux personnes.']]});
L.at(-1).phrases=[['pronoms','{x} men mosta','{ar} من مستا',['Moi, je suis de Mosta','Toi, tu es de Mosta (à un homme)','Toi, tu es de Mosta (à une femme)','Lui, il est de Mosta','Elle, elle est de Mosta','Nous, nous sommes de Mosta','Vous, vous êtes de Mosta','Eux, ils sont de Mosta']]];
lecon(0,'ra','G','Être, en ce moment',{but:'Dire où l’on est et comment l’on va.',
 regle:['« Être » au présent passe par ra-, qui change avec la personne : rani, rak, raki, rah, raha, rana, rakoum, rahoum. Il parle d’un état du moment ou d’un lieu.','Pour une identité, on n’emploie rien : ana men Mosta, je suis de Mosta ; hada khouya, c’est mon frère.','Pour nier, ma … ch entoure ra- : ma ranich 3ayyan, je ne suis pas fatigué.'],
 table:'ra',table2:'raneg',piege:'Ne cherche pas de verbe « être » dans hada khouya : le mettre serait une erreur.',
 ex:[['Rani f ed-dar','راني في الدار','Je suis à la maison'],['Win rah bouya?','وين راه بويا؟','Où est mon père ?'],['Derwek rani f ed-dar','ضروك راني في الدار','Maintenant je suis à la maison'],['Ma rahch b3id','ما راهش بعيد','Ce n’est pas loin']],
 etat:['fatigue','malade','content','occupe'],negation:1});
lecon(0,'accord','G','Fatigué, fatiguée, fatigués',{but:'Accorder un adjectif avec la personne.',
 regle:['L’adjectif prend -a au féminin et -in au pluriel : 3ayyan, 3ayyana, 3ayyanin. Une voyelle peut tomber au passage : saken, sakna, saknin.','Quelques pluriels changent de forme et s’apprennent avec le mot : mrid, mrida, morda ; kbir, kbira, kbar ; sghir, sghira, sghar.','Avoir faim, soif ou froid se dit avec ra- : rani ji3an, mot à mot « je suis affamé ».'],
 modeles:[['Fatigué','3ayyan · 3ayyana · 3ayyanin'],['Malade','mrid · mrida · morda'],['Content','fer7an · fer7ana · fer7anin'],['Grand, âgé','kbir · kbira · kbar'],['Petit, jeune','sghir · sghira · sghar'],['Affamé','ji3an · ji3ana · ji3anin']],
 piege:'Si tu es une femme, dis rani 3ayyana. Rani ne change pas, mais l’adjectif, si.',
 ex:[['Rani 3ayyan bezzaf','راني عيّان بزّاف','Je suis très fatigué'],['Khti raha 3ayyana','ختي راها عيّانة','Ma sœur est fatiguée'],['Rani ji3an','راني جيعان','J’ai faim'],['Rje3na lel-dar 3ayyanin w fer7anin','رجعنا للدار عيّانين و فرحانين','On est rentrés fatigués et contents']],
 etat:['fatigue','malade','content','fache','inquiet','occupe','faim','soif','froid'],negation:.25,sujets:1,doute:'Pluriel de mrid : morda ou mrad ?'});
lecon(0,'montrer','G','Celui-ci, celui-là',{but:'Présenter et montrer.',
 regle:['Pour présenter : hada (un homme, une chose au masculin), hadi (au féminin), hadou (plusieurs). Hada khouya, c’est mon frère.','Devant un nom, had ne change pas et l’article reste : had ed-dar, cette maison. Plus loin de toi, dak, dik et douk : dak er-radjel, cet homme-là.'],
 modeles:[['C’est… (m. / f. / pl.)','hada · hadi · hadou'],['C’est…, là-bas','hadak · hadik · hadouk'],['Ce, cette, ces + nom','had el-…'],['Ce … là-bas','dak el-… · dik el-… · douk el-…']],
 piege:'Hadi ed-dar veut dire « voici la maison ». Had ed-dar veut dire « cette maison ».',
 ex:[['Hada khouya','هادا خويا','C’est mon frère'],['Hadi yemma','هادي يمّا','C’est ma mère'],['Ghadi ndji had es-simana','غادي نجي هاد السيمانة','Je vais venir cette semaine'],['Chkoun hada?','شكون هادا؟','C’est qui, lui ?']],
 liste:[['Présente ta sœur.','hadi khti','هادي ختي','C’est ma sœur','Khti est féminin : hada devient hadi.',[['hada khti','Hada présente un homme.']]],['Présente tes amis.','hadou s7abi','هادو صحابي','Ce sont mes amis','Ils sont plusieurs : hadou.',[['hada s7abi','Hada ne présente qu’une personne.'],['had s7abi','Had se place devant un nom avec article, il ne présente pas.']]],['Dis « cette maison ».','had ed-dar','هاد الدار','Cette maison','Had ne change pas et l’article reste.',[['hadi dar','Hadi dar veut dire « c’est une maison ».'],['hadi ed-dar','Hadi ed-dar veut dire « voici la maison ».'],['had dar','Il manque l’article après had.']]],['Dis « cet homme est mon oncle, le frère de mon père ».','had er-radjel 3ammi|hada er-radjel 3ammi','هاد الراجل عمّي','Cet homme est mon oncle','Aucun verbe entre er-radjel et 3ammi.',[['had er-radjel khali','Khali est le frère de la mère.']]],['Demande « c’est qui, elle ? ».','chkoun hadi','شكون هادي','C’est qui, elle ?','On garde chkoun, et hada devient hadi.',[['chkoun hada','Hada : tu parles d’un homme.']]],['Montre une femme au loin : « celle-là, c’est ma tante, la sœur de ma mère ».','hadik khalti|hadik hiya khalti','هاديك خالتي','Celle-là, c’est ma tante','Au loin, hadi devient hadik.',[['hadi khalti','Hadi : elle est près de toi.'],['hadak khalti','Hadak montre un homme.']]]]});
lecon(0,'article','G','Le, la : l’article qui se fond',{but:'Placer el- et bien le prononcer.',
 regle:['L’article est el- pour tout : le, la, les. Un nom sans article veut dire « un » ou « une » : dar, une maison ; ed-dar, la maison.','Devant t, d, s, z, r, n, l, ch et dj, le l disparaît et la consonne double : ed-dar, es-souk, ech-chems, en-nou.','Après une préposition, il reste : f ed-dar, dans la maison. Avec « vers », l + el- donne lel- : lel-dar, vers la maison.'],
 modeles:[['La mer','el-b7ar'],['La maison','ed-dar'],['Le marché','es-souk'],['Le soleil','ech-chems'],['Vers la mer','lel-b7ar']],
 piege:'L’adjectif prend lui aussi l’article : ed-dar el-kbira, la grande maison. Sans lui, ed-dar kbira veut dire « la maison est grande ».',
 ex:[['Win rah es-sbitar?','وين راه السبيطار؟','Où est l’hôpital ?'],['El-7anout rah temma','الحانوت راه تمّا','La boutique est là-bas'],['Mchit lel-b7ar w chrit el-7out','مشيت للبحر و شريت الحوت','Je suis allé à la mer et j’ai acheté du poisson']],
 liste:[['Dar, c’est « une maison ». Dis « la maison ».','ed-dar','الدار','La maison','Devant d, le l de l’article se fond : ed-dar.',[['dar','Sans article, dar veut dire « une maison ».']]],['Dis « au marché » (tu y es).','f es-souk','في السوق','Au marché','F suivi de l’article, qui se fond dans le s de souk.',[['lel-souk','Lel- indique où tu vas, pas où tu es.']]],['Dis « vers la mer ».','lel-b7ar','للبحر','Vers la mer','L (vers) + el- donne lel-.',[['f el-b7ar','F el-b7ar veut dire « en mer ».']]],['Dis « la grande maison ».','ed-dar el-kbira','الدار الكبيرة','La grande maison','L’article se met sur le nom et sur l’adjectif.',[['ed-dar kbira','Ed-dar kbira veut dire « la maison est grande ».'],['dar kbira','Dar kbira veut dire « une grande maison ».']]],['Dis « la maison est grande », sans verbe.','ed-dar kbira|ed-dar raha kbira','الدار كبيرة','La maison est grande','L’article sur le nom seulement : c’est ce qui fait la phrase.',[['ed-dar el-kbira','Ed-dar el-kbira veut dire « la grande maison ».']]],['Dis « le soleil ».','ech-chems','الشمس','Le soleil','Devant ch, le l se fond : ech-chems.']]});
lecon(0,'poss','G','Mon frère, ta maison',{but:'Coller mon, ton, son… à un nom.',
 regle:['Mon, ton, son se collent à la fin du mot : dari, ma maison ; darek, ta maison ; darah, sa maison à lui ; darha, sa maison à elle.','À Mosta et à Oran, « à lui » se dit -ah : darah, 3andah. À Alger, tu entendras darou.','Pour la famille, on emploie toujours cette forme. Après une voyelle, -i devient -ya et -ek devient -k : khouya, khouk.'],
 table:'maison',table2:'frere',piege:'En français, « sa maison » ne dit pas si c’est à lui ou à elle. En darija, tu dois choisir : darah ou darha.',
 ex:[['Win rah khouk?','وين راه خوك؟','Où est ton frère ?'],['Djeddi g3ed 7daya','جدّي ڨعد حدايا','Mon grand-père s’est assis près de moi'],['Khdem bezzaf bach yeb3et ed-drahem l darhom','خدم بزّاف باش يبعث الدراهم لدارهم','Il a beaucoup travaillé pour envoyer de l’argent aux siens']],
 phrases:[['maison','{x} kbira','{ar} كبيرة',['Ma maison est grande','Ta maison est grande (à un homme)','Ta maison est grande (à une femme)','Sa maison est grande (à lui)','Sa maison est grande (à elle)','Notre maison est grande','Votre maison est grande','Leur maison est grande']],['frere','win rah {x}','وين راه {ar}',['Où est mon frère ?','Où est ton frère ? (à un homme)','Où est ton frère ? (à une femme)','Où est son frère ? (à lui)','Où est son frère ? (à elle)','Où est notre frère ?','Où est votre frère ?','Où est leur frère ?']]],doute:'À une femme : darek ou darki ? khouk ou khouki ?'});
// ---- 2. Parler au présent
const REG=['khdem','hder','fhem','chrob','khrej','dkhel','g3ed','rged','kteb','l3eb','sme3','rje3'],CRX=['chaf','dar','gal','jab','ra7','khaf','sag'],FIN=['chra','bgha','mcha','3ta','nsa','qra','seqsa','neqqa','dda','stenna','lqa'],LNG=['kemmel','3ayyet','7awwes','teyyeb','3awen','safer','7ebb','7ell','7ett','t3allem'];
lecon(1,'pr-reg','C','Je travaille, nous travaillons',{but:'Conjuguer au présent les verbes comme khdem, chrob, khrej.',
 regle:['Le début du verbe donne la personne : n- pour moi et nous, t- pour toi et elle, y- pour lui et eux. La fin ajoute -i pour une femme à qui tu parles, et -ou pour plusieurs personnes.','Donc nekhdem, c’est moi, et nekkhedmou, c’est nous : le même n-, plus -ou.','Particularité de l’Ouest : devant -i et -ou, la première consonne double. Necchorbou, nous buvons ; yekkhorjou, ils sortent. Ailleurs, tu entendras nchorbou ou nkhedmou : c’est compris partout.'],
 verbe:'khdem',temps:'pres',verbes2:['chrob','khrej'],piege:'Nekhdem ne veut pas dire « nous travaillons ». Le n- seul, c’est « je ».',
 ex:[['Nakoul el-7out w el-khobz','ناكل الحوت و الخبز','Je mange du poisson et du pain'],['Nehder chwiya bed-darja','نهدر شويّة بالدارجة','Je parle un peu darija'],['Necchorbou latay koul nhar','نشربو لاتاي كلّ نهار','Nous buvons du thé chaque jour'],['Yekkhedmou f es-souk','يخدمو في السوق','Ils travaillent au marché'],['Win tekkhedmi?','وين تخدمي؟','Où travailles-tu ? (à une femme)']],
 moteur:{v:REG,t:['pres']}});
lecon(1,'pr-creux','C','Je vois, je fais, je vais',{but:'Conjuguer chouf, dir, goul, rou7, jib au présent.',
 regle:['Ces verbes ont une longue voyelle au milieu : chouf, dir, rou7. Elle ne bouge jamais au présent, et rien ne double.','Le début et la fin sont ceux que tu connais : nchouf, tchouf, tchoufi, ychouf, nchoufou, ychoufou.'],
 verbe:'chaf',temps:'pres',verbes2:['ra7','dar'],piege:'Trou7 peut vouloir dire « tu vas » (à un homme) ou « elle va ». Si le contexte ne suffit pas, ajoute nta ou hiya.',
 ex:[['Chta rak tdir?','شتا راك تدير؟','Qu’est-ce que tu fais ?'],['F es-sif nrou7 lel-b7ar','في الصيف نروح للبحر','L’été, je vais à la mer'],['Ki tgoulou hada bed-darja?','كي تڨولو هادا بالدارجة؟','Comment dites-vous ça en darija ?'],['Nchoufou bouya koul nhar','نشوفو بويا كلّ نهار','Nous voyons mon père chaque jour']],
 moteur:{v:CRX,t:['pres']}});
lecon(1,'pr-fin','C','J’achète, je veux, j’oublie',{but:'Conjuguer les verbes qui finissent par une voyelle.',
 regle:['Chri, bghi, 3ti finissent par -i. Devant -ou, ce -i disparaît : nechri, j’achète ; nechrou, nous achetons.','Du coup, « tu achètes » est pareil pour un homme et une femme : techri.','D’autres finissent par -a : nensa, j’oublie ; neqra, j’étudie. Au pluriel : nensou, neqrou, ou nebdaw pour « nous commençons ».'],
 verbe:'chra',temps:'pres',verbes2:['nsa','bda'],piege:'Nechriou n’existe pas : la voyelle finale laisse sa place à -ou.',
 ex:[['Ma nebghich et-t3am bla l7em','ما نبغيش الطعام بلا لحم','Je ne veux pas de couscous sans viande'],['Nechrou el-khobz koul nhar','نشرو الخبز كلّ نهار','Nous achetons du pain chaque jour'],['Khti teqra f ed-dar','ختي تقرا في الدار','Ma sœur étudie à la maison'],['Yebghou qahwa','يبغو قهوة','Ils veulent un café']],
 moteur:{v:FIN,t:['pres']},doute:'Pluriel des verbes en -a : nensou ou nensaw ? neqrou ou neqraw ?'});
lecon(1,'pr-part','C','Manger, venir, appeler, aimer',{but:'Conjuguer kla, ja, et les verbes longs.',
 regle:['Manger : nakoul, takoul, takli, yakoul, puis naklou, taklou, yaklou. Venir : ndji, tdji, ydji, puis ndjou, ydjou.','Les verbes longs comme kemmel ou 3ayyet perdent leur dernière voyelle devant -i et -ou : n3ayyet, j’appelle ; n3ayytou, nous appelons.','Les verbes à consonne double finale ne changent pas : n7ebb, n7ebbou.'],
 verbe:'kla',temps:'pres',verbes2:['ja','3ayyet'],piege:'À une femme : takli, et non takouli.',
 ex:[['Mazal ma naklou?','مازال ما ناكلو؟','On ne mange pas encore ?'],['N7ebb Mosta bezzaf','نحبّ مستا بزّاف','J’aime beaucoup Mosta'],['N3ayyet l yemma koul nhar','نعيّط ليمّا كلّ نهار','J’appelle ma mère chaque jour'],['Ydjou lel-dar koul simana','يجو للدار كلّ سيمانة','Ils viennent à la maison chaque semaine']],
 moteur:{v:['kla','ja',...LNG],t:['pres']}});
lecon(1,'nie','G','Ne… pas',{but:'Nier un verbe au présent.',
 regle:['La négation entoure le verbe : ma devant, -ch collé à la fin. Nefhem, je comprends ; ma nefhemch, je ne comprends pas.','Avec « rien » ou « personne », on garde ma mais on enlève -ch : ma nechri walou, je n’achète rien ; ma na3ref 7atta wa7ed, je ne connais personne.','Sans verbe, on emploie machi : machi el-youm, pas aujourd’hui ; machi ana, pas moi.'],
 modeles:[['Je ne comprends pas','ma nefhemch'],['Je ne sais pas','ma na3refch'],['Je n’achète rien','ma nechri walou'],['Pas aujourd’hui','machi el-youm'],['Il n’y en a pas','ma kanch · makach']],
 piege:'En français parlé, « je comprends pas » perd le ne. En darija, ma ne tombe jamais.',
 ex:[['Ma na3refch win rah','ما نعرفش وين راه','Je ne sais pas où il est'],['El-loto khasra, ma temchich','اللوطو خاسرة، ما تمشيش','La voiture est en panne, elle ne roule pas'],['Machi el-youm','ماشي اليوم','Pas aujourd’hui'],['Wallah ma na3ref','والله ما نعرف','Je te jure que je ne sais pas']],
 moteur:{v:[...REG,...CRX,'chra','bgha','kla','ja','3ref'],t:['pres'],neg:1},genres:['nie','trad','corrige','sens','trou'],
 liste:[['Dis « je n’achète rien ».','ma nechri walou','ما نشري والو','Je n’achète rien','Avec walou, le -ch disparaît.',[['ma nechrich walou','Avec walou, on enlève le -ch.'],['ma nechrich','Tu dis « je n’achète pas ». Il manque « rien ».']]],['On te propose de sortir aujourd’hui. Réponds « pas aujourd’hui ».','machi el-youm','ماشي اليوم','Pas aujourd’hui','Il n’y a pas de verbe à entourer : on emploie machi.',[['ma el-youmch','Ma … ch entoure un verbe. Sans verbe : machi.']]],['Dis « il n’y a pas de pain ».','ma kanch el-khobz|makach el-khobz|ma kanch khobz|makach khobz','ما كانش الخبز','Il n’y a pas de pain','Kayen, il y a, devient ma kanch ou makach.',[['kayen el-khobz','Tu dis « il y a du pain ».']]]]});
lecon(1,'encours','C','Je suis en train de…',{but:'Distinguer l’habitude et ce qui se passe maintenant.',
 regle:['Pour ce que tu fais en ce moment, mets ra- devant le verbe conjugué : rani nakoul, je suis en train de manger.','Les deux mots portent la personne : raki tekkhedmi, rahoum yaklou.','Pour nier, on entoure ra- : ma ranich nakoul. Sans rani, nakoul parle plutôt d’une habitude.'],
 verbe:'kla',temps:'cont',piege:'Le ka- de kanakoul est marocain. En Algérie : nakoul, ou rani nakoul.',
 ex:[['Rani n7ewwes 3la dar djeddi','راني نحوّس على دار جدّي','Je cherche la maison de mon grand-père'],['Rani nkhemmem f had el-hedra','راني نخمّم في هاد الهدرة','Je réfléchis à ces paroles'],['Yemma raha tteyyeb et-t3am','يمّا راها تطيّب الطعام','Ma mère est en train de préparer le couscous'],['Rahoum yaklou','راهم ياكلو','Ils sont en train de manger']],
 moteur:{v:['kla','khdem','teyyeb','chrob','hder','chaf','rged','stenna','kteb','ghsel','neqqa','7awwes'],t:['cont'],neg:.25}});
lecon(1,'question','G','Où, quand, qui, pourquoi',{but:'Poser une question naturelle.',
 regle:['Le mot de question vient en premier, et la phrase ne change pas : win tekkhedmi ?, où travailles-tu ?','Pour une question à laquelle on répond oui ou non, seule la voix monte : kayen el-khobz ?, il y a du pain ?','À Mosta, « quoi » se dit chta ou wach, et « quand » winta ou weqtach.'],
 modeles:[['Qui','chkoun'],['Quoi','chta · wach'],['Où','win'],['D’où','mnin'],['Quand','winta · weqtach'],['Pourquoi','3lach'],['Comment','ki · kifach'],['Combien','ch7al']],
 piege:'Ne traduis pas « est-ce que » : la phrase simple suffit.',
 ex:[['Winta tdji?','وينتا تجي؟','Quand viens-tu ?'],['3lach rak za3fan?','علاش راك زعفان؟','Pourquoi es-tu fâché ?'],['Chta bghit?','شتا بغيت؟','Que veux-tu ? (à un homme)'],['Winta ydji el-kar?','وينتا يجي الكار؟','Quand arrive le bus ?'],['Ch7al el-kilo?','شحال الكيلو؟','Combien le kilo ?']],
 liste:[['Demande à un homme où il travaille.','win tekhdem|win rak tekhdem','وين تخدم','Où travailles-tu ?','Win d’abord, puis le verbe à la personne « tu ».',[['win tekkhedmi','Tekkhedmi : tu parles à une femme.'],['win nekhdem','Tu demandes où toi, tu travailles.']]],['Demande à une femme quand elle vient.','winta tdji|weqtach tdji|winta raki djaya','وينتا تجي','Quand viens-tu ?','Tdji est pareil pour un homme et une femme.',[['win tdji','Win demande où, pas quand.'],['winta ndji','Ndji, c’est « je viens ».']]],['Demande « pourquoi tu n’as pas mangé ? » à un homme.','3lach ma klitch','علاش ما كليتش','Pourquoi tu n’as pas mangé ?','3lach, puis la phrase négative entière.',[['3lach klit','Il manque la négation : ma … ch.'],['3lach ma takoulch','Tu demandes « pourquoi tu ne manges pas ? ».']]],['Demande qui est venu.','chkoun dja|chkoun lli dja','شكون جا','Qui est venu ?','Chkoun est suivi du verbe à « il ».',[['chkoun ydji','Ydji : tu demandes qui vient.']]],['Demande le prix du poisson.','ch7al el-7out|ch7al rah el-7out|b ch7al el-7out','شحال الحوت','Combien coûte le poisson ?','Aucun verbe « coûter » n’est nécessaire.'],['Demande à un homme ce qu’il est en train de faire.','chta rak tdir|wach rak tdir|chta tdir|wach tdir','شتا راك تدير','Qu’est-ce que tu fais ?','Rak + tdir : l’action en cours.',[['chta raki tdiri','Tu parles à une femme.'],['chta dert','Dert, c’est le passé : qu’as-tu fait ?']]],['Demande comment on dit ça en darija, à plusieurs personnes.','ki tgoulou hada bed-darja|kifach tgoulou hada bed-darja|ki tgoulouha bed-darja|kifach tgoulouha bed-darja','كي تڨولو هادا بالدارجة','Comment dites-vous ça en darija ?','Tgoulou : t- et -ou, donc vous.',[['ki tgoul hada bed-darja','Tgoul s’adresse à un seul homme.']]]]});
// ---- 3. Raconter hier
lecon(2,'pa-reg','C','J’ai travaillé, elle a compris',{but:'Conjuguer au passé les verbes comme khdem et chrob.',
 regle:['Au passé, le début ne change plus. C’est la fin qui donne la personne : -t (je, tu à un homme), -ti (tu à une femme), rien (il), -et (elle), -na (nous), -tou (vous), -ou (ils).','Il n’y a pas d’auxiliaire. Khdemt suffit pour « j’ai travaillé » ou « je travaillai ».','Pour elle et eux, la voyelle se déplace : khdem, khedmet, khedmou.'],
 verbe:'khdem',temps:'past',verbes2:['chrob','khrej'],piege:'Khdemt veut dire « j’ai travaillé » ou « tu as travaillé ». Ajoute ana ou nta s’il y a un doute.',
 ex:[['El-bare7 kherejt m3a s7abi','البارح خرجت مع صحابي','Hier je suis sorti avec mes amis'],['Ma fhemtch, 3awed','ما فهمتش، عاود','Je n’ai pas compris, répète'],['Khti khedmet f es-souk','ختي خدمت في السوق','Ma sœur a travaillé au marché'],['Cherbou el-qahwa w kherjou','شربو القهوة و خرجو','Ils ont bu le café et sont sortis']],
 moteur:{v:REG,t:['past'],q:.6}});
lecon(2,'pa-creux','C','J’ai vu, il a dit, nous sommes allés',{but:'Conjuguer chaf, dar, gal, ra7, jab au passé.',
 regle:['La longue voyelle revient pour il, elle et eux : chaf, chafet, chafou.','Pour les autres personnes, elle devient brève : cheft, chefti, chefna, cheftou.','Chaque verbe garde sa voyelle brève : dert, j’ai fait ; golt, j’ai dit ; ro7t, je suis allé.'],
 verbe:'chaf',temps:'past',verbes2:['gal','dar'],piege:'Chaft et chafna n’existent pas : devant -t et -na, la voyelle est brève.',
 ex:[['Chefti khti?','شفتي ختي؟','Tu as vu ma sœur ? (à une femme)'],['Yemma chafet djartna f es-souk','يمّا شافت جارتنا في السوق','Ma mère a vu notre voisine au marché'],['S7abi ra7ou bekri','صحابي راحو بكري','Mes amis sont partis tôt'],['Chta dert el-bare7?','شتا درت البارح؟','Qu’as-tu fait hier ?']],
 moteur:{v:CRX,t:['past'],q:.6},doute:'« J’ai dit » : golt ou gelt ?'});
lecon(2,'pa-fin','C','J’ai acheté, j’ai mangé, il est venu',{but:'Conjuguer au passé les verbes qui finissent par une voyelle.',
 regle:['Pour moi, toi, nous et vous, on entend -it : chrit, chriti, chrina, chritou.','Il finit par -a, elle par -at, eux par -aw : chra, chrat, chraw.','Manger et venir suivent ce modèle : klit, kla, klaw ; djit, dja, djaw.'],
 verbe:'chra',temps:'past',verbes2:['kla','ja'],piege:'« Ils ont mangé » se dit klaw, relevé à Mosta. Ce n’est pas klou.',
 ex:[['El-bare7 klit es-sardin','البارح كليت السردين','Hier j’ai mangé des sardines'],['Bouya dja men el-khedma','بويا جا من الخدمة','Mon père est rentré du travail'],['Klina t3am 3end khalti','كلينا طعام عند خالتي','Nous avons mangé un couscous chez ma tante'],['Nsit el-mefta7 f ed-dar','نسيت المفتاح في الدار','J’ai oublié la clé à la maison'],['Chraw dar f Mosta','شراو دار في مستا','Ils ont acheté une maison à Mosta']],
 moteur:{v:['chra','kla','ja','nsa','bgha','lqa','3ta','qra','mcha','stenna','bda'],t:['past'],q:.6}});
lecon(2,'pa-long','C','J’ai fini, elle a appelé',{but:'Conjuguer au passé les verbes longs et les verbes à consonne double.',
 regle:['Les verbes longs prennent les terminaisons ordinaires : kemmelt, 3ayyett. Pour elle et eux, la dernière voyelle tombe : 3ayytet, 3ayytou.','Les verbes à consonne double font comme chra : 7ebbit, 7ellit. Mais il garde sa forme nue (7ebb) et eux prennent -ou (7ebbou).'],
 verbe:'3ayyet',temps:'past',verbes2:['7ell','kemmel'],piege:'Devant -t et -na, 7ebb ajoute un -i : 7ebbit, jamais 7ebbt.',
 ex:[['Kount ragued ki 3ayyetli','كنت راڨد كي عيّطلي','Je dormais quand il m’a appelé'],['3ayyett l yemma le7chiya','عيّطت ليمّا لحشيّة','J’ai appelé ma mère le soir'],['7ellina el-bab','حلّينا الباب','Nous avons ouvert la porte'],['Khti teyybet et-t3am','ختي طيّبت الطعام','Ma sœur a préparé le couscous']],
 moteur:{v:LNG,t:['past'],q:.6}});
lecon(2,'pasencore','G','Pas encore, déjà, jamais',{but:'Nier au passé et dire où l’on en est.',
 regle:['Au passé aussi, ma … ch entoure le verbe : ma klitch, je n’ai pas mangé ; ma djach, il n’est pas venu.','Pas encore : mazal, puis la négation. Mazal ma klitch, je n’ai pas encore mangé.','Déjà fait : saye, ça y est. Saye, klit.'],
 modeles:[['Je n’ai pas mangé','ma klitch'],['Je n’ai pas encore mangé','mazal ma klitch'],['Ça y est, j’ai mangé','saye, klit'],['Il n’est pas venu','ma djach'],['Je n’ai rien vu','ma cheft walou']],
 piege:'Mazal seul veut dire « encore » : mazal kayen, il en reste. C’est la négation qui en fait « pas encore ».',
 ex:[['Mazal ma dja','مازال ما جا','Il n’est pas encore venu'],['Saye, klit','صايي، كليت','Ça y est, j’ai mangé'],['Mazal ma kemmeltch el-khedma','مازال ما كمّلتش الخدمة','Je n’ai pas encore fini le travail'],['Ma cheft walou','ما شفت والو','Je n’ai rien vu']],
 moteur:{v:['kla','fhem','chaf','ja','khrej','kemmel','chra','nsa','ra7','khdem','rged'],t:['past'],neg:1},genres:['nie','trad','corrige','sens'],
 liste:[['Dis « je n’ai pas encore mangé ».','mazal ma klitch|mazal ma klit','مازال ما كليتش','Je n’ai pas encore mangé','Mazal, puis la phrase négative.',[['ma klitch','Tu dis « je n’ai pas mangé ». Pour « pas encore », commence par mazal.'],['mazal klit','Il manque la négation autour de klit.']]],['Dis « ils ne sont pas encore venus ».','mazal ma djawch|mazal ma djaw|mazal ma djaouch','مازال ما جاوش','Ils ne sont pas encore venus','Ils sont venus : djaw. On l’entoure de ma … ch.',[['mazal ma djach','Djach : tu parles d’une seule personne, lui.']]],['On te propose un café, tu en as déjà bu un. Dis « ça y est, j’ai bu ».','saye chrebt','صايي شربت','Ça y est, j’ai bu','Saye annonce que c’est fait.',[['mazal ma chrebtch','Tu dis l’inverse : pas encore.']]],['Dis « elle n’a rien dit ».','ma galet walou','ما ڨالت والو','Elle n’a rien dit','Avec walou, pas de -ch.',[['ma galetch walou','Avec walou, on enlève le -ch.'],['ma gal walou','Gal : c’est lui, pas elle.']]]]});
lecon(2,'impf','C','Quand j’étais petit, je jouais',{but:'Parler d’une habitude passée ou d’une action en cours.',
 regle:['L’imparfait se fait avec kan (être, au passé) suivi du présent : kount nekhdem, je travaillais.','Les deux mots s’accordent : kounna nel3bou ou nelle3bou, nous jouions ; kanou yekkhedmou, ils travaillaient.','Avec un nom ou un adjectif, kan suffit : kount sghir, j’étais petit. Au passé, c’est lui qui remplace ra-.'],
 verbe:'khdem',temps:'impf',piege:'Kount khdemt veut dire « j’avais travaillé ». Pour l’imparfait, le second verbe reste au présent.',
 ex:[['Ki kount sghir, kount dayman nezreb','كي كنت صغير، كنت دايمن نزرب','Quand j’étais petit, j’étais toujours pressé'],['Djdoudi kanou saknin f Tigditt','جدودي كانو ساكنين في تيڨديت','Mes ancêtres habitaient à Tigditt'],['Bekri kounna nrou7ou lel-b7ar','بكري كنّا نروحو للبحر','Avant, nous allions à la mer'],['Win kountou el-bare7?','وين كنتو البارح؟','Où étiez-vous hier ?']],
 moteur:{v:['khdem','l3eb','ra7','kla','g3ed','qra','safer','chrob','rged','hder','khaf'],t:['impf'],q:.4}});
lecon(2,'raconter','G','Et puis, avant, à la fin',{but:'Enchaîner les moments d’une histoire.',
 regle:['Trois charnières suffisent pour raconter : men ba3d (ensuite), qbel ma (avant de) suivi d’un verbe au présent, f el-lekher (à la fin).','« Quand » se dit ki au milieu d’une phrase : ki dja, quand il est venu. Winta sert à poser la question.','« Depuis que » se dit melli : melli djit, depuis que je suis arrivé.'],
 modeles:[['Ensuite','men ba3d'],['Avant de sortir','qbel ma nekhrej'],['Quand il est venu','ki dja'],['Depuis que je suis arrivé','melli djit'],['À la fin','f el-lekher']],
 piege:'Winta dja ? est une question. Dans un récit, c’est ki dja.',
 ex:[['Klit qbel ma nekhrej','كليت قبل ما نخرج','J’ai mangé avant de sortir'],['Men ba3d mchina n7awsou','من بعد مشينا نحوّسو','Ensuite on est allés se promener'],['F el-lekher rje3na 3la rejlina','في اللخر رجعنا على رجلينا','À la fin on est rentrés à pied'],['Melli djit, ma rgedtch','ملّي جيت، ما رڨدتش','Depuis que je suis arrivé, je n’ai pas dormi']],
 liste:[['Dis « quand il est venu, j’ai fait du thé ».','ki dja dert latay|dert latay ki dja','كي جا درت لاتاي','Quand il est venu, j’ai fait du thé','Dans un récit, « quand » se dit ki.',[['winta dja dert latay','Winta sert à poser une question.'],['ki dja ndir latay','Ndir est au présent. J’ai fait : dert.']]],['Dis « nous avons mangé avant de sortir ».','klina qbel ma nekkhorjou|qbel ma nekkhorjou klina','كلينا قبل ما نخرجو','Nous avons mangé avant de sortir','Après qbel ma, le verbe est au présent et s’accorde : nous.',[['klina qbel ma nekhrej','Nekhrej, c’est « je sors ». Ici nous : nekkhorjou.'],['klina qbel ma khrejna','Après qbel ma, le verbe se met au présent.']]],['Dis « ensuite je suis allé chez ma grand-mère ».','men ba3d ro7t 3end 7anna|men ba3d mchit 3end 7anna','من بعد رحت عند حنّا','Ensuite je suis allé chez ma grand-mère','3end veut dire « chez ».',[['qbel ro7t 3end 7anna','Qbel, c’est avant.']]],['Dis « à la fin, ils sont rentrés à la maison ».','f el-lekher rej3ou lel-dar','في اللخر رجعو للدار','À la fin, ils sont rentrés à la maison','Rje3 devient rej3ou pour eux.',[['f el-lekher rje3na lel-dar','Rje3na, c’est nous.'],['f el-lekher rje3 lel-dar','Rje3, c’est lui tout seul.']]],['Dis « depuis que je suis petit, je parle darija ».','melli kount sghir nehder ed-darja|melli kount sghir nehder darja|melli kount sghir w ana nehder ed-darja|melli kount sghira nehder ed-darja|melli kount sghira nehder darja','ملّي كنت صغير نهدر الدارجة','Depuis que je suis petit, je parle darija','Melli kount sghir, mot à mot « depuis que j’étais petit ».']]});
// ---- 4. Prévoir et demander
lecon(3,'fut','C','Demain, je vais…',{but:'Parler de ce qui va arriver.',
 regle:['Le futur se fait avec ghadi, qui ne change jamais, suivi du verbe au présent : ghadi nrou7, je vais aller ; ghadi yrou7ou, ils vont aller.','Avec un mot comme ghedwa, demain, ghadi devient facultatif : ghedwa nrou7.','Pour nier, on entoure ghadi : ma ghadich nrou7. À Alger, tu entendras rayeh ou ra7 à la place de ghadi.'],
 verbe:'ra7',temps:'fut',piege:'Ghadi n’est pas une forme marocaine à éviter : elle a été relevée à Mostaganem comme à Oran. Mais elle ne s’accorde pas.',
 ex:[['Ghadi nrou7 lel-b7ar','غادي نروح للبحر','Je vais aller à la mer'],['Win ghadi trou7?','وين غادي تروح؟','Où vas-tu aller ?'],['Ghedwa ghadi ndjou','غدوة غادي نجو','Demain nous allons venir'],['Ma ghadich nensa','ما غاديش ننسى','Je ne vais pas oublier']],
 moteur:{v:[...REG,...CRX,'chra','kla','ja','3ayyet','safer','nsa','bda'],t:['fut'],neg:.3,q:.6}});
lecon(3,'ordre','C','Viens, mange, assieds-toi',{but:'Inviter et donner un ordre.',
 regle:['À un homme, l’ordre est le présent sans son début : tekhdem donne khdem, trou7 donne rou7.','À une femme, on ajoute -i ; à plusieurs, -ou : rou7, rou7i, rou7ou. Dans les verbes comme chrob, la voyelle avance : chrob, chorbi, chorbou.','Viens ! est à part : arwa7, arwa7i, arwa7ou.'],
 modeles:[['Bois !','chrob · chorbi · chorbou'],['Mange !','koul · koli · kolou'],['Assieds-toi !','g3od · go3di · go3dou'],['Viens !','arwa7 · arwa7i · arwa7ou'],['Regarde !','chouf · choufi · choufou'],['Donne !','3ti · 3ti · 3tou']],
 piege:'À ta mère, dis koli, pas koul. Oublier le -i est l’erreur la plus fréquente.',
 ex:[['Arwa7 m3aya','أرواح معايا','Viens avec moi'],['G3od w chrob latay','ڨعد و شرب لاتاي','Assieds-toi et bois du thé'],['Rou7 bel-3qel','روح بالعقل','Vas-y doucement'],['Koli, yemma, koli!','كولي، يمّا، كولي!','Mange, maman, mange !']],
 moteur:{v:['chrob','kla','g3ed','ra7','chaf','dkhel','ja','jab','3ta','hder','khrej','7ell','3ayyet','stenna'],t:['imp']},doute:'« Assieds-toi » à une femme : go3di ou g3odi ?'});
lecon(3,'interdit','C','N’y va pas, n’oublie pas',{but:'Interdire ou déconseiller.',
 regle:['Pour interdire, on prend le présent à « tu » ou « vous » et on le nie : ma trou7ch, n’y va pas.','À une femme : ma trou7ich. À plusieurs : ma trou7ouch.','L’ordre et l’interdiction n’ont donc pas la même forme : rou7 !, mais ma trou7ch !'],
 modeles:[['Va ! / N’y va pas !','rou7 ! / ma trou7ch !'],['Mange ! / Ne mange pas !','koul ! / ma takoulch !'],['N’oublie pas !','ma tensach !'],['N’aie pas peur !','ma tkhafch !']],
 piege:'Ma rou7ch n’existe pas : le t- de « tu » revient dès qu’on nie.',
 ex:[['Khlas, ma tzidch','خلاص، ما تزيدش','C’est bon, n’en rajoute pas'],['7chouma, ma tgoulch hakda','حشومة، ما تڨولش هكدا','Ça ne se fait pas, ne dis pas ça'],['Ma tensach el-mefta7','ما تنساش المفتاح','N’oublie pas la clé'],['Ma tkhafouch','ما تخافوش','N’ayez pas peur']],
 moteur:{v:['ra7','kla','nsa','khaf','khrej','hder','chrob','7ell','sag','stenna','l3eb','gal','chra'],t:['impneg']}});
lecon(3,'vouloir','C','Je veux, je peux, je dois',{but:'Enchaîner deux verbes.',
 regle:['Les deux verbes se conjuguent. Là où le français met un infinitif, le darija garde la personne : bghit nakoul, mot à mot « je veux je mange ».','Pouvoir : neqder ndji, je peux venir. Devoir : lazem, qui ne change jamais, puis le verbe : lazem trou7, tu dois y aller.','Pour vouloir, bghit (au passé) exprime l’envie du moment. Nebghi parle plutôt de ce qu’on aime ou veut en général.'],
 modeles:[['Je veux manger','bghit nakoul'],['Elle veut sortir','bghat tekhrej'],['Je peux venir','neqder ndji'],['Je dois travailler','lazem nekhdem'],['Je ne peux pas','ma neqderch']],
 piege:'Bghit yakoul veut dire « je veux qu’il mange ». Si c’est toi qui manges, les deux verbes parlent de toi.',
 ex:[['Bghit nechrob el-ma','بغيت نشرب الما','Je veux boire de l’eau'],['Lazem trou7 3end et-tbib','لازم تروح عند الطبيب','Il faut que tu ailles chez le médecin'],['Teqder t3awenni, rabbi ykhellik?','تقدر تعاونّي، ربّي يخلّيك؟','Tu peux m’aider, s’il te plaît ?'],['Ma neqderch ndji ghedwa','ما نقدرش نجي غدوة','Je ne peux pas venir demain']],
 moteur:{v:['kla','chrob','ra7','ja','khdem','khrej','rged','chaf','hder','chra','3ayyet','fhem'],t:['bgha','qder','lazem'],neg:.25}});
lecon(3,'avoir','G','J’ai, tu avais, il n’a pas',{but:'Dire ce qu’on a, ce qu’on avait, ce qui manque.',
 regle:['« Avoir » n’est pas un verbe : c’est 3and-, chez, avec la personne collée. 3andi khouya : « chez moi, un frère ».','Pour nier : ma 3andich, je n’ai pas. Pour le passé, kan devant : kan 3andi, j’avais.','L’âge se dit avec 3and- : 3andi 3echrin 3am, j’ai vingt ans. La faim et la fatigue se disent avec ra-.'],
 table:'avoir',table2:'avoirneg',piege:'Kan ne s’accorde pas avec toi : kan 3andi, « il y avait chez moi ». Kount 3andi serait faux.',
 ex:[['3andi khouya w khti','عندي خويا و ختي','J’ai un frère et une sœur'],['3andah zouj wlad','عندَه زوج ولاد','Il a deux enfants'],['Ma 3andich drahem','ما عنديش دراهم','Je n’ai pas d’argent'],['Ma kan 3andah walou, ghir faliza sghira','ما كان عندَه والو، غير فاليزة صغيرة','Il n’avait rien, juste une petite valise']],
 phrases:[['avoir','{x} zouj khout','{ar} زوج خوت',["J'ai deux frères","Tu as deux frères (à un homme)","Tu as deux frères (à une femme)",'Il a deux frères','Elle a deux frères','Nous avons deux frères','Vous avez deux frères','Ils ont deux frères']],['avoirneg','{x} el-waqt','{ar} الوقت',["Je n'ai pas le temps","Tu n'as pas le temps (à un homme)","Tu n'as pas le temps (à une femme)","Il n'a pas le temps","Elle n'a pas le temps","Nous n'avons pas le temps","Vous n'avez pas le temps","Ils n'ont pas le temps"]],['avoir','kan {x} dar kbira','كان {ar} دار كبيرة',["J'avais une grande maison","Tu avais une grande maison (à un homme)","Tu avais une grande maison (à une femme)",'Il avait une grande maison','Elle avait une grande maison','Nous avions une grande maison','Vous aviez une grande maison','Ils avaient une grande maison']]]});
lecon(3,'nta3','G','Le mien, la voiture de mon père',{but:'Dire à qui c’est.',
 regle:['Avec un objet, on emploie souvent nta3 : el-loto nta3i, ma voiture ; el-loto nta3 bouya, la voiture de mon père.','Le nom garde son article. En le retirant, tu changes le sens : loto nta3i, une voiture à moi.','Deux noms peuvent aussi se suivre sans rien : dar djeddi, la maison de mon grand-père. Dans ce cas, le premier perd son article.'],
 table:'nta3',piege:'Dyal est la forme marocaine. En Algérie : nta3 ou ta3.',
 ex:[['Hadi ed-dar nta3i','هادي الدار نتاعي','C’est ma maison'],['Weddert el-mefta7 nta3i','ودّرت المفتاح نتاعي','J’ai perdu ma clé'],['Rani n7ewwes 3la dar djeddi','راني نحوّس على دار جدّي','Je cherche la maison de mon grand-père'],['Win rah el-loto nta3 bouya?','وين راه اللوطو نتاع بويا؟','Où est la voiture de mon père ?']],
 phrases:[['nta3','win raha el-loto {x}','وين راها اللوطو {ar}',['Où est ma voiture ?','Où est ta voiture ? (à un homme)','Où est ta voiture ? (à une femme)','Où est sa voiture ? (à lui)','Où est sa voiture ? (à elle)','Où est notre voiture ?','Où est votre voiture ?','Où est leur voiture ?']]],
 liste:[['Dis « la voiture de mon frère ».','el-loto nta3 khouya|loto khouya','اللوطو نتاع خويا','La voiture de mon frère','Nta3 relie l’objet à son propriétaire.',[['el-loto nta3i','Tu dis « ma voiture ».'],['el-loto khouya','Sans nta3, le premier nom perd son article.']]],['Dis « la maison de ma grand-mère », sans nta3.','dar 7anna','دار حنّا','La maison de ma grand-mère','Deux noms de suite, et le premier sans article.',[['ed-dar 7anna','Devant un autre nom, dar perd son article.']]]]});
// ---- 5. Relier ses idées
lecon(4,'objet','G','Je l’ai vu, il nous connaît',{but:'Coller le, la, les, me, te au verbe.',
 regle:['Le pronom se colle à la fin du verbe : cheftah, je l’ai vu ; cheftha, je l’ai vue ; chefthoum, je les ai vus.','« Me » devient -ni après un verbe : chafni, il m’a vu ; t3awenni, tu m’aides.','La négation se ferme après le pronom : ma cheftahch, je ne l’ai pas vu.'],
 table:'cheft',table2:'chafni',piege:'À Mosta et à Oran, « le » se dit -ah. Cheftou se comprend, mais s’entend plutôt à Alger, et veut aussi dire « vous avez vu ».',
 ex:[['Men dak en-nhar, ma cheftahch','من داك النهار، ما شفتَهش','Depuis ce jour-là, je ne l’ai pas vu'],['Nsitha f ed-dar, rje3t njibha','نسيتها في الدار، رجعت نجيبها','Je l’avais oubliée à la maison, je suis rentré la chercher'],['Ch7al hadi ma cheftek!','شحال هادي ما شفتك!','Ça fait si longtemps que je ne t’ai pas vu !'],['Ta3ref khouya? Na3erfah','تعرف خويا؟ نعرفَه','Tu connais mon frère ? Je le connais']],
 phrases:[['cheft','{x} f es-souk','{ar} في السوق',["Je t'ai vu au marché","Je t'ai vue au marché","Je l'ai vu au marché","Je l'ai vue au marché",'Je vous ai vus au marché','Je les ai vus au marché']],['chafni','{x} el-bare7','{ar} البارح',["Il m'a vu hier","Il t'a vu hier","Il t'a vue hier","Il l'a vu hier","Il l'a vue hier",'Il nous a vus hier','Il vous a vus hier','Il les a vus hier']]],
 liste:[['La clé (el-mefta7, masculin) : dis « je l’ai oubliée ».','nsitah','نسيتَه','Je l’ai oubliée (la clé)','El-mefta7 est masculin en darija : -ah.',[['nsitha','El-mefta7 est masculin : -ah, pas -ha.'],['nsit','Il manque le pronom : -ah.']]],['Dis « je ne les ai pas vus ».','ma chefthoumch','ما شفتهمش','Je ne les ai pas vus','Le -ch se ferme après le pronom.',[['ma cheftch houm','Le pronom reste collé au verbe, et -ch vient après.'],['chefthoum','Il manque la négation.'],['ma cheftahch','-ah : une seule personne.']]],['Demande à un homme « tu me comprends ? ».','tefhemni|rak tefhemni|fhemtni','تفهمني','Tu me comprends ?','« Me » se dit -ni après un verbe.',[['tefhem','Il manque « me » : -ni.']]]]});
lecon(4,'datif','G','Dis-lui, donne-moi',{but:'Dire à qui l’on parle, donne, apporte.',
 regle:['« À moi, à lui » se dit avec l- : li, lek, lah, lha, lna, lkoum, lhoum. Il suit le verbe : gal li, il m’a dit ; goul lah, dis-lui.','Donner est à part : 3tini, donne-moi ; 3tah, il lui a donné. Le pronom se colle directement.','Appeler demande l- : 3ayyet li, appelle-moi ; 3ayyett lah, je l’ai appelé.'],
 table:'l',piege:'« Je l’ai appelé » : en français le, en darija « à lui ». 3ayyett lah, et non 3ayyettah.',
 ex:[['3tini chwiya ma','عطيني شويّة ما','Donne-moi un peu d’eau'],['7ka li kifach bdaw men walou','حكى لي كيفاش بداو من والو','Il m’a raconté comment ils sont partis de rien'],['F el-lekher ra7, w dayman y3ayyet lna','في اللخر راح، و دايمن يعيّط لنا','Finalement il est parti, et il nous appelle toujours'],['Goul lah belli rani djay','ڨول لَه بلّي راني جاي','Dis-lui que j’arrive']],
 phrases:[['l','yemma galet {x} la','يمّا ڨالت {ar} لا',["Ma mère m'a dit non","Ma mère t'a dit non (à un homme)","Ma mère t'a dit non (à une femme)","Ma mère lui a dit non (à lui)","Ma mère lui a dit non (à elle)",'Ma mère nous a dit non','Ma mère vous a dit non','Ma mère leur a dit non']]],
 liste:[['Dis à un homme « donne-moi la clé ».','3tini el-mefta7','عطيني المفتاح','Donne-moi la clé','3ti + ni : donne-moi.',[['3ti li el-mefta7','Avec donner, le pronom se colle : 3tini.'],['3tah el-mefta7','Tu dis « il lui a donné la clé ».']]],['Dis « je l’ai appelée hier ».','3ayyett lha el-bare7|el-bare7 3ayyett lha|3ayyettelha el-bare7','عيّطت لها البارح','Je l’ai appelée hier','Appeler à quelqu’un : 3ayyet l-.',[['3ayyett lah el-bare7','Lah : à lui.'],['3ayyettha el-bare7','3ayyet demande l- : 3ayyett lha.']]],['Dis à une femme « dis-moi la vérité ».','gouli li el-7eqq|gouli li es-sa7','ڨولي لي الحقّ','Dis-moi la vérité','Gouli pour elle, li pour moi.',[['goul li el-7eqq','Goul s’adresse à un homme.'],['gouli lah el-7eqq','Lah : à lui.']]]]});
lecon(4,'prep','G','Avec moi, chez toi, sur lui',{but:'Joindre une préposition à une personne.',
 regle:['Les prépositions prennent les mêmes terminaisons que les noms : m3aya, m3ak, m3ah, m3aha ; 3liya, 3lik, 3lih.','Quelques couples ne se traduisent pas mot à mot : khaf men (avoir peur de), 7awwes 3la (chercher), stenna (attendre, sans rien ou avec f).','Bin veut dire « entre » : bini w binek, entre toi et moi.'],
 table:'m3a',table2:'3la',piege:'« Je pense à toi » : nkhemmem fik, avec f, et non avec l.',
 ex:[['Nta 3ziz 3liya','نتَ عزيز عليّا','Tu m’es cher'],['Rani m3ak f hadi','راني معاك في هادي','Je suis d’accord avec toi là-dessus'],['Win rak sa7bi? Rana nestennaw fik!','وين راك صاحبي؟ رانا نستنّاو فيك!','T’es où, mon pote ? On t’attend !'],['Arwa7 m3ana','أرواح معانا','Viens avec nous']],
 phrases:[['m3a','khti djat {x}','ختي جات {ar}',['Ma sœur est venue avec moi','Ma sœur est venue avec toi (à un homme)','Ma sœur est venue avec toi (à une femme)','Ma sœur est venue avec lui','Ma sœur est venue avec elle','Ma sœur est venue avec nous','Ma sœur est venue avec vous','Ma sœur est venue avec eux']],['3la','bouya za3fan {x}','بويا زعفان {ar}',['Mon père est fâché contre moi','Mon père est fâché contre toi (à un homme)','Mon père est fâché contre toi (à une femme)','Mon père est fâché contre lui','Mon père est fâché contre elle','Mon père est fâché contre nous','Mon père est fâché contre vous','Mon père est fâché contre eux']]],
 liste:[['Dis « j’ai peur de lui ».','nkhaf mennah|nkhaf menno|nkhaf menou','نخاف منَّه','J’ai peur de lui','Avoir peur de : khaf men. Avec lui : mennah.',[['nkhaf 3lih','Nkhaf 3lih veut dire « j’ai peur pour lui ».']]],['Dis « je cherche mon frère ».','rani n7awwes 3la khouya|n7awwes 3la khouya','راني نحوّس على خويا','Je cherche mon frère','Chercher : 7awwes 3la.',[['rani n7awwes khouya','Il manque 3la.'],['rani n7awwes m3a khouya','Tu dis « je me promène avec mon frère ».']]],['Dis « ma mère pense à nous ».','yemma tkhemmem fina|yemma raha tkhemmem fina','يمّا تخمّم فينا','Ma mère pense à nous','Penser à : khemmem f. Avec nous : fina.',[['yemma tkhemmem lna','On emploie f, pas l : fina.'],['yemma tkhemmem fiya','Fiya : à moi.']]]]});
lecon(4,'lli','G','Celui qui, ce que, où',{but:'Ajouter une précision avec lli.',
 regle:['Un seul mot pour qui, que, dont et où : lli. Er-radjel lli dja, l’homme qui est venu ; ed-dar lli chrina, la maison qu’on a achetée.','Il suit un nom défini. Après « un, une », on l’enlève : 3andi khouya yekhdem f Wahran, j’ai un frère qui travaille à Oran.','Seul, lli veut dire « celui qui » : lli fat mat, ce qui est passé est mort.'],
 modeles:[['L’homme qui est venu','er-radjel lli dja'],['La maison qu’on a achetée','ed-dar lli chrina'],['J’ai un frère qui travaille','3andi khouya yekhdem'],['Celui qui veut','lli bgha']],
 piege:'Ne traduis pas « que » par ki : « la maison que » se dit ed-dar lli.',
 ex:[['Lli fat mat','اللي فات مات','Ce qui est passé est mort (tourne la page)'],['El-7out lli chrina bnin','الحوت اللي شرينا بنين','Le poisson qu’on a acheté est bon'],['Er-radjel lli dja 3ammi','الراجل اللي جا عمّي','L’homme qui est venu est mon oncle'],['Derwek, ana lli rani nerje3 f blastah','ضروك، أنا اللي راني نرجع في بلاصتَه','Maintenant, c’est moi qui rentre à sa place']],
 liste:[['Dis « la femme qui est venue ».','el-mra lli djat','المرا اللي جات','La femme qui est venue','Lli ne change pas, c’est le verbe qui s’accorde : djat.',[['el-mra lli dja','Dja, c’est lui. Elle : djat.'],['el-mra djat','Sans lli, tu dis « la femme est venue ».']]],['Dis « le café que j’ai bu ».','el-qahwa lli chrebt|el-qahwa lli chrebtha','القهوة اللي شربت','Le café que j’ai bu','Lli sert aussi pour « que ».',[['el-qahwa ki chrebt','Ki veut dire « quand ». Ici : lli.']]],['Dis « j’ai une sœur qui habite à Mosta ».','3andi khti sakna f mosta|3andi khti teskon f mosta','عندي ختي ساكنة في مستا','J’ai une sœur qui habite à Mosta','Après « une sœur », pas de lli.',[['3andi khti saken f mosta','Khti est féminin : sakna.']]],['Dis « ceux qui travaillent au marché ».','lli yekkhedmou f es-souk|hadouk lli yekkhedmou f es-souk','اللي يخدمو في السوق','Ceux qui travaillent au marché','Le verbe dit qu’ils sont plusieurs.',[['lli yekhdem f es-souk','Yekhdem : celui qui travaille, un seul.']]],['Dis « c’est moi qui ai fait le thé ».','ana lli dert latay','أنا اللي درت لاتاي','C’est moi qui ai fait le thé','Ana lli : c’est moi qui.',[['ana dert latay','Tu dis « j’ai fait le thé », sans insister.'],['ana lli dar latay','Avec ana, le verbe reste à « je » : dert.']]]]});
lecon(4,'comparer','G','Plus grand que, le meilleur',{but:'Comparer et classer.',
 regle:['La comparaison a sa propre forme, qui ne s’accorde pas : kber (plus grand, plus âgé), sgher (plus petit), khir (mieux), kther (plus nombreux).','« Que » se dit men : khouya kber menni, mon frère est plus âgé que moi.','Pareil : kif kif. Autant, comme : ki ou kima.'],
 modeles:[['Plus grand, plus âgé que','kber men'],['Plus petit, plus jeune que','sgher men'],['Mieux que','khir men'],['Plus cher que','ghla men'],['Pareils','kif kif'],['Comme toi','kifek · kima nta']],
 piege:'Même pour une femme, c’est kber : khti kber menni, sans -a.',
 ex:[['Yel3eb khir menkoum','يلعب خير منكم','Il joue mieux que vous'],['Khti kber menni b 3amin','ختي كبر منّي بعامين','Ma sœur a deux ans de plus que moi'],['Ana ngoul el-3ayla khir men ed-drahem','أنا نڨول العايلة خير من الدراهم','Moi je dis que la famille vaut mieux que l’argent'],['Hada w hada kif kif','هادا و هادا كيف كيف','Celui-ci et celui-là, c’est pareil']],
 liste:[['Dis « ma sœur est plus jeune que moi ».','khti sgher menni','ختي صغر منّي','Ma sœur est plus jeune que moi','Sgher ne s’accorde pas. Menni : que moi.',[['khti sghira menni','Pour comparer : sgher, sans -a.'],['khti kber menni','Kber : plus âgée.']]],['Dis « le poisson est mieux que la viande ».','el-7out khir men el-l7em|el-7out khir men l-l7em','الحوت خير من اللحم','Le poisson est mieux que la viande','Khir men : mieux que.'],['Dis à un homme « je suis plus âgé que toi ».','ana kber mennek|rani kber mennek','أنا كبر منّك','Je suis plus âgé que toi','Mennek : que toi.',[['ana kbir mennek','Pour comparer : kber, pas kbir.'],['ana kber menni','Menni : que moi.']]],['Dis « aujourd’hui c’est mieux qu’hier ».','el-youm khir men el-bare7','اليوم خير من البارح','Aujourd’hui c’est mieux qu’hier','Aucun verbe n’est nécessaire.'],['Dis « lui et son frère, c’est pareil ».','houwa w khouh kif kif','هو و خوه كيف كيف','Lui et son frère, c’est pareil','Kif kif, que tu connais déjà en français.']],doute:'« Plus cher » : ghla men ou aghla men ?'});
lecon(4,'relier','G','Parce que, mais, pour, si',{but:'Construire une phrase longue.',
 regle:['Cause : 3la khater (parce que). Opposition : bessa7 (mais). But : bach (pour) suivi d’un verbe conjugué.','Que : belli. Gal li belli rah mrid, il m’a dit qu’il est malade.','Si l’on parle d’une chose possible : ila. Si l’on imagine : loukan. Ila djit, 3ayyet li ; loukan 3andi ed-drahem, nechri dar.'],
 modeles:[['Parce que','3la khater'],['Mais','bessa7'],['Pour (faire)','bach + verbe'],['Que (il a dit que)','belli'],['Si (c’est possible)','ila'],['Si (j’imagine)','loukan'],['Même si','7atta loukan']],
 piege:'Bach demande un verbe conjugué : bach nefhem, « pour que je comprenne ».',
 ex:[['Khserna, bessa7 l3ebna mli7','خسرنا، بصّح لعبنا مليح','On a perdu, mais on a bien joué'],['3la khater rani 3ayyan','على خاطر راني عيّان','Parce que je suis fatigué'],['Bouya gal belli lazem yjerreb','بويا ڨال بلّي لازم يجرّب','Mon père a dit qu’il fallait qu’il essaie'],['7atta loukan ma tefhemch kolchi, kemmel','حتّى لوكان ما تفهمش كلشي، كمّل','Même si tu ne comprends pas tout, continue']],
 liste:[['Dis « je ne sors pas parce que je suis malade » (au masculin).','ma nekhrejch 3la khater rani mrid|ma nekhrejch 3la khaterch rani mrid','ما نخرجش على خاطر راني مريض','Je ne sors pas parce que je suis malade','Après 3la khater, une phrase complète.',[['nekhrej 3la khater rani mrid','Il manque la négation.'],['ma nekhrejch bessa7 rani mrid','Bessa7, c’est « mais ».']]],['Dis « je travaille pour acheter une maison ».','nekhdem bach nechri dar|rani nekhdem bach nechri dar','نخدم باش نشري دار','Je travaille pour acheter une maison','Bach + nechri : le verbe reste à « je ».',[['nekhdem bach chri dar','Après bach, le verbe se conjugue : nechri.'],['nekhdem bach nechri ed-dar','Ed-dar : la maison, déjà connue. Une maison : dar.']]],['Dis « il a dit qu’il ne vient pas ».','gal belli ma ydjich','ڨال بلّي ما يجيش','Il a dit qu’il ne vient pas','Belli introduit ce qui a été dit.',[['gal ki ma ydjich','Ki veut dire « quand » ou « comme ». Ici : belli.'],['gal belli ydji','Il manque la négation.']]],['C’est encore possible : dis à un homme « si tu viens, appelle-moi ».','ila djit 3ayyet li|ila tdji 3ayyet li','إيلا جيت عيّط لي','Si tu viens, appelle-moi','Ila garde la possibilité ouverte. On emploie souvent le passé après ila.',[['loukan djit 3ayyet li','Loukan imagine une situation qui n’est pas réelle.']]],['Imagine : dis « si j’avais de l’argent, j’achèterais une voiture ».','loukan 3andi ed-drahem nechri loto|loukan 3andi drahem nechri loto|loukan kan 3andi ed-drahem nechri loto|loukan 3andi ed-drahem rani chrit loto|koun 3andi ed-drahem nechri loto|koun 3andi drahem nechri loto','لوكان عندي الدراهم نشري لوطو','Si j’avais de l’argent, j’achèterais une voiture','Loukan suffit à dire que c’est imaginé. Koun 3andi, donné par une locutrice de Mosta, est accepté aussi.',[['ila 3andi ed-drahem nechri loto','Ila : c’est possible, peut-être vrai. Pour imaginer : loukan.']]]]});
lecon(4,'pluriel','G','Un frère, deux frères, des frères',{but:'Compter et mettre au pluriel.',
 regle:['Beaucoup de pluriels changent l’intérieur du mot, comme cheval et chevaux. On les apprend par deux : dar, dyar ; weld, wlad ; bent, bnat.','D’autres ajoutent -at (surtout des féminins et des mots français) ou -in (des personnes).','Deux se dit zouj suivi du pluriel : zouj wlad. Pour le temps, il existe une forme en -in : 3amin, deux ans ; youmin, deux jours ; sa3tin, deux heures.'],
 modeles:[['Maison(s)','dar · dyar'],['Garçon(s), enfant(s)','weld · wlad'],['Fille(s)','bent · bnat'],['Homme(s)','radjel · rdjal'],['Femme(s)','mra · nsa'],['Jour(s)','youm · iyyam'],['An(s)','3am · 3wam · 3amin (deux)'],['Boutique(s)','7anout · 7wanet']],
 piege:'De 3 à 10, le nom est au pluriel : khems wlad. À partir de 11, il repasse au singulier : 3echrin 3am.',
 ex:[['3andi reb3a khout','عندي ربعة خوت','J’ai quatre frères et sœurs'],['3andah zouj wlad','عندَه زوج ولاد','Il a deux enfants'],['3andah 3echrin 3am','عندَه عشرين عام','Il a vingt ans'],['Khti kber menni b 3amin','ختي كبر منّي بعامين','Ma sœur a deux ans de plus que moi']],
 liste:[['Dis « j’ai trois filles ».','3andi tlata bnat|3andi telt bnat|3andi tlet bnat','عندي تلاتة بنات','J’ai trois filles','Bent devient bnat.',[['3andi tlata bent','Après trois, le nom est au pluriel : bnat.']]],['Dis « les hommes sont au marché ».','er-rdjal rahoum f es-souk|er-rdjal f es-souk','الرجال راهم في السوق','Les hommes sont au marché','Radjel devient rdjal, et ra- s’accorde : rahoum.',[['er-radjel rah f es-souk','Tu parles d’un seul homme.'],['er-rdjal rah f es-souk','Ils sont plusieurs : rahoum.']]],['Dis « nous avons deux maisons ».','3andna zouj dyar','عندنا زوج ديار','Nous avons deux maisons','Zouj est suivi du pluriel : dyar.',[['3andna zouj dar','Après zouj, le pluriel : dyar.'],['3andi zouj dyar','3andi : j’ai.']]],['Dis « je suis resté deux jours », avec g3edt.','g3edt youmin|g3edt zouj iyyam','ڨعدت يومين','Je suis resté deux jours','Pour le temps, deux se dit avec -in : youmin.',[['g3edt youm','Un seul jour.']]],['Dis « ma tante a deux garçons et une fille » (la sœur de ta mère).','khalti 3andha zouj wlad w bent|khalti 3andha zouj wlad w wa7ed el-bent','خالتي عندها زوج ولاد و بنت','Ma tante a deux garçons et une fille','3andha pour elle, wlad au pluriel, bent au singulier.',[['khalti 3andah zouj wlad w bent','3andah : il a. Elle : 3andha.']]]],doute:'Trois devant un nom : tlata bnat ou telt bnat ?'});
lecon(4,'participe','G','Je suis assis, il est parti',{but:'Employer les formes comme saken, ragued, djay.',
 regle:['Pour un état ou une position, le darija préfère une forme proche de « -ant » : saken (habitant), ragued (endormi), ga3ed (assis), djay (venant).','Elle s’accorde comme un adjectif : saken, sakna, saknin ; djay, djaya, djayin.','Rani djay veut dire « j’arrive », rah ragued « il dort ». Avec ces verbes, c’est plus naturel que le présent.'],
 modeles:[['Habiter','saken · sakna · saknin'],['Dormir','ragued · ragda · ragdin'],['Arriver','djay · djaya · djayin'],['Partir, aller','raye7 · ray7a · ray7in'],['Vouloir','baghi · baghya · baghyin']],
 piege:'Une femme dit rani djaya. Rani djay, c’est un homme qui parle.',
 ex:[['Rani saken f Fransa','راني ساكن في فرانسا','J’habite en France'],['Rani djay','راني جاي','J’arrive'],['Win rak saken?','وين راك ساكن؟','Où habites-tu ?'],['Djeddi saken f Tigditt','جدّي ساكن في تيڨديت','Mon grand-père habite à Tigditt']],
 liste:[['Une femme dit « j’arrive ».','rani djaya','راني جاية','J’arrive (une femme)','Djay prend -a au féminin.',[['rani djay','C’est un homme qui parle.'],['rani ndji','Pour « j’arrive », on préfère djaya.']]],['Dis « ma sœur habite en France ».','khti sakna f fransa|khti raha sakna f fransa','ختي ساكنة في فرانسا','Ma sœur habite en France','Khti : féminin, donc sakna.',[['khti saken f fransa','Saken : pour un homme.']]],['Dis « les enfants dorment ».','ed-drari ragdin|el-wlad ragdin|ed-drari rahoum ragdin|el-wlad rahoum ragdin','الدراري راڨدين','Les enfants dorment','Plusieurs : -in.',[['ed-drari ragued','Ragued : un seul.']]],['Demande à une femme où elle habite.','win raki sakna|win sakna','وين راكي ساكنة','Où habites-tu ? (à une femme)','Raki et sakna s’accordent tous les deux.',[['win rak saken','Tu parles à un homme.'],['win raki saken','Sakna au féminin.']]],['Dis « ils arrivent demain ».','rahoum djayin ghedwa|ghedwa rahoum djayin|houma djayin ghedwa','راهم جايين غدوة','Ils arrivent demain','Rahoum et djayin : ils sont plusieurs.',[['rah djay ghedwa','Tu parles d’un seul homme.']]]]});
// Cours guidés : une comparaison à comprendre, puis trois productions libres sans score.
// Reprise des formes du cours, pas de nouveau jugement linguistique ni prétention d'attestation à Mosta.
// comparaison = [darija, arabe, français] ; essais = [consigne, modèles séparés par |, arabe, explication, erreurs ciblées [[forme, explication]]].
const GUIDES={
 pers:{
  situation:'Tu retrouves ta famille et tu veux dire d’où tu viens, puis demander à quelqu’un d’où il vient.',
  comparaison:[['Mnin nta?','منين نتَ؟','D’où es-tu ? (à un homme)'],['Mnin nti?','منين نتِ؟','D’où es-tu ? (à une femme)']],
  repere:'La question ne change pas. C’est la personne à qui tu parles qui décide entre nta et nti. Pour dire d’où tu viens, ana men Mosta suffit : pas de verbe « être » à ajouter.',
  essais:[
   ['Demande à une femme d’où elle est.','mnin nti|nti mnin','منين نتِ؟','Nti s’adresse à une femme.',[['mnin nta|nta mnin','Nta s’adresse à un homme.']]],
   ['Vous êtes plusieurs : dis « nous, nous sommes de Mosta ».','7na men mosta|7naya men mosta','حنا من مستا','7na est le pronom de nous. Men Mosta indique l’origine.',[['ana men mosta','Tu parles seulement de toi.'],['houma men mosta','Tu parles d’eux.']]],
   ['Oppose deux personnes : « moi oui, elle non ».','ana wah hiya la|ana wah w hiya la|anaya wah hiya la','أنا واه هي لا','Ana = moi ; hiya = elle. Wah et la répondent oui et non.',[['ana wah houwa la','Houwa signifie lui.'],['hiya wah ana la','Les personnes sont inversées.']]]
  ]
 },
 ra:{
  situation:'Quelqu’un te téléphone et te demande où tu es maintenant. Tu veux aussi savoir où est ton père.',
  comparaison:[['Ana men Mosta','أنا من مستا','Je suis de Mosta'],['Rani f ed-dar','راني في الدار','Je suis à la maison (maintenant)']],
  repere:'Origine et lieu actuel ne se construisent pas de la même façon dans ces modèles. Ana men Mosta dit d’où tu es ; rani f ed-dar dit où tu es à cet instant. Pour nier ra-, entoure-le de ma … ch.',
  essais:[
   ['Avec ra-, réponds : « je suis à la maison ».','rani f ed-dar|ana rani f ed-dar','راني في الدار','Rani est la forme pour je ; f ed-dar indique le lieu.',[['rah f ed-dar','Rah parle de lui.'],['rana f ed-dar','Rana parle de nous.']]],
   ['Demande « où est mon père ? » en utilisant ra-.','win rah bouya|bouya win rah','وين راه بويا؟','Win demande où ; rah est la forme pour il.',[['win raha bouya','Raha est la forme pour elle.']]],
   ['À propos d’un homme : dis « il n’est pas loin », avec ma … ch.','ma rahch b3id|houwa ma rahch b3id','ما راهش بعيد','Ma rahch : la négation entoure rah. B3id signifie loin.',[['rah b3id','C’est affirmatif : il est loin.'],['ma rahach b3id','Tu as utilisé la forme pour elle.']]]
  ]
 },
 accord:{
  situation:'Tu expliques à ta famille comment toi ou ta sœur vous sentez.',
  comparaison:[['Rani 3ayyan','راني عيّان','Je suis fatigué (un homme)'],['Rani 3ayyana','راني عيّانة','Je suis fatiguée (une femme)']],
  repere:'Rani ne change pas pour je. C’est l’adjectif qui change : 3ayyan, 3ayyana, 3ayyanin. Ne confonds pas le genre de la personne avec le nombre de personnes.',
  essais:[
   ['Tu es une femme : dis « je suis fatiguée ».','rani 3ayyana|ana rani 3ayyana','راني عيّانة','Rani reste identique ; 3ayyana porte le féminin.',[['rani 3ayyan','Tu as employé la forme masculine.'],['rani 3ayyanin','Tu as employé le pluriel.']]],
   ['Dis « ma sœur est fatiguée » avec ra-.','khti raha 3ayyana|raha 3ayyana khti','ختي راها عيّانة','Khti est féminin : raha et 3ayyana.',[['khti rah 3ayyan','Les deux formes doivent être féminines.'],['khti raha 3ayyan','L’adjectif reste masculin.']]],
   ['Vous êtes un groupe : dis « nous sommes fatigués » avec ra-.','rana 3ayyanin|7na rana 3ayyanin','رانا عيّانين','Rana = nous sommes ; 3ayyanin = fatigués.',[['rani 3ayyanin','Rani désigne une seule personne.'],['rana 3ayyana','3ayyana désigne une femme seule.']]]
  ]
 },
 montrer:{
  situation:'Tu présentes ta famille sur une photo et tu montres un endroit.',
  comparaison:[['Hada khouya','هادا خويا','C’est mon frère'],['Hadi yemma','هادي يمّا','C’est ma mère']],
  repere:'Hada présente un masculin, hadi un féminin, hadou plusieurs personnes. Devant un nom avec article, had fonctionne autrement : had ed-dar, cette maison.',
  essais:[
   ['Présente ta sœur : « c’est ma sœur ».','hadi khti','هادي ختي','Hadi présente une personne féminine.',[['hada khti','Hada présente ici une personne masculine.']]],
   ['Présente tes amis : « ce sont mes amis ».','hadou s7abi','هادو صحابي','Hadou présente plusieurs personnes.',[['hada s7abi','Hada ne présente qu’une personne.'],['had s7abi','Had se place devant un nom avec article.']]],
   ['Montre une maison : dis seulement « cette maison ».','had ed-dar','هاد الدار','Had + le nom avec son article ed-.', [['hadi ed-dar','Cette tournure présente la maison, au lieu de nommer « cette maison ».'],['had dar','L’article manque.']]]
  ]
 },
 article:{
  situation:'Tu décris une maison et expliques où tu es ou où tu vas.',
  comparaison:[['Ed-dar el-kbira','الدار الكبيرة','La grande maison'],['Ed-dar kbira','الدار كبيرة','La maison est grande']],
  repere:'L’article sur les deux mots construit un groupe nominal (la grande maison). Sur le nom seul, il permet une phrase descriptive (la maison est grande). F indique le lieu, lel- la direction dans les modèles du cours.',
  essais:[
   ['Tu es déjà au marché. Dis « au marché ».','f es-souk','في السوق','F indique le lieu où tu es ; es- est l’article devant souk.',[['lel-souk','Lel- indique la direction.']]],
   ['Tu vas en direction de la mer. Donne seulement « vers la mer ».','lel-b7ar','للبحر','L + el- se combinent en lel-.', [['f el-b7ar','F situe dans un lieu, plutôt qu’une direction.']]],
   ['Décris la taille : dis « la grande maison », sans faire une phrase.','ed-dar el-kbira','الدار الكبيرة','Le nom et l’adjectif portent chacun l’article.',[['ed-dar kbira','Cela signifie « la maison est grande ».'],['dar kbira','Cela signifie « une grande maison ».']]]
  ]
 },
 poss:{
  situation:'Tu parles de la maison et du frère de plusieurs membres de ta famille.',
  comparaison:[['Darah kbira','دارَه كبيرة','Sa maison (à lui) est grande'],['Darha kbira','دارها كبيرة','Sa maison (à elle) est grande']],
  repere:'Le possesseur change la fin du nom, pas le genre du nom. Une seule maison peut appartenir à lui (-ah) ou à elle (-ha). Après khou-, les formes sont différentes : khouya, khouk, khouh.',
  essais:[
   ['Dis « notre maison est grande ».','darna kbira','دارنا كبيرة','-na désigne nous, le possesseur.', [['dari kbira','Dari signifie ma maison.'],['darhoum kbira','Darhoum signifie leur maison.']]],
   ['Tu parles de la maison d’une femme : « sa maison est grande ».','darha kbira','دارها كبيرة','-ha désigne la femme qui possède la maison.',[['darah kbira|darou kbira','Ce sont des formes pour un possesseur masculin.']]],
   ['Demande « où est son frère ? » (à lui).','win rah khouh','وين راه خوه؟','Win rah demande où il est ; khouh désigne son frère à lui.',[['win rah khouha','Khouha désigne son frère à elle.'],['win rah khouya','Khouya désigne mon frère.']]]
  ]
 },
 'v-famille':{
  situation:'Tu présentes quelqu’un sur une photo et tu précises de quel côté de la famille il vient.',
  comparaison:[['3amti','عمّتي','Ma tante, sœur de mon père'],['Khalti','خالتي','Ma tante, sœur de ma mère']],
  repere:'Le français utilise « tante » dans les deux cas. En darija du cours, le mot indique aussi de quel côté de la famille il s’agit : ne traduis pas sans ce contexte.',
  essais:[
   ['Présente la sœur de ton père : « c’est ma tante ».','hadi 3amti','هادي عمّتي','3amti désigne la sœur du père.',[['hadi khalti','Khalti désigne la sœur de la mère.']]],
   ['Présente la sœur de ta mère : « c’est ma tante ».','hadi khalti','هادي خالتي','Khalti désigne la sœur de la mère.',[['hadi 3amti','3amti désigne la sœur du père.']]],
   ['Présente le fils du frère de ton père : « c’est mon cousin ».','hada weld 3ammi|hada wled 3ammi','هادا ولد عمّي','Weld 3ammi = fils de mon oncle paternel.',[['hada weld khali','Khali désigne l’oncle maternel.'],['hadi bent khalti','Cette phrase présente une cousine, fille de la tante maternelle.']]]
  ]
 },
 'pr-reg':{
  situation:'Tu racontes ce que les membres de ta famille font au quotidien.',
  comparaison:[['Nekhdem f ed-dar','نخدم في الدار','Je travaille à la maison'],['Nekkhedmou f ed-dar','نخدمو في الدار','Nous travaillons à la maison']],
  repere:'Le n- est commun à je et nous. Pour nous, écoute et écris aussi la fin -ou. Au présent, t- peut désigner tu ou elle ; les terminaisons et le contexte aident à les distinguer.',
  essais:[
   {v:'khdem',t:'pres',p:5,c:1},
   {v:'khdem',t:'pres',p:2,c:1},
   {v:'chrob',t:'pres',p:7,c:2}
  ]
 },
 nie:{
  situation:'Au téléphone ou à table, tu veux expliquer ce que tu ne comprends pas et ce que tu ne fais pas.',
  comparaison:[['Nefhem ed-darja','نفهم الدارجة','Je comprends la darija'],['Ma nefhemch ed-darja','ما نفهمش الدارجة','Je ne comprends pas la darija']],
  repere:'Pour nier le verbe, ma ouvre et -ch ferme la négation. Le complément reste après. Quand tu dis walou (rien), la construction enseignée utilise ma sans -ch.',
  essais:[
   {v:'fhem',t:'pres',p:0,c:1,neg:true},
   {v:'khrej',t:'pres',p:7,c:99,neg:true},
   ['Dis « je n’achète rien », avec walou.','ma nechri walou|ana ma nechri walou','ما نشري والو','Avec walou, le modèle du cours garde ma et n’ajoute pas -ch.',[['ma nechrich','Cela ne précise pas « rien ».'],['ma nechrich walou','Compare à la construction enseignée avec walou.']]]
  ]
 },
 encours:{
  situation:'Quelqu’un t’appelle et te demande ce que les gens autour de toi sont en train de faire.',
  comparaison:[['Nekhdem f ed-dar','نخدم في الدار','Je travaille à la maison (habitude)'],['Rani nekhdem f ed-dar','راني نخدم في الدار','Je suis en train de travailler à la maison']],
  repere:'Pour insister sur ce qui se passe en ce moment, ra- et le verbe doivent porter la même personne. Rani nekhdem pour je ; raha tekhdem pour elle. Le présent sans ra- peut aussi se comprendre selon le contexte.',
  essais:[
   {v:'khdem',t:'cont',p:4,c:1,avecRa:true},
   {v:'kla',t:'cont',p:5,c:99,avecRa:true},
   {v:'kla',t:'cont',p:7,c:99,avecRa:true}
  ]
 },
 'pr-creux':{
  situation:'Tu racontes ce que vous voyez et où vous allez, sans changer de temps.',
  comparaison:[['Nchouf el-b7ar','نشوف البحر','Je vois la mer'],['Nchoufou el-b7ar','نشوفو البحر','Nous voyons la mer']],
  repere:'Pour les verbes creux du cours, la voyelle du milieu reste longue au présent. Tu changes surtout le début (personne) et la fin. Chouf garde ou ; rou7 conserve aussi ou.',
  essais:[
   {v:'chaf',t:'pres',p:5,c:1},
   {v:'ra7',t:'pres',p:2,c:1},
   {v:'gal',t:'pres',p:7,c:0}
  ]
 },
 'pr-fin':{
  situation:'Tu expliques ce que chacun veut, ce que vous achetez et ce que les autres donnent.',
  comparaison:[['Nechri el-khobz','نشري الخبز','J’achète du pain'],['Nechrou el-khobz','نشرو الخبز','Nous achetons du pain']],
  repere:'Dans ces verbes qui finissent en voyelle, le pluriel remplace le -i final par -ou. Ne colle pas -ou après -i. Les verbes en -a ont des variations locales : le tableau et les variantes acceptées restent ton repère.',
  essais:[
   {v:'chra',t:'pres',p:5,c:0},
   {v:'bgha',t:'pres',p:0,c:0},
   {v:'3ta',t:'pres',p:7,c:1}
  ]
 },
 'pr-part':{
  situation:'Tu parles des repas et de ce que vous aimez ou faites ensemble.',
  comparaison:[['Nakoul el-khobz','ناكل الخبز','Je mange du pain'],['Naklou el-khobz','ناكلو الخبز','Nous mangeons du pain']],
  repere:'Certains verbes ont leurs propres formes : nakoul devient naklou, ndji devient ndjou. Apprends les familles de formes en paires plutôt que de rajouter systématiquement une terminaison.',
  essais:[
   {v:'kla',t:'pres',p:2,c:0},
   {v:'ja',t:'pres',p:7,c:2},
   {v:'7ebb',t:'pres',p:5,c:0}
  ]
 },
 question:{
  situation:'Tu ne connais ni le lieu ni l’heure du rendez-vous, et tu as besoin de demander.',
  comparaison:[['Win tekkhedmi?','وين تخدمي؟','Où travailles-tu ? (à une femme)'],['Winta tdji?','وينتا تجي؟','Quand viens-tu ?']],
  repere:'Win demande un lieu ; winta demande un moment. Commence par identifier l’information manquante, puis conjugue le verbe pour la personne que tu interroges.',
  essais:[
   ['Demande à un homme où il travaille.','win tekhdem|win rak tekhdem','وين تخدم؟','Win demande le lieu ; tekhdem s’adresse à un homme.',[['win tekkhedmi','Tekkhedmi s’adresse à une femme.'],['win nekhdem','Cette forme parle de toi.']]],
   ['Demande à une femme quand elle vient.','winta tdji|weqtach tdji|winta raki djaya','وينتا تجي؟','Pour l’heure ou le moment : winta ou weqtach.',[['win tdji','Win demande le lieu.'],['winta ndji','Ndji = je viens.']]],
   ['Demande à plusieurs personnes comment elles disent ça en darija.','ki tgoulou hada bed-darja|kifach tgoulou hada bed-darja|ki tgoulouha bed-darja|kifach tgoulouha bed-darja','كي تڨولو هادا بالدارجة؟','Tgoulou : la fin -ou indique ici vous.',[['ki tgoul hada bed-darja','Tgoul s’adresse à une seule personne.']]]
  ]
 },
 'v-maison':{
  situation:'Chez ta famille, tu peux demander un objet et aider à mettre la table.',
  comparaison:[['Et-tabla','الطابلة','La table'],['El-mefta7','المفتاح','La clé']],
  repere:'Apprends un mot avec une action. 7ett = pose, jib = apporte, win = où. Une petite phrase te permet d’utiliser le mot dans la vraie vie.',
  essais:[
   ['Demande « où as-tu mis la clé ? » (à un homme).','win 7ettit el-mefta7','وين حطّيت المفتاح؟','Win demande où ; el-mefta7 désigne la clé.',[['win 7ettit et-tabla','Et-tabla est la table, pas la clé.']]],
   ['Demande à un homme de poser le pain sur la table.','7ett el-khobz foug et-tabla','حطّ الخبز فوڨ الطابلة','7ett = pose, el-khobz = le pain, foug et-tabla = sur la table.',[['7ett el-mefta7 foug et-tabla','El-mefta7 est la clé, pas le pain.']]],
   ['Invite un homme à apporter une chaise et s’asseoir avec vous.','jib koursi w g3od m3ana','جيب كرسي و ڨعد معانا','Jib = apporte, koursi = chaise, g3od m3ana = assieds-toi avec nous.',[['jib et-tabla w g3od m3ana','Et-tabla est la table, pas une chaise.']]]
  ]
 },
 'v-manger':{
  situation:'Tu aides en cuisine puis tu demandes à boire à table.',
  comparaison:[['Latay mazal 7ami','لاتاي مازال حامي','Le thé est encore chaud'],['El-ma bared','الما بارد','L’eau est fraîche']],
  repere:'7ami et bared décrivent la température. Dans les demandes à table, retiens les expressions entières : 3tini (donne-moi), zid (rajoute), chwiya (un peu).',
  essais:[
   ['Demande « donne-moi un verre d’eau ».','3tini kas ma','عطيني كاس ما','Kas ma est un verre d’eau ; 3tini sert à le demander.',[['3tini kas latay','Latay est le thé.']]],
   ['Demande de rajouter un peu de sel.','zid chwiya mel7','زيد شويّة ملح','Zid veut dire rajoute ; mel7 désigne le sel.',[['zid chwiya bsel','Bsel désigne les oignons.']]],
   ['Dis « le thé est encore chaud ».','latay mazal 7ami','لاتاي مازال حامي','Mazal indique encore ; 7ami décrit le thé chaud.',[['latay mazal bared','Bared indique froid.']]]
  ]
 },
 'v-courses':{
  situation:'Au marché, tu choisis une quantité puis tu demandes un sac et discutes le prix.',
  comparaison:[['Kilo batata','كيلو بطاطا','Un kilo de pommes de terre'],['Ghir noss kilo','غير نصّ كيلو','Seulement un demi-kilo']],
  repere:'Pour acheter, associe quantité et action. Wzen li = pèse-moi ; ghir limite la quantité ; nqes li chwiya sert à demander une petite baisse de prix.',
  essais:[
   ['Demande à un commerçant de te peser un kilo de pommes de terre.','wzen li kilo batata','وزن لي كيلو بطاطا','Wzen li = pèse-moi ; kilo batata précise quantité et produit.',[['wzen li noss kilo batata','Noss kilo est un demi-kilo.']]],
   ['Dis « seulement un demi-kilo, merci ».','ghir noss kilo sa77it','غير نصّ كيلو، صحّيت','Ghir = seulement ; noss kilo = demi-kilo.',[['ghir kilo sa77it','Cela demande un kilo entier.']]],
   ['Dis « baisse-moi un peu le prix, c’est cher ».','nqes li chwiya rah ghali','نقص لي شويّة، راه غالي','Nqes li chwiya demande une réduction ; rah ghali explique pourquoi.',[['nqes li chwiya rah rkhis','Rkhis signifie bon marché, pas cher.']]]
  ]
 }

};

return{ETAPES,L,GUIDES,LISTE_REG:REG}})();
if(typeof module!='undefined')module.exports=METHODE;
