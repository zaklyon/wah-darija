// Un atelier par leçon. Les traductions sont des modèles, pas une liste exhaustive
// des tournures possibles. Les variantes acceptées sont séparées par une barre.
const ATELIERS=(()=>{
 const C='Conjugaison',G='Grammaire',V='Vocabulaire';
 const persons=['je','tu (homme)','tu (femme)','il','elle','nous','vous','ils / elles'];
 const table=words=>words.split('|').map((w,i)=>[persons[i],w]);
 const fiches=[];
 const cours=(type,title,rule,models,a,b,audio=0)=>fiches.push({type,title,rule,models,drills:[a,b],audio});
 // 1. Saluer
 cours(V,'Saluer et répondre','Commence par le moment de la journée. Pour répondre à une proposition, donne ensuite ta décision et termine par une formule de politesse. Le 7 de sa77it représente ح, un son produit dans la gorge.',
 [['Le matin','sba7 el-kheir'],['Le soir','msa l-kheir'],['Oui, d’accord','wah, sa7a'],['Non, merci','la, sa77it']],
 ['Il est 20 h. Remplace sba7 el-kheir par la formule du soir.','msa l-kheir','Garde l-kheir et change le moment de la journée.'],
 ['On t’offre du café. Refuse avec la formule en deux mots.','la sa77it|la sa7a','La porte le refus. Sa77it remercie la personne.'],2);
 cours(G,'Parler de son état avec ra-','Pour dire comment quelqu’un va, choisis d’abord la personne. Rani parle de toi. Rak et raki désignent ton interlocuteur. Accorde ensuite l’adjectif si sa forme change.',
 [['Je vais très bien','rani ghaya'],['Tu es malade (homme)','rak mrid'],['Tu es malade (femme)','raki mrida'],['Elle est fatiguée','raha 3ayyana']],
 ['Tu passes de ton frère à ta sœur. Transforme « rak mrid ? ».','raki mrida','La personne change à deux endroits. Rak devient raki et mrid devient mrida.'],
 ['Réponds pour toi, au masculin. Dis « je suis malade ».','rani mrid','Rani reste identique pour une femme, qui dira rani mrida.'],2);
 cours(G,'Dire son origine et son adresse','Men indique l’origine, f situe dans un lieu. Une phrase comme ana men Mosta se construit sans traduire « suis » par un verbe. Pour ton lieu de résidence, précise saken ou sakna.',
 [['D’où es-tu ?','mnin nta ? / mnin nti ?'],['Je suis de Mosta','ana men Mosta'],['J’habite en France','rani saken f Fransa'],['À une femme','win raki sakna ?']],
 ['Dis que tu es de Mosta. Commence par ana.','ana men Mosta','Mnin demande l’origine et men introduit la réponse.'],
 ['Une femme dit qu’elle habite en France. Transforme « rani saken f Fransa ».','rani sakna f Fransa','La personne qui parle reste « je ». Seul saken devient sakna.'],4);
 // 2. Famille
 cours(G,'Présenter quelqu’un','Hada et hadi servent à présenter quelqu’un de proche. Choisis selon la personne montrée. Les mots de parenté ci-dessous contiennent déjà l’idée de « mon » ou « ma ».',
 [['Voici mon frère','hada khouya'],['Voici ma sœur','hadi khti'],['Voici ma mère','hadi yemma']],
 ['Remplace le frère par la sœur dans « hada khouya ».','hadi khti','Change à la fois la personne et le mot qui la présente.'],
 ['Présente ton père avec la même construction.','hada bouya','Bouya signifie déjà « mon père ».']);
 cours(V,'Distinguer les deux côtés de la famille','En français, « mon oncle » ne précise pas le côté de la famille. En darija, pars du parent concerné. Dans ces exemples, la finale -i indique le lien avec toi.',
 [['Frère de mon père','3ammi'],['Frère de ma mère','khali'],['Sœur de ma mère','khalti'],['Mon grand-père','djeddi']],
 ['Nomme le frère de ta mère.','khali','Khali et 3ammi distinguent les deux branches de la famille.'],
 ['Tu parles maintenant de la sœur de ta mère.','khalti','Garde khal- et écoute le t dans khalti.'],1);
 cours(G,'Exprimer la possession avec 3and','Pour dire ce que tu as, attache la personne à 3and puis ajoute ce que tu possèdes. Pour dire « ma maison », tu peux aussi préciser le propriétaire après le nom avec nta3i.',
 [['J’ai','3andi'],['Tu as','3andek'],['Il a','3andah / 3andou'],['Elle a','3andha'],['Ma maison','ed-dar nta3i']],
 ['Transforme « 3andi dar » pour dire « elle a une maison ».','3andha dar','Le nom reste dar. La terminaison -ha renvoie à elle.'],
 ['Demande à quelqu’un s’il a des frères et sœurs.','3andek khout','Passe de -i à -ek pour parler à ton interlocuteur.'],3);
 // 3. Achats
 cours(V,'Compter et commander','Place la quantité avant le produit. Pour une mesure, garde le produit après la mesure. Pour commander des cafés, retiens les deux formes du nom ensemble.',
 [['Un café','qahwa'],['Deux cafés','zouj qhawi'],['Un demi-kilo','noss kilo'],['Deux kilos','zouj kilo']],
 ['Tu veux deux cafés. Donne la commande en deux mots.','zouj qhawi','Le pluriel de qahwa change aussi à l’intérieur du mot.'],
 ['Demande un demi-kilo de sardines, sans ajouter de verbe.','noss kilo sardin','Noss divise la mesure kilo en deux.'],2);
 cours(V,'Composer un nombre','Entre 21 et 29, commence par les unités puis relie-les à vingt par w. Pour cent vingt, pars de la centaine. Compare les deux positions de 3echrin.',
 [['Vingt','3echrin'],['Six','setta'],['Vingt-six','setta w 3echrin'],['Cent vingt','mya w 3echrin']],
 ['Remplace six par cinq dans vingt-six. Dis vingt-cinq.','khemsa w 3echrin','Les unités viennent en premier dans khemsa w 3echrin.'],
 ['Passe de cent vingt à cent vingt-cinq.','mya w khemsa w 3echrin','Après mya w, reprends tout le groupe qui signifie vingt-cinq.'],3);
 cours(G,'Du prix à la quantité','Ch7al pose une question sur une quantité ou un prix. Pour demander un produit, utilise 3tini puis la quantité et enfin le produit. Le mot bezzaf vient après l’adjectif dans ghali bezzaf.',
 [['Quel prix au kilo ?','ch7al el-kilo ?'],['Trop cher','ghali bezzaf'],['Donne-moi deux kilos','3tini zouj kilo']],
 ['Demande le prix au kilo en deux mots.','ch7al el-kilo','Ch7al attend une réponse chiffrée.'],
 ['Commande trois kilos de pommes de terre avec 3tini.','3tini tlata kilo batata','Remplace zouj par tlata et conserve le produit en dernier.'],2);
 // 4. Repas
 cours(G,'Préciser avec ou sans','Construis une commande en partant de la boisson. Bla retire un ingrédient, b introduit ce que tu ajoutes. La petite préposition b se prononce avec le mot qui suit.',
 [['Café sans sucre','qahwa bla sokkor'],['Café au lait','qahwa b 7lib'],['Thé à la menthe','latay b en-na3na3']],
 ['Dans « qahwa bla sokkor », remplace le café par du thé.','latay bla sokkor','Seule la boisson change. Bla garde le sens « sans ».'],
 ['Commande un café sans lait.','qahwa bla 7lib','Bla remplace b et inverse le sens de ta commande.'],1);
 cours(V,'Faire ses courses','Apprends un aliment avec une question et une demande. Kayen permet de vérifier la disponibilité avec l’intonation d’une question. Bghit permet de commander.',
 [['Il y a du pain ?','kayen el-khobz ?'],['Je veux des œufs','bghit el-bid'],['Du poisson','el-7out'],['Des sardines','es-sardin']],
 ['Demande s’il y a des sardines avec kayen.','kayen es-sardin','L’article se prononce ici avec le s de sardin.'],
 ['En gardant bghit, demande du poisson.','bghit el-7out','El-7out désigne le poisson en général.']);
 cours(C,'Faire une action ou en avoir envie','Avec « je », les deux verbes du modèle commencent par n-. Pour dire ce que tu veux faire, place bghit devant le verbe qui porte déjà la marque de personne.',
 [['Je mange','nakoul'],['Je bois','nechrob'],['Je veux boire','bghit nechrob'],['Je veux manger','bghit nakoul']],
 ['Ajoute « je veux » à « nechrob el-ma ».','bghit nechrob el-ma','Conserve le n de nechrob.'],
 ['Remplace boire par manger et l’eau par du pain dans ta réponse.','bghit nakoul el-khobz','Le premier verbe exprime le souhait. Nakoul indique l’action.'],1);
 // 5. Déplacement
 cours(V,'S’orienter en deux étapes','Pour guider quelqu’un, donne une première direction puis ajoute men ba3d pour l’étape suivante. Une seule syllabe peut changer la destination, notamment dans hna et temma.',
 [['Ici / là-bas','hna / temma'],['À droite','3la yemna'],['À gauche','3la l-yesra'],['Tout droit','nichan']],
 ['Inverse « 3la yemna ». Indique la gauche.','3la l-yesra|3la yesra','Le début 3la reste le même.'],
 ['Dis « à droite et après tout droit ».','3la yemna w men ba3d nichan|3la yemna men ba3d nichan','Men ba3d sépare les deux consignes.'],4);
 cours(G,'Demander où ou quand','Mets le mot interrogatif au début. Win appelle un lieu et winta un moment. Pour demander où se trouve un lieu masculin, retiens le groupe win rah.',
 [['Où est le port ?','win rah el-port ?'],['Où est l’hôpital ?','win rah es-sbitar ?'],['Quand arrive le bus ?','winta ydji el-kar ?']],
 ['Demande où est le bus, en commençant par win.','win rah el-kar','Rah sert ici à situer le bus.'],
 ['Demande maintenant quand le bus arrive.','winta ydji el-kar|weqtach ydji el-kar','Ydji signifie ici « il arrive ». La question porte sur l’heure.'],1);
 cours(C,'Annoncer un déplacement au futur','Pour annoncer un projet, garde ghadi et conjugue le verbe qui suit. Pour distinguer « je » et « tu », écoute n- et t-. Une date claire peut aussi suffire à situer l’action dans le futur.',
 table('ghadi nrou7|ghadi trou7|ghadi trou7i|ghadi yrou7|ghadi trou7|ghadi nrou7ou|ghadi trou7ou|ghadi yrou7ou'),
 ['Transforme « ghadi nrou7 » pour dire « nous allons partir ».','ghadi nrou7ou','Nous garde n- et prend -ou à la fin.'],
 ['Demande à une femme « où vas-tu aller ? » avec ghadi.','win ghadi trou7i','Le t- désigne ici « tu » et -i marque le féminin.'],2);
 // 6. Temps
 cours(C,'Placer une action dans le temps','Choisis un repère puis la forme de l’action. Dans ces exemples, -t termine une action passée et ghadi annonce un projet. Derwek situe ce qui se passe maintenant.',
 [['Hier je suis sorti','el-bare7 kherejt'],['Maintenant je suis à la maison','derwek rani f ed-dar'],['Demain je vais sortir','ghedwa ghadi nekhrej']],
 ['Avec el-bare7, dis « hier je suis sorti ».','el-bare7 kherejt','Dans kherejt, le -t correspond ici à la personne qui raconte.'],
 ['Garde la même action mais annonce-la pour demain avec ghadi.','ghedwa ghadi nekhrej','Change le repère et passe de kherejt à nekhrej après ghadi.']);
 cours(G,'Déjà, encore et pas encore','Mazal signale que quelque chose continue ou reste en attente. Avec ma dja, l’arrivée est encore attendue. Saye annonce qu’une étape est terminée.',
 [['Il est venu','dja'],['Il n’est pas encore venu','mazal ma dja'],['Ça y est, j’ai mangé','saye klit']],
 ['Dis qu’il n’est pas encore venu en partant de dja.','mazal ma dja','Dans ce modèle, garde mazal et ma devant dja.'],
 ['On t’appelle à table mais tu as déjà mangé. Commence par saye.','saye klit','Le -t dans klit indique ici que tu parles de toi.'],1);
 cours(G,'Distinguer la météo de la sensation','Kayen présente ce qui est là. Rani décrit ton état. Une phrase sur la météo peut donc avoir une construction différente d’une phrase sur ce que tu ressens.',
 [['Il fait chaud','kayen es-sekhana'],['Je suis frigorifié','rani berdan'],['Je suis frigorifiée','rani berdana'],['Il pleut','kayen en-nou']],
 ['Une femme dit qu’elle a froid. Transforme « rani berdan ».','rani berdana','La terminaison de l’adjectif change, rani reste identique.'],
 ['Annonce la pluie pour demain en commençant par ghedwa kayen.','ghedwa kayen en-nou','En-nou nomme la pluie.'],3);
 // 7. Discussion
 cours(G,'Passer de la question à la cause','Choisis ce que tu cherches. Chkoun demande une personne et chta une chose ou une action. À 3lach, réponds avec une raison introduite par 3la khater.',
 [['Qui est-ce ?','chkoun hada ?'],['Que fais-tu ?','chta rak tdir ?'],['Pourquoi ?','3lach ?'],['Parce que je suis fatigué','3la khater rani 3ayyan']],
 ['Tu vois un inconnu. Demande « qui est-ce ? » avec hada.','chkoun hada','Chkoun demande son identité.'],
 ['Donne comme raison « parce que je suis malade » au masculin.','3la khater rani mrid','Après 3la khater, garde une phrase complète.'],3);
 cours(G,'Construire une négation','Encadre le verbe de ma et -ch. Dans ma fhemtch, le -t du passé reste avant -ch. Pour écarter un jour ou une idée, emploie machi devant le groupe concerné.',
 [['J’ai compris','fhemt'],['Je n’ai pas compris','ma fhemtch'],['Je ne sais pas','ma na3refch'],['Pas aujourd’hui','machi el-youm']],
 ['Mets « fhemt » à la forme négative.','ma fhemtch','Garde le -t et ferme la négation avec -ch.'],
 ['Quelqu’un propose aujourd’hui. Réponds simplement « pas aujourd’hui ».','machi el-youm','Ici tu écartes une date avec machi.'],1);
 cours(C,'Conjuguer « parler » au présent','Repère la personne au début du verbe, puis écoute sa fin. Le n- se retrouve dans « je » et « nous ». Le -ou du pluriel les distingue. Les voyelles brèves peuvent varier à l’oral.',
 table('nehder|tehder|tehdri|yehder|tehder|nehdrou|tehdrou|yehdrou'),
 ['Passe de « je parle » à « nous parlons ». Donne seulement le verbe.','nehdrou|nehderou|nahdrou','La forme commence par n- et se termine par -ou.'],
 ['Dis « ils parlent un peu » avec chwiya.','yehdrou chwiya|yehderou chwiya','Le y- distingue « ils » de « nous ».']);
 // 8. Recevoir
 cours(G,'Accorder le sentiment','Pour décrire un état, choisis la forme de ra- puis accorde l’adjectif. Certains adjectifs changent aussi de voyelle. Apprends les deux formes ensemble.',
 [['Content / contente','fer7an / fer7ana'],['Fâché / fâchée','za3fan / za3fana'],['Beau / belle','chbab / chbaba']],
 ['Une femme dit « je suis contente ». Commence par rani.','rani fer7ana','Rani reste identique, fer7an prend -a.'],
 ['En t’adressant à elle, demande « tu es fâchée ? ».','raki za3fana','Le féminin se reconnaît dans raki et za3fana.'],1);
 cours(V,'Choisir la formule selon l’occasion','Mémorise le moment et la formule ensemble. Sa7a est suivi de l’occasion, alors que mabrouk accompagne ici une bonne nouvelle.',
 [['À la rupture du jeûne','sa7a ftourek'],['Le jour de l’Aïd','sa7a 3idek'],['Pour un nouveau logement','mabrouk ed-dar']],
 ['Souhaite une bonne fête à ton frère avec sa7a.','sa7a 3idek khouya','3idek désigne la fête. Khouya personnalise le souhait.'],
 ['Félicite une amie pour sa nouvelle maison en deux mots.','mabrouk ed-dar','Après mabrouk, précise ce que tu célèbres.'],2);
 cours(C,'Inviter à l’impératif','Pour ces consignes, le masculin singulier est la forme de départ. Le féminin singulier se termine en -i et le pluriel en -ou. Observe aussi le déplacement des voyelles.',
 [['Mange · homme / femme / groupe','koul / koli / kolou'],['Bois','chrob / chorbi / chorbou'],['Assieds-toi','g3od / g3odi / g3odou']],
 ['« Koul » s’adresse à ton frère. Invite maintenant ta sœur à manger.','koli|kouli','Le -i signale une seule personne au féminin.'],
 ['Invite ta sœur à s’asseoir et à boire du thé.','g3odi w chorbi latay|g3odi w chrobi latay','Les deux verbes s’adressent à elle. Modifie-les tous les deux.'],1);
 // 9. Passé
 cours(C,'Conjuguer « voir » au passé','Au passé, regarde surtout la fin du verbe. Cheft peut vouloir dire « j’ai vu » ou « tu as vu » à un homme. Tu peux préciser ana ou nta si le contexte ne suffit pas.',
 COURSE[8].l[0].g,
 ['Demande à une femme « tu as vu ma sœur ? ».','chefti khti|nti chefti khti','La finale -ti distingue ici ton interlocutrice.'],
 ['Dis « nous avons vu ma sœur ».','chefna khti|7na chefna khti','Le -na renvoie au groupe qui a vu. Khti reste la personne vue.'],3);
 cours(C,'Changer de personne au passé','Il y a parfois deux bases pour un même verbe. Compare kla et klit. Apprends les formes ensemble avant de réutiliser les finales -na et -ou.',
 table('klit|klit|kliti|kla|klat|klina|klitou|klaw'),
 ['Dis « nous avons mangé » en un seul mot.','klina','Garde kli- et ajoute -na.'],
 ['Dis « ils ont mangé du poisson ».','klaw el-7out|klaou el-7out','Ici, le pluriel part de kla. Compare klina et klaw.'],2);
 cours(G,'Raconter dans le bon ordre','Qbel ma introduit ce qui vient après l’action principale. Men ba3d fait avancer le récit. F el-lekher annonce le dénouement.',
 [['Avant de sortir','qbel ma nekhrej'],['Ensuite, nous sommes partis','men ba3d mchina'],['À la fin, nous sommes rentrés','f el-lekher rje3na']],
 ['Dis « j’ai mangé avant de sortir » en commençant par klit.','klit qbel ma nekhrej','Le premier verbe situe le repas dans le passé.'],
 ['Introduis « rje3na » par « à la fin ».','f el-lekher rje3na','F el-lekher signale la fin du récit.'],1);
 // 10. Projets
 cours(C,'Pouvoir et devoir','Pour dire ce qui est nécessaire, place lazem devant un verbe conjugué. Pour parler de capacité ou demander la permission, conjugue aussi le premier verbe.',
 [['Je dois partir','lazem nrou7'],['Tu dois partir','lazem trou7'],['Je peux venir','neqder ndji'],['Tu peux venir','teqder tdji']],
 ['Dis à un homme « tu dois partir maintenant ».','lazem trou7 derwek','Lazem ne change pas. Le t- apparaît sur trou7.'],
 ['Demande à un homme « tu peux venir demain ? ».','teqder tdji ghedwa','Les deux verbes portent la marque t-.']);
 cours(G,'Choisir entre deux hypothèses','Dans ces modèles, ila introduit une éventualité qui reste ouverte. Loukan permet d’imaginer une autre situation. Apprends chaque condition avec sa conséquence.',
 [['Si tu viens, appelle-moi','ila djit, 3ayyetli'],['Si j’avais de l’argent','loukan 3andi ed-drahem'],['Pour réussir','bach tendje7']],
 ['Il est encore possible qu’il vienne. Dis-lui « si tu viens, appelle-moi ».','ila djit 3ayyetli','Ila laisse la possibilité ouverte.'],
 ['Imagine que tu as de l’argent. Commence « si j’avais de l’argent… ».','loukan 3andi ed-drahem|loukan 3andi drahem|koun 3andi ed-drahem|koun 3andi drahem','Dans cet exemple, loukan introduit ce que tu imagines.'],1);
 cours(C,'Conjuguer « travailler »','Lis le tableau par paires. Nekhdem et nekhdmou partagent le n-. Tekhdem peut désigner « tu » au masculin ou « elle ». Le contexte ou le pronom lève le doute.',
 COURSE[9].l[0].g,
 ['Tu t’adresses à une femme. Donne le verbe « tu travailles ».','tekhdmi|tekhedmi','Le t- et le -i encadrent la base du verbe.'],
 ['Passe de « nous travaillons » à « vous travaillez ». Donne le verbe.','tekhdmou|tekhedmou','Les deux formes finissent en -ou. Remplace n- par t-.']);
 // 11. Description
 cours(G,'Placer et accorder l’adjectif','Place l’adjectif après le nom. Observe la différence entre « une grande femme » et « la grande femme ». Pour le groupe défini, l’article revient devant l’adjectif et son l peut s’assimiler au son suivant.',
 [['Un homme grand','radjel twil'],['Une femme grande','mra twila'],['La grande femme','el-mra et-twila']],
 ['Transforme « radjel twil » en « une femme grande ».','mra twila','Twil prend -a avec mra.'],
 ['Ajoute les articles pour dire « la grande femme ».','el-mra et-twila|el-mra el-twila','Le t de twila s’entend aussi à la fin de l’article.'],4);
 cours(G,'Comparer deux personnes','Men introduit le deuxième terme de la comparaison. Avec « moi », les deux éléments se rejoignent dans menni. Ajoute b suivi de la différence pour préciser un écart.',
 [['Plus âgé que moi','kber menni'],['Deux ans de plus que moi','kber menni b 3amin'],['Mieux que','khir men'],['Pareil','kif kif']],
 ['Dis « ma sœur est plus âgée que moi ».','khti kber menni','Dans cette comparaison, garde la forme kber.'],
 ['Ajoute la précision « de deux ans » à ta phrase.','khti kber menni b 3amin','Place b 3amin après la comparaison.']);
 cours(G,'Relier et nier avec précision','Lli introduit une précision sur un nom. Pour exprimer « rien » ou « personne » dans les phrases ci-dessous, garde ma et termine par walou ou 7atta wa7ed.',
 [['Le poisson qu’on a acheté','el-7out lli chrina'],['Je n’ai rien vu','ma cheft walou'],['Personne n’est venu','ma dja 7atta wa7ed']],
 ['Pars de cheft et dis « je n’ai rien vu » avec walou.','ma cheft walou','Dans ce modèle, walou ferme la négation.'],
 ['Transforme dja en « personne n’est venu ».','ma dja 7atta wa7ed','7atta wa7ed indique qu’il s’agit de personnes.'],2);
 // 12. Problèmes
 cours(C,'Dire où on a mal','La partie du corps commande ici la forme du verbe. Le début change entre rassi et kerchi. Le -ni de la fin renvoie à la personne qui ressent la douleur.',
 [['J’ai mal à la tête','rassi youja3ni'],['J’ai mal au ventre','kerchi touja3ni'],['Où as-tu mal ?','win youja3ek ?']],
 ['Remplace la tête par le ventre dans « rassi youja3ni ».','kerchi touja3ni','Kerchi commande ici la forme en t-.'],
 ['Dis « j’ai mal à la tête depuis hier ».','rassi youja3ni men el-bare7','Men el-bare7 donne le début dans le temps.']);
 cours(G,'Adoucir une demande','Teqder introduit une demande adressée à un homme. Le deuxième verbe indique le service attendu. Ajoute rabbi ykhellik pour rendre la demande plus polie.',
 [['Tu peux… ?','teqder ?'],['Tu peux m’aider ?','teqder t3awenni ?'],['S’il te plaît','rabbi ykhellik']],
 ['Demande à un homme « tu peux m’aider ? » en deux mots.','teqder t3awenni','La fin -ni indique qui reçoit l’aide.'],
 ['Rends la même phrase plus polie avec la formule du cours.','teqder t3awenni rabbi ykhellik','Garde la demande au début puis ajoute rabbi ykhellik.'],4);
 cours(V,'Distinguer perte, oubli et casse','Choisis un verbe selon ce qui s’est produit. Si tu sais que ta clé est à la maison, parle d’oubli. Si tu ne sais plus où elle est, parle de perte.',
 [['J’ai oublié','nsit'],['J’ai perdu','weddert'],['J’ai trouvé','lqit'],['Il s’est cassé','tkesser']],
 ['Tu ne retrouves plus ta clé. Dis « j’ai perdu ma clé » avec nta3i.','weddert el-mefta7 nta3i','Weddert indique la perte.'],
 ['Tu viens de la retrouver. Remplace seulement le verbe.','lqit el-mefta7 nta3i','Le groupe el-mefta7 nta3i reste intact.']);
 // 13. Opinion
 cours(G,'Donner un avis sans affirmer','F rayi situe une idée comme ton opinion. Balak introduit une possibilité. Répéter balak avec la permet de laisser les deux options ouvertes.',
 [['À mon avis','f rayi'],['Tu as raison','3andek el-7eqq'],['Il viendra peut-être','balak ydji']],
 ['Dis « à mon avis, tu as raison ».','f rayi 3andek el-7eqq','Annonce ton point de vue avant la phrase.'],
 ['Dis « peut-être qu’il viendra, peut-être pas ».','balak ydji balak la','La seconde moitié reprend balak puis oppose la à la première possibilité.'],2);
 cours(V,'Être d’accord ou contredire','Choisis une expression selon la relation. Rani m3ak f hadi cible une idée. Rak ghalet vise directement la personne et peut paraître brusque.',
 [['D’accord sur ce point','rani m3ak f hadi'],['Tu te trompes · homme','rak ghalet'],['Ce n’est pas obligatoire','machi bessif']],
 ['Dis que tu es d’accord sur ce point avec la formule qui commence par rani.','rani m3ak f hadi','F hadi limite ton accord à ce point.'],
 ['Rassure quelqu’un qui se sent obligé. Dis « ce n’est pas obligatoire ».','machi bessif','Machi écarte ici l’idée de contrainte.']);
 cours(G,'Construire une réponse nuancée','Men jiha place un argument de chaque côté. Pour laisser ta décision dépendre d’une condition, annonce-la avec 3la 7sab.',
 [['D’un côté','men jiha'],['Ça dépend du temps','3la 7sab el-waqt'],['D’un autre côté, non','men jiha la']],
 ['Complète « ça dépend » en précisant que cela dépend du temps disponible.','3la 7sab el-waqt','El-waqt renvoie au temps dont tu disposes.'],
 ['Dis « d’un côté tu as raison, de l’autre non ».','men jiha 3andek el-7eqq men jiha la','La répétition de men jiha structure l’opposition.'],1);
 // 14. Amis
 cours(C,'Proposer une sortie à plusieurs','Dans les formes de « nous » de ce cours, repère n- et -ou ou -aw. Hayya permet de transformer une action commune en invitation.',
 [['Nous nous retrouvons','nitlaqaw'],['Nous nous promenons','n7awsou'],['Allez, on se balade','hayya n7awsou']],
 ['Demande où vous vous retrouvez aujourd’hui. Commence par win.','win nitlaqaw el-youm','Nitlaqaw inclut celui qui parle et ses amis.'],
 ['Propose une petite balade avec hayya et chwiya.','hayya n7awsou chwiya','Chwiya donne le sens « un peu ».'],2);
 cours(V,'Calmer ou interrompre','Ma3lich rassure. Khlas indique qu’on en a assez. Berka men est suivi de ce que la personne doit arrêter. Le ton compte autant que le choix des mots.',
 [['Pas grave','ma3lich'],['Ça suffit','khlas'],['Arrête de rire','berka men ed-dahk']],
 ['Un ami s’excuse. Réponds « pas grave » en un mot.','ma3lich','Tu le rassures au lieu de lui ordonner d’arrêter.'],
 ['Utilise berka men pour demander à quelqu’un d’arrêter de rire.','berka men ed-dahk','Ed-dahk désigne ici le rire.'],1);
 cours(C,'Raconter un résultat au passé','Repère le -na de « nous » à la fin de chaque action. Bessa7 relie un résultat à un commentaire qui va dans l’autre sens.',
 [['On a gagné','rbe7na'],['On a perdu','khserna'],['On a bien joué','l3ebna mli7']],
 ['Inverse « on a gagné ». Dis « on a perdu ».','khserna','Garde -na et change la base verbale.'],
 ['Dis « on a perdu, mais on a bien joué ».','khserna bessa7 l3ebna mli7','Le même groupe a perdu et joué. Les deux verbes portent -na.'],1);
 // 15. Expressions
 cours(V,'Remercier et souhaiter du bien','Ya3tik es-sa7a permet de remercier quelqu’un. Rabbi ysehhel 3lik exprime un souhait pour une démarche à venir. Choisis selon le moment où tu interviens.',
 [['Merci à toi','ya3tik es-sa7a'],['Tu m’as beaucoup aidé','3awentni bezzaf'],['Que Dieu te facilite les choses','rabbi ysehhel 3lik']],
 ['Remercie quelqu’un en commençant par ya3tik.','ya3tik es-sa7a','La formule est à retenir d’un bloc.'],
 ['Ton ami commence une démarche difficile. Souhaite-lui que Dieu la lui facilite.','rabbi ysehhel 3lik','3lik adresse le souhait à ton ami.']);
 cours(G,'Comprendre un proverbe','Le sens d’un proverbe dépasse le mot à mot. Dans yed wa7da ma tseffeqch, le groupe yed wa7da est le sujet et ma…ch encadre l’action. L’image suggère l’entraide.',
 [['Une main','yed wa7da'],['Une main seule n’applaudit pas','yed wa7da ma tseffeqch'],['Tourne la page','lli fat mat']],
 ['Retrouve le proverbe sur l’entraide en commençant par yed wa7da.','yed wa7da ma tseffeqch','Ne perds ni le ma ni la fin -ch.'],
 ['Pour dire de laisser le passé derrière soi, retrouve la formule en trois mots avec lli.','lli fat mat','Lli fat renvoie ici à ce qui est passé.'],1);
 cours(V,'Passer du sens propre au sens figuré','Qelbi signifie « mon cœur ». Lsanah renvoie à sa langue. Quand on utilise ces images, il faut reconnaître toute l’expression pour comprendre l’intention.',
 [['Je suis de tout cœur avec toi','qelbi m3ak'],['Il est insolent','lsanah twil'],['Je n’ai pas de chance','ma 3andich ez-zher']],
 ['Exprime ton soutien en deux mots avec qelbi.','qelbi m3ak','M3ak veut dire « avec toi ».'],
 ['Dis qu’il est insolent avec l’image de la langue longue.','lsanah twil','Twil décrit la langue dans l’image et non la taille de l’homme.'],2);
 // 16. Origines
 cours(C,'Raconter son parcours','Tzadit et kbert racontent deux étapes passées. La finale -t correspond ici à la personne qui parle. Sépare ton lieu de naissance de tes origines avec bessa7.',
 [['Je suis né en France','tzadit f Fransa'],['Mes origines sont de Mosta','asli men Mosta'],['J’ai grandi','kbert']],
 ['Dis « j’ai grandi entre deux pays ».','kbert bin zouj bouldan','Bin introduit les deux éléments entre lesquels tu as grandi.'],
 ['Dis « je suis né en France mais mes origines sont de Mosta ».','tzadit f Fransa bessa7 asli men Mosta','F situe le lieu de naissance. Men donne l’origine.']);
 cours(G,'Rapporter une parole','Galou indique qu’un groupe a parlé. Belli introduit le contenu rapporté. Melli, avec un m, sert ici à indiquer le début d’une période.',
 [['Ils ont dit que…','galou belli'],['Depuis que je suis arrivé','melli djit'],['Je n’ai pas dormi','ma rgedtch']],
 ['Commence « ils ont dit que… » en deux mots.','galou belli','Le b de belli introduit le message.'],
 ['Dis « depuis que je suis arrivé, je n’ai pas dormi ».','melli djit ma rgedtch','Melli introduit le repère temporel, puis vient la négation.'],1);
 cours(G,'Relier deux idées','7atta loukan introduit un obstacle qui n’empêche pas l’action. Bla ma introduit une action qu’on ne fait pas. Kima exprime une comparaison.',
 [['Même si…','7atta loukan'],['Sans que…','bla ma'],['Comme…','kima'],['Continue','kemmel']],
 ['Introduis « même si » avec les deux mots du cours.','7atta loukan','7atta donne ici à l’hypothèse le sens « même si ».'],
 ['Encourage un ami. Dis « même si tu ne comprends pas tout, continue ».','7atta loukan ma tefhemch kolchi kemmel','La première partie garde ma…ch, puis kemmel donne la consigne.']);
 // Saisie en transcription. On conserve notamment -i, -ou, le sujet et la négation.
 const key=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[\s.,!?؟،'’\u002d]/g,'').replace(/9/g,'q').replace(/sh/g,'ch');
 const accepts=(value,answers)=>answers.split('|').some(a=>key(a)===key(value));
 return {fiches,accepts};
})();
