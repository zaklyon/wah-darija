// Étapes 5 et 6, « Relier ses idées » et « Parler comme à la maison » : onze cours guidés (testé dans tests/guides-relier.test.mjs).
//
// Même format que guides-demander.js, avec un dialogue en plus :
//   dialogue  = {t, avant, l} : titre, consigne d'écoute, répliques [qui, darija, arabe, français]. Il devient la quatrième étape du cours
//   essais    = quatre productions, puis une réponse à une réplique en darija, qu'il faut comprendre pour répondre
//   surete    = [[forme, niveau, source ou raison]] : M relevé à Mostaganem, O relevé à Oran, C construit avec la règle, R à valider par un locuteur
//   demander  = [[question à poser à un locuteur, sans donner la réponse, ce que dit le cours, 1 si elle est prioritaire]]
//   MOTS      = les mots que le reste du cours n'enseigne pas encore : [mot, sens, niveau, source ou raison]
// Rien n'est noté ni enregistré.
const WahGuidesRelier=(()=>{
const MOSCOSO='Moscoso García 2021, Mostaganem, ',GUERRERO='Guerrero 2015, Oran, ',CORVAM='CORVAM, corpus oral d’Oran',ABSENT='absent des études consultées, à confirmer';
const croise=(A,B,liens=['w'])=>A.flatMap(a=>B.flatMap(b=>liens.map(l=>[a,l,b].filter(Boolean).join(' ')))),ou=(...l)=>l.flat().join('|');
// « Hier » : el-bare7 dans le cours, yames relevé à Mostaganem
const hier=l=>[...new Set(l.flatMap(x=>/el-bare7/.test(x)?[x,x.replace('el-bare7','yames')]:[x]))];

const GUIDES={
objet:{
 situation:'Vous partez dans cinq minutes et la clé a disparu. Qui l’a vue, qui l’a posée où, qui l’a emportée ?',
 comparaison:[
  ['Cheft khouya f es-souk','شفت خويا في السوق','J’ai vu mon frère au marché'],
  ['Cheftah f es-souk','شفتَه في السوق','Je l’ai vu au marché'],
  ['7ettit el-mefta7 hna','حطّيت المفتاح هنا','J’ai posé la clé ici'],
  ['7ettitah hna','حطّيتَه هنا','Je l’ai posée ici (la clé)']],
 repere:'Le pronom remplace le nom, mais il change de place : il se colle à la fin du verbe. Et il suit le genre du mot en darija, pas en français. La clé, el-mefta7, est masculin : on dit donc -ah.',
 etapes:[
  ['Le, la, les : -ah, -ha, -houm','Garde le verbe tel quel, puis ajoute la fin. À Mostaganem, l’étude relève « sobtah », je l’ai trouvé, et « sobtha », je l’ai trouvée, avec le verbe sab.',[
   ['Cheftah','شفتَه','Je l’ai vu'],['Cheftha','شفتها','Je l’ai vue'],['Chefthoum','شفتهم','Je les ai vus']]],
  ['Me, te, nous : -ni, -ek, -na','Quand quelqu’un me voit, je dis -ni ; quand il te voit, je dis -ek. Pour « nous », c’est -na. Ne confonds pas le pronom avec la fin du verbe.',[
   ['Bouya chafni','بويا شافني','Mon père m’a vu'],['Bouya chafek','بويا شافك','Mon père t’a vu (à un homme)'],['Nendjem n3awnek?','ننجم نعاونك؟','Je peux t’aider ?']]],
  ['Nier : le -ch se ferme après le pronom','Pense à trois couches : le verbe, le pronom, puis -ch. Lqit, lqitah, ma lqitahch.',[
   ['Lqitah','لقيتَه','Je l’ai trouvé'],['Ma lqitahch','ما لقيتَهش','Je ne l’ai pas trouvé'],['Ma chefthoumch','ما شفتهمش','Je ne les ai pas vus']]]],
 dialogue:{t:'La clé introuvable',avant:'Suis la clé de réplique en réplique : à chaque -ah, demande-toi si l’on parle d’elle ou de quelqu’un.',l:[
  ['Yacine','Win rah el-mefta7? Ma lqitahch!','وين راه المفتاح؟ ما لقيتَهش!','Où est la clé ? Je ne l’ai pas trouvée !'],
  ['Amina','7ettitah foug et-tabla.','حطّيتَه فوڨ الطابلة.','Je l’ai posée sur la table.'],
  ['Yacine','Ma rahch temma. Bouya ddah?','ما راهش تمّا. بويا دّاه؟','Elle n’y est pas. Mon père l’a emportée ?'],
  ['Amina','La, khouk ddah el-bare7.','لا، خوك دّاه البارح.','Non, ton frère l’a emportée hier.'],
  ['Yacine','Ma golti li walou!','ما ڨلتي لي والو!','Tu ne m’as rien dit !'],
  ['Amina','Nsit. 3ayyet lah derwek.','نسيت. عيّط لَه ضروك.','J’ai oublié. Appelle-le maintenant.']]},
 essais:[
  ['Ta tante cherche ton cousin partout. Dis-lui « je l’ai vu au marché ».',ou('cheftah f es-souk','ana cheftah f es-souk','cheftou f es-souk'),'شفتَه في السوق',
   'Cheft, puis -ah pour « le ». L’étude de Mostaganem relève surtout -ah ; cheftou est accepté.',[
    ['cheftha f es-souk','-ha remplace un féminin : je l’ai vue. Ton cousin : -ah.'],['chefthoum f es-souk','-houm : je les ai vus. Un seul cousin : -ah.'],['cheft f es-souk','Tu dis « j’ai vu au marché ». Qui ? Il manque -ah.'],['chafni f es-souk','Chafni : c’est lui qui m’a vu.']]],
  ['On te demande si tu connais la nouvelle voisine. Réponds : « je la connais, elle travaille avec moi ».',ou(croise(['na3refha','ana na3refha','wah na3refha'],['tekhdem m3aya','raha tekhdem m3aya','hiya tekhdem m3aya'],['','w'])),'نعرفها تخدم معايا',
   'Na3refha : je la connais, elle. Tekhdem : elle travaille. La voisine est complément du premier verbe et sujet du second.',[
    ['na3refah yekhdem m3aya','-ah et yekhdem parlent d’un homme. Elle : -ha, tekhdem.'],['na3ref tekhdem m3aya','Il manque « la » : na3refha.'],['ta3refni tekhdem m3aya','Ta3refni : elle me connaît, ou tu me connais selon le contexte. Je la connais : na3refha.'],['na3refha nekhdem m3aha','Nekhdem m3aha : je travaille avec elle. Elle travaille avec moi : tekhdem m3aya.']]],
  ['Tu as fouillé tout le sac pour la clé. Dis « je ne l’ai pas trouvée ».',ou('ma lqitahch','ana ma lqitahch','mazal ma lqitahch','ma sobtahch','ma lqitouch'),'ما لقيتَهش',
   'El-mefta7 est masculin : -ah. Le -ch vient tout à la fin, après le pronom. Avec le verbe sab, relevé à Mosta : ma sobtahch.',[
    ['ma lqithach','-ha remplace un féminin. El-mefta7 est masculin en darija : -ah.'],['lqitah','Tu dis que tu l’as trouvée ! Il manque ma … ch.'],['ma lqitch','Il manque « la » : le pronom se glisse avant -ch.'],['ma nelqahch','C’est le présent : je ne la trouve pas. Au passé : lqit.']]],
  ['Réutilise le passé. Raconte la fête : « mes amis sont venus et mon père les a vus ».',ou(croise(['s7abi djaw','djaw s7abi'],['bouya chafhoum','chafhoum bouya'],['w','w men ba3d'])),'صحابي جاو و بويا شافهم',
   'Djaw pour eux, puis chaf, « il a vu », avec -houm pour les remplacer.',[
    ['s7abi djaw w bouya chafah','-ah remplace une seule personne. Eux : -houm.'],['s7abi djaw w chafou bouya','Là, ce sont tes amis qui ont vu ton père.'],['s7abi djaw w bouya ychoufhoum','Ychouf est au présent. Il les a vus : chafhoum.'],['s7abi dja w bouya chafhoum','Dja parle d’une seule personne. S7abi : djaw.']]],
  ['Yacine te demande : « Win rah el-mefta7? » Réponds que tu l’as posée sur la table.',ou('7ettitah foug et-tabla','rani 7ettitah foug et-tabla','7ettitou foug et-tabla','7ettitah 3la et-tabla'),'حطّيتَه فوڨ الطابلة',
   'Il parle de el-mefta7, la clé, un masculin : -ah. Foug veut dire « sur ».',[
    ['7ettitha foug et-tabla','-ha remplacerait un féminin. El-mefta7 : -ah.'],['7ettit foug et-tabla','Tu as posé quoi ? Reprends la clé avec -ah.'],['7ettitah t7et et-tabla|7ettitah 7da et-tabla','Sur la table : foug.'],['7ettah foug et-tabla','7ettah : c’est lui qui l’a posée. Toi : 7ettitah.']]]],
 surete:[['sobtah, je l’ai trouvé','M',MOSCOSO+'§ 2.3.2.1'],['sobtha, je l’ai trouvée','M',MOSCOSO+'annexe, p. 21'],['nendjem n3awnek ?','M',MOSCOSO+'annexe, p. 20'],['nfehhmek, je te fais comprendre : -ek','M',MOSCOSO+'annexe, p. 21'],['-ah à la troisième personne : 3andah, il a','M',MOSCOSO+'§ 2.3.2.1 et annexe, p. 23'],['cheftah, chafni, 7ettitah','C','verbes du cours et pronoms relevés'],['ma lqitahch, le -ch après le pronom','R','ordre à confirmer sur une phrase entière'],['cheftou, 7ettitou','R','variantes acceptées ; plutôt entendues vers Alger']],
 demander:[['Tu as perdu tes clés, puis tu les retrouves. Raconte-le en deux phrases.','ma lqitahch ; lqitah ; sobtah accepté',1],['On te demande si tu as vu ton frère, puis ta sœur. Réponds oui aux deux.','cheftah ; cheftha']]},

datif:{
 situation:'Le téléphone passe de main en main. Ta mère veut savoir ce que ta tante a dit, et tu dois transmettre un message à ton père.',
 comparaison:[
  ['Golt el-7eqq','ڨلت الحقّ','J’ai dit la vérité'],
  ['Golt lah el-7eqq','ڨلت لَه الحقّ','Je lui ai dit la vérité (à lui)'],
  ['Chrit el-7out','شريت الحوت','J’ai acheté du poisson'],
  ['Chrit lkoum el-7out','شريت لكم الحوت','Je vous ai acheté du poisson']],
 repere:'Le français cache une question dans ses petits mots : qui ? ou à qui ? En darija, « à qui » a sa propre série, avec un l- : li, lek, lah, lha, lna, lkoum, lhoum. Elle vient juste après le verbe.',
 etapes:[
  ['À moi, à lui, à vous','Dire, acheter, apporter : la personne qui reçoit vient avec l-. « Chrit lkoum el-7out » est une phrase de la méthode écrite à Mostaganem.',[
   ['Gal li la','ڨال لي لا','Il m’a dit non'],['Goul lha!','ڨول لها!','Dis-lui ! (à elle)'],['Jebt lhoum el-khobz','جبت لهم الخبز','Je leur ai apporté du pain']]],
  ['Donner et appeler','3tini, donne-moi, colle directement le pronom. L’étude de Mostaganem relève aussi « ya3ti lah », il lui donne, avec l-. Pour appeler, le darija dit « appeler à » : 3ayyett lha.',[
   ['3tini el-ma','عطيني الما','Donne-moi de l’eau'],['3ayyett lha es-sba7','عيّطت لها الصباح','Je l’ai appelée ce matin'],['3ayyet li ghedwa','عيّط لي غدوة','Appelle-moi demain (à un homme)']]],
  ['Les deux ensemble','La chose d’abord, collée au verbe ; la personne ensuite, avec l-. À Mostaganem : « 3tawha lah », ils la lui ont donnée.',[
   ['Jebtah lek','جبتَه لك','Je te l’ai apporté'],['3tawha lah','عطاوها لَه','Ils la lui ont donnée']]]],
 dialogue:{t:'Le message de la tante',avant:'À chaque réplique, demande-toi qui parle à qui : le petit mot en l- te donne la réponse.',l:[
  ['Ta mère','3ayyetti l khaltek?','عيّطتي لخالتك؟','Tu as appelé ta tante ? (à une fille)'],
  ['Samia','Wah, 3ayyett lha es-sba7.','واه، عيّطت لها الصباح.','Oui, je l’ai appelée ce matin.'],
  ['Ta mère','Chta galet lek?','شتا ڨالت لك؟','Qu’est-ce qu’elle t’a dit ?'],
  ['Samia','Galet li belli ghadi tdji ghedwa.','ڨالت لي بلّي غادي تجي غدوة.','Elle m’a dit qu’elle va venir demain.'],
  ['Ta mère','Golti lha tjib el-7elwa?','ڨلتي لها تجيب الحلوة؟','Tu lui as dit d’apporter les gâteaux ?'],
  ['Samia','La, nsit! Ngoul lha derwek.','لا، نسيت! نڨول لها ضروك.','Non, j’ai oublié ! Je le lui dis maintenant.']]},
 essais:[
  ['Tu rentres du marché chez tes parents. Annonce : « je vous ai acheté du poisson ».',ou('chrit lkoum el-7out','ana chrit lkoum el-7out','chrit likoum el-7out','rani chrit lkoum el-7out'),'شريت لكم الحوت',
   'Tes parents sont plusieurs : lkoum, « à vous ». Il vient tout de suite après chrit.',[
    ['chrit lek el-7out','Lek s’adresse à une seule personne. À tes parents : lkoum.'],['chrit lhoum el-7out','Lhoum : à eux. Tu leur parles, donc à vous : lkoum.'],['chritkoum el-7out','-koum collé voudrait dire que tu les as achetés, eux ! À vous : lkoum.'],['chra lkoum el-7out','Chra : c’est lui qui a acheté. Toi : chrit.']]],
  ['Tu es un homme et tu es en route. Demande à ta sœur de prévenir ton père : « dis-lui que j’arrive ».',ou('gouli lah belli rani djay','gouli lah rani djay','goulilah belli rani djay','gouli lih belli rani djay'),'ڨولي لَه بلّي راني جاي',
   'Deux personnes à surveiller : gouli s’adresse à ta sœur, lah désigne ton père.',[
    ['goul lah belli rani djay','Goul s’adresse à un homme. À ta sœur : gouli.'],['gouli lha belli rani djay','Lha : à elle. Ton père : lah.'],['gouli li belli rani djay','Li : à moi. Le message est pour lui : lah.'],['gouli lah belli rah djay','Rah djay : c’est lui qui arrive. Toi : rani djay.']]],
  ['Ton cousin est devant la porte avec le trousseau. Dis-lui « donne-moi la clé de la maison ».',ou('3tini mefta7 ed-dar','3tini el-mefta7 nta3 ed-dar','3ti li mefta7 ed-dar','3ti li el-mefta7 nta3 ed-dar'),'عطيني مفتاح الدار',
   'Donne-moi : 3tini. Puis « la clé de la maison », deux noms côte à côte ou avec nta3, comme à l’étape 4.',[
    ['3tah mefta7 ed-dar','3tah : il lui a donné. Donne-moi : 3tini.'],['3tina mefta7 ed-dar','-na : donne-nous. À moi seul : 3tini.'],['3tini el-mefta7 ed-dar','Devant un autre nom, le premier perd son article : mefta7 ed-dar.'],['na3tik mefta7 ed-dar','Na3tik : je te donne. Ici, demande « donne-moi » : 3tini.']]],
  ['Réutilise « hier ». Parle de ta grand-mère : « je l’ai appelée hier et elle m’a dit oui ».',ou(hier(croise(['3ayyett lha el-bare7','el-bare7 3ayyett lha'],['galet li wah','gatt li wah','hiya galet li wah']))),'عيّطت لها البارح و ڨالت لي واه',
   'Appeler demande l- : 3ayyett lha, « à elle ». Puis galet, « elle a dit », et li, « à moi ».',[
    ['3ayyett lah el-bare7 w gal li wah','Lah et gal parlent d’un homme. Ta grand-mère : lha, galet.'],['3ayyettha el-bare7 w galet li wah','En darija, on appelle « à » quelqu’un : 3ayyett lha.'],['3ayyett lha el-bare7 w galet lha wah','Lha : elle le lui a dit à elle. À toi : li.'],['3ayyett lha el-bare7 w galet li la','La : elle a dit non. Oui : wah.']]],
  ['Ta mère te demande : « Chta galet lek khaltek? » Réponds qu’elle t’a dit qu’elle va venir demain.',ou(croise(['galet li','gatt li','khalti galet li'],['belli ghadi tdji ghedwa','ghadi tdji ghedwa','belli tdji ghedwa','belli ghedwa ghadi tdji'],[''])),'ڨالت لي بلّي غادي تجي غدوة',
   'Lek, « à toi », dans la question devient li, « à moi », dans ta réponse. Belli introduit ce qu’elle a dit.',[
    ['galet lek belli ghadi tdji ghedwa','Lek reprend la question. Dans ta réponse, c’est à toi qu’elle l’a dit : li.'],['gal li belli ghadi ydji ghedwa','Gal et ydji parlent d’un homme. Khaltek, ta tante : galet, tdji.'],['galet li belli djat el-bare7','Tu dis qu’elle est venue hier. Demain : ghadi tdji.'],['galet li belli ghadi ndji ghedwa','Ndji : je viens. Elle : tdji.']]]],
 surete:[['chrit lkoum el-7out','M',MOSCOSO+'annexe, p. 21'],['gal li, gal lek','M',MOSCOSO+'annexe, p. 21'],['goul lah, dis-lui','M',MOSCOSO+'§ 2.3.2.1'],['chta tgoul lhoum ? ngoul lhoum','M',MOSCOSO+'annexe, p. 20'],['ya3ti lah, il lui donne','M',MOSCOSO+'§ 2.3.2.1'],['3tawha lah : la chose, puis la personne','M',MOSCOSO+'§ 2.2.4'],['gatt li, elle m’a dit','M',MOSCOSO+'§ 2.1.2.6'],['3tini, donne-moi','O',CORVAM],['3ayyett lha, appeler « à »','R',ABSENT],['jebtah lek','C','même ordre que 3tawha lah']],
 demander:[['Demande à ton frère de te donner la clé, puis de la donner à ta mère.','3tini el-mefta7 ; 3tih lha',1],['Tu as téléphoné à ta tante. Dis-le.','3ayyett l khalti ; 3ayyett lha',1]]},

prep:{
 situation:'Rendez-vous en ville. Tout le monde s’appelle pour savoir qui est avec qui, devant quoi, et qui cherche qui.',
 comparaison:[
  ['Rani m3a khouya','راني مع خويا','Je suis avec mon frère'],
  ['Rani m3ah','راني معاه','Je suis avec lui'],
  ['Rani n7awwes 3la khti','راني نحوّس على ختي','Je cherche ma sœur'],
  ['Rani n7awwes 3liha','راني نحوّس عليها','Je la cherche']],
 repere:'Une préposition peut être suivie d’un nom, ou porter la personne elle-même : m3a khouya, m3ah. Les fins ressemblent à celles des noms. Mais le choix de la préposition se retient avec le verbe : chercher demande 3la.',
 etapes:[
  ['Avec, chez, sur','M3aya, m3ak, m3ah, m3aha, m3ana. « Viens chez moi » se dit arwa7 3andi, relevé à Mostaganem : 3and- sert donc pour « avoir » et pour « chez ».',[
   ['Arwa7 m3ana','أرواح معانا','Viens avec nous (à un homme)'],['Arwa7 3andi','أرواح عندي','Viens chez moi (à un homme)'],['Bouya za3fan 3liya','بويا زعفان عليّا','Mon père est fâché contre moi']]],
  ['Se situer','Foug, sur ; 7da, à côté de ; goddam, devant ; mour, derrière. La méthode de Mostaganem donne « 7dak », à côté de toi, et l’étude « mouraya », derrière moi.',[
   ['Rani 7da el-jame3','راني حدا الجامع','Je suis à côté de la mosquée'],['Rah 7dak','راه حداك','Il est à côté de toi'],['Khouya rah mouraya','خويا راه مورايا','Mon frère est derrière moi']]],
  ['Les verbes qui imposent leur mot','Chercher : 7awwes 3la. Penser à : khemmem f. Avoir peur de : khaf men. Apprends-les en bloc. Pour attendre, le cours dit stenna ; la méthode de Mostaganem donne qare3 et attribue stenna à Alger. Une locutrice de Mosta dit aussi « qare3ni », attends-moi. Les deux sont acceptés.',[
   ['Rani nkhemmem fik','راني نخمّم فيك','Je pense à toi'],['Nkhaf mennah','نخاف منَّه','J’ai peur de lui'],['El-khodra lli 7awwest 3liha','الخضرة اللي حوّست عليها','Les légumes que j’ai cherchés']]]],
 dialogue:{t:'« Vous êtes où ? »',avant:'Dessine le lieu dans ta tête pendant que tu lis : qui est avec qui, et à côté de quoi ?',l:[
  ['Karim','Win rak? Rana nestennaw fik!','وين راك؟ رانا نستنّاو فيك!','Où es-tu ? On t’attend !'],
  ['Sofiane','Rani djay. W ntouma, win rakoum?','راني جاي. و نتوما، وين راكم؟','J’arrive. Et vous, où êtes-vous ?'],
  ['Karim','7da el-jame3, goddam el-qahwa.','حدا الجامع، ڨدّام القهوة.','À côté de la mosquée, devant le café.'],
  ['Sofiane','Chkoun m3ak?','شكون معاك؟','Qui est avec toi ?'],
  ['Karim','Khouya m3aya. Rana n7awwsou 3la Mourad.','خويا معايا. رانا نحوّسو على مراد.','Mon frère est avec moi. On cherche Mourad.'],
  ['Sofiane','Mourad? Rah m3aya f el-loto!','مراد؟ راه معايا في اللوطو!','Mourad ? Il est avec moi dans la voiture !']]},
 essais:[
  ['Un ami hésite à vous rejoindre. Dis-lui « viens avec nous, nous sommes devant le café ».',ou(croise(['arwa7 m3ana'],['rana goddam el-qahwa','7na rana goddam el-qahwa','7na goddam el-qahwa'],['']) ),'أرواح معانا رانا ڨدّام القهوة',
   'M3ana, « avec nous », et rana, « nous sommes » : la même personne, deux fois.',[
    ['arwa7 m3aya rani goddam el-qahwa','M3aya et rani parlent de toi seul. Nous : m3ana, rana.'],['arwa7 m3ana rana 7da el-qahwa','7da : à côté. Devant : goddam.'],['arwa7i m3ana rana goddam el-qahwa','Arwa7i s’adresse à une femme.'],['arwa7 m3ahoum rahoum goddam el-qahwa','M3ahoum, rahoum : ce sont eux. Nous : m3ana, rana.']]],
  ['Tu l’as perdu de vue dans la foule. Explique : « je cherche mon frère, il n’est pas avec moi ».',ou(croise(['rani n7awwes 3la khouya','n7awwes 3la khouya'],['ma rahch m3aya','houwa ma rahch m3aya'],['']) ),'راني نحوّس على خويا ما راهش معايا',
   'Chercher demande 3la. Puis « il n’est pas » : ma rahch, et m3aya, avec moi.',[
    ['rani n7awwes khouya ma rahch m3aya','Il manque 3la : 7awwes 3la, chercher.'],['rani n7awwes m3a khouya ma rahch m3aya','7awwes m3a : te promener avec ton frère. Le chercher : 3la.'],['rani n7awwes 3la khouya rah m3aya','Tu dis qu’il est avec toi. Il faut le nier : ma rahch.'],['rani n7awwes 3la khouya ma ranich m3ah','Ma ranich : je ne suis pas avec lui. Il : ma rahch m3aya.']]],
  ['Ton ami vit loin et se sent oublié. Rassure-le : « ma mère pense à toi ».',ou('yemma tkhemmem fik','yemma raha tkhemmem fik','raha yemma tkhemmem fik','yemma dayman tkhemmem fik'),'يمّا تخمّم فيك',
   'Penser à : khemmem f. F- et -ik donnent fik, « à toi ».',[
    ['yemma tkhemmem lek','Lek veut dire « à toi » pour donner ou dire. Avec penser : fik.'],['yemma tkhemmem fiya','Fiya : elle pense à moi. À lui dire : fik.'],['yemma nkhemmem fik','Nkhemmem fik : je pense à toi. Ta mère : tkhemmem.'],['yemma tkhemmem 3lik','Avec penser, le cours emploie f, pas 3la : fik.']]],
  ['Réutilise l’imparfait. Reproche à un ami : « hier, j’étais à côté de la mosquée et je t’ai attendu ».',ou(hier(croise(['el-bare7 kount 7da el-jame3','kount 7da el-jame3 el-bare7'],['stennitek','stennit fik','qare3tek']))),'البارح كنت حدا الجامع و ستنّيتك',
   'Le décor avec kount, l’action avec le passé. Et -ek, « te », collé au verbe. Qare3tek est accepté aussi.',[
    ['el-bare7 rani 7da el-jame3 w nestennak','Rani et nestennak parlent de maintenant. Hier : kount, stennitek.'],['el-bare7 kount f el-jame3 w stennitek','F el-jame3 : dans la mosquée. À côté : 7da.'],['el-bare7 kount 7da el-jame3 w stennitah','-ah : je l’ai attendu, lui. Toi : -ek.'],['el-bare7 kount 7da el-jame3 w stennitni','-ni : c’est toi qui m’as attendu.']]],
  ['Sofiane te demande : « Chkoun m3ak? » Réponds que ton frère est avec toi, mais que tes amis ne sont pas encore venus.',ou(croise(['khouya m3aya','khouya rah m3aya'],['s7abi mazal ma djawch','s7abi mazalou ma djawch','mazal ma djawch s7abi'],['bessa7'])),'خويا معايا بصّح صحابي مازال ما جاوش',
   'Chkoun veut dire « qui ». M3ak, « avec toi », devient m3aya. Puis mazal et la négation, comme à l’étape 3.',[
    ['khouya m3ak bessa7 s7abi mazal ma djawch','M3ak reprend la question. Avec moi : m3aya.'],['khouya m3aya bessa7 s7abi ma djawch','Tu dis qu’ils ne sont pas venus. Pas encore : mazal.'],['khouya m3aya bessa7 s7abi mazal ma djach','Djach : une seule personne. Tes amis : djawch.'],['khouya m3aya w s7abi djaw','Tu dis qu’ils sont venus. Il manque mazal ma … ch.']]]],
 surete:[['arwa7 3andi, viens chez moi','M',MOSCOSO+'§ 2.3.4'],['m3ana, avec nous','M',MOSCOSO+'§ 2.3.4'],['7da, 7dak, à côté','M',MOSCOSO+'annexe, p. 23'],['foug, au-dessus','M',MOSCOSO+'annexe, p. 23'],['mouraya, derrière moi','M',MOSCOSO+'§ 2.3.3'],['goddam, devant un lieu','R','le mot est relevé au sens de « avant » dans le temps, § 2.3.5 et annexe, p. 21 ; le sens « devant » reste à confirmer'],['7awwes 3la : el-khodra lli 7awwest 3liha','M',MOSCOSO+'annexe, p. 21'],['qare3, attendre ; stenna attribué à Alger','M',MOSCOSO+'annexe, p. 23'],['stenna, attendre','R','choix du cours, à comparer avec qare3'],['khemmem f, penser à','R',ABSENT],['khaf men','R',ABSENT]],
 demander:[['Tu attends quelqu’un depuis une heure. Dis-le-lui quand il arrive.','stennitek ; qare3tek',1],['Où est ta voiture ? Donne trois repères : devant, à côté, derrière.','goddam ; 7da ; mour',1],['Quelqu’un te manque et tu y penses souvent. Que lui dis-tu ?','rani nkhemmem fik']]},

lli:{
 situation:'Ta grand-mère ouvre l’album de famille. Il y a beaucoup de monde : il faut préciser de qui, et de quelle maison, on parle.',
 comparaison:[
  ['Er-radjel dja','الراجل جا','L’homme est venu'],
  ['Er-radjel lli dja','الراجل اللي جا','L’homme qui est venu'],
  ['Chrina ed-dar','شرينا الدار','Nous avons acheté la maison'],
  ['Ed-dar lli chrina','الدار اللي شرينا','La maison que nous avons achetée']],
 repere:'Sans lli, tu racontes un fait. Avec lli, tu désignes : lequel ? celui qui est venu. Le français choisit entre qui, que, dont et où ; le darija garde lli partout, et il ne change jamais.',
 etapes:[
  ['Le verbe suit le nom','Lli est invariable. Si le nom est sujet, le verbe s’accorde avec lui : dja, djat, djaw. Si le nom est complément, le verbe garde son propre sujet.',[
   ['El-mra lli djat','المرا اللي جات','La femme qui est venue'],['En-nas lli djaw','الناس اللي جاو','Les gens qui sont venus']]],
  ['Que, dont, où : un petit rappel','Quand le verbe demande une préposition, elle reste, avec un pronom. Ces deux exemples viennent de la méthode de Mostaganem.',[
   ['El-khodra lli 7awwest 3liha','الخضرة اللي حوّست عليها','Les légumes que j’ai cherchés'],['El-blad lli kountou fiha','البلاد اللي كنتو فيها','La ville où vous étiez'],['El-qahwa lli chrebt','القهوة اللي شربت','Le café que j’ai bu']]],
  ['C’est lui qui… et après « un, une »','Pour insister : houwa lli, ana lli. Sur la photo, « sa femme » se dit martah dans le cours ; l’étude de Mostaganem et une locutrice de la ville donnent « mertou ». Retiens ce mot tel quel : la règle -ah ne change pas ailleurs. Après un nom indéfini, le cours présente aussi un enchaînement sans lli : 3andi khouya yekhdem f Wahran.',[
   ['Ana lli dert latay','أنا اللي درت لاتاي','C’est moi qui ai fait le thé'],['Khouya houwa lli gal li','خويا هو اللي ڨال لي','C’est mon frère qui me l’a dit'],['3andi khouya yekhdem f Wahran','عندي خويا يخدم في وهران','J’ai un frère qui travaille à Oran']]]],
 dialogue:{t:'L’album de famille',avant:'Repère chaque lli et cherche ce qu’il précise : quel homme, quelle femme, quelle maison ?',l:[
  ['Lina','Chkoun hada lli 7da bouya?','شكون هادا اللي حدا بويا؟','Qui est celui qui est à côté de mon père ?'],
  ['Grand-mère','Hada khouya, lli saken f Wahran.','هادا خويا، اللي ساكن في وهران.','C’est mon frère, celui qui habite à Oran.'],
  ['Lina','W el-mra lli m3ah?','و المرا اللي معاه؟','Et la femme qui est avec lui ?'],
  ['Grand-mère','Hadi martah. Hiya lli teyybet et-t3am nhar el-3id.','هادي مرتَه. هي اللي طيّبت الطعام نهار العيد.','C’est sa femme. C’est elle qui a préparé le couscous le jour de l’Aïd.'],
  ['Lina','W had ed-dar?','و هاد الدار؟','Et cette maison ?'],
  ['Grand-mère','Hadi ed-dar lli kounna fiha bekri.','هادي الدار اللي كنّا فيها بكري.','C’est la maison où nous étions avant.']]},
 essais:[
  ['On te demande qui a sonné. Dis « l’homme qui est venu hier est mon oncle », le frère de ton père.',ou(hier(['er-radjel lli dja el-bare7 3ammi','er-radjel lli dja el-bare7 houwa 3ammi','er-radjel lli dja el-bare7 rah 3ammi'])),'الراجل اللي جا البارح عمّي',
   'Lli dja el-bare7 précise quel homme. Ensuite, 3ammi suffit : pas besoin de verbe « être ».',[
    ['er-radjel ki dja el-bare7 3ammi','Ki veut dire « quand ». Pour préciser quel homme : lli.'],['er-radjel lli dja el-bare7 khali','Khali est le frère de la mère. Celui du père : 3ammi.'],['er-radjel lli djat el-bare7 3ammi','Djat est au féminin. Er-radjel : dja.'],['er-radjel lli ydji ghedwa 3ammi','Tu parles de demain. Hier : dja el-bare7.']]],
  ['Tu reviens de la cuisine les mains vides. Demande « où sont les légumes que j’ai achetés ? »',ou(croise(['win raha el-khodra','win el-khodra','win rahi el-khodra'],['lli chrit','lli chritha'],[''])),'وين راها الخضرة اللي شريت؟',
   'El-khodra est un féminin singulier en darija : raha. Tu peux ajouter le rappel : lli chritha.',[
    ['win raha el-khodra ki chrit','Ki veut dire « quand ». Que : lli.'],['win raha el-khodra lli chra','Chra : il a acheté. Toi : chrit.'],['win raha el-khodra chrit','Sans lli, la phrase se coupe en deux. Les légumes que… : lli.'],['win raha el-khodra lli nechri','Nechri est au présent. J’ai acheté : chrit.']]],
  ['Tout le monde félicite ta sœur. Rétablis la vérité : « c’est moi qui ai préparé le dîner ».',ou('ana lli teyyebt el-3cha','ana houwa lli teyyebt el-3cha','ana lli dert el-3cha'),'أنا اللي طيّبت العشا',
   'Ana lli insiste sur toi. Le verbe reste à « je » : teyyebt.',[
    ['ana teyyebt el-3cha','C’est juste, mais sans insister. C’est moi qui : ana lli.'],['ana lli teyyeb el-3cha','Teyyeb : c’est lui. Avec ana : teyyebt.'],['khti lli teyybet el-3cha','Tu félicites encore ta sœur ! Toi : ana lli teyyebt.'],['ana lli nteyyeb el-3cha','Nteyyeb est au présent. J’ai préparé : teyyebt.']]],
  ['Réutilise « avoir ». Dis « j’ai un frère qui habite à Oran ».',ou('3andi khouya saken f wahran','3andi khouya yeskon f wahran','3andi khouya rah saken f wahran','ana 3andi khouya saken f wahran','3andi khouya lli saken f wahran'),'عندي خويا ساكن في وهران',
   'Le modèle proposé enchaîne sans lli. Saken s’accorde avec khouya. La variante avec lli reste à confirmer à Mosta et n’est pas pénalisée ici.',[
    ['khouya saken f wahran','Tu dis « mon frère habite à Oran ». Il manque « j’ai » : 3andi.'],['3andi khouya sakna f wahran','Sakna est au féminin. Un frère : saken.'],['kan 3andi khouya saken f wahran','Kan met la phrase au passé : j’avais.']]],
  ['Devant l’album, Lina te demande : « Chkoun hada lli 7da bouya? » Réponds que c’est ton frère, celui qui habite à Oran.',ou('hada khouya lli saken f wahran','khouya lli saken f wahran','hada houwa khouya lli saken f wahran','hada khouya lli yeskon f wahran','hada khouya houwa lli saken f wahran'),'هادا خويا اللي ساكن في وهران',
   'Elle demande qui est à côté de son père. Hada présente la personne, puis lli précise lequel de tes frères.',[
    ['hadi khti lli sakna f wahran','Hadi et sakna parlent d’une femme. Ton frère : hada, saken.'],['hada khouya saken f wahran','Pour dire « celui qui » : ajoute lli.'],['hada bouya lli saken f wahran','Bouya, c’est ton père. Ton frère : khouya.'],['hada khouya lli 7da bouya','Tu répètes la question. Dis où il habite : saken f Wahran.']]]],
 surete:[['el-khodra lli 7awwest 3liha sobtha','M',MOSCOSO+'annexe, p. 21'],['ech-chikh houwa lli gal li','M',MOSCOSO+'annexe, p. 21'],['el-blad lli kountou fiha','M',MOSCOSO+'annexe, p. 21'],['lli ykhossek, ce qu’il te manque','M',MOSCOSO+'annexe, p. 21'],['lli yekkhedmou, ceux qui travaillent','M',MOSCOSO+'§ 2.3.6'],['martah, sa femme','R','l’étude relève « mertou », avec -ou, § 2.4.1, attesté aussi par une locutrice ; le cours garde -ah'],['rah saken','M',MOSCOSO+'§ 2.4.3'],['el-mra lli djat, en-nas lli djaw','C','lli et le passé du cours'],['3andi khouya yekhdem, sans lli','R','règle à confirmer : lli s’entend peut-être aussi'],['yeskon à côté de saken','R','variante acceptée, à confirmer']],
 demander:[['Montre une photo de famille et présente trois personnes : qui sont-elles, où habitent-elles ?','hada lli… ; saken f…',1],['Dis « j’ai un ami qui travaille à Oran ». (Noter si « lli » apparaît.)','3andi sa7bi yekhdem f Wahran, sans lli',1],['Présente un homme et son épouse sur une photo : « voici Karim et sa femme ».','martah ; mertou relevé']]},

comparer:{
 situation:'Avec un ami, vous comparez des voitures, puis vos familles. Laquelle est mieux, qui est le plus âgé, est-ce que c’est pareil ?',
 comparaison:[
  ['Khouya kbir','خويا كبير','Mon frère est grand'],
  ['Khouya kber menni','خويا كبر منّي','Mon frère est plus âgé que moi'],
  ['Tehder mli7','تهدر مليح','Tu parles bien (à un homme)'],
  ['Tehder khir menni','تهدر خير منّي','Tu parles mieux que moi (à un homme)']],
 repere:'Le darija n’a pas de mot pour « plus » devant l’adjectif : il change la forme elle-même, kbir devient kber. Et « que » se dit men, avec la personne collée : menni, mennek, mennah.',
 etapes:[
  ['Plus âgé, plus petit','Kber et sgher ne s’accordent pas : la même forme pour un homme, une femme ou plusieurs. Une locutrice de Mosta dit aussi « khouya kbir 3liya », mon frère est plus âgé que moi : kbir va alors avec 3liya, pas avec men. Kber parle de la taille ou de l’âge ; la situation tranche.',[
   ['Khti kber menni','ختي كبر منّي','Ma sœur est plus âgée que moi'],['Dari sgher men darek','داري صغر من دارك','Ma maison est plus petite que la tienne']]],
  ['Mieux que : khir men','Khir remplace mli7 quand on compare. « Ta3ref techri khir menni », tu sais acheter mieux que moi, vient d’un dialogue écrit à Mostaganem.',[
   ['Ta3ref techri khir menni','تعرف تشري خير منّي','Tu sais acheter mieux que moi'],['El-youm khir men el-bare7','اليوم خير من البارح','Aujourd’hui, c’est mieux qu’hier']]],
  ['Pareil, comme, davantage','Kif kif pour l’égalité, relevé à Mostaganem. Kima pour « comme ». Pour « plus » en quantité, kther men ; l’étude écrit une forme proche, akther.',[
   ['Hada w hada kif kif','هادا و هادا كيف كيف','Celui-ci et celui-là, c’est pareil'],['Yekhdem kther menni','يخدم كتر منّي','Il travaille plus que moi'],['Tehder kima yemma','تهدر كيما يمّا','Tu parles comme ma mère (à un homme)']]]],
 dialogue:{t:'Quelle voiture ?',avant:'Note, pour chaque voiture, ce qui est mieux et ce qui l’est moins. Qui des deux s’y connaît ?',l:[
  ['Nabil','Chouf had el-loto! Kbira, yakhi?','شوف هاد اللوطو! كبيرة، ياخي؟','Regarde cette voiture ! Elle est grande, non ?'],
  ['Omar','Wah, bessa7 ghalia. El-loto nta3 khouya khir.','واه، بصّح غالية. اللوطو نتاع خويا خير.','Oui, mais elle est chère. La voiture de mon frère est mieux.'],
  ['Nabil','El-loto nta3 khouk sgher men hadi!','اللوطو نتاع خوك صغر من هادي!','La voiture de ton frère est plus petite que celle-ci !'],
  ['Omar','La, kif kif. Ch7al 3andek?','لا، كيف كيف. شحال عندك؟','Non, c’est pareil. Combien as-tu ?'],
  ['Nabil','Chwiya bark. Nta ta3ref techri khir menni.','شويّة برك. نتَ تعرف تشري خير منّي.','Un peu, c’est tout. Toi, tu sais acheter mieux que moi.'],
  ['Omar','Sa7a, nrou7ou ghedwa w nchoufou.','صحّة، نروحو غدوة و نشوفو.','D’accord, on y va demain et on regarde.']]},
 essais:[
  ['Un ami croit être l’aîné de tout le monde. Corrige-le : « mon frère est plus âgé que toi ».',ou('khouya kber mennek','khouya rah kber mennek','khouya houwa kber mennek','khouya akber mennek'),'خويا كبر منّك',
   'Kber ne change pas, puis men et -ek se rejoignent : mennek, « que toi ».',[
    ['khouya kbir mennek','Avec men, on dit kber : khouya kber mennek. Kbir se rencontre avec 3la, pas avec men.'],['khouya kber menni','Menni : que moi. Que toi : mennek.'],['khouya sgher mennek','Sgher : plus jeune.'],['nta kber men khouya','C’est l’inverse : tu dis que ton ami est l’aîné.']]],
  ['Ton cousin a grandi à Mosta et toi en France. Reconnais-le : « tu parles mieux que moi ».',ou('tehder khir menni','nta tehder khir menni','rak tehder khir menni','tehder ed-darja khir menni'),'تهدر خير منّي',
   'Mieux que : khir men, sans rien ajouter à khir. « Que moi » : menni.',[
    ['tehder mli7 menni','Mli7 : bien. Pour comparer : khir.'],['tehder khir mennek','Mennek : que toi. Que moi : menni.'],['nehder khir mennek','Tu te vantes ! Tu parles : tehder ; que moi : menni.'],['tehder kima ana','Kima : comme. Mieux que : khir men.']]],
  ['Réutilise la possession. Compare deux maisons : « ma maison est plus petite que la maison de ma grand-mère ».',ou(croise(['dari','ed-dar nta3i'],['sgher men dar 7anna','sgher men ed-dar nta3 7anna','rahi sgher men dar 7anna'],[''])),'داري صغر من دار حنّا',
   'Sgher ne prend pas de -a, même pour une maison, féminine. Dar 7anna : deux noms côte à côte.',[
    ['dari sghira men dar 7anna','Sghira décrit une petite maison. Pour comparer : sgher, sans -a.'],['dari kber men dar 7anna','Kber : plus grande.'],['dar 7anna sgher men dari','Tu as inversé : là, c’est la sienne qui est plus petite.'],['dari sgher men dar yemma','Yemma, c’est ta mère. Ta grand-mère : 7anna.']]],
  ['Partage les compliments avec un ami : « je connais Mosta mieux que toi, mais tu travailles plus que moi ».',ou(croise(['na3ref mosta khir mennek','ana na3ref mosta khir mennek'],['tekhdem kther menni','nta tekhdem kther menni','tekhdem akther menni','nta tekhdem akther menni'],['bessa7'])),'نعرف مستا خير منّك بصّح تخدم كتر منّي',
   'Deux comparaisons qui se croisent : khir mennek, puis kther menni. Kther parle de quantité.',[
    ['na3ref mosta khir menni bessa7 tekhdem kther mennek','Menni et mennek sont inversés.'],['ta3ref mosta khir menni bessa7 nekhdem kther mennek','Tu as échangé les personnes : toi, na3ref ; lui, tekhdem.'],['na3ref mosta khir mennek bessa7 tekhdem kima ana','Kima ana : comme moi. Plus que moi : kther menni.'],['na3ref mosta khir mennek 3la khater tekhdem kther menni','3la khater : parce que. Mais : bessa7.']]],
  ['Omar te montre une autre voiture : « Hadi khir men hadik, yakhi? » Réponds que non, c’est pareil, mais que celle-ci est chère.',ou(croise(['la kif kif','la rahoum kif kif'],['hadi ghalia','hadi raha ghalia'],['bessa7'])),'لا، كيف كيف بصّح هادي غالية',
   'Il demande si celle-ci est mieux. Kif kif pour l’égalité ; ghalia, féminin de ghali, pour la voiture.',[
    ['wah hadi khir bessa7 ghalia','Tu es d’accord avec lui. Non, pareil : la, kif kif.'],['la kif kif bessa7 hadi ghali','Ghali est au masculin. Pour el-loto : ghalia.'],['la kif kif bessa7 hadi rkhisa','Rkhisa : pas chère.'],['la hadi khir bessa7 hadi ghalia','Khir : elle serait mieux. Pareil : kif kif.']]]],
 surete:[['ta3ref techri khir menni','M',MOSCOSO+'annexe, p. 19'],['kif kif','M',MOSCOSO+'§ 2.3.5'],['akther, davantage','M',MOSCOSO+'§ 2.3.5'],['kima, comme','M',MOSCOSO+'§ 2.3.3, dans « comme d’habitude »'],['ghali, cher','M',MOSCOSO+'§ 2.3.4'],['kber men, sgher men','R',ABSENT],['kbir 3liya, plus âgé que moi','R','attesté par une locutrice, pour « khouya » ; les autres personnes et le féminin restent à confirmer'],['ghalia, au féminin','C','ghali relevé, féminin régulier'],['kther, sans a- au début','R','à comparer avec akther']],
 demander:[['Qui est l’aîné entre toi et ton frère ou ta sœur ? De combien d’années ?','kber menni ; b 3amin',1],['Qui travaille le plus chez toi ? Dis-le avec « plus que moi ».','yekhdem kther menni ; akther accepté'],['Dans ta famille, qui est le plus âgé de tous ? (Le cours n’enseigne pas encore « le plus ».)','aucune forme proposée']]},

relier:{
 situation:'Vous organisez une sortie, mais tout dépend du travail, du temps et de la voiture. Il faut expliquer pourquoi, dans quel but, et à quelle condition.',
 comparaison:[
  ['Khrejt. Rani 3ayyan','خرجت. راني عيّان','Je suis sorti. Je suis fatigué'],
  ['Khrejt bach n7awwes','خرجت باش نحوّس','Je suis sorti pour me promener'],
  ['Ila djit, 3ayyet li','إيلا جيت، عيّط لي','Si tu viens, appelle-moi (c’est possible)'],
  ['Loukan 3andi loto, ndji','لوكان عندي لوطو، نجي','Si j’avais une voiture, je viendrais (j’imagine)']],
 repere:'Le français dit « si » dans les deux cas et change le verbe. Le darija fait l’inverse : il change le mot. Ila quand la chose peut arriver ; loukan quand tu imagines autre chose que la réalité.',
 etapes:[
  ['Pourquoi, et dans quel but','3la khater explique la cause. Bach annonce le but, suivi d’un verbe conjugué. « Baghi nekhrej bach n7awwes », je veux sortir pour me promener, est un exercice de la méthode de Mostaganem.',[
   ['Ma djitch 3la khater kount mrid','ما جيتش على خاطر كنت مريض','Je ne suis pas venu parce que j’étais malade (un homme)'],['Nekhdem bach nechri loto','نخدم باش نشري لوطو','Je travaille pour acheter une voiture']]],
  ['Si c’est possible : ila','La suite peut être au présent, au futur ou à l’ordre. Le passé juste après ila peut parler de demain : ila djit ghedwa. L’étude de Mostaganem relève les deux, ila suivi du passé et du présent.',[
   ['Ila djit ghedwa, 3ayyet li','إيلا جيت غدوة، عيّط لي','Si tu viens demain, appelle-moi (à un homme)'],['Ila kemmelt bekri, ndji','إيلا كمّلت بكري، نجي','Si je finis tôt, je viens']]],
  ['Si on imagine, et rapporter','Loukan suffit à dire que ce n’est pas la réalité. Une locutrice de Mosta dit « koun 3andi », si j’avais : c’est accepté. À Mostaganem : « loukan dji m3ana », si tu venais avec nous. Belli introduit une parole ou une pensée : « ndonn belli », je pense que, est relevé à Mostaganem.',[
   ['Loukan 3andi el-waqt, nsafer','لوكان عندي الوقت، نسافر','Si j’avais le temps, je voyagerais'],['Ndonn belli rah mrid','نضنّ بلّي راه مريض','Je pense qu’il est malade']]]],
 dialogue:{t:'On sort, si…',avant:'Cherche les conditions : laquelle est possible, laquelle est imaginée ? Que se passera-t-il dans chaque cas ?',l:[
  ['Malik','Nekkhorjou ghedwa bach n7awwsou?','نخرجو غدوة باش نحوّسو؟','On sort demain pour se promener ?'],
  ['Riad','Ila kemmelt el-khedma bekri, ndji m3ak.','إيلا كمّلت الخدمة بكري، نجي معاك.','Si je finis le travail tôt, je viens avec toi.'],
  ['Malik','W ila ma kemmeltch?','و إيلا ما كمّلتش؟','Et si tu ne finis pas ?'],
  ['Riad','N3ayyet lek bach ngoul lek.','نعيّط لك باش نڨول لك.','Je t’appelle pour te le dire.'],
  ['Malik','Loukan 3andi loto, ndji lel-khedma nta3ek!','لوكان عندي لوطو، نجي للخدمة نتاعك!','Si j’avais une voiture, je viendrais à ton travail !'],
  ['Riad','Ma3lich, ndji f el-kar 3la khater ed-dar griba.','معليش، نجي في الكار على خاطر الدار ڨريبة.','Pas grave, je viens en bus parce que la maison est proche.']]},
 essais:[
  ['On s’inquiète de ton absence. Explique : « je suis sorti pour acheter du pain ».',ou('khrejt bach nechri el-khobz','ana khrejt bach nechri el-khobz','khrejt nechri el-khobz','rani khrejt bach nechri el-khobz','khrejt bach nechri khobz'),'خرجت باش نشري الخبز',
   'Bach, puis un verbe au présent et à ta personne : nechri. Le français met un infinitif, pas le darija.',[
    ['khrejt bach yechri el-khobz','Yechri : pour qu’il achète. Toi : nechri.'],['khrejt 3la khater chrit el-khobz','3la khater donne une cause : parce que j’ai acheté. Le but : bach nechri.'],['nekhrej bach nechri el-khobz','Nekhrej est au présent. Je suis sorti : khrejt.'],['khrejt bach nakoul el-khobz','Nakoul : pour manger. Acheter : nechri.']]],
  ['Rien n’est sûr, mais c’est possible. Dis à un ami « si tu viens demain, appelle-moi ».',ou('ila djit ghedwa 3ayyet li','ila tdji ghedwa 3ayyet li','ila ghedwa djit 3ayyet li','ila djit ghedwa 3ayyetli','3ayyet li ila djit ghedwa'),'إيلا جيت غدوة عيّط لي',
   'La chose peut arriver : ila. Puis un ordre, 3ayyet, et li, « à moi ».',[
    ['loukan djit ghedwa 3ayyet li','Loukan imagine quelque chose d’irréel. S’il peut venir : ila.'],['ki djit ghedwa 3ayyet li','Ki veut dire « quand » : tu serais sûr qu’il vient. Si : ila.'],['ila djit ghedwa n3ayyet lek','N3ayyet lek : je t’appelle. Demande « appelle-moi » : 3ayyet li.'],['ila djit ghedwa 3ayyeti li|ila djit ghedwa 3ayyti li','3ayyti s’adresse à une femme.']]],
  ['Tu rêves un peu. Dis « si j’avais le temps, je voyagerais avec ma famille ».',ou(croise(['loukan 3andi el-waqt','loukan kan 3andi el-waqt','koun 3andi el-waqt'],['nsafer m3a el-3ayla','ana nsafer m3a el-3ayla'],[''])),'لوكان عندي الوقت نسافر مع العايلة',
   'Tu n’as pas le temps : c’est imaginé, donc loukan, ou koun. Le verbe reste au présent, nsafer.',[
    ['ila 3andi el-waqt nsafer m3a el-3ayla','Ila : c’est possible, tu vas peut-être l’avoir. Imaginé : loukan.'],['loukan 3andi el-waqt ysafer m3a el-3ayla','Ysafer : c’est lui qui voyagerait. Toi : nsafer.'],['loukan ma 3andich el-waqt nsafer m3a el-3ayla','Tu dis l’inverse : si je n’avais pas le temps.'],['loukan 3andi ed-drahem nsafer m3a el-3ayla','Ed-drahem : l’argent. Le temps : el-waqt.']]],
  ['Réutilise la négation et l’imparfait. Tu es un homme ; excuse-toi : « je ne suis pas venu parce que j’étais malade ».',ou('ma djitch 3la khater kount mrid','ana ma djitch 3la khater kount mrid','ma djitch 3la khater ana kount mrid'),'ما جيتش على خاطر كنت مريض',
   'Le fait nié, ma djitch, puis la cause avec 3la khater, et le décor au passé, kount mrid.',[
    ['ma djitch bach kount mrid','Bach annonce un but. La cause : 3la khater.'],['ma djitch 3la khater rani mrid','Rani mrid : tu l’es encore maintenant. J’étais : kount.'],['ma ndjich 3la khater kount mrid','Ma ndjich est au présent. Je ne suis pas venu : ma djitch.'],['ma djitch 3la khater kount mrida','Mrida : c’est une femme qui parle.']]],
  ['Malik insiste : « Ila kemmelt bekri, tdji m3ana? » Réponds-lui que oui : si tu finis tôt, tu viens avec lui et ses amis.',ou(croise(['wah ila kemmelt bekri'],['ndji m3akoum','ghadi ndji m3akoum'],['']),'wah ndji m3akoum ila kemmelt bekri'),'واه إيلا كمّلت بكري نجي معاكم',
   'M3ana, « avec nous », devient m3akoum, « avec vous ». Kemmelt se dit pareil pour « tu » et pour « je » : c’est la suite qui tranche.',[
    ['wah ila kemmelt bekri tdji m3ana','Tu répètes sa question. Toi : ndji ; avec vous : m3akoum.'],['wah ila kemmelt bekri ndji m3aha','M3aha : avec elle. Avec vous : m3akoum.'],['wah ila kemmelt bekri ndji m3ahoum','M3ahoum : avec eux, sans Malik. Tu lui parles, à lui et à ses amis : m3akoum.'],['la ila kemmelt bekri ma ndjich','Tu refuses. Il fallait dire oui : wah, ndji.'],['wah loukan kemmelt bekri ndji m3akoum','Loukan : tu n’y crois plus. C’est encore possible : ila.']]]],
 surete:[['baghi nekhrej bach n7awwes','M',MOSCOSO+'annexe, p. 20'],['3la khater baghi nechri','M',MOSCOSO+'annexe, p. 19'],['ila ma ykounch kayen nrou7ou l Wahran','M',MOSCOSO+'annexe, p. 19'],['galou li belli ma djitch','M',MOSCOSO+'annexe, p. 21'],['ndonn belli, je pense que','M',MOSCOSO+'annexe, p. 21'],['loukan dji m3ana, si tu venais avec nous : loukan et le présent','M',MOSCOSO+'§ 2.3.4'],['nekhdem bach nechri','C','bach et le présent du cours'],['loukan 3andi…, si j’avais','R','loukan est relevé, pas devant 3andi ; loukan kan 3andi est accepté'],['ila et le passé : ila djat ghali, si c’est cher','M',MOSCOSO+'§ 2.3.4'],['ma3lich','R',ABSENT]],
 demander:[['Si tu gagnais beaucoup d’argent, que ferais-tu ?','loukan 3andi ed-drahem, nechri…',1],['Ton ami vient peut-être demain. Demande-lui de t’appeler dans ce cas.','ila djit, 3ayyet li',1],['Pourquoi n’es-tu pas venu hier ? Invente une excuse.','3la khater kount…']]},

pluriel:{
 situation:'Une voisine fait connaissance avec ta famille : combien d’enfants, quel âge, combien de jours vous restez. Il faut compter et accorder.',
 comparaison:[
  ['3andi bent','عندي بنت','J’ai une fille'],
  ['3andi zouj bnat','عندي زوج بنات','J’ai deux filles'],
  ['Ed-dar kbira','الدار كبيرة','La maison est grande'],
  ['Ed-dyar kbar','الديار كبار','Les maisons sont grandes']],
 repere:'Le pluriel se passe souvent à l’intérieur du mot : bent, bnat ; dar, dyar. Et il entraîne tout le reste avec lui : l’adjectif, kbar, et le verbe, yekkhedmou. Un seul mot oublié et la phrase boite.',
 etapes:[
  ['Apprendre les mots par deux','Il n’y a pas de règle unique : retiens le couple entier. L’étude de Mostaganem relève par exemple « 7wanit » pour les boutiques, à côté du 7wanet du cours.',[
   ['Weld, wlad','ولد، ولاد','Un garçon, des enfants'],['Radjel, rdjal','راجل، رجال','Un homme, des hommes'],['Mra, nsa','مرا، نسا','Une femme, des femmes']]],
  ['Compter devant un nom','Trois se raccourcit devant le nom : à Mostaganem, l’étude relève « telt », « reb3 » et « temn » suivis d’un pluriel. À partir de onze, le nom repasse au singulier : « 3echrin youm », vingt jours.',[
   ['Telt bnat','تلت بنات','Trois filles'],['Reb3 wlad','ربع ولاد','Quatre enfants'],['3echrin youm','عشرين يوم','Vingt jours']]],
  ['Deux, et l’accord','Pour le temps, « deux » se dit dans le mot : youmin, 3amin, sa3tin. Et après un pluriel, tout s’accorde : la phrase des petits enfants vient de la méthode de Mostaganem.',[
   ['G3edna youmin','ڨعدنا يومين','Nous sommes restés deux jours'],['Ed-drari es-sghar ma ya3erfouch yehhedrou mli7','الدراري الصغار ما يعرفوش يهدرو مليح','Les petits enfants ne savent pas bien parler']]]],
 dialogue:{t:'La voisine fait connaissance',avant:'Compte avec elles : combien d’enfants en tout, combien de grands, combien de jours ?',l:[
  ['La voisine','Ch7al 3andek men weld?','شحال عندك من ولد؟','Combien d’enfants as-tu ?'],
  ['Fatima','3andi telt wlad w bent.','عندي تلت ولاد و بنت.','J’ai trois garçons et une fille.'],
  ['La voisine','Allah ybarek! Kbar wella sghar?','الله يبارك! كبار ولّا صغار؟','Bravo ! Grands ou petits ?'],
  ['Fatima','Zouj kbar, yekkhedmou f Wahran. W zouj mazal sghar.','زوج كبار، يخدمو في وهران. و زوج مازال صغار.','Deux grands, ils travaillent à Oran. Et deux encore petits.'],
  ['La voisine','W ch7al ghadi teggo3dou hna?','و شحال غادي تڨعدو هنا؟','Et combien de temps allez-vous rester ici ?'],
  ['Fatima','Youmin bark. Ghedwa nrou7ou 3end 7anna.','يومين برك. غدوة نروحو عند حنّا.','Deux jours, c’est tout. Demain, nous allons chez ma grand-mère.']]},
 essais:[
  ['La voisine te questionne sur ta famille. Réponds : « j’ai trois filles et deux garçons ».',ou(croise(['3andi telt bnat','3andi tlata bnat','3andi tlet bnat'],['zouj wlad'])),'عندي تلت بنات و زوج ولاد',
   'Trois devant un nom : telt, relevé à Mostaganem. Puis deux pluriels : bnat, wlad.',[
    ['3andi telt bent w zouj weld','Bent et weld sont au singulier. Après un petit nombre : bnat, wlad.'],['3andi zouj bnat w telt wlad','Tu as inversé les nombres.'],['3andha telt bnat w zouj wlad','3andha : elle a. Toi : 3andi.'],['3andi telt bnat w weld','Un seul garçon. Deux : zouj wlad.']]],
  ['Le calme est revenu. Dis « les enfants dorment et les hommes sont au café ».',ou(croise(['ed-drari ragdin','el-wlad ragdin','ed-drari rahoum ragdin','el-wlad rahoum ragdin','ed-drari yerrogdou'],['er-rdjal f el-qahwa','er-rdjal rahoum f el-qahwa'])),'الدراري راڨدين و الرجال راهم في القهوة',
   'Deux pluriels, deux accords : ragdin pour les enfants, rahoum pour les hommes.',[
    ['ed-drari ragued w er-rdjal rah f el-qahwa','Ragued et rah vont avec une seule personne. Pluriel : ragdin, rahoum.'],['ed-drari ragdin w er-radjel rah f el-qahwa','Er-radjel : un seul homme. Les hommes : er-rdjal.'],['ed-drari ragdin w en-nsa rahoum f el-qahwa','En-nsa : les femmes. Les hommes : er-rdjal.'],['ed-drari regdou w er-rdjal rahoum f el-qahwa','Regdou : ils ont dormi. Ils dorment : ragdin.']]],
  ['Réutilise le passé. Raconte les vacances : « nous sommes restés deux jours chez ma tante », la sœur de ta mère.',ou('g3edna youmin 3end khalti','7na g3edna youmin 3end khalti','g3edna zouj iyyam 3end khalti','g3edna 3end khalti youmin'),'ڨعدنا يومين عند خالتي',
   'Deux jours en un seul mot : youmin. Le verbe est à « nous » : g3edna.',[
    ['g3edna youm 3end khalti','Youm : un seul jour. Deux : youmin.'],['g3edt youmin 3end khalti','G3edt : toi seul. Nous : g3edna.'],['g3edna 3amin 3end khalti','3amin : deux ans ! Deux jours : youmin.'],['g3edna youmin 3end 3amti','3amti est la sœur du père. Celle de la mère : khalti.']]],
  ['Tu gardes des tout-petits. Explique : « les petits enfants ne savent pas bien parler ».',ou('ed-drari es-sghar ma ya3erfouch yehhedrou mli7','el-wlad es-sghar ma ya3erfouch yehhedrou mli7','ed-drari es-sghar ma ya3erfouch yehedrou mli7'),'الدراري الصغار ما يعرفوش يهدرو مليح',
   'L’adjectif prend l’article et le pluriel, es-sghar. Les deux verbes sont à « ils ». Savoir faire : 3ref et un verbe conjugué.',[
    ['ed-drari es-sghir ma ya3refch yehder mli7','Es-sghir et ya3ref sont au singulier. Pluriel : es-sghar, ya3erfou.'],['ed-drari es-sghar ya3erfou yehhedrou mli7','Il manque la négation : ma ya3erfouch.'],['ed-drari es-sghar ma ya3erfouch yehder mli7','Yehder : lui seul. Eux : yehhedrou.'],['ed-drari es-sghar ma ya3erfouch yekkhedmou mli7','Yekkhedmou : travailler. Parler : yehhedrou.']]],
  ['La voisine te demande : « Ch7al 3andek men weld? » Réponds que tu as quatre enfants et qu’ils sont encore petits.',ou(croise(['3andi reb3 wlad','3andi reb3a wlad','3andi reb3 drari'],['mazal sghar','mazalou sghar','mazalhoum sghar','rahoum mazal sghar','houma mazal sghar'],['','w'])),'عندي ربع ولاد مازال صغار',
   'Ch7al … men weld : combien d’enfants. La question emploie le singulier, ta réponse le pluriel : reb3 wlad, sghar.',[
    ['3andi reb3 weld mazal sghir','Weld et sghir sont au singulier. Quatre : wlad, sghar.'],['3andi reb3 wlad kbar','Kbar : ils sont grands. Encore petits : mazal sghar.'],['3andi telt wlad mazal sghar','Telt : trois. Quatre : reb3.'],['3andek reb3 wlad mazal sghar','3andek reprend la question. Toi : 3andi.']]]],
 surete:[['ed-drari es-sghar ma ya3erfouch yehhedrou mli7','M',MOSCOSO+'annexe, p. 20'],['telt, reb3, temn devant un pluriel','M',MOSCOSO+'§ 2.3.1.4'],['zouj bnat, deux filles','M',MOSCOSO+'§ 2.3.1.4'],['3echrin youm, vingt jours','M',MOSCOSO+'annexe, p. 21'],['youmin, 3amin, sa3tin','M',MOSCOSO+'§ 2.3.1.3'],['ch7al … men youm, combien de','M',MOSCOSO+'annexe, p. 21'],['7wanit, boutiques','M',MOSCOSO+'§ 2.3.1.2'],['ed-dyar kbar','C','pluriels du cours'],['ch7al 3andek men weld','C','même tournure que ch7al … men youm'],['mazal sghar, mazalhoum sghar','R','accord de mazal à confirmer']],
 demander:[['Combien as-tu d’enfants, de neveux ou de cousins ? Donne le nombre et dis s’ils sont grands.','3andi telt wlad ; kbar, sghar',1],['Combien de temps restes-tu à Mosta quand tu y vas ?','youmin ; 3echrin youm']]},

participe:{
 situation:'Ta mère t’appelle à l’heure du repas. Où es-tu, où est ta sœur, qui dort déjà, la porte est-elle ouverte ?',
 comparaison:[
  ['Khouya rged bekri','خويا رڨد بكري','Mon frère s’est endormi tôt'],
  ['Khouya rah ragued','خويا راه راڨد','Mon frère dort (il est endormi)'],
  ['Koul nhar ndji f el-kar','كلّ نهار نجي في الكار','Chaque jour, je viens en bus'],
  ['Rani djay f el-kar','راني جاي في الكار','J’arrive, je suis dans le bus (un homme)']],
 repere:'Le passé raconte un fait, le présent une habitude. Le participe, lui, prend une photo : il montre dans quel état ou en route vers où se trouve la personne, là, maintenant. Et il s’accorde comme un adjectif.',
 etapes:[
  ['Être assis, endormi, installé','Ga3ed, ragued, saken. Au féminin : ga3da, ragda, sakna ; au pluriel, -in. « Raki ga3da » est relevé à Mostaganem.',[
   ['Rani ga3ed f ed-dar','راني ڨاعد في الدار','Je suis à la maison, tranquille (un homme)'],['Khti raha ga3da m3a yemma','ختي راها ڨاعدة مع يمّا','Ma sœur est assise avec ma mère'],['Ed-drari rahoum ragdin','الدراري راهم راڨدين','Les enfants dorment']]],
  ['Être en route','Djay, qui arrive ; raye7, qui s’en va. Une femme dit djaya, ray7a. C’est la réponse la plus naturelle à « tu es où ? ».',[
   ['Rani djay','راني جاي','J’arrive (un homme)'],['Rani djaya','راني جاية','J’arrive (une femme)'],['Win rak raye7?','وين راك رايح؟','Où vas-tu ? (à un homme)']]],
  ['Le résultat : ouvert, coupé, marié','D’autres formes commencent par me- et montrent ce qui a été fait : me7loul, ouvert ; meqtou3, coupé. L’étude relève « rahi me7loula », elle est ouverte, et « metzewwedj », marié.',[
   ['El-7anout raha me7loula','الحانوت راها محلولة','La boutique est ouverte'],['El-ma meqtou3','الما مقطوع','L’eau est coupée'],['Khouya metzewwedj','خويا متزوّج','Mon frère est marié']]]],
 dialogue:{t:'« Le dîner est chaud ! »',avant:'Place chaque personne : qui est en route, qui est assis, qui dort ? Aucun de ces verbes n’est au présent ordinaire.',l:[
  ['Ta mère','Win rak? El-3cha 7ami!','وين راك؟ العشا حامي!','Où es-tu ? Le dîner est chaud !'],
  ['Walid','Rani djay, yemma. Rani f el-kar.','راني جاي، يمّا. راني في الكار.','J’arrive, maman. Je suis dans le bus.'],
  ['Ta mère','W khtek, win raha?','و ختك، وين راها؟','Et ta sœur, où est-elle ?'],
  ['Walid','Raha ga3da 7daya.','راها ڨاعدة حدايا.','Elle est assise à côté de moi.'],
  ['Ta mère','Dokhlou bel-3qel, khouk rah ragued.','دخلو بالعقل، خوك راه راڨد.','Entrez doucement, ton frère dort.'],
  ['Walid','Sa7a. El-bab me7loul?','صحّة. الباب محلول؟','D’accord. La porte est ouverte ?']]},
 essais:[
  ['Tu es une femme et ta mère s’impatiente. Réponds : « j’arrive, je suis dans le bus ».',ou(croise(['rani djaya','ana rani djaya'],['rani f el-kar','f el-kar'],['','w'])),'راني جاية راني في الكار',
   'Une femme dit djaya. Rani se répète : j’arrive, je suis.',[
    ['rani djay rani f el-kar','Djay : c’est un homme qui parle.'],['ndji rani f el-kar','Ndji annonce « je viens ». En route, là, maintenant : rani djaya.'],['raha djaya raha f el-kar','Raha : c’est elle. Toi : rani.'],['rani ray7a rani f el-kar','Ray7a : tu t’en vas. Tu arrives : djaya.']]],
  ['On te demande si la maison est calme. Dis « mon frère dort et ma sœur est assise avec ma mère ».',ou(croise(['khouya rah ragued','khouya ragued'],['khti raha ga3da m3a yemma','khti ga3da m3a yemma'])),'خويا راه راڨد و ختي راها ڨاعدة مع يمّا',
   'Deux personnes, deux accords : rah ragued pour lui, raha ga3da pour elle.',[
    ['khouya raha ragda w khti rah ga3ed m3a yemma','Les accords sont inversés : lui, rah ragued ; elle, raha ga3da.'],['khouya rged w khti raha ga3da m3a yemma','Rged : il s’est endormi. Il dort en ce moment : rah ragued.'],['khouya rah ragued w khti raha ga3da m3a bouya','Bouya, c’est ton père. Ta mère : yemma.'],['khouya rah ga3ed w khti raha ragda m3a yemma','Tu as échangé : c’est lui qui dort.']]],
  ['Ton ami a oublié d’acheter le pain. Dis-lui « la boutique est ouverte, viens ! »',ou(croise(['el-7anout raha me7loula','el-7anout me7loula','el-7anout rah me7loul','el-7anout rahi me7loula','el-7anout me7loul'],['arwa7'],['','w'])),'الحانوت راها محلولة أرواح',
   'Me7loula montre le résultat : on l’a ouverte. El-7anout est féminin dans le cours ; le masculin est accepté.',[
    ['el-7anout raha mghellqa arwa7','Mghellqa : fermée ! Ouverte : me7loula.'],['el-7anout t7ell arwa7','T7ell : elle ouvre. Elle est déjà ouverte : me7loula.'],['el-bab raha me7loula arwa7','El-bab, c’est la porte. La boutique : el-7anout.'],['el-7anout kanet me7loula arwa7','Kanet : elle l’était. Maintenant : raha.']]],
  ['Réutilise l’imparfait. Tu es un homme et tu n’as pas répondu au téléphone : « quand tu m’as appelé, j’étais endormi ».',ou('ki 3ayyett li kount ragued','kount ragued ki 3ayyett li','ki 3ayyetli kount ragued','min 3ayyett li kount ragued','ki 3ayyett li ana kount ragued'),'كي عيّطت لي كنت راڨد',
   'L’événement avec ki, 3ayyett li. L’état qui durait : kount, puis le participe ragued.',[
    ['ki 3ayyett li rgedt','Rgedt : je me suis endormi à ce moment-là. J’étais endormi : kount ragued.'],['ki 3ayyett li rani ragued','Rani : maintenant. À ce moment-là : kount.'],['ki 3ayyett lek kount ragued','Lek signifie « à toi ». Dans la phrase attendue, tu m’as appelé : 3ayyett li.'],['ki 3ayyett li kount ragda','Ragda : c’est une femme qui parle.']]],
  ['Tu es un homme et ta mère demande : « Win rak? » Réponds que tu arrives et que ta sœur est assise à côté de toi.',ou(croise(['rani djay','ana rani djay'],['khti raha ga3da 7daya','khti ga3da 7daya','khti ga3da m3aya'],['w',''])),'راني جاي و ختي راها ڨاعدة حدايا',
   'Rak, « tu es », devient rani. À côté de moi : 7daya, sur le modèle de 7dak.',[
    ['rani djay w khti raha ga3da 7dak','7dak : à côté de toi. De moi : 7daya.'],['rani djay w khti rah ga3ed 7daya','Rah ga3ed parle d’un homme. Ta sœur : raha ga3da.'],['rani raye7 w khti raha ga3da 7daya','Raye7 : tu t’en vas. Tu arrives : djay.'],['rak djay w khti raha ga3da 7daya','Rak reprend la question. Toi : rani.']]]],
 surete:[['raki ga3da','M',MOSCOSO+'§ 2.4.3'],['ga3ed, ga3da, ga3din','M',MOSCOSO+'annexe, p. 23'],['djay, djaya, djayin','M',MOSCOSO+'annexe, p. 23'],['rani djay ; rani ray7a','M',MOSCOSO+'§ 2.4.3'],['rah saken','M',MOSCOSO+'§ 2.4.3'],['rahi me7loula, elle est ouverte (la cuisine)','M',MOSCOSO+'§ 2.4.3'],['metzewwedj, marié','M',MOSCOSO+'annexe, p. 21'],['7dak, à côté de toi','M',MOSCOSO+'annexe, p. 23'],['7daya, à côté de moi','C','même modèle que 7dak'],['ragued, ragda, ragdin','C','même modèle que ga3ed'],['el-7anout au féminin','R','genre à confirmer ; le masculin est accepté']],
 demander:[['On t’appelle : « tu es où ? ». Tu es en chemin. Que réponds-tu ?','rani djay ; rani djaya',1],['Que fait chacun chez toi en ce moment ? Qui est assis, qui dort ?','ga3ed ; ragued'],['Le magasin d’en bas est-il ouvert ou fermé ?','me7loul(a) ; mghelleq, mghellqa']]},

'v-amis':{
 situation:'Un ami te propose de sortir ce soir, mais tu es épuisé. Tu veux refuser sans le vexer, proposer autre chose, et prendre de ses nouvelles.',
 comparaison:[
  ['Nekkhorjou had el-lila?','نخرجو هاد الليلة؟','On sort ce soir ?'],
  ['Khrejna el-bare7','خرجنا البارح','Nous sommes sortis hier'],
  ['Ma nendjemch','ما ننجمش','Je ne peux pas'],
  ['Ma nendjemch el-youm, bessa7 ghedwa ndji','ما ننجمش اليوم، بصّح غدوة نجي','Je ne peux pas aujourd’hui, mais demain je viens']],
 repere:'Entre amis, un refus tout seul sonne sec. Donne une raison avec 3la khater, ou une ouverture avec bessa7 : la grammaire de l’étape 5 sert surtout à ça, garder le lien.',
 etapes:[
  ['Proposer','Le présent à « nous », avec une voix qui monte, suffit : nekkhorjou ? « Heyya », allez, est relevé à Mostaganem pour entraîner les autres.',[
   ['Heyya, nekkhorjou!','هيّا، نخرجو!','Allez, on sort !'],['Necchorbou qahwa?','نشربو قهوة؟','On boit un café ?']]],
  ['Refuser sans vexer','Trois temps : je ne peux pas, voici pourquoi, voici quand. « Arwa7 3andi », viens chez moi, est une bonne sortie.',[
   ['Ma nendjemch, 3la khater rani 3ayyan','ما ننجمش، على خاطر راني عيّان','Je ne peux pas, parce que je suis fatigué (un homme)'],['Arwa7 3andi ghedwa','أرواح عندي غدوة','Viens chez moi demain (à un homme)']]],
  ['Prendre des nouvelles','Wach sra ouvre la porte ; 7ki li invite à raconter. Écoute ensuite avec les petits mots : 3adi, ma3lich.',[
   ['Wach sra? 7ki li','واش صرا؟ حكي لي','Qu’est-ce qui s’est passé ? Raconte-moi (à un homme)'],['Ma3lich, 3adi','معليش، عادي','Pas grave, c’est normal']]]],
 dialogue:{t:'Refuser sans vexer',avant:'Repère les trois temps du refus de Bilel : je ne peux pas, pourquoi, et quand il propose de se voir.',l:[
  ['Amine','Heyya, nekkhorjou had el-lila!','هيّا، نخرجو هاد الليلة!','Allez, on sort ce soir !'],
  ['Bilel','Ma nendjemch khouya, rani 3ayyan.','ما ننجمش خويا، راني عيّان.','Je ne peux pas, mon frère, je suis fatigué.'],
  ['Amine','Wach sra? Khdemt bezzaf?','واش صرا؟ خدمت بزّاف؟','Qu’est-ce qui s’est passé ? Tu as beaucoup travaillé ?'],
  ['Bilel','Bdit es-sba7 bekri, w derwek kemmelt.','بديت الصباح بكري، و ضروك كمّلت.','J’ai commencé tôt ce matin, et je viens de finir maintenant.'],
  ['Amine','Ma3lich. Ghedwa le7chiya, nekkhorjou?','معليش. غدوة لحشيّة، نخرجو؟','Pas grave. Demain en fin de journée, on sort ?'],
  ['Bilel','Sa7a! B3et li message ki tewsel.','صحّة! بعت لي ميساج كي توصل.','D’accord ! Envoie-moi un message quand tu arrives.']]},
 essais:[
  ['Propose à tes amis : « on sort demain en fin de journée ? »',ou('nekkhorjou ghedwa le7chiya','ghedwa le7chiya nekkhorjou','heyya nekkhorjou ghedwa le7chiya','nekkherjou ghedwa le7chiya','nekhorjou ghedwa le7chiya','ghadi nekkhorjou ghedwa le7chiya'),'نخرجو غدوة لحشيّة؟',
   'Une proposition : le présent à « nous », nekkhorjou, et la voix monte. Pas besoin d’un mot de plus.',[
    ['nekhrej ghedwa le7chiya','Nekhrej : toi tout seul. Nous : nekkhorjou.'],['khrejna el-bare7 le7chiya','Tu racontes hier. Demain : nekkhorjou ghedwa.'],['khorjou ghedwa le7chiya','Khorjou est un ordre : sortez ! Pour proposer : nekkhorjou.'],['nekkhorjou ghedwa es-sba7','Es-sba7 : le matin. Fin de journée : le7chiya.']]],
  ['Tu es fatigué, mais tu veux le voir. Dis « je ne peux pas sortir, mais viens chez moi ».',ou(croise(['ma nendjemch nekhrej','ma neqderch nekhrej'],['arwa7 3andi','arwa7 lel-dar','arwa7 l 3andi'],['bessa7'])),'ما ننجمش نخرج بصّح أرواح عندي',
   'Deux verbes à « je », puis bessa7 et un ordre. Chez moi : 3andi. Neqder et nendjem sont acceptés.',[
    ['ma nendjemch nekhrej bessa7 arwa7 3andek','3andek : chez toi. Chez moi : 3andi.'],['ma nendjemch nekhrej bessa7 ndji 3andek','Ndji 3andek : je viens chez toi. Invite-le : arwa7 3andi.'],['ma nendjemch nekhrej 3la khater arwa7 3andi','3la khater : parce que. Mais : bessa7.'],['nendjem nekhrej bessa7 arwa7 3andi','Il manque la négation : ma nendjemch.']]],
  ['Un ami arrive bouleversé. Dis-lui « raconte-moi ce qui s’est passé ».',ou('7ki li wach sra','7ki li chta sra','7ki li wach sra lek','7ki li lli sra'),'حكي لي واش صرا',
   'Raconte-moi : 7ki, puis li. Wach sra garde sa forme de question, même au milieu de la phrase.',[
    ['7ki lah wach sra','Lah : à lui. À moi : li.'],['7kit lek wach sra','7kit lek : je t’ai raconté. Ici, demande « raconte-moi » : 7ki li.'],['7ki li win sra','Win demande où. Ce qui : wach.'],['7ki li ma sra walou','Ma sra walou : il ne s’est rien passé.']]],
  ['Réutilise les ordres. Tu es un homme en retard ; dis à ton ami « attends-moi devant le café, j’arrive ».',ou(croise(['stennani goddam el-qahwa','qare3ni goddam el-qahwa'],['rani djay','ana rani djay'],[''])),'ستنّاني ڨدّام القهوة راني جاي',
   'Attends, puis -ni, « moi ». Qare3ni, avec le verbe relevé à Mostaganem et donné par une locutrice, est accepté.',[
    ['nestennak goddam el-qahwa rani djay','Nestennak : je t’attends. Demande-le-lui : stennani.'],['stennani goddam el-qahwa rani raye7','Raye7 : tu t’en vas. J’arrive : djay.'],['stennani 7da el-jame3 rani djay','7da el-jame3 : à côté de la mosquée. Devant le café : goddam el-qahwa.'],['stenna khouya goddam el-qahwa rani djay','Tu lui demandes d’attendre ton frère. Moi : -ni.']]],
  ['Amine te propose : « Ghedwa le7chiya, nekkhorjou? » Dis d’accord, et demande-lui de t’envoyer un message quand il arrive.',ou('sa7a b3et li message ki tewsel','sa7a b3et li message ki tdji','sa7a khouya b3et li message ki tewsel','sa7a b3etli message ki tewsel','wah b3et li message ki tewsel'),'صحّة بعت لي ميساج كي توصل',
   'Sa7a pour accepter. Puis un ordre, b3et li, et ki avec le présent : quand tu arrives.',[
    ['sa7a nb3et lek message ki newsel','Nb3et lek message : je t’envoie un message. Demande-lui de t’en envoyer un : b3et li, tewsel.'],['sa7a b3et li message ki wsolt','Wsolt est au passé. Quand tu arriveras : ki tewsel.'],['la b3et li message ki tewsel','La : tu refuses. D’accord : sa7a.'],['sa7a b3et lah message ki tewsel','Lah : à lui. À moi : li.']]]],
 surete:[['heyya, allez','M',MOSCOSO+'§ 2.3.8 et annexe, p. 23'],['arwa7 3andi','M',MOSCOSO+'§ 2.3.4'],['ma nendjemch','M',MOSCOSO+'annexe, p. 20'],['sa7a, d’accord','M',MOSCOSO+'annexe, p. 19'],['qare3, attendre','M',MOSCOSO+'annexe, p. 23'],['le7chiya, en fin de journée','M',MOSCOSO+'§ 2.1.2.6'],['nekkhorjou, necchorbou','C','même consonne double que yekkhedmou, relevé à Mostaganem, § 2.3.6'],['7ki li, raconte-moi','R',ABSENT],['wach sra','R','wach est relevé ; sra est absent'],['b3et li message','R',ABSENT],['3adi, ma3lich','R',ABSENT]],
 demander:[['Un ami te propose de sortir et tu n’en as pas envie. Refuse gentiment.','ma nendjemch ; ma neqderch',1],['Ton ami a l’air triste. Que lui demandes-tu ?','wach bik ? wach sra ? 7ki li'],['Propose un café à quelqu’un, comme tu le ferais vraiment.','necchorbou qahwa ? heyya']]},

'v-expressions':{
 situation:'Tu es à table chez ta tante. Tes phrases sont justes, mais elles sonnent comme un manuel. Il manque les petits mots que tout le monde glisse sans y penser.',
 comparaison:[
  ['Nrou7ou','نروحو','Nous y allons'],
  ['Aya, nrou7ou','أيّا، نروحو','Allez, on y va'],
  ['Chwiya','شويّة','Un peu'],
  ['Chwiya bark','شويّة برك','Un peu, c’est tout']],
 repere:'Ces mots ne changent pas l’information : ils disent ton attitude. Aya entraîne, bark limite, yakhi cherche l’accord, balek laisse un doute. Places-en un seul par phrase, au bon endroit, et tu sonnes déjà mieux.',
 etapes:[
  ['Entraîner, chercher l’accord','Aya ou heyya se placent au début. Yakhi, au début ou à la fin, attend un « oui ». Aya et yakhi restent à confirmer à Mosta ; heyya y est relevé. À la fin, une locutrice de la ville dit « yak ? » : rak 3ayyan, yak ? Pour s’étonner, au début, garde yakhi.',[
   ['Heyya, el-kar rah djay!','هيّا، الكار راه جاي!','Allez, le bus arrive !'],['Rak 3ayyan, yakhi?','راك عيّان، ياخي؟','Tu es fatigué, non ? (à un homme)']]],
  ['Limiter, douter, nuancer','Ghir devant le mot, bark après : deux façons de dire « seulement ». Balek, peut-être, vient d’un dialogue écrit à Mostaganem. Khatrat, parfois.',[
   ['Ghir chwiya','غير شويّة','Seulement un peu'],['Balek ma ydjich','بالك ما يجيش','Peut-être qu’il ne viendra pas'],['Khatrat nekhdem f ed-dar','خطرات نخدم في الدار','Parfois, je travaille à la maison']]],
  ['Répondre et se quitter','Kima t7ebb, comme tu veux. Bla mziya, de rien. B sa7tek, à ta santé, à celui qui mange. Pour partir, la méthode de Mostaganem donne « ebqa 3la khir ».',[
   ['Kima t7ebbi, khalti','كيما تحبّي، خالتي','Comme tu veux, ma tante'],['B sa7tek!','بصحّتك!','À ta santé ! Bon appétit !'],['Ebqa 3la khir','ابقى على خير','Au revoir, porte-toi bien (à un homme)']]]],
 dialogue:{t:'À table chez ta tante',avant:'Barre mentalement les petits mots, puis remets-les : que change chacun à l’ambiance ?',l:[
  ['Ta tante','Latay wella qahwa?','لاتاي ولّا قهوة؟','Du thé ou un café ?'],
  ['Toi','Kima t7ebbi, khalti. Chwiya bark.','كيما تحبّي، خالتي. شويّة برك.','Comme tu veux, ma tante. Juste un peu.'],
  ['Ta tante','Yakhi ma klit walou!','ياخي ما كليت والو!','Mais tu n’as rien mangé !'],
  ['Toi','Klit bezzaf! El-7out kan bnin.','كليت بزّاف! الحوت كان بنين.','J’ai beaucoup mangé ! Le poisson était bon.'],
  ['Ta tante','B sa7tek, wlidi. Zid chwiya!','بصحّتك، وليدي. زيد شويّة!','À ta santé, mon petit. Reprends-en un peu !'],
  ['Toi','Sa77iti khalti, saye.','صحّيتي خالتي، صايي.','Merci ma tante, ça ira.']]},
 essais:[
  ['Tes cousins traînent et le bus est au coin de la rue. Lance : « allez, on y va, le bus arrive ! »',ou(croise(['aya nrou7ou','heyya nrou7ou','yallah nrou7ou'],['el-kar rah djay','rah djay el-kar','el-kar djay'],[''])),'أيّا نروحو الكار راه جاي',
   'Aya ou heyya entraîne le groupe, nrou7ou est à « nous », et rah djay montre le bus en route.',[
    ['aya rou7ou el-kar rah djay','Rou7ou : tu les envoies sans toi. On y va : nrou7ou.'],['aya nrou7ou el-kar khrej','Khrej : il est parti ! Il arrive : rah djay.'],['aya nrou7 el-kar rah djay','Nrou7 : toi tout seul. Nous : nrou7ou.'],['aya nrou7ou et-tran rah djay','Et-tran, c’est le train. Le bus : el-kar.']]],
  ['On attend ton oncle depuis une heure. Laisse un doute : « peut-être qu’il ne viendra pas ».',ou('balek ma ydjich','balek ma ghadich ydji','balek houwa ma ydjich','waqila ma ydjich'),'بالك ما يجيش',
   'Balek en tête de phrase, puis la phrase normale, ici niée. L’étude de Mostaganem relève aussi waqila.',[
    ['ma ydjich','Tu en es sûr. Pour laisser un doute : balek.'],['balek ydji','Tu dis qu’il viendra peut-être. Il manque ma … ch.'],['balek ma djach','Ma djach : il n’est pas venu. Il ne viendra pas : ma ydjich.'],['balek ma tdjich','Tdji : elle ou toi. Lui : ydji.']]],
  ['Le serveur te récite toute la carte. Coupe court : « je veux boire un café, c’est tout ».',ou(croise(['bghit nechrob qahwa','nebghi nechrob qahwa','baghi nechrob qahwa','rani baghi nechrob qahwa'],['bark'],['']),'bghit ghir nechrob qahwa','bghit nechrob ghir qahwa'),'بغيت نشرب قهوة برك',
   'Bark se place à la fin et ferme la liste. Avec ghir, c’est l’inverse : il vient avant.',[
    ['bghit nechrob qahwa','C’est juste, mais tu laisses la porte ouverte. C’est tout : bark.'],['bark bghit nechrob qahwa','Bark se met à la fin. Au début, il voudrait plutôt dire « ça suffit ».'],['bghit nechrob latay bark','Latay : du thé. Un café : qahwa.'],['bghit yechrob qahwa bark','Yechrob : qu’il boive, lui. Toi : nechrob.']]],
  ['Réutilise le présent et bessa7. Dis « parfois, je travaille à la maison, mais aujourd’hui je suis au marché ».',ou(croise(['khatrat nekhdem f ed-dar','nekhdem f ed-dar khatrat'],['el-youm rani f es-souk','rani f es-souk el-youm'],['bessa7'])),'خطرات نخدم في الدار بصّح اليوم راني في السوق',
   'Khatrat donne une habitude, donc le présent. Aujourd’hui, un lieu : rani.',[
    ['dayman nekhdem f ed-dar bessa7 el-youm rani f es-souk','Dayman : toujours. Parfois : khatrat.'],['khatrat khdemt f ed-dar bessa7 el-youm rani f es-souk','Khdemt est au passé. Une habitude : nekhdem.'],['khatrat nekhdem f ed-dar bessa7 el-youm kount f es-souk','Kount : j’étais. Je suis : rani.'],['khatrat nekhdem f ed-dar w ghedwa rani f es-souk','Ghedwa : demain. Mais aujourd’hui : bessa7 el-youm.']]],
  ['Ta tante te demande : « Latay wella qahwa? » Réponds « comme tu veux », puis « juste un peu ».',ou(croise(['kima t7ebbi','kima t7ebbi khalti','kima tebghi','kima bghiti'],['chwiya bark','ghir chwiya','bessa7 chwiya bark','bessa7 ghir chwiya'],[''])),'كيما تحبّي شويّة برك',
   'Elle te laisse choisir ; tu lui rends le choix. À une femme : t7ebbi. Puis chwiya bark, ou ghir chwiya.',[
    ['kima t7ebb chwiya bark','T7ebb s’adresse à un homme. À ta tante : t7ebbi.'],['kima n7ebb chwiya bark','N7ebb : comme je veux ! Comme tu veux : t7ebbi.'],['kima t7ebbi bezzaf','Bezzaf : beaucoup. Juste un peu : chwiya bark.'],['ma n7ebbch latay chwiya bark','Tu refuses le thé. Comme tu veux : kima t7ebbi.']]]],
 surete:[['heyya, allez','M',MOSCOSO+'§ 2.3.8'],['balek, peut-être','M',MOSCOSO+'annexe, p. 19'],['waqila, peut-être','M',MOSCOSO+'§ 2.3.5'],['ghir, seulement','M',MOSCOSO+'annexe, p. 21'],['b sa77etkoum, à votre santé','M',MOSCOSO+'annexe, p. 23'],['ebqa 3la khir','M',MOSCOSO+'annexe, p. 20 et 23'],['bark, seulement','R','l’étude donne « bark » au sens de « ça suffit », § 2.3.5'],['aya, yakhi','R',ABSENT],['yak, à la fin','R','attesté par une locutrice, à confirmer'],['khatrat, parfois','R',ABSENT],['kima t7ebb','R','kima est relevé ; l’expression entière reste à confirmer'],['bla mziya, de rien','R',ABSENT],['b sa7tek, à une personne','C','sur le modèle de b sa77etkoum']],
 demander:[['Quels petits mots dis-tu sans arrêt ? (Écouter cinq minutes et les noter, sans rien proposer.)','aya, yakhi, bark, heyya',1],['On te ressert à table et tu n’as plus faim. Que dis-tu ?','saye ; sa77iti',1],['Quelqu’un te remercie. Que réponds-tu ?','bla mziya'],['Tu quittes quelqu’un le soir. Que dis-tu ?','ebqa 3la khir ; tesbe7 3la khir']]},

'v-algerie':{
 situation:'Première semaine au pays. Entre la mairie, la file d’attente, l’eau coupée et les visites de l’Aïd, chaque journée demande de la patience et quelques phrases bien choisies.',
 comparaison:[
  ['El-ma meqtou3','الما مقطوع','L’eau est coupée'],
  ['El-ma kan meqtou3 el-bare7','الما كان مقطوع البارح','L’eau était coupée hier'],
  ['Lazem nrou7 lel-baladiya','لازم نروح للبلديّة','Je dois aller à la mairie'],
  ['Ro7t lel-baladiya es-sba7','رحت للبلديّة الصباح','Je suis allé à la mairie ce matin']],
 repere:'Ce dernier cours ne t’apprend pas de règle nouvelle. Il te fait passer d’un temps à l’autre dans de vraies démarches : ce qu’il faut faire, ce que tu as fait, ce qui se passera si la file est trop longue.',
 etapes:[
  ['Les démarches','Lazem pour l’obligation, bach pour le but, li et lek pour savoir qui apporte quoi à qui. Prépare ta phrase avant d’arriver au guichet.',[
   ['Lazem njib el-wraq','لازم نجيب الوراق','Je dois apporter les papiers'],['Es-saf twil','الصفّ طويل','La file est longue'],['Ch7al lazem nestenna?','شحال لازم نستنّى؟','Combien de temps dois-je attendre ?']]],
  ['Le quartier et la maison','El-7ouma, le quartier, est relevé à Mostaganem. Pour ce qui est coupé, fermé ou ouvert, reprends les participes : meqtou3, mghellqa, me7loula.',[
   ['Wlad el-7ouma ya3erfou bouya','ولاد الحومة يعرفو بويا','Les gens du quartier connaissent mon père'],['El-ma meqtou3 men es-sba7','الما مقطوع من الصباح','L’eau est coupée depuis ce matin'],['El-banka mghellqa','البانكة مغلّقة','La banque est fermée']]],
  ['Les jours qui comptent','À l’Aïd, on se souhaite sa7a 3idek et on se rend visite. Pour raconter ce que l’on fait chaque année, le présent suffit.',[
   ['Sa7a 3idek!','صحّة عيدك!','Bonne fête de l’Aïd !'],['Nhar el-3id nzourou 7anna','نهار العيد نزورو حنّا','Le jour de l’Aïd, nous rendons visite à ma grand-mère'],['Koul sif nrou7ou lel-blad','كلّ صيف نروحو للبلاد','Chaque été, nous allons au pays']]]],
 dialogue:{t:'Au guichet',avant:'Suis la démarche : ce qu’il faut apporter, combien de temps attendre, et la solution proposée à la fin.',l:[
  ['Toi','Sba7 el-khir. Bghit ndir el-passeport.','صباح الخير. بغيت ندير الباسبور.','Bonjour. Je voudrais faire le passeport.'],
  ['L’agent','Lazem tjib el-wraq w testenna f es-saf.','لازم تجيب الوراق و تستنّى في الصفّ.','Il faut apporter les papiers et attendre dans la file.'],
  ['Toi','Jebthoum. Ch7al lazem nestenna?','جبتهم. شحال لازم نستنّى؟','Je les ai apportés. Combien de temps dois-je attendre ?'],
  ['L’agent','Sa3tin, balek kther.','ساعتين، بالك كتر.','Deux heures, peut-être plus.'],
  ['Toi','Rani djay men Fransa, ma 3andich bezzaf el-waqt.','راني جاي من فرانسا، ما عنديش بزّاف الوقت.','Je viens de France, je n’ai pas beaucoup de temps.'],
  ['L’agent','Arwa7 ghedwa es-sba7 bekri, khir lek.','أرواح غدوة الصباح بكري، خير لك.','Viens demain matin tôt, c’est mieux pour toi.']]},
 essais:[
  ['Un voisin te demande pourquoi tu portes des bouteilles. Explique : « l’eau est coupée depuis ce matin ».',ou('el-ma meqtou3 men es-sba7','el-ma rah meqtou3 men es-sba7','men es-sba7 el-ma meqtou3','men es-sba7 w el-ma meqtou3','rah meqtou3 el-ma men es-sba7'),'الما مقطوع من الصباح',
   'Meqtou3 montre un état qui dure ; men es-sba7 dit depuis quand. El-ma est masculin.',[
    ['el-ma meqtou3 es-sba7','Il manque men, « depuis ».'],['el-ma kan meqtou3 es-sba7','Kan : elle l’était, elle est revenue. Elle l’est encore : sans kan, avec men.'],['el-ma meqtou3a men es-sba7','Meqtou3a est au féminin. El-ma est masculin en darija : meqtou3.'],['el-ma meqtou3 men el-bare7|el-ma meqtou3 men yames','El-bare7 : hier. Ce matin : es-sba7.']]],
  ['Réutilise le passé. Raconte ta matinée perdue : « je suis allé à la mairie, mais j’ai oublié les papiers ».',ou(croise(['ro7t lel-baladiya','ana ro7t lel-baladiya','mchit lel-baladiya'],['nsit el-wraq','nsit el-wraq f ed-dar'],['bessa7'])),'رحت للبلديّة بصّح نسيت الوراق',
   'Deux passés à « je », de deux familles : ro7t, avec une voyelle brève, et nsit, en -it.',[
    ['nrou7 lel-baladiya bessa7 nensa el-wraq','C’est le présent : une habitude. Ce matin : ro7t, nsit.'],['ro7t lel-baladiya bach nsit el-wraq','Bach annonce un but ! Mais : bessa7.'],['ra7 lel-baladiya bessa7 nsa el-wraq','Ra7 et nsa parlent de lui. Toi : ro7t, nsit.'],['ro7t lel-baladiya bessa7 ma nsitch el-wraq','Tu dis que tu ne les as pas oubliés.']]],
  ['On te demande comment se passe la fête chez toi. Dis « le jour de l’Aïd, nous rendons visite à ma grand-mère et nous mangeons avec la famille ».',ou(croise(['nhar el-3id nzourou 7anna','f nhar el-3id nzourou 7anna','nhar el-3id 7na nzourou 7anna'],['naklou m3a el-3ayla'],['w','w men ba3d'])),'نهار العيد نزورو حنّا و ناكلو مع العايلة',
   'Une habitude de chaque année : deux présents à « nous », nzourou et naklou.',[
    ['nhar el-3id nzour 7anna w nakoul m3a el-3ayla','Nzour et nakoul : toi seul. Nous : nzourou, naklou.'],['nhar el-3id nzourou 7anna w klina m3a el-3ayla','Klina est au passé. Une habitude : naklou.'],['nhar el-3id nzourou khalti w naklou m3a el-3ayla','Khalti, c’est ta tante. Ta grand-mère : 7anna.'],['nhar el-3id yzourou 7anna w yaklou m3a el-3ayla','Yzourou, yaklou : ce sont eux. Nous : nzourou, naklou.']]],
  ['Réutilise la condition. Devant une foule au guichet, décide : « si la file est longue, je reviens demain ».',ou(croise(['ila es-saf twil','ila kan es-saf twil','ila rah es-saf twil','ila es-saf rah twil','ila la chaîne twila','ila la chaîne twil'],['nerje3 ghedwa','ghadi nerje3 ghedwa','ndji ghedwa','ghedwa nerje3'],[''])),'إيلا الصفّ طويل نرجع غدوة',
   'C’est possible, tu vas bientôt le savoir : ila. Puis nerje3, je reviens.',[
    ['loukan es-saf twil nerje3 ghedwa','Loukan imagine le contraire de la réalité. C’est possible : ila.'],['ila es-saf twil rje3t el-bare7','Rje3t : je suis revenu, hier. Demain : nerje3 ghedwa.'],['ila es-saf twil terje3 ghedwa','Terje3 : tu reviens (ou elle revient). Je reviens : nerje3.'],['ila es-saf ma rahch twil nerje3 ghedwa','Tu dis l’inverse : si elle n’est pas longue.']]],
  ['L’agent te dit : « Lazem tjib el-wraq. » Réponds que tu les as apportés et qu’ils sont dans le sac.',ou(croise(['jebthoum','rani jebthoum','ana jebthoum'],['rahoum f es-sak','houma f es-sak'],['','w'])),'جبتهم راهم في الصاك',
   'Il demande les papiers, un pluriel : -houm, puis rahoum. Jebt : tu l’as déjà fait.',[
    ['jebtah rah f es-sak','-ah et rah reprennent une seule chose. Les papiers : -houm, rahoum.'],['njibhoum rahoum f es-sak','Njib est au présent. C’est déjà fait : jebt.'],['ma jebthoumch rahoum f ed-dar','Tu dis que tu ne les as pas apportés.'],['jabhoum rahoum f es-sak','Jab : c’est lui qui les a apportés. Toi : jebt.']]]],
 surete:[['el-7ouma, le quartier','M',MOSCOSO+'§ 2.1.1.2'],['el-blad, la ville, le pays','M',MOSCOSO+'annexe, p. 21'],['sa3tin, deux heures','M',MOSCOSO+'§ 2.3.1.3'],['balek, peut-être','M',MOSCOSO+'annexe, p. 19'],['rani djay','M',MOSCOSO+'§ 2.4.3'],['jebthoum','C','jebt et -houm'],['ya3erfou, ils connaissent','M',MOSCOSO+'annexe, p. 20'],['meqtou3, mghellqa','R','modèle des participes relevé ; ces mots-ci sont absents'],['es-saf, la file','R','l’étude relève « la kola », emprunt ; une locutrice dit « la chaîne », accord de l’adjectif à confirmer'],['el-baladiya, el-wraq, el-passeport','R',ABSENT],['nzourou, rendre visite','R',ABSENT],['sa7a 3idek','R',ABSENT]],
 demander:[['Tu vas à la mairie pour un papier. Raconte ce que tu fais, du début à la fin.','lazem njib el-wraq ; nestenna f es-saf',1],['Que dites-vous et que faites-vous chez toi le jour de l’Aïd ?','sa7a 3idek ; nzourou…',1],['Il n’y a plus d’eau à la maison. Préviens un voisin.','el-ma meqtou3']]}
};

// Mots nouveaux ou variantes que le reste du cours n'enseigne pas : acceptés ici, avec leur niveau
const MOTS=[['sobtah, sobtha','je l’ai trouvé(e)','M',MOSCOSO+'§ 2.3.2.1 et annexe, p. 21'],['qare3','attendre','M',MOSCOSO+'annexe, p. 23'],['qare3tek, qare3ni','je t’ai attendu, attends-moi','C','qare3 et les pronoms du cours ; qare3ni attesté par une locutrice'],['mour, mouraya','derrière, derrière moi','M',MOSCOSO+'§ 2.3.3'],['7dak','à côté de toi','M',MOSCOSO+'annexe, p. 23'],['7daya','à côté de moi','C','même modèle que 7dak'],['martah','sa femme (à lui)','R','l’étude de Mostaganem relève « mertou », avec -ou, § 2.4.1'],['mertou','sa femme (à lui)','M',MOSCOSO+'§ 2.4.1 ; attesté aussi par une locutrice'],['heyya','allez','M',MOSCOSO+'§ 2.3.8'],['balek','peut-être','M',MOSCOSO+'annexe, p. 19'],['waqila','peut-être','M',MOSCOSO+'§ 2.3.5'],['akther','davantage','M',MOSCOSO+'§ 2.3.5'],['ndonn','je pense','M',MOSCOSO+'annexe, p. 21'],['telt, reb3','trois, quatre, devant un nom','M',MOSCOSO+'§ 2.3.1.4'],['ga3ed, ga3da, ga3din','assis, installé','M',MOSCOSO+'annexe, p. 23'],['fiha','dedans, pour un féminin','M',MOSCOSO+'annexe, p. 21'],['yeskon','il habite','R','variante de saken, '+ABSENT],['me7loul, me7loula','ouvert, ouverte','M',MOSCOSO+'§ 2.4.3, au féminin'],['metzewwedj','marié','M',MOSCOSO+'annexe, p. 21'],['ebqa 3la khir','au revoir','M',MOSCOSO+'annexe, p. 20'],['b sa7tek','à ta santé','C','sur le modèle de b sa77etkoum, annexe, p. 23'],['gatt','elle a dit, devant li','M',MOSCOSO+'§ 2.1.2.6'],['ghalia','chère','C','féminin de ghali, relevé'],['min','quand','M',MOSCOSO+'§ 2.3.4'],['akber','plus âgé','R',ABSENT],['yallah','allez','R',ABSENT]];

// ---- Le dialogue devient la quatrième étape. Le nom de la personne reste hors du texte arabe : les voix sont retrouvées par ce texte
const fin=t=>t.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'),ligne=([d,a,f])=>[d,a,fin(f)];
for(const g of Object.values(GUIDES)){const d=g.dialogue;g.situation=fin(g.situation);g.repere=fin(g.repere);g.comparaison=g.comparaison.map(ligne);
 g.etapes=[...g.etapes.map(([t,x,ex])=>[fin(t),fin(x),ex.map(ligne)]),[fin('Une conversation : '+d.t.replace(/^« | »$/g,'')),fin(d.avant),d.l.map(([q,z,a,f])=>[q+'\u00a0: '+z,a,fin(f)])]];
 g.essais=g.essais.map(([cue,ok,a,regle,err])=>[fin(cue),ok,a,fin(regle),err.map(([l,x])=>[l,fin(x)])])}

// Dans le navigateur, les onze cours rejoignent ceux des étapes 1 à 4
if(typeof METHODE!='undefined'&&METHODE.GUIDES)Object.assign(METHODE.GUIDES,GUIDES);
return{GUIDES,MOTS}})();
if(typeof module!='undefined')module.exports=WahGuidesRelier;
