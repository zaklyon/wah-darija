// Étape 3, « Raconter hier » : neuf cours guidés sur le passé, l'imparfait et le récit (testé dans tests/guides-passe.test.mjs).
//
// Même format que METHODE.GUIDES : situation, comparaison, repere, essais. L'écran et E.guide() les lisent sans changement.
// En plus, sans effet si l'écran ne les affiche pas :
//   etapes    = [[titre, explication, exemples [darija, arabe, français]]] : le cours, pas à pas. Affiché par deroule()
//   surete    = [[forme, niveau, source ou raison]] : M relevé à Mostaganem, O relevé à Oran, F entendu en famille, C conjugué avec la règle, R rédigé pour le cours
//   demander  = [[question à poser à un locuteur, sans donner la réponse, ce que dit le cours, 1 si elle est prioritaire]]
// Les formes conjuguées viennent toutes de langue.js : ici, on ne conjugue rien à la main.
// Rien n'est noté ni enregistré : ces essais passent par le même formulaire que ceux des étapes 1 et 2.
const WahGuidesPasse=(()=>{
const N=typeof module!='undefined'&&typeof require!='undefined',Lg=N?require('./langue.js'):WahLangue,E=N?require('./exercices.js'):WahExercices;
const MOSCOSO='Moscoso García 2021, Mostaganem, ',GUERRERO='Guerrero 2015, Oran, ',CORVAM='CORVAM, corpus oral d’Oran';

// ---- Des phrases du moteur vers un essai
// « Hier » : le cours dit el-bare7 (relevé à Oran). Yames est relevé à Mostaganem ; variante latine des formes générées avec el-bare7.
const hier=l=>[...new Set(l.flatMap(x=>/el-bare7/.test(x)?[x,x.replace('el-bare7','yames')]:[x]))];
const dz=o=>Lg.phrase(o).dz,ar=o=>Lg.phrase(o).ar;
// Une confusion fréquente = une autre personne ou un autre temps du même verbe. Le moteur la nomme déjà.
const confusions=o=>E.voisinage(o).map(v=>[hier(v.dz).join('|'),v.dit]);
// o = la phrase pour le moteur ; x = {plus : autres réponses justes, err : confusions propres à cette phrase, ar}
const seul=(cue,o,regle,x={})=>{const ok=hier([...(x.debut||[]),...dz(o),...(x.plus||[])]),pris=new Set(ok);
 return[cue,ok.join('|'),x.ar||ar(o),regle,[...(x.err||[]),...confusions(o).map(([l,d])=>[l.split('|').filter(f=>!pris.has(f)).join('|'),d]).filter(([l])=>l)]]};
// Deux faits à la suite. L = [phrases du moteur ou listes de formes], lien = petits mots acceptés entre elles
const croise=(A,B,liens)=>A.flatMap(a=>B.flatMap(b=>liens.map(l=>[a,l,b].filter(Boolean).join(' '))));

const GUIDES={
'pa-reg':{
 situation:'Le soir, ta grand-mère t’appelle et veut savoir ce que tu as fait hier. Tu lui racontes le travail, le café avec les autres, la sortie de ta mère et de ta sœur.',
 comparaison:[
  ['Koul nhar nekhdem f es-souk','كلّ نهار نخدم في السوق','Chaque jour, je travaille au marché'],
  ['El-bare7 khdemt f es-souk','البارح خدمت في السوق','Hier, j’ai travaillé au marché'],
  ['Koul nhar yecchorbou latay','كلّ نهار يشربو لاتاي','Chaque jour, ils boivent du thé'],
  ['El-bare7 cherbou latay','البارح شربو لاتاي','Hier, ils ont bu du thé']],
 repere:'Au présent, la personne s’entend d’abord au début : nekhdem, tekhdem, yekhdem. Au passé, le début ne bouge plus et la personne passe à la fin : khdemt, khdemti, khdem. Il n’y a ni « avoir » ni « être » à ajouter.',
 etapes:[
  ['Pars de « il »','« Il a travaillé » est la forme la plus courte : khdem, sans rien au début ni à la fin. C’est ton point de départ. Pour « je », ajoute -t ; pour « nous », ajoute -na.',[
   ['Khouya khdem','خويا خدم','Mon frère a travaillé'],['Khdemt f ed-dar','خدمت في الدار','J’ai travaillé à la maison'],['Khdemna f ed-dar','خدمنا في الدار','Nous avons travaillé à la maison']]],
  ['À un homme ou à une femme','À un homme, « tu » finit en -t, comme « je » : c’est la situation qui tranche. À une femme, la fin est -ti. À plusieurs, -tou.',[
   ['Rgedt mli7?','رڨدت مليح؟','Tu as bien dormi ? (à un homme)'],['Rgedti mli7?','رڨدتي مليح؟','Tu as bien dormi ? (à une femme)'],['Rgedtou mli7?','رڨدتو مليح؟','Vous avez bien dormi ?']]],
  ['Elle et eux : la voyelle change de place','-et et -ou commencent par une voyelle. Celle du verbe recule alors d’un cran : khrej, mais kherjet et kherjou ; chreb, mais cherbet et cherbou. Attention : la première consonne ne double pas au passé. Yecchorbou, ils boivent ; cherbou, ils ont bu.',[
   ['Khrej bekri','خرج بكري','Il est sorti tôt'],['Kherjet bekri','خرجت بكري','Elle est sortie tôt'],['Kherjou bekri','خرجو بكري','Ils sont sortis tôt']]]],
 essais:[
  seul('Chaque jour tu dis « nekhdem f es-souk ». Raconte la même chose pour hier : « hier, j’ai travaillé au marché ».',{v:'khdem',t:'past',p:0,c:2,q:0},
   'Le n- du présent disparaît, et -t arrive à la fin : nekhdem, khdemt. El-bare7 situe la phrase hier ; à Mosta, une étude relève aussi yames.'),
  seul('Le matin, demande à ta tante si elle a dormi tôt : « tu as dormi tôt ? »',{v:'rged',t:'past',p:2,c:1},
   'À une femme, le passé finit en -ti : rgedti. À un homme, ce serait rgedt.'),
  seul('Ta grand-mère demande où est passée ta mère hier. Dis « ma mère est sortie avec ma sœur ».',{v:'khrej',t:'past',s:2,c:2},
   'Yemma, c’est « elle » : la fin est -et, et la voyelle recule, khrej devient kherjet. Avec un -t tout seul, khrejt, tu parlerais de toi.'),
  ['Raconte deux choses à la suite : « ils ont bu un café et ils sont sortis ».',croise(['cherbou qahwa','cherbou el-qahwa','houma cherbou qahwa'],['kherjou','houma kherjou'],['w','w men ba3d','men ba3d']).join('|'),'شربو قهوة و خرجو',
   'Les deux verbes portent -ou : cherbou, kherjou. Au passé, on ne garde ni le y- ni la consonne double du présent.',[
    ['chreb qahwa w khrej','Chreb et khrej parlent d’une seule personne, lui. Pour eux, il faut -ou.'],['chrebna qahwa w khrejna','Avec -na, tu te comptes dans le groupe : nous. Ici, ce sont eux.'],['yecchorbou qahwa w yekkhorjou|yechorbou qahwa w yekhorjou','C’est le présent : ils boivent et ils sortent.'],['cherbou qahwa w khrej','Le deuxième verbe est resté à « il ». Eux deux fois : cherbou, kherjou.']]]],
 surete:[['rgedti, tu as dormi (à une femme)','M',MOSCOSO+'§ 2.1.2'],['la fin -t à un homme, -ti à une femme','M',MOSCOSO+'§ 2.2.1'],['ftar, fetret, fetrou : la voyelle qui recule','O',GUERRERO+'§ 4.4.1'],['el-bare7, hier','F','entendu dans une famille de Mosta, décembre 2026 ; relevé aussi à Oran, Guerrero 2015, § 5.6'],['yames, hier','M',MOSCOSO+'§ 2.3.5'],['kherjet, cherbou','C','même règle que fetret et fetrou'],['rgedt mli7, « tu as bien dormi »','R','tournure du cours']],
 demander:[['Comment dis-tu « hier » ? Est-ce que tes parents ou tes grands-parents disaient un autre mot ?','el-bare7 ; yames accepté'],['Le matin, que dis-tu à quelqu’un pour savoir s’il a bien dormi ?','rgedt mli7? / rgedti mli7?']]},

'pa-creux':{
 situation:'Tu reviens d’une journée en ville. On te demande où tu es allé, qui tu as vu et ce qu’on t’a dit.',
 comparaison:[
  ['Nrou7 lel-b7ar','نروح للبحر','Je vais à la mer'],
  ['Ro7t lel-b7ar','رحت للبحر','Je suis allé à la mer'],
  ['Yrou7 lel-b7ar','يروح للبحر','Il va à la mer'],
  ['Ra7 lel-b7ar','راح للبحر','Il est allé à la mer']],
 repere:'Écoute le milieu du verbe. Au présent, il est long et ne bouge pas : nrou7, yrou7. Au passé, il est long pour il, elle et eux (ra7, ra7et, ra7ou), et bref pour moi, toi, nous et vous (ro7t, ro7ti, ro7na, ro7tou).',
 etapes:[
  ['Il, elle, eux : un long « a »','Les verbes creux de cette leçon ont un long « a » au passé pour il : ra7, chaf, gal, dar, jab. Elle ajoute -et, eux ajoutent -ou.',[
   ['Chaf el-b7ar','شاف البحر','Il a vu la mer'],['Chafet el-b7ar','شافت البحر','Elle a vu la mer'],['Chafou el-b7ar','شافو البحر','Ils ont vu la mer']]],
  ['Devant -t et -na : une voyelle brève','Moi, toi, nous, vous : la voyelle se raccourcit. Son timbre s’apprend avec le verbe. Un « e » bref dans cheft, dert, jebt ; un « o » bref dans ro7t et golt.',[
   ['Cheft bouya','شفت بويا','J’ai vu mon père'],['Golt el-7eqq','ڨلت الحقّ','J’ai dit la vérité'],['Dert latay','درت لاتاي','J’ai fait du thé']]],
  ['Ce que tu entendras vraiment','Quand on parle vite, deux sons voisins se fondent. À Mostaganem, une étude relève « chetti » pour chefti, tu as vu, et « gatt li » pour galet li, elle m’a dit. Reconnais-les à l’oreille ; tu peux écrire les deux.',[
   ['Chefti khouya?','شفتي خويا؟','Tu as vu mon frère ? (à une femme)'],['Galet li la','ڨالت لي لا','Elle m’a dit non']]]],
 essais:[
  seul('Tu dis souvent « nrou7 lel-souk ». Raconte hier : « hier, je suis allé au marché ».',{v:'ra7',t:'past',p:0,c:1,q:0},
   'Nrou7 a un long « ou ». Au passé, avec -t, il devient bref : ro7t. Mchit lel-souk se dit aussi dans le cours.',{plus:['el-bare7 mchit lel-souk','mchit lel-souk el-bare7']}),
  seul('Tu cherches ton père. Demande à ta tante : « tu as vu mon père ? »',{v:'chaf',t:'past',p:2,c:1},
   'Voyelle brève devant -ti : chefti. En parlant vite, on entend chetti.',{plus:['chetti bouya','nti chetti bouya']}),
  ['On te demande ce que ta sœur t’a dit. Réponds : « elle m’a dit la vérité ».','galet li el-7eqq|gatt li el-7eqq|hiya galet li el-7eqq|galetli el-7eqq|khti galet li el-7eqq','ڨالت لي الحقّ',
   'Elle : long « a » et -et, galet. Li veut dire « à moi ».',[
    ['gal li el-7eqq','Gal, c’est lui. Pour elle, ajoute -et : galet.'],['galou li el-7eqq','Galou : plusieurs personnes. Ici, une seule femme.'],['tgoul li el-7eqq','Tgoul est au présent : elle me dit.'],['galet lek el-7eqq','Lek veut dire « à toi ». À moi : li.'],['golt li el-7eqq','Golt : c’est toi, un homme, qui m’as dit. Pour elle : galet.']]],
  ['Raconte ta sortie : « nous sommes allés à la mer et nous avons vu mes amis ».',croise(['ro7na lel-b7ar','7na ro7na lel-b7ar','mchina lel-b7ar'],['chefna s7abi'],['w','w men ba3d','men ba3d']).join('|'),'رحنا للبحر و شفنا صحابي',
   'Les deux verbes sont à « nous » : voyelle brève et -na, ro7na et chefna.',[
    ['ra7ou lel-b7ar w chafou s7abi','Ra7ou et chafou : ce sont eux. Pour nous : ro7na, chefna.'],['nrou7ou lel-b7ar w nchoufou s7abi','C’est le présent : nous allons et nous voyons.'],['ro7t lel-b7ar w cheft s7abi','Tu parles seulement de toi. Pour nous : -na.'],['ro7na lel-b7ar w nchoufou s7abi','Le premier verbe est au passé, le second est resté au présent. Passé : chefna.']]]],
 surete:[['ro7t, je suis allé ; ro7tou, vous êtes allés','M',MOSCOSO+'§ 2.3.4 et 2.3.7'],['goltou, vous avez dit','M',MOSCOSO+'§ 2.3.5'],['dertou, vous avez fait','M',MOSCOSO+'§ 2.3.7'],['ra7et, elle est partie','M',MOSCOSO+'§ 2.3.4'],['chetti, tu as vu (à une femme)','M',MOSCOSO+'§ 2.1.2.6'],['gatt li, elle m’a dit','M',MOSCOSO+'§ 2.1.2.6'],['gal, ra7, jab','O',CORVAM],['jebt, dert (je)','C','même règle que ro7t'],['mchit pour « je suis allé »','R','absent des études consultées']],
 demander:[['Raconte où tu es allé hier. (Noter le verbe choisi pour « je suis allé ».)','ro7t ; mchit accepté',1],['Comment dis-tu « j’ai dit non » et « elle m’a dit non » ? Dis-le vite, puis lentement.','golt la ; galet li la, ou gatt li la'],['Demande à une femme si elle a vu ton frère.','chefti khouya? ; chetti accepté']]},

'pa-fin':{
 situation:'Après un repas de famille, tu racontes qui a fait les courses, qui a mangé et qui a oublié la clé.',
 comparaison:[
  ['Nechri el-khobz','نشري الخبز','J’achète du pain'],
  ['Chrit el-khobz','شريت الخبز','J’ai acheté du pain'],
  ['Yaklou el-khobz','ياكلو الخبز','Ils mangent du pain'],
  ['Klaw el-khobz','كلاو الخبز','Ils ont mangé du pain']],
 repere:'Quand un verbe finit par une voyelle, moi, toi, nous et vous ont tous un -i- au passé : chrit, chriti, chrina, chritou. Il finit par -a, elle par -at, eux par -aw. Manger et venir, irréguliers au présent, suivent ici la même règle.',
 etapes:[
  ['Moi, toi, nous, vous : un -i- avant la fin','Le verbe finit par une voyelle : on ne peut pas coller -t directement. Un -i- s’installe entre les deux : chr-i-t, ns-i-t, kl-i-t, dj-i-t.',[
   ['Nsit el-mefta7','نسيت المفتاح','J’ai oublié la clé'],['Klina t3am','كلينا طعام','Nous avons mangé un couscous'],['Djitou bekri','جيتو بكري','Vous êtes venus tôt']]],
  ['Il, elle, eux : -a, -at, -aw','Pour eux, la fin est -aw, pas -ou : klaw, ils ont mangé ; djaw, ils sont venus ; chraw, ils ont acheté. Klaw et djaw sont relevés à Mostaganem.',[
   ['Bouya dja','بويا جا','Mon père est venu'],['Khti djat','ختي جات','Ma sœur est venue'],['S7abi djaw','صحابي جاو','Mes amis sont venus']]],
  ['Deux verbes à ne pas chercher trop loin','Au présent, manger et venir ont leurs propres formes : nakoul, ndji. Au passé, plus de surprise : klit comme chrit, dja comme chra. Oublie le na- et le nd- du présent.',[
   ['Nakoul el-7out','ناكل الحوت','Je mange du poisson'],['Klit el-7out','كليت الحوت','J’ai mangé du poisson'],['Ndji f el-kar','نجي في الكار','Je viens en bus'],['Djit f el-kar','جيت في الكار','Je suis venu en bus']]]],
 essais:[
  seul('Au présent, tu dis « nakoul el-7out ». Raconte : « hier, j’ai mangé du poisson ».',{v:'kla',t:'past',p:0,c:1,q:0},
   'Le na- du présent disparaît. Au passé : kl-, puis -it. Klit.'),
  seul('Vous êtes devant la porte fermée. Demande à ta sœur : « tu as oublié la clé ? »',{v:'nsa',t:'past',p:2,c:0},
   'À une femme : -iti, nsiti. À un homme, on dirait nsit.'),
  seul('Ton père demande qui a sonné. Dis « mes amis sont venus à la maison ».',{v:'ja',t:'past',s:6,c:2},
   'S7abi, ce sont « eux » : djaw. La fin est -aw, comme klaw.'),
  ['Raconte le repas : « ma grand-mère a acheté des légumes et nous avons mangé avec la famille ».',croise(['7anna chrat el-khodra','chrat 7anna el-khodra','7anna chrat khodra'],['klina m3a el-3ayla','7na klina m3a el-3ayla'],['w','w men ba3d','men ba3d']).join('|'),'حنّا شرات الخضرة و كلينا مع العايلة',
   'Deux personnes, deux fins : elle, -at (chrat) ; nous, -ina (klina).',[
    ['7anna chra el-khodra w klina m3a el-3ayla','Chra, c’est « il ». 7anna est une femme : chrat.'],['7anna techri el-khodra w naklou m3a el-3ayla','C’est le présent : elle achète, nous mangeons.'],['7anna chrat el-khodra w klaw m3a el-3ayla','Klaw : ce sont eux. Tu étais là aussi : klina.'],['7anna chrat el-khodra w klat m3a el-3ayla','Klat : c’est elle qui a mangé. Nous : klina.']]]],
 surete:[['klaw, ils ont mangé','M',MOSCOSO+'§ 2.2.4'],['djaw, ils sont venus ; djat, elle est venue','M',MOSCOSO+'§ 2.3.4 et 2.3.5, à la forme négative'],['djina, nous sommes venus','M',MOSCOSO+'§ 2.3.9'],['chrit, chriti, chra, chrat, chrina, chritou, chraw','O',GUERRERO+'§ 4.5.1'],['nsit, nsiti, nsa, nsat, nsina, nsitou, nsaw','O',GUERRERO+'§ 4.5.1'],['klit, klina','C','même règle que nsit et nsina']],
 demander:[['« Ils ont mangé », « ils ont acheté du pain », « ils ont oublié » : comment le dis-tu ?','klaw, chraw, nsaw (et pas klou, chrou, nsou)',1]]},

'pa-long':{
 situation:'Vous préparez une fête à la maison. À la fin, chacun dit ce qu’il a fait : cuisiner, ouvrir, appeler, finir.',
 comparaison:[
  ['Nkemmel el-khedma','نكمّل الخدمة','Je finis le travail'],
  ['Kemmelt el-khedma','كمّلت الخدمة','J’ai fini le travail'],
  ['N7ell el-bab','نحلّ الباب','J’ouvre la porte'],
  ['7ellit el-bab','حلّيت الباب','J’ai ouvert la porte']],
 repere:'Kemmel est long, mais il se conjugue comme khdem : -t suffit, kemmelt. 7ell finit par deux « l » : impossible de coller -t, alors on ajoute -i- : 7ellit. Demande-toi donc d’abord comment le verbe finit.',
 etapes:[
  ['Les verbes longs : les fins habituelles','Kemmel, 3ayyet, teyyeb, 7awwes : une consonne double au milieu, une consonne simple à la fin. Les fins sont celles de khdem.',[
   ['Teyyebt qahwa','طيّبت قهوة','J’ai préparé un café'],['Kemmelna el-khedma','كمّلنا الخدمة','Nous avons fini le travail'],['3ayyetti lel-tbib?','عيّطتي للطبيب؟','Tu as appelé le médecin ? (à une femme)']]],
  ['Elle et eux : la dernière voyelle tombe','Kemmel perd son dernier « e » devant -et et -ou : kemmlet, kemmlou. Pareil pour teyyeb, teyybet ; et 3ayyet, 3ayytou.',[
   ['Khti teyybet el-3cha','ختي طيّبت العشا','Ma sœur a préparé le dîner'],['3ayytou lel-tbib','عيّطو للطبيب','Ils ont appelé le médecin']]],
  ['Consonne double à la fin : ajoute -i-','7ell, 7ett, 7ebb : moi, toi, nous et vous prennent -i-, comme chrit. Mais lui reste nu, 7ell, et eux prennent -ou, 7ellou. Ne dis pas 7ellaw : le -aw est réservé aux verbes en voyelle.',[
   ['7ettit el-khobz','حطّيت الخبز','J’ai posé le pain'],['Bouya 7ell el-7anout','بويا حلّ الحانوت','Mon père a ouvert la boutique'],['7ellou el-7anout','حلّو الحانوت','Ils ont ouvert la boutique']]]],
 essais:[
  seul('Au présent, tu dis « n7ell el-bab ». Raconte : « ce matin, j’ai ouvert la porte ».',{v:'7ell',t:'past',p:0,c:0,q:1},
   '7ell finit par une consonne double : on ajoute -i- avant le -t. 7ellit.'),
  seul('On te félicite pour le repas. Précise : « ma sœur a préparé le couscous ».',{v:'teyyeb',t:'past',s:1,c:0},
   'Khti, c’est « elle » : -et, et le dernier « e » du verbe tombe. Teyyeb, teyybet.'),
  seul('Tes cousins arrêtent de travailler. Demande-leur : « vous avez fini le travail ? »',{v:'kemmel',t:'past',p:6,c:0},
   'À plusieurs, le passé finit en -tou : kemmeltou. Le t- au début, tkemmlou, c’est le présent.'),
  ['Raconte l’accident : « les voisins ont appelé le médecin et nous avons ouvert la porte ».',croise(['ej-jiran 3ayytou lel-tbib','3ayytou ej-jiran lel-tbib'],['7ellina el-bab','7na 7ellina el-bab'],['w','w men ba3d','men ba3d']).join('|'),'الجيران عيّطو للطبيب و حلّينا الباب',
   'Eux : 3ayytou, la voyelle tombe devant -ou. Nous : 7ellina, avec un -i- après la consonne double.',[
    ['ej-jiran 3ayyet lel-tbib w 7ellina el-bab','3ayyet parle d’une seule personne. Les voisins : 3ayytou.'],['ej-jiran 3ayytou lel-tbib w 7ellou el-bab','7ellou : ce sont eux. Nous : 7ellina.'],['ej-jiran y3ayytou lel-tbib w n7ellou el-bab','C’est le présent : ils appellent, nous ouvrons.'],['ej-jiran 3ayytou lel-tbib w 7ellit el-bab','7ellit : toi tout seul. Nous : 7ellina.']]]],
 surete:[['roddit, j’ai rendu : le -i- après une consonne double','M',MOSCOSO+'§ 2.2.1'],['7awwes 3la, il a cherché','O',CORVAM],['7ellit, 7ettit, 7ellina','C','même règle que roddit'],['kemmelt, teyybet, 3ayytou','C','règle générale des verbes longs']],
 demander:[['Raconte qui a préparé le repas et qui a ouvert la porte, hier.','teyybet, 7ell / 7ellet'],['« Ils ont ouvert la boutique » : comment le dis-tu ?','7ellou el-7anout']]},

pasencore:{
 situation:'On t’attend pour manger. Au téléphone, tu expliques où chacun en est : qui a fini, qui n’est pas encore venu, ce que tu n’as pas compris.',
 comparaison:[
  ['Ma yaklouch el-7out','ما ياكلوش الحوت','Ils ne mangent pas de poisson'],
  ['Ma klawch el-7out','ما كلاوش الحوت','Ils n’ont pas mangé de poisson'],
  ['Saye, djaw','صايي، جاو','Ça y est, ils sont venus'],
  ['Mazal ma djawch','مازال ما جاوش','Ils ne sont pas encore venus']],
 repere:'Ma … ch ne dit rien du temps : c’est le verbe au milieu qui le dit. Yaklou au présent, klaw au passé. Pour « pas encore », mets mazal devant toute la phrase négative. Pour « ça y est », mets saye devant une phrase affirmative.',
 etapes:[
  ['Nier un fait passé','Prends d’abord la phrase au passé, entière. Ensuite, entoure le verbe : dja, ma djach ; fhemt, ma fhemtch. La fin du verbe reste là, entre les deux.',[
   ['Fhemt es-sou2al','فهمت السؤال','J’ai compris la question'],['Ma fhemtch es-sou2al','ما فهمتش السؤال','Je n’ai pas compris la question'],['Yemma ma regdetch','يمّا ما رڨدتش','Ma mère n’a pas dormi']]],
  ['Pas encore, ou ça y est','Mazal seul veut dire « encore ». Avec une phrase négative, il devient « pas encore ». Dans l’étude de Mostaganem, il s’accorde parfois avec eux : mazalou ma djawch. Les deux sont acceptés.',[
   ['Mazal ma djatch','مازال ما جاتش','Elle n’est pas encore venue'],['Saye, kemmelt','صايي، كمّلت','Ça y est, j’ai fini']]],
  ['Rien, ou pas du tout','Avec walou, « rien », le cours garde ma et enlève le -ch. Pour « pas du tout », l’étude de Mostaganem donne ga3 devant la négation, et là le -ch reste : ga3 ma kmitch.',[
   ['Ma cheft walou','ما شفت والو','Je n’ai rien vu'],['Ana ga3 ma kmitch','أنا ڨاع ما كميتش','Moi, je n’ai pas fumé du tout']]]],
 essais:[
  seul('Le professeur t’interroge. Réponds : « je n’ai pas compris la question ».',{v:'fhem',t:'past',p:0,c:2,neg:true},
   'Le verbe est au passé, fhemt, puis on l’entoure : ma fhemtch. Ma nefhemch voudrait dire « je ne comprends pas ».'),
  ['Tout le monde est là, sauf la sœur de ta mère. Dis « ma tante n’est pas encore venue ».','khalti mazal ma djatch|mazal ma djatch khalti|mazal khalti ma djatch|khalti mazalha ma djatch','خالتي مازال ما جاتش',
   'Mazal d’abord, puis la négation. Elle est venue : djat ; elle n’est pas venue : ma djatch. On travaille ici le modèle ma … ch.',[
    ['khalti mazal ma djat|mazal ma djat khalti','Dans ce cours, on écrit ma djatch avec -ch. La variante sans -ch reste à faire relire.'],['khalti ma djatch','Tu dis « elle n’est pas venue ». Pour « pas encore », ajoute mazal.'],['khalti mazal ma djach','Djach : c’est lui. Elle : djatch.'],['khalti mazal ma tdjich','Tdji est au présent. Elle est venue : djat.'],['3amti mazal ma djatch','3amti est la sœur du père. La sœur de la mère : khalti.'],['khalti saye djat','Tu dis l’inverse : ça y est, elle est venue.']]],
  ['On t’appelle devant l’immeuble de tes amis. Dis « ils ne sont pas encore sortis ».','mazal ma kherjouch|mazalou ma kherjouch|houma mazal ma kherjouch|houma mazalou ma kherjouch','مازال ما خرجوش',
   'Ils sont sortis : kherjou. On l’entoure de ma … ch, et mazal passe devant.',[
    ['mazal ma kherjou','Dans ce cours, on écrit ma kherjouch avec -ch. La variante sans -ch reste à faire relire.'],['ma kherjouch','Tu dis « ils ne sont pas sortis ». Il manque mazal, « encore ».'],['mazal ma khrejch','Khrej : lui tout seul. Eux : kherjou.'],['mazal ma yekkhorjouch|mazal ma yekhorjouch','C’est le présent : ils ne sortent pas encore.'],['mazal ma khrejnach','Khrejna, c’est nous. Eux : kherjou.']]],
  ['On te ressert. Refuse gentiment : « ça y est, j’ai mangé, mais je n’ai rien bu ».','saye klit bessa7 ma chrebt walou|saye ana klit bessa7 ma chrebt walou|saye klit w ma chrebt walou','صايي كليت بصّح ما شربت والو',
   'Saye annonce ce qui est fait : klit. Avec walou, « rien », le verbe garde ma mais perd le -ch.',[
    ['mazal ma klitch bessa7 ma chrebt walou','Mazal ma klitch : tu n’as pas encore mangé. C’est l’inverse.'],['saye klit bessa7 ma nechrob walou','Nechrob est au présent. J’ai bu : chrebt.'],['saye klit bessa7 ma chrebtch walou','Dans le cours, walou remplace le -ch : ma chrebt walou.'],['saye nakoul bessa7 ma chrebt walou','Nakoul est au présent. J’ai mangé : klit.']]]],
 surete:[['ma djatch, avec mazal : elle n’est pas encore venue','M',MOSCOSO+'§ 2.3.4'],['mazalou ma djawch : mazal qui s’accorde','M',MOSCOSO+'§ 2.3.5'],['saye, ça y est','M',MOSCOSO+'§ 2.3.5'],['ga3 ma kmitch, pas du tout','M',MOSCOSO+'§ 2.3.6'],['bessa7, mais','M',MOSCOSO+'§ 2.3.4'],['ma lqach, il n’a pas trouvé','O',CORVAM],['walou dans une phrase niée sans -ch','M',MOSCOSO+'annexe, p. 21, Divers'],['ma cheft walou','C','construit sur la négation avec walou relevée dans l’annexe'],['mazalha ma djatch','R','accord au féminin par analogie, à confirmer'],['mazal ma djat / mazal ma kherjou sans -ch','R','variantes à confirmer, non validées dans ces essais']],
 demander:[['Tes amis doivent arriver et ils sont en retard. Que dis-tu ?','mazal ma djawch, ou mazalou ma djawch',1],['Ta tante et tes amis sont en retard. Dis « ma tante n’est pas encore venue » puis « ils ne sont pas encore sortis ». (Noter si -ch est prononcé.)','khalti mazal ma djatch ; mazal ma kherjouch ; variantes à vérifier'],['Tu as cherché partout. Dis « je n’ai rien trouvé ».','ma lqit walou, sans -ch'],['Dis « je ne suis jamais allé à Oran ». (Le cours n’enseigne pas encore « jamais » : noter la phrase entière.)','aucune forme proposée',1]]},

impf:{
 situation:'Vous regardez de vieilles photos. Tu racontes les étés d’avant : ce que vous faisiez, où étaient les gens, et ce qui est arrivé un jour.',
 comparaison:[
  ['Nel3eb el-baloun','نلعب البالون','Je joue au ballon'],
  ['Kount nel3eb el-baloun','كنت نلعب البالون','Je jouais au ballon'],
  ['El-bare7 ro7t lel-b7ar','البارح رحت للبحر','Hier, je suis allé à la mer (une fois)'],
  ['Bekri kount nrou7 lel-b7ar','بكري كنت نروح للبحر','Avant, j’allais à la mer (d’habitude)']],
 repere:'Une fois, c’est fait : le passé, ro7t. Une habitude ou un décor : kan au passé, puis le verbe au présent, kount nrou7. Les deux mots portent la même personne.',
 etapes:[
  ['Kan tout seul : « était »','Au présent, on dit rani, rah, raha. Au passé, c’est kan qui prend la place : kount, kan, kanet, kounna, kanou. Le reste de la phrase ne change pas.',[
   ['Yemma raha f ed-dar','يمّا راها في الدار','Ma mère est à la maison'],['Yemma kanet f ed-dar','يمّا كانت في الدار','Ma mère était à la maison'],['Win kountou?','وين كنتو؟','Où étiez-vous ?']]],
  ['Kan et un verbe : l’habitude','Garde le verbe au présent et mets kan devant, à la même personne. Neqra, j’étudie ; kount neqra, j’étudiais. Pour nous : kounna et un verbe en n- … -ou.',[
   ['Kount neqra','كنت نقرا','J’étudiais'],['Kounna nrou7ou lel-b7ar','كنّا نروحو للبحر','Nous allions à la mer'],['Kanou yecchorbou latay','كانو يشربو لاتاي','Ils buvaient du thé']]],
  ['Le décor et l’événement','Dans une histoire, les deux se rencontrent. Ce qui durait : kount avec le présent. Ce qui arrive d’un coup : le passé, après ki.',[
   ['Kount neqra ki djat yemma','كنت نقرا كي جات يمّا','J’étudiais quand ma mère est venue'],['Kounna naklou ki 3ayyet khouya','كنّا ناكلو كي عيّط خويا','Nous mangions quand mon frère a appelé']]]],
 essais:[
  seul('Au présent : « nel3eb el-baloun ». Sur la photo, tu as dix ans. Dis « avant, je jouais au ballon ».',{v:'l3eb',t:'impf',p:0,c:0,q:0},
   'Une habitude : kount, puis nel3eb au présent. Bekri situe l’histoire « avant ».',{err:[['bekri kount l3ebt el-baloun|kount l3ebt el-baloun','Kount l3ebt veut dire « j’avais joué ». Dans cette construction de l’habitude, le second verbe reste au présent : nel3eb.']]}),
  seul('Raconte les vacances de ton enfance : « avant, nous allions à la mer ».',{v:'ra7',t:'impf',p:5,c:0,q:0},
   'Nous deux fois : kounna, puis nrou7ou avec n- et -ou.',{err:[['bekri kounna nrou7 lel-b7ar|kounna nrou7 lel-b7ar','Nrou7, c’est « je vais ». Après kounna, il faut nrou7ou.'],['bekri kount nrou7ou lel-b7ar|kount nrou7ou lel-b7ar','Kount, c’est « j’étais ». Pour nous : kounna.']]}),
  ['On cherche ta grand-mère sur la photo. Dis « ma grand-mère était à la maison ».','7anna kanet f ed-dar|kanet 7anna f ed-dar|kanet f ed-dar 7anna','حنّا كانت في الدار',
   'Au passé, kan remplace ra-. Pour elle : kanet.',[
    ['7anna raha f ed-dar','Raha, c’est maintenant : elle est à la maison.'],['7anna kan f ed-dar','Kan, c’est « il était ». Elle : kanet.'],['7anna tkoun f ed-dar','Tkoun n’est pas un passé. Elle était : kanet.'],['7anna kanet f es-souk','Es-souk, c’est le marché. À la maison : f ed-dar.']]],
  ['Raconte cette nuit : « je dormais quand mon père est venu ».',croise(['kount nergoud','kount ragued','kount ragda','ana kount nergoud','ana kount ragued'],['ki dja bouya','ki bouya dja','min dja bouya','mnin dja bouya'],['']).join('|')+'|ki dja bouya kount nergoud|ki dja bouya kount ragued|ki dja bouya kount ragda','كنت نرڨد كي جا بويا',
   'Le décor qui dure : kount nergoud, ou kount ragued (une femme dit ragda). L’événement : dja, au passé, après ki.',[
    ['rgedt ki dja bouya','Rgedt : « j’ai dormi », une action finie. Pour « je dormais », il faut kount.'],['kount nergoud ki ydji bouya','Ydji est au présent. Il est venu : dja.'],['kount nergoud winta dja bouya','Winta sert à poser une question. Dans un récit : ki.'],['rani nergoud ki dja bouya','Rani, c’est maintenant. Au passé : kount.']]]],
 surete:[['kount neqra, je lisais (j’étudiais dans le cours)','M',MOSCOSO+'§ 2.1.2'],['kanet, elle était ; kountou, vous étiez','M',MOSCOSO+'§ 2.3.7'],['ki et min, « quand »','M',MOSCOSO+'§ 2.3.4'],['kounna','M',MOSCOSO+'annexe, p. 21, Questions et Réponses'],['kanou','C','même modèle que kountou et kanet'],['kounna nrou7ou, kanou yecchorbou','C','kan et le présent de l’Ouest'],['bekri au sens de « avant, autrefois »','R','absent des études consultées']],
 demander:[['Raconte ce que tu faisais l’été quand tu étais petit. (Noter le mot employé pour « avant, autrefois ».)','bekri kount… ; bekri kounna…',1],['« Je dormais quand il est venu » : comment le dis-tu ?','kount ragued ki dja, ou kount nergoud ki dja']]},

raconter:{
 situation:'Tu racontes une journée à la mer du début à la fin, sans que les autres perdent le fil.',
 comparaison:[
  ['Winta dja?','وينتا جا؟','Quand est-il venu ? (une question)'],
  ['Ki dja, klina','كي جا، كلينا','Quand il est venu, nous avons mangé (un récit)'],
  ['Koul nhar nechrob qahwa qbel ma nekhrej','كلّ نهار نشرب قهوة قبل ما نخرج','Chaque jour, je bois un café avant de sortir'],
  ['El-bare7 chrebt qahwa qbel ma nekhrej','البارح شربت قهوة قبل ما نخرج','Hier, j’ai bu un café avant de sortir']],
 repere:'Dans le deuxième couple, seul le premier verbe a changé. Après qbel ma, le verbe reste au présent, même quand on raconte hier. Après ki et melli, au contraire, on met le passé quand le fait est passé.',
 etapes:[
  ['Poser les moments','Une histoire se suit grâce à quelques repères, souvent au début de la phrase : es-sba7 (le matin), men ba3d (ensuite), le7chiya (en fin de journée), f el-lekher (à la fin).',[
   ['Es-sba7 ro7na lel-b7ar','الصباح رحنا للبحر','Le matin, nous sommes allés à la mer'],['Men ba3d klina','من بعد كلينا','Ensuite, nous avons mangé'],['Le7chiya rje3na','لحشيّة رجعنا','En fin de journée, nous sommes rentrés']]],
  ['Quand et depuis que','Ki relie deux faits : quand ceci est arrivé, cela aussi. À Mostaganem, l’étude relève « ki wsel 3end el-bab », et aussi min pour « quand ». Melli veut dire « depuis que ».',[
   ['Ki wsel 3end el-bab, 3ayyet','كي وصل عند الباب، عيّط','Quand il est arrivé à la porte, il a appelé'],['Melli dja, rah yergoud','ملّي جا، راه يرڨد','Depuis qu’il est venu, il dort']]],
  ['Avant de','Qbel ma est suivi d’un verbe au présent, à la bonne personne : qbel ma nekhrej, avant que je sorte ; qbel ma nekkhorjou, avant que nous sortions.',[
   ['Klit qbel ma nekhrej','كليت قبل ما نخرج','J’ai mangé avant de sortir'],['Klaw qbel ma yekkhorjou','كلاو قبل ما يخرجو','Ils ont mangé avant de sortir']]]],
 essais:[
  ['Raconte ton arrivée : « quand je suis arrivé à la maison, j’ai mangé ».',[...croise(['ki wsolt lel-dar','ki wselt lel-dar','ki djit lel-dar','ki rje3t lel-dar','min wsolt lel-dar','mnin wsolt lel-dar'],['klit','ana klit'],['']),'klit ki wsolt lel-dar','klit ki wselt lel-dar','klit ki djit lel-dar'].join('|'),'كي وصلت للدار كليت',
   'Dans un récit, « quand » se dit ki. Les deux faits sont passés : wsolt, klit.',[
    ['winta wsolt lel-dar klit','Winta sert à demander quand. Pour raconter : ki.'],['ki newsel lel-dar nakoul','C’est le présent : quand j’arrive, je mange.'],['ki wsolt lel-dar nakoul','Nakoul est resté au présent. J’ai mangé : klit.'],['ki wsel lel-dar kla','Tu parles de lui. Pour toi : wsolt, klit.']]],
  ['Raconte le départ : « nous avons bu un café avant de sortir ».',croise(['chrebna qahwa','7na chrebna qahwa'],['qbel ma nekkhorjou','qbel ma nekkherjou','qbel ma nekhorjou','qbel ma nekherjou'],['']).join('|')+'|qbel ma nekkhorjou chrebna qahwa','شربنا قهوة قبل ما نخرجو',
   'Chrebna au passé, puis qbel ma et le présent à « nous » : nekkhorjou.',[
    ['chrebna qahwa qbel ma khrejna','Après qbel ma, le verbe se met au présent : nekkhorjou.'],['chrebna qahwa qbel ma nekhrej','Nekhrej, c’est « je sors ». Vous étiez plusieurs : nekkhorjou.'],['necchorbou qahwa qbel ma nekkhorjou','Le café est déjà bu : chrebna, au passé.'],['chrebna qahwa men ba3d khrejna','Men ba3d veut dire « ensuite ». Avant de : qbel ma.']]],
  ['Un ami te demande ce que tu fais en ce moment. Dis « depuis que je suis arrivé à Mosta, je n’ai pas travaillé ».',['melli djit l Mosta ma khdemtch','melli wsolt l Mosta ma khdemtch','melli wselt l Mosta ma khdemtch','melli djit f Mosta ma khdemtch','ma khdemtch melli djit l Mosta','ma khdemtch melli wsolt l Mosta','melli djit l Mosta ana ma khdemtch'].join('|'),'ملّي جيت لمستا ما خدمتش',
   'Melli, puis le passé : djit. La suite est niée au passé : ma khdemtch.',[
    ['ki djit l Mosta ma khdemtch','Ki veut dire « quand ». Depuis que : melli.'],['melli djit l Mosta ma nekhdemch','Ma nekhdemch : je ne travaille pas. Je n’ai pas travaillé : ma khdemtch.'],['melli djit l Mosta khdemt','Il manque la négation : ma khdemtch.'],['melli dja l Mosta ma khdemch','Tu parles de lui. Pour toi : djit, khdemt.']]],
  ['Raconte la journée en trois temps : « le matin nous sommes allés à la mer, ensuite nous avons mangé, et à la fin nous sommes rentrés ».',croise(croise(['es-sba7 ro7na lel-b7ar','es-sba7 mchina lel-b7ar','f es-sba7 ro7na lel-b7ar'],['men ba3d klina'],['','w']),['f el-lekher rje3na','f el-lekher rje3na lel-dar'],['w','']).join('|'),'الصباح رحنا للبحر، من بعد كلينا، و في اللخر رجعنا',
   'Trois repères, trois verbes à « nous » : ro7na, klina, rje3na.',[
    ['es-sba7 ra7ou lel-b7ar men ba3d klaw w f el-lekher rej3ou','Ra7ou, klaw, rej3ou : ce sont eux. Tu étais là : ro7na, klina, rje3na.'],['es-sba7 nrou7ou lel-b7ar men ba3d naklou w f el-lekher nerrej3ou','C’est le présent, comme un programme habituel. Hier : ro7na, klina, rje3na.'],['es-sba7 ro7na lel-b7ar men ba3d klina w f el-lekher rej3ou','La fin de l’histoire est passée à « eux ». Nous : rje3na.']]]],
 surete:[['ki wsel 3end el-bab, quand il est arrivé à la porte','M',MOSCOSO+'§ 2.3.4'],['melli, depuis que','M',MOSCOSO+'§ 2.3.4'],['min, quand','M',MOSCOSO+'§ 2.3.4'],['le7chiya, la fin de journée','M',MOSCOSO+'§ 2.1.2.6'],['guddam, avant','M',MOSCOSO+'§ 2.3.5, comme adverbe'],['ki, quand','O',GUERRERO+'§ 5.6'],['qbel ma, men ba3d, f el-lekher','R','absents des études consultées'],['wsolt, je suis arrivé','R','seul wsel (il) est relevé ; wselt accepté']],
 demander:[['Raconte une sortie à la mer, du matin au soir. (Noter tous les petits mots entre les phrases.)','es-sba7, men ba3d, le7chiya, f el-lekher',1],['« J’ai mangé avant de sortir » : comment le dis-tu ?','klit qbel ma nekhrej'],['« Je suis arrivé » : comment le dis-tu ?','wsolt, wselt accepté',1],['« Quand il est venu, j’ai fait du thé » : comment commences-tu la phrase ?','ki dja…']]},

'v-transports':{
 situation:'Tu arrives chez ta tante avec deux heures de retard. Tu lui racontes le trajet : le train raté, le bus en retard, pas de place.',
 comparaison:[
  ['Nerkeb f el-kar','نركب في الكار','Je monte dans le bus'],
  ['Rkebt f el-kar','ركبت في الكار','Je suis monté dans le bus'],
  ['El-kar rah m3ettel','الكار راه معطّل','Le bus est en retard'],
  ['El-kar kan m3ettel','الكار كان معطّل','Le bus était en retard']],
 repere:'Raconter un trajet mélange les deux passés. Ce que tu as fait : rkebt, stennit, wsolt. Comment c’était : kan, avec m3ettel (en retard) ou m3ammer (plein).',
 etapes:[
  ['Monter, attendre, arriver','Trois verbes, trois familles déjà vues : rkeb comme khdem, stenna comme chra, wsel avec une fin en -t. Le moyen de transport suit avec f : f el-kar, f et-taxi, f et-tran.',[
   ['Rkebna f et-taxi','ركبنا في الطاكسي','Nous sommes montés dans le taxi'],['Stennit el-kar','ستنّيت الكار','J’ai attendu le bus'],['Wsolna, 7bess hna','وصلنا، حبس هنا','Nous sommes arrivés, arrête-toi ici']]],
  ['Partir : ra7 ou khrej','Pour quelqu’un, ra7 : il est parti. Pour un train ou un bus qui quitte la gare, le cours dit khrej. El-kar et et-tran sont masculins, et-tiyara est féminin : et-tiyara kherjet.',[
   ['Et-tran khrej','التران خرج','Le train est parti'],['Et-tiyara kherjet','الطيّارة خرجت','L’avion est parti']]],
  ['Expliquer un retard','Dis d’abord comment c’était, avec kan : c’est le décor. Puis dis ce que tu as fait, au passé : c’est la suite de l’histoire.',[
   ['Et-trig kanet m3ammra','الطريڨ كانت معمّرة','La route était pleine'],['El-kar kan m3ettel, rkebt f et-taxi','الكار كان معطّل، ركبت في الطاكسي','Le bus était en retard, je suis monté dans un taxi']]]],
 essais:[
  seul('D’habitude : « nerkeb f el-kar ». Raconte : « hier, je suis monté dans le bus ».',{v:'rkeb',t:'past',p:0,c:0,q:0},
   'Rkeb se conjugue comme khdem : rkebt. Le bus se dit el-kar.'),
  ['Tu arrives trop tard à la gare. Appelle ta tante : « le train est parti ».','et-tran khrej|khrej et-tran|et-tran ra7|ra7 et-tran|saye et-tran khrej','التران خرج',
   'Et-tran est masculin : khrej, la forme de « il », sans rien à la fin.',[
    ['et-tran yekhrej','C’est le présent : le train part, tu peux encore courir.'],['et-tran kherjet','Kherjet, c’est pour un féminin. Et-tran est masculin : khrej.'],['el-kar khrej','El-kar, c’est le bus.'],['et-tran ma khrejch','Tu dis qu’il n’est pas parti.']]],
  ['Explique ton retard : « le bus était en retard ».','el-kar kan m3ettel|kan el-kar m3ettel|kan m3ettel el-kar','الكار كان معطّل',
   'Un état au passé : kan. Rah m3ettel voudrait dire qu’il est encore en retard.',[
    ['el-kar rah m3ettel','Rah, c’est maintenant. Au passé : kan.'],['el-kar kanet m3ettla','El-kar est masculin : kan m3ettel.'],['kount m3ettel','Tu dis que c’est toi qui étais en retard.'],['el-kar kan griba','Griba veut dire « proche ». En retard : m3ettel.']]],
  ['Termine l’histoire : « nous avons attendu le bus et nous n’avons pas trouvé de place ».',croise(['stennina el-kar','7na stennina el-kar'],['ma lqinach blassa','ma lqina blassa','ma lqina 7atta blassa'],['w','bessa7','w men ba3d']).join('|'),'ستنّينا الكار و ما لقيناش بلاصة',
   'Attendre et trouver finissent par une voyelle : -ina pour nous, stennina, lqina. On entoure le second de ma … ch.',[
    ['stennaw el-kar w ma lqawch blassa','Stennaw et lqaw : ce sont eux. Nous : -ina.'],['stennina el-kar w lqina blassa','Tu as trouvé une place ! Il manque ma … ch.'],['nestennaw el-kar w ma nelqawch blassa','C’est le présent. Hier : stennina, ma lqinach.'],['stennit el-kar w ma lqitch blassa','Tu parles de toi seul. Nous : stennina, ma lqinach.']]]],
 surete:[['wsel, il est arrivé','M',MOSCOSO+'§ 2.3.4'],['blassa, une place','M',MOSCOSO+'§ 2.2.9'],['ma lqach, il n’a pas trouvé','O',CORVAM],['rkebt, stennina, lqina','C','règles des leçons précédentes'],['et-tran khrej, pour un train qui part','R','tournure du cours'],['m3ettel, m3ammer','R','vocabulaire du cours']],
 demander:[['Tu rates ton train. Que dis-tu au téléphone ?','et-tran khrej ; et-tran ra7 accepté'],['« Je suis descendu du bus » : comment le dis-tu ? (Le cours n’enseigne pas encore ce verbe.)','aucune forme proposée'],['« J’ai pris un taxi » : quel verbe emploies-tu ?','rkebt f et-taxi (« je suis monté dans un taxi »)'],['Le bus arrive très tard. Comment le dis-tu ?','el-kar kan m3ettel']]},

'v-travail':{
 situation:'Un cousin te demande des nouvelles : ta journée d’hier, ton ancien travail, les études de ta sœur et ce que le patron a dit.',
 comparaison:[
  ['Nekhdem tmen sa3at','نخدم تمن ساعات','Je travaille huit heures'],
  ['Khdemt tmen sa3at','خدمت تمن ساعات','J’ai travaillé huit heures'],
  ['Khti teqra f el-lycée','ختي تقرا في الليسي','Ma sœur étudie au lycée'],
  ['Khti kanet teqra f el-lycée','ختي كانت تقرا في الليسي','Ma sœur étudiait au lycée']],
 repere:'Une journée précise, avec un début et une fin : le passé, khdemt. Une période de ta vie : l’imparfait, kount nekhdem, kanet teqra. Le français hésite parfois entre les deux ; demande-toi si tu racontes un fait ou une époque.',
 etapes:[
  ['La journée, dans l’ordre','Commencer, travailler, finir, rentrer. Chaque verbe a sa famille : bdit comme chrit, khdemt, kemmelt, rje3t avec -t tout simple.',[
   ['Bdit el-khedma bekri','بديت الخدمة بكري','J’ai commencé le travail tôt'],['Kemmelt el-khedma','كمّلت الخدمة','J’ai fini le travail'],['Rje3t lel-dar','رجعت للدار','Je suis rentré à la maison']]],
  ['Dire dans quel état tu étais','Au passé, un adjectif peut suivre directement le verbe. Il s’accorde avec toi : un homme dit 3ayyan, une femme 3ayyana, plusieurs 3ayyanin.',[
   ['Rje3t 3ayyan','رجعت عيّان','Je suis rentré fatigué (un homme)'],['Rje3t 3ayyana','رجعت عيّانة','Je suis rentrée fatiguée (une femme)'],['Rje3na 3ayyanin','رجعنا عيّانين','Nous sommes rentrés fatigués']]],
  ['Rapporter une parole','Belli veut dire « que ». Gal li belli : il m’a dit que. Après belli, le verbe garde le temps de ce qui est raconté.',[
   ['Gal li belli khdem','ڨال لي بلّي خدم','Il m’a dit qu’il a travaillé'],['Galet li belli rej3et bekri','ڨالت لي بلّي رجعت بكري','Elle m’a dit qu’elle est rentrée tôt']]]],
 essais:[
  ['Ton cousin demande si la journée était longue. Dis « aujourd’hui, j’ai travaillé huit heures ».','el-youm khdemt tmen sa3at|khdemt tmen sa3at el-youm|khdemt el-youm tmen sa3at|ana khdemt tmen sa3at el-youm|el-youm khdemt tmenya sa3at|khdemt tmenya sa3at el-youm','اليوم خدمت تمن ساعات',
   'La journée est finie, on compte les heures : khdemt, au passé.',[
    ['el-youm nekhdem tmen sa3at','C’est le présent : je travaille huit heures.'],['el-youm khdem tmen sa3at','Khdem : c’est lui. Pour toi, ajoute -t.'],['el-youm khdemna tmen sa3at','Khdemna : nous. Toi seul : khdemt.'],['el-bare7 khdemt tmen sa3at|yames khdemt tmen sa3at','El-bare7, c’est hier. Aujourd’hui : el-youm.']]],
  ['Ta sœur travaille maintenant. Parle d’avant : « ma sœur étudiait au lycée ».','khti kanet teqra f el-lycée|kanet khti teqra f el-lycée|khti kanet teqra f el-lysi|bekri khti kanet teqra f el-lycée|khti bekri kanet teqra f el-lycée','ختي كانت تقرا في الليسي',
   'Une période de sa vie : kanet, puis teqra au présent, les deux à « elle ».',[
    ['khti teqra f el-lycée','C’est le présent : elle y est encore.'],['khti kan yeqra f el-lycée','Kan yeqra, c’est pour lui. Elle : kanet teqra.'],['khti kanet qrat f el-lycée','Pour l’habitude passée, après kanet, le verbe reste au présent : teqra.'],['khti kanet tekhdem f el-lycée','Tekhdem : elle travaille. Étudier : teqra.']]],
  ['Tu es un homme et tu rentres tard. Dis « je suis rentré fatigué du travail ».','rje3t 3ayyan men el-khedma|rje3t men el-khedma 3ayyan|ana rje3t men el-khedma 3ayyan|ana rje3t 3ayyan men el-khedma|djit men el-khedma 3ayyan','رجعت عيّان من الخدمة',
   'Rje3t, puis l’adjectif accordé avec toi : 3ayyan. Une femme dirait 3ayyana.',[
    ['rje3t 3ayyana men el-khedma|rje3t men el-khedma 3ayyana','3ayyana : c’est une femme qui parle.'],['nerje3 3ayyan men el-khedma|nerje3 men el-khedma 3ayyan','C’est le présent : je rentre fatigué.'],['rje3 3ayyan men el-khedma|rje3 men el-khedma 3ayyan','Rje3 : c’est lui. Pour toi : rje3t.'],['rani 3ayyan men el-khedma','Tu dis que tu es fatigué maintenant. Il manque « je suis rentré » : rje3t.']]],
  ['Rapporte la bonne nouvelle : « le patron m’a dit que nous avons fini le travail ».','el-patron gal li belli kemmelna el-khedma|gal li el-patron belli kemmelna el-khedma|el-patron galli belli kemmelna el-khedma|el-patron gal li kemmelna el-khedma','الباطرون ڨال لي بلّي كمّلنا الخدمة',
   'Gal li belli : il m’a dit que. Ensuite, nous au passé : kemmelna.',[
    ['el-patron ygoul li belli kemmelna el-khedma','Ygoul est au présent : il me dit. Il m’a dit : gal li.'],['el-patron gal li belli nkemmlou el-khedma','Nkemmlou est au présent : nous finissons. Passé : kemmelna.'],['el-patron gal li belli kemmlou el-khedma','Kemmlou : ils ont fini. Nous : kemmelna.'],['el-patron galet li belli kemmelna el-khedma','Galet, c’est pour une femme. El-patron : gal.']]]],
 surete:[['belli, que','M',MOSCOSO+'annexe, p. 21, Propositions complétives'],['tekkhedmi, yekkhedmou : travailler, au présent','M',MOSCOSO+'§ 2.2.1 et 2.3.6'],['gal, il a dit','O',CORVAM],['khdemt, kemmelna, rje3t','C','règles des leçons précédentes'],['tmen sa3at, huit heures','R','tmenya sa3at accepté'],['el-patron, el-lycée','R','emprunts du cours']],
 demander:[['Combien d’heures as-tu travaillé hier ? (Noter la forme du nombre devant sa3at.)','tmen sa3at ; tmenya sa3at accepté'],['Comment appelles-tu ton chef ?','el-patron'],['Raconte ton premier travail : que faisais-tu, et où ?','kount nekhdem…'],['« Il m’a dit que… » : comment le dis-tu ?','gal li belli…']]}
};

// ---- Le cours pas à pas, avec les classes déjà utilisées par l'écran des leçons. outils = {esc, exemples} de seance.js
const deroule=(g,{esc,exemples})=>g?.etapes?.length?`<section class="guide-etapes" aria-label="Le cours pas à pas">${g.etapes.map(([t,x,ex],i)=>`<h3>${i+1}. ${esc(t)}</h3><p class="rg">${esc(x)}</p>${exemples(ex)}`).join('')}</section>`:'';
// Dans le navigateur, les neuf cours rejoignent ceux des étapes 1 et 2
if(typeof METHODE!='undefined'&&METHODE.GUIDES)Object.assign(METHODE.GUIDES,GUIDES);
return{GUIDES,deroule}})();
if(typeof module!='undefined')module.exports=WahGuidesPasse;
