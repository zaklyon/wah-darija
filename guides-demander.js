// Étape 4, « Prévoir et demander » : neuf cours guidés (testé dans tests/guides-demander.test.mjs).
//
// Même format que guides-passe.js : situation, comparaison, repere, etapes, essais, surete, demander. L'écran sait déjà l'afficher.
//   surete    = [[forme, niveau, source ou raison]] : M relevé à Mostaganem, O relevé à Oran, C conjugué avec la règle, R à valider par un locuteur
//   demander  = [[question à poser à un locuteur, sans donner la réponse, ce que dit le cours, 1 si elle est prioritaire]]
//   MOTS      = les mots que le reste du cours n'enseigne pas encore : [mot, sens, niveau, source ou raison]
// Les formes conjuguées viennent de langue.js ; les autres mots, des leçons existantes. Rien n'est noté ni enregistré.
const WahGuidesDemander=(()=>{
const N=typeof module!='undefined'&&typeof require!='undefined',Lg=N?require('./langue.js'):WahLangue,E=N?require('./exercices.js'):WahExercices;
const MOSCOSO='Moscoso García 2021, Mostaganem, ',GUERRERO='Guerrero 2015, Oran, ',CORVAM='CORVAM, corpus oral d’Oran';
const ABSENT='absent des études consultées, à confirmer';

// ---- Des phrases du moteur vers un essai : [consigne, formes acceptées, arabe, explication, confusions]
// « Pouvoir » : le cours dit neqder. L'étude de Mostaganem relève yendjem : la même phrase avec ce verbe est acceptée.
const PEUT=[['neqder','nendjem'],['teqder','tendjem'],['yeqder','yendjem']],pouvoir=l=>[...new Set(l.flatMap(x=>[x,...PEUT.filter(([a])=>x.includes(a)).map(([a,b])=>x.replace(a,b))]))];
const croise=(A,B,liens)=>A.flatMap(a=>B.flatMap(b=>liens.map(l=>[a,l,b].filter(Boolean).join(' '))));
// o = la phrase pour le moteur ; x = {plus : autres réponses justes, err : confusions propres à cette phrase, ar}
const seul=(cue,o,regle,x={})=>{const f=Lg.phrase(o),ok=pouvoir([...f.dz,...(f.aussi||[]),...(x.plus||[])]),pris=new Set(ok);
 return[cue,ok.join('|'),x.ar||f.ar,regle,[...(x.err||[]),...E.voisinage(o).map(v=>[pouvoir(v.dz).filter(d=>!pris.has(d)).join('|'),v.dit]).filter(([l])=>l)]]};

const GUIDES={
fut:{
 situation:'Vous préparez la journée de demain en famille. Tu dis où tu vas, qui vient, et tu rassures ta mère sur ce que vous n’allez pas oublier.',
 comparaison:[
  ['Koul nhar nrou7 lel-souk','كلّ نهار نروح للسوق','Chaque jour, je vais au marché'],
  ['Ghedwa ghadi nrou7 lel-souk','غدوة غادي نروح للسوق','Demain, je vais aller au marché'],
  ['S7abi ydjou lel-dar','صحابي يجو للدار','Mes amis viennent à la maison'],
  ['S7abi ghadi ydjou lel-dar','صحابي غادي يجو للدار','Mes amis vont venir à la maison']],
 repere:'Ajoute ghadi devant le verbe au présent, et la phrase parle de l’avenir. Le verbe, lui, ne change pas : nrou7, ghadi nrou7 ; ydjou, ghadi ydjou. C’est donc toujours le verbe qui dit la personne.',
 etapes:[
  ['Ghadi reste le même','Il n’a ni féminin ni pluriel. À une femme : ghadi trou7i, la marque -i est sur le verbe. Cette phrase est relevée à Mostaganem, et ghadi sert de la même façon à Oran.',[
   ['Ghadi trou7','غادي تروح','Tu vas y aller (à un homme)'],['Ghadi trou7i','غادي تروحي','Tu vas y aller (à une femme)'],['Ghadi trou7ou','غادي تروحو','Vous allez y aller']]],
  ['Parfois, le jour suffit','Avec un repère comme ghedwa, demain, le présent peut parler seul de l’avenir. Le français fait pareil : « demain, je travaille ». L’étude de Mostaganem relève aussi ce futur sans ghadi.',[
   ['Ghedwa ndjou','غدوة نجو','Demain, nous venons'],['Ghedwa ghadi ndjou','غدوة غادي نجو','Demain, nous allons venir']]],
  ['Dire que ça n’arrivera pas','Dans le cours, ma … ch entoure ghadi, et le verbe suit sans changement : ma ghadich nrou7. Cette tournure reste à faire confirmer à Mosta.',[
   ['Ma ghadich nrou7','ما غاديش نروح','Je ne vais pas y aller'],['Ma ghadich yekhdem ghedwa','ما غاديش يخدم غدوة','Il ne va pas travailler demain']]]],
 essais:[
  seul('Ta tante te demande ton programme. Réponds : « demain, je vais aller au marché ».',{v:'ra7',t:'fut',p:0,c:1,q:0},
   'Ghadi, puis le présent à « je » : nrou7. Avec ghedwa, tu peux aussi laisser tomber ghadi.'),
  seul('Ta sœur hésite à passer. Demande-lui, avec ghadi : « tu vas venir à la maison ? »',{v:'ja',t:'fut',p:2,c:2},
   'Ghadi ne change pas pour une femme. Tdji est déjà la forme de « tu » : à un homme ou à une femme, elle s’écrit pareil ici.'),
  seul('Ta mère s’inquiète avant le départ. Rassure-la, avec ghadi : « nous n’allons pas oublier la clé ».',{v:'nsa',t:'fut',p:5,c:0,neg:true},
   'Ma … ch se place autour de ghadi. Le verbe reste à « nous » : nensou, ou nensaw selon les familles.',{err:[['ghadi ma nensouch el-mefta7','Dans ce cours, ma … ch entoure ghadi, pas le verbe : ma ghadich nensou.']]}),
  ['Annonce le repas de demain : « demain, mes amis vont venir et nous allons manger avec la famille ».',croise(['ghedwa ghadi ydjou s7abi','ghedwa s7abi ghadi ydjou','s7abi ghadi ydjou ghedwa','ghedwa ydjou s7abi','ghedwa s7abi ydjou'],['ghadi naklou m3a el-3ayla','naklou m3a el-3ayla'],['w']).join('|'),'غدوة غادي يجو صحابي و غادي ناكلو مع العايلة',
   'Deux sujets, deux verbes : eux, ydjou ; nous, naklou. Ghadi peut se répéter, il ne change jamais.',[
    ['ghedwa ghadi ydji s7abi w ghadi naklou m3a el-3ayla','Ydji parle d’une seule personne. S7abi, ce sont eux : ydjou.'],['ghedwa ghadi ydjou s7abi w ghadi yaklou m3a el-3ayla','Yaklou : ils vont manger, sans toi. Nous : naklou.'],['el-bare7 djaw s7abi w klina m3a el-3ayla','Tu racontes hier. Pour demain : ghedwa ghadi ydjou, naklou.'],['ghedwa ghadi ydjou s7abi w ghadi nakoul m3a el-3ayla','Nakoul, c’est toi tout seul. Nous : naklou.']]]],
 surete:[['ghadi trou7i, tu vas y aller (à une femme)','M',MOSCOSO+'§ 2.2.8'],['ghadi ydji, ghadi yedkhol','M',MOSCOSO+'§ 2.2.8 et 2.3.4'],['le présent seul pour l’avenir','M',MOSCOSO+'§ 2.2.8'],['ghadi invariable, ghadi trou7i','O',GUERRERO+'§ 4.9'],['ghedwa, demain','M',MOSCOSO+'§ 2.3.5'],['ghadi nensou, ghadi naklou','C','ghadi et le présent du cours'],['ma ghadich nrou7','R','aucun exemple nié avec ghadi dans les études consultées'],['ghadi ydjou s7abi, verbe avant le sujet','R','ordre des mots à confirmer']],
 demander:[['Tu ne viendras pas au mariage demain. Dis-le à ta tante.','ma ghadich ndji ; ma ndjich',1],['Raconte ce que tu vas faire demain, du matin au soir. (Noter quand « ghadi » apparaît, et quand il manque.)','ghadi nrou7 ; ghedwa nrou7']]},

ordre:{
 situation:'Des invités arrivent chez ta grand-mère. Tu fais entrer un cousin, tu sers ta tante, tu montres la mer à des amis.',
 comparaison:[
  ['Techrob latay','تشرب لاتاي','Tu bois du thé (à un homme)'],
  ['Chrob latay!','شرب لاتاي!','Bois du thé ! (à un homme)'],
  ['Takli m3a el-3ayla','تاكلي مع العايلة','Tu manges avec la famille (à une femme)'],
  ['Koli m3a el-3ayla!','كولي مع العايلة!','Mange avec la famille ! (à une femme)']],
 repere:'Pars de « tu » au présent et enlève le début : techrob donne chrob, trou7 donne rou7. La fin, elle, reste : -i pour une femme, -ou pour plusieurs personnes.',
 etapes:[
  ['À un homme : sans rien autour','Le t- tombe et rien ne s’ajoute. Manger et venir ont leurs propres formes : koul, arwa7.',[
   ['Dkhol lel-dar!','دخل للدار!','Entre dans la maison !'],['G3od hna!','ڨعد هنا!','Assieds-toi ici !'],['Arwa7 lel-dar!','أرواح للدار!','Viens à la maison !']]],
  ['À une femme, à plusieurs','Ajoute -i ou -ou : rou7i, rou7ou. Quand un verbe commence par deux consonnes, la voyelle avance : dkhol, mais dokhli, dokhlou. À Mostaganem, l’étude relève même une consonne double, « ddokhli » : les deux sont acceptées.',[
   ['Arwa7i m3aya!','أرواحي معايا!','Viens avec moi ! (à une femme)'],['Dokhli lel-dar!','دخلي للدار!','Entre dans la maison ! (à une femme)'],['Choufou el-b7ar!','شوفو البحر!','Regardez la mer !']]],
  ['Enchaîner, et rester poli','Plusieurs ordres se suivent simplement, avec w. Pour demander un service, ajoute rabbi ykhellik, une formule de politesse que le cours traduit par « s’il te plaît ».',[
   ['Arwa7 w g3od m3ana!','أرواح و ڨعد معانا!','Viens et assieds-toi avec nous !'],['3tini el-ma, rabbi ykhellik','عطيني الما، ربّي يخلّيك','Donne-moi de l’eau, s’il te plaît']]]],
 essais:[
  seul('Ton cousin attend dehors sous la pluie. Dis-lui « entre dans la maison ! »',{v:'dkhel',t:'imp',p:1,c:0},
   'Tedkhol, tu entres ; enlève le te-, et il reste l’ordre : dkhol. À un homme, rien ne s’ajoute à la fin.',{err:[['tedkhol lel-dar','C’est le présent : « tu entres ». Pour un ordre, enlève le te- : dkhol.'],['dkhel lel-dar','Dkhel : « il est entré ». Pour un ordre, la voyelle change : dkhol.']]}),
  seul('Ta tante n’ose pas se servir. Encourage-la : « mange avec la famille ! »',{v:'kla',t:'imp',p:2,c:2},
   'À une femme : koli. Koul, sans -i, s’adresse à un homme. C’est l’oubli le plus fréquent.'),
  seul('Tes amis découvrent la plage. Dis-leur « regardez la mer ! »',{v:'chaf',t:'imp',p:6,c:0},
   'À plusieurs, la fin est -ou : choufou. Le verbe chaf veut dire voir, et aussi regarder.'),
  ['Ta grand-mère arrive, fatiguée. Dis-lui : « viens, assieds-toi et bois du thé ».',croise(croise(['arwa7i'],['go3di','g3odi','ggo3di'],['','w']),['chorbi latay','chrobi latay','chorbi el-latay'],['w']).join('|'),'أرواحي ڨعدي و شربي لاتاي',
   'Trois ordres à une femme, donc trois fois -i : arwa7i, go3di, chorbi.',[
    ['arwa7 g3od w chrob latay','Sans -i, tu parles à un homme. À ta grand-mère : arwa7i, go3di, chorbi.'],['arwa7ou go3dou w chorbou latay','La fin -ou s’adresse à plusieurs personnes.'],['tdji teggo3di w tecchorbi latay','C’est le présent : tu viens, tu t’assieds, tu bois. Pour un ordre, enlève le début.'],['arwa7i go3di w chrob latay','Les deux premiers vont bien. Le dernier est resté au masculin : chorbi.']]]],
 surete:[['dkhol, entre (à un homme)','M',MOSCOSO+'§ 2.2.2'],['ddokhli, ddokhlou : consonne double dans l’ordre','M',MOSCOSO+'§ 2.1.2.5 et 2.2.2'],['g3od, assieds-toi','M',MOSCOSO+'§ 2.2.2'],['chrob, bois','M',MOSCOSO+'§ 2.2.2'],['arwa7, viens ; arwa7i, à une femme','M',MOSCOSO+'§ 2.2.2 et 2.2.6'],['3tini, donne-moi','O',CORVAM],['ftar, ffetri, ffetrou : un verbe régulier','O',GUERRERO+'§ 4.4'],['koli, koul','C','modèle du cours'],['go3di ou g3odi, à une femme','R','les deux acceptés, usage de Mosta à confirmer'],['rabbi ykhellik pour demander','R',ABSENT]],
 demander:[['Ta mère reste debout. Dis-lui de s’asseoir et de manger.','go3di, koli ; g3odi accepté',1],['Dis à ta tante d’entrer, puis dis-le à toute la famille. (Noter si la première consonne est appuyée.)','dokhli, dokhlou ; ddokhli, ddokhlou acceptés'],['Tu veux de l’eau. Demande-la poliment à ton frère, puis à ta grand-mère. (Noter la formule de politesse.)','3tini el-ma, rabbi ykhellik']]},

interdit:{
 situation:'Tu gardes des enfants et tu accompagnes ta petite sœur. Il faut prévenir, rassurer, et parfois proposer autre chose.',
 comparaison:[
  ['Rou7 lel-souk!','روح للسوق!','Va au marché ! (à un homme)'],
  ['Ma trou7ch lel-souk!','ما تروحش للسوق!','Ne va pas au marché ! (à un homme)'],
  ['7ellou el-bab!','حلّو الباب!','Ouvrez la porte !'],
  ['Ma t7ellouch el-bab!','ما تحلّوش الباب!','N’ouvrez pas la porte !']],
 repere:'L’ordre perd le t- ; l’interdiction le garde. Reprends le présent entier à « tu » ou « vous », puis entoure-le de ma … ch : trou7, ma trou7ch.',
 etapes:[
  ['Repars du présent','N’essaie pas de nier l’ordre lui-même. Repasse par « tu » : koul, mange ; takoul, tu manges ; ma takoulch, ne mange pas.',[
   ['Koul el-7out!','كول الحوت!','Mange du poisson ! (à un homme)'],['Ma takoulch el-7out!','ما تاكلش الحوت!','Ne mange pas de poisson ! (à un homme)']]],
  ['La personne reste à la fin','Le -i du féminin et le -ou du pluriel se placent juste avant -ch : ma trou7ich, ma trou7ouch. Écoute bien cette avant-dernière syllabe.',[
   ['Ma tkhafch','ما تخافش','N’aie pas peur (à un homme)'],['Ma tkhafich','ما تخافيش','N’aie pas peur (à une femme)'],['Ma tkhafouch','ما تخافوش','N’ayez pas peur']]],
  ['Expliquer ou proposer autre chose','Une interdiction seule peut sembler sèche. Donne la raison avec 3la khater, parce que, ou ajoute un ordre positif.',[
   ['Ma tekhrejch, 3la khater el-kar rah djay','ما تخرجش، على خاطر الكار راه جاي','Ne sors pas, parce que le bus arrive'],['Ma tekhrejch, g3od m3ana','ما تخرجش، ڨعد معانا','Ne sors pas, reste avec nous']]]],
 essais:[
  seul('Ton frère part travailler. Rappelle-lui : « n’oublie pas la clé ! »',{v:'nsa',t:'impneg',p:1,c:0},
   'Tensa, tu oublies ; ma tensach, n’oublie pas. Le t- reste toujours.',{ar:'ما تنساش المفتاح',err:[['ma nsach el-mefta7','Sans le te-, tu dis « il n’a pas oublié ». Pour interdire : ma tensach.']]}),
  seul('Ta petite sœur recule devant un chien. Rassure-la : « n’aie pas peur du chien ».',{v:'khaf',t:'impneg',p:2,c:2},
   'À une femme ou à une fille, le -i se place avant -ch : ma tkhafich.'),
  seul('Quelqu’un frappe et les enfants sont seuls. Dis-leur « n’ouvrez pas la porte ! »',{v:'7ell',t:'impneg',p:6,c:0},
   'Vous ouvrez : t7ellou. On entoure ce présent de ma … ch, et le -ou reste juste avant le -ch : ma t7ellouch.'),
  ['Ton ami veut sortir seul. Propose autre chose : « ne va pas au marché, viens avec moi ».','ma trou7ch lel-souk arwa7 m3aya|ma trou7ch lel-souk w arwa7 m3aya|ma trou7ch lel-souk bessa7 arwa7 m3aya|ma temchich lel-souk arwa7 m3aya','ما تروحش للسوق، أرواح معايا',
   'Deux formes différentes dans la même phrase. L’interdiction garde le t-, ma trou7ch ; l’ordre ne l’a pas, arwa7.',[
    ['ma rou7ch lel-souk arwa7 m3aya','Rou7 est l’ordre. Pour interdire, le t- revient : ma trou7ch.'],['rou7 lel-souk arwa7 m3aya','Tu lui dis d’y aller. Il manque l’interdiction : ma trou7ch.'],['ma trou7ich lel-souk arwa7i m3aya','La marque -i s’adresse à une femme. À ton ami : ma trou7ch, arwa7.'],['ma trou7ch lel-souk ma tdjich m3aya','Tu interdis deux fois. Pour l’inviter : arwa7.']]]],
 surete:[['ma … ch autour du verbe','M',MOSCOSO+'§ 2.3.6'],['3la khater, parce que','M',MOSCOSO+'§ 2.3.4'],['arwa7, viens','M',MOSCOSO+'§ 2.2.6'],['ma tkhafch, ma tkhafich, ma tkhafouch','C','présent du cours et ma … ch'],['ma tensach el-mefta7','C','présent du cours et ma … ch'],['toute la leçon : interdire avec ma t … ch','R','aucun exemple d’interdiction dans les études consultées'],['ma temchich pour « ne va pas »','R','variante acceptée, à confirmer']],
 demander:[['Un enfant va traverser la rue. Que lui cries-tu ?','ma trou7ch ; ma tekhrejch',1],['Ta sœur a peur d’un chien. Rassure-la, puis rassure tous les enfants.','ma tkhafich ; ma tkhafouch',1],['Rappelle à ton frère de prendre la clé.','ma tensach el-mefta7']]},

vouloir:{
 situation:'Tu organises ta fin de journée au téléphone : ce dont tu as envie, ce que tu peux faire, et ce que tu dois finir avant.',
 comparaison:[
  ['Nechrob qahwa','نشرب قهوة','Je bois un café'],
  ['Bghit nechrob qahwa','بغيت نشرب قهوة','Je veux boire un café'],
  ['Nekhdem ghedwa','نخدم غدوة','Je travaille demain'],
  ['Lazem nekhdem ghedwa','لازم نخدم غدوة','Je dois travailler demain']],
 repere:'Le français met un infinitif : « je veux boire ». Le darija garde un verbe conjugué : bghit nechrob, mot à mot « je veux je bois ». Demande-toi toujours qui fait la deuxième action.',
 etapes:[
  ['Vouloir : deux verbes conjugués','Bghit, bghiti, bgha, bghat : on peut employer la forme du passé pour une envie du moment. On rencontre aussi le présent nebghi et les participes baghi, baghya. Le second verbe est au présent, à sa propre personne. « Bgha yrou7 », il veut partir, est relevé à Mostaganem.',[
   ['Bgha yrou7','بغا يروح','Il veut partir'],['Khti bghat tekhrej','ختي بغات تخرج','Ma sœur veut sortir'],['Chta bghiti?','شتا بغيتي؟','Que veux-tu ? (à une femme)']]],
  ['Vouloir que quelqu’un le fasse','Change seulement la personne du second verbe. Bghit nrou7, je veux y aller ; bghit yrou7, je veux qu’il y aille. Pas besoin d’un mot pour « que ».',[
   ['Bghit nrou7','بغيت نروح','Je veux y aller'],['Bghit khouya yrou7','بغيت خويا يروح','Je veux que mon frère y aille']]],
  ['Pouvoir et devoir','Neqder se conjugue, comme le verbe qui suit. Lazem ne change pas : seul le second verbe porte la personne. Pour « pouvoir », l’étude de Mostaganem relève un autre verbe, « yendjem » : nendjem est donc accepté aussi.',[
   ['Neqder ndji ghedwa','نقدر نجي غدوة','Je peux venir demain'],['Lazem trou7i','لازم تروحي','Tu dois y aller (à une femme)'],['Ma neqderch','ما نقدرش','Je ne peux pas']]]],
 essais:[
  seul('Au café, on te demande ce que tu prends. Réponds : « je veux boire un café ».',{v:'chrob',t:'bgha',p:0,c:1},
   'Bghit et nechrob parlent tous les deux de toi. On ne met pas d’infinitif.',{plus:['rani baghi nechrob qahwa','rani baghya nechrob qahwa','baghi nechrob qahwa','baghya nechrob qahwa'],err:[['bghit yechrob qahwa','Yechrob : c’est lui qui boit. « Je veux qu’il boive ». Pour toi : nechrob.']]}),
  ['Tu ne veux pas y aller seul. Dis « je veux que mon frère vienne avec moi ».','bghit khouya ydji m3aya|bghit ydji khouya m3aya|ana bghit khouya ydji m3aya|nebghi khouya ydji m3aya|rani baghi khouya ydji m3aya|rani baghya khouya ydji m3aya|baghi khouya ydji m3aya|baghya khouya ydji m3aya','بغيت خويا يجي معايا',
   'Qui vient ? Mon frère, donc ydji. Le darija change la personne, sans mot pour « que ».',[
    ['bghit ndji m3a khouya','Ici, c’est toi qui viens avec lui. Pour « qu’il vienne » : khouya ydji.'],['khouya bgha ydji m3aya','C’est ton frère qui veut. Toi : bghit.'],['bghit khouya dja m3aya','Dja est au passé. Après bghit, le verbe se met au présent : ydji.'],['bghit khti tdji m3aya','Khti, c’est ta sœur. Ton frère : khouya ydji.']]],
  seul('Tu es coincé au travail. Préviens ta famille : « je ne peux pas venir à la maison ».',{v:'ja',t:'qder',p:0,c:2,neg:true},
   'Ma … ch entoure le premier verbe, neqder. Le second reste au présent : ndji. Ma nendjemch est accepté aussi.'),
  ['Trouve un arrangement : « je dois travailler demain, mais je peux venir en fin de journée ».',pouvoir(croise(['lazem nekhdem ghedwa','ghedwa lazem nekhdem','ana lazem nekhdem ghedwa'],['neqder ndji le7chiya','le7chiya neqder ndji'],['bessa7'])).join('|'),'لازم نخدم غدوة بصّح نقدر نجي لحشيّة',
   'Lazem reste fixe, nekhdem porte la personne. Neqder et ndji sont tous les deux à « je ».',[
    ['lazem tekhdem ghedwa bessa7 teqder tdji le7chiya','Tu parles à quelqu’un d’autre : tu dois, tu peux. Pour toi : nekhdem, neqder ndji.'],['lazem khdemt ghedwa bessa7 neqder ndji le7chiya','Après lazem, le verbe se met au présent : nekhdem.'],['bghit nekhdem ghedwa bessa7 neqder ndji le7chiya','Bghit : tu en as envie. Une obligation : lazem.'],['lazem nekhdem ghedwa bessa7 ma neqderch ndji le7chiya','Tu dis que tu ne peux pas venir. Sans la négation : neqder ndji.']]]],
 surete:[['bgha yrou7, il veut partir','M',MOSCOSO+'§ 2.2.6 et 2.4.5'],['chta bghiti?, que veux-tu ?','M',MOSCOSO+'§ 2.3.7 et 2.4.5'],['rah baghi yechri, il veut acheter','M',MOSCOSO+'§ 2.4.3'],['ma yendjemch yekhdem, il ne peut pas travailler','M',MOSCOSO+'§ 2.3.2.2'],['nendjem, tendjem','C','même verbe que yendjem, autres personnes'],['ma nendjemch','M',MOSCOSO+'§ 2.3.2.2 et annexe p. 20'],['baghi, baghya','M',MOSCOSO+'§ 2.4.3 et annexe p. 20'],['tebghi ndji m3ak : deux sujets différents','M',MOSCOSO+'§ 2.4.5 et annexe p. 19'],['bessa7, mais','M',MOSCOSO+'§ 2.3.4'],['neqder, je peux','R','qder est absent des études consultées ; à comparer avec nendjem'],['lazem, il faut','R',ABSENT],['bghit khouya ydji','R','construction à deux sujets attestée en annexe p. 19 ; phrase exacte à confirmer']],
 demander:[['Tu es occupé. Dis « je ne peux pas venir ».','ma neqderch ndji ; ma nendjemch ndji',1],['Tu dois partir tout de suite. Comment le dis-tu ?','lazem nrou7',1],['Dis « je veux que ma mère vienne avec moi ».','bghit yemma tdji m3aya']]},

avoir:{
 situation:'Tu fais connaissance avec une cousine : la famille, l’âge, la maison d’avant, et ce que tu n’as pas le temps de faire.',
 comparaison:[
  ['3andi dar kbira','عندي دار كبيرة','J’ai une grande maison'],
  ['Kan 3andi dar kbira','كان عندي دار كبيرة','J’avais une grande maison'],
  ['3andi 3echrin 3am','عندي عشرين عام','J’ai vingt ans'],
  ['Rani ji3an','راني جيعان','J’ai faim (un homme)']],
 repere:'« Avoir » se dit « chez moi il y a » : 3and-, avec la personne collée à la fin. Le français dit aussi « avoir » pour la faim, mais le darija emploie alors ra-, comme pour un état.',
 etapes:[
  ['Chez moi, chez toi, chez lui','3andi, 3andek, 3andah, 3andha, 3andna. Ce n’est pas un verbe : pas de n- ni de t- au début. 3andah et 3andna sont relevés à Mostaganem.',[
   ['3andi khouya w khti','عندي خويا و ختي','J’ai un frère et une sœur'],['3andah zouj wlad','عندَه زوج ولاد','Il a deux enfants'],['3andna el-waqt','عندنا الوقت','Nous avons le temps']]],
  ['Ne pas avoir, avoir eu','Pour nier, entoure 3and- : ma 3andich. Pour le passé, mets kan devant. Dans ce cours, kan reste le même, car il veut dire « il y avait ».',[
   ['Ma 3andich drahem','ما عنديش دراهم','Je n’ai pas d’argent'],['Kan 3andna loto','كان عندنا لوطو','Nous avions une voiture'],['Ma kan 3andi walou','ما كان عندي والو','Je n’avais rien']]],
  ['3and- ou ra- ?','Une chose, une personne, un âge : 3and-. Un état du moment, comme la faim, la soif ou le froid : ra- et un adjectif qui s’accorde.',[
   ['Khti 3andha 3echrin 3am','ختي عندها عشرين عام','Ma sœur a vingt ans'],['Khti raha ji3ana','ختي راها جيعانة','Ma sœur a faim'],['Rani 3atchan','راني عطشان','J’ai soif (un homme)']]]],
 essais:[
  ['On t’invite à rester discuter. Excuse-toi : « je n’ai pas le temps ».','ma 3andich el-waqt|ana ma 3andich el-waqt|ma 3andich waqt|ma 3andich el-waqt derwek','ما عنديش الوقت',
   'Pars de 3andi el-waqt, j’ai le temps. Entoure 3andi de ma … ch, et la phrase est niée : ma 3andich.',[
    ['3andi el-waqt','Tu dis que tu as le temps. Il manque la négation : ma 3andich.'],['ma ranich el-waqt','Ra- sert pour un état ou un lieu. Pour « avoir » : 3andi.'],['ma 3andnach el-waqt','3andna : nous. Toi seul : 3andi.'],['ma kan 3andi el-waqt','Kan parle du passé : tu n’avais pas le temps.']]],
  ['Vous êtes devant la porte. Demande à ta cousine : « tu as la clé ? »','3andek el-mefta7|3andki el-mefta7|nti 3andek el-mefta7|nti 3andki el-mefta7','عندك المفتاح؟',
   'La personne est à la fin : -ek. À une femme, 3andek ou 3andki selon les familles ; les deux sont acceptés.',[
    ['3andha el-mefta7','3andha : elle a la clé. Tu lui parles, donc 3andek.'],['3andi el-mefta7','3andi : c’est toi qui l’as.'],['3andkoum el-mefta7','3andkoum s’adresse à plusieurs personnes.'],['raki el-mefta7','Raki veut dire « tu es ». Avoir : 3andek.']]],
  ['Raconte ton enfance : « avant, nous avions une grande maison ».','bekri kan 3andna dar kbira|kan 3andna dar kbira bekri|bekri kanet 3andna dar kbira|kanet 3andna dar kbira bekri|bekri 7na kan 3andna dar kbira','بكري كان عندنا دار كبيرة',
   'Kan met la phrase au passé, et 3andna porte la personne. Certains accordent kan avec dar, féminin : kanet est accepté, à confirmer en famille.',[
    ['bekri kounna 3andna dar kbira','Kounna veut dire « nous étions ». Avec 3andna, le cours garde kan.'],['bekri 3andna dar kbira','Il manque le marqueur du passé demandé ici : kan (ou kanet devant un féminin).'],['bekri kan 3andi dar kbira','3andi : moi. Nous : 3andna.'],['bekri kan 3andna ed-dar kbira','Ed-dar kbira voudrait dire « la maison est grande ». Une grande maison : dar kbira.']]],
  ['Présente ton frère à table : « mon frère a vingt ans et il a faim ».',croise(['khouya 3andah 3echrin 3am','khouya 3andou 3echrin 3am'],['rah ji3an','houwa ji3an','houwa rah ji3an'],['w']).join('|'),'خويا عندَه عشرين عام و راه جيعان',
   'Le français dit deux fois « avoir ». En darija, l’âge se dit avec 3andah, la faim avec rah.',[
    ['khouya rah 3echrin 3am w rah ji3an','Pour l’âge, il faut 3and- : 3andah 3echrin 3am.'],['khouya 3andah 3echrin 3am w 3andah ji3an','Ji3an est un adjectif, « affamé » : rah ji3an.'],['khouya 3andha 3echrin 3am w raha ji3ana','3andha et raha parlent d’une femme. Lui : 3andah, rah ji3an.'],['khouya 3andah 3echrin 3am w rani ji3an','Rani ji3an : c’est toi qui as faim. Lui : rah.']]]],
 surete:[['3andah, il a','M',MOSCOSO+'§ 2.3.2.1'],['3andna, nous avons','M',MOSCOSO+'§ 2.3.4'],['3andek, tu as','M',MOSCOSO+'§ 2.3.9'],['ji3an, affamé','M',MOSCOSO+'§ 2.3.1.2'],['3andou accepté pour « il a »','M',MOSCOSO+'§ 2.3.7'],['ma 3andich','R','forme privative exacte non trouvée ; le texte donne ma 3andi win… sans -ch et l’annexe p. 21 ma 3andek ma tgoul'],['3andki, à une femme','R','accepté à côté de 3andek'],['kan 3andna, avec kan fixe','R','aucun exemple au passé ; kanet accepté'],['bekri au sens de « avant »','R',ABSENT]],
 demander:[['Parle de la maison où tu as grandi : « avant, nous avions… »','bekri kan 3andna… ; kanet accepté',1],['Demande à ta mère si elle a la clé, puis à ton père.','3andek el-mefta7? aux deux ; 3andki accepté'],['Quel âge a ton frère ? Et est-ce qu’il a faim ?','3andah … 3am ; rah ji3an']]},

nta3:{
 situation:'Après une fête, il faut rendre les affaires et retrouver les clés. À qui est la voiture dehors, et laquelle est la tienne ?',
 comparaison:[
  ['El-loto nta3i','اللوطو نتاعي','Ma voiture'],
  ['El-loto nta3 bouya','اللوطو نتاع بويا','La voiture de mon père'],
  ['Ed-dar nta3 djeddi','الدار نتاع جدّي','La maison de mon grand-père'],
  ['Dar djeddi','دار جدّي','La maison de mon grand-père']],
 repere:'Deux façons de dire « de ». Avec nta3, l’objet garde son article : ed-dar nta3 djeddi. Sans nta3, les deux noms se touchent et le premier perd son article : dar djeddi. Le sens est le même.',
 etapes:[
  ['Nta3 et une personne','La personne se colle à la fin, comme pour 3and- : nta3i, nta3ek, nta3na. L’étude de Mostaganem relève par exemple « ma télévision » et « mon stylo » sur ce modèle.',[
   ['El-mefta7 nta3i','المفتاح نتاعي','Ma clé'],['El-mefta7 nta3ek','المفتاح نتاعك','Ta clé (à un homme)'],['Ed-dar nta3na','الدار نتاعنا','Notre maison']]],
  ['Nta3 et un nom','Nta3 ne change pas selon l’objet, d’après l’étude de Mostaganem : le même mot sert au masculin, au féminin et au pluriel. À Oran, un pluriel existe aussi ; reconnais-le si tu l’entends.',[
   ['El-bab nta3 el-kouzina','الباب نتاع الكوزينة','La porte de la cuisine'],['El-loto nta3 khouya','اللوطو نتاع خويا','La voiture de mon frère']]],
  ['Deux noms côte à côte','Retire l’article du premier : bab, puis darna. C’est courant pour la maison et la famille. Pour la famille proche, la personne se colle directement au nom : khouya, darna, sans nta3.',[
   ['Bab darna','باب دارنا','La porte de notre maison'],['Dar 7anna','دار حنّا','La maison de ma grand-mère']]]],
 essais:[
  ['Un voisin demande à qui est la voiture dehors. Réponds : « c’est la voiture de mon père ».','hadi el-loto nta3 bouya|hadi loto bouya|hadi el-loto ta3 bouya|el-loto hadi nta3 bouya|hadi nta3 bouya','هادي اللوطو نتاع بويا',
   'Loto est féminin dans le cours : hadi. Puis nta3 relie l’objet à son propriétaire.',[
    ['hadi el-loto nta3i','Nta3i : à moi. À mon père : nta3 bouya.'],['hadi el-loto bouya','Sans nta3, le premier nom perd son article : loto bouya.'],['hadi el-loto nta3 khouya','Khouya, c’est ton frère. Ton père : bouya.'],['hadi el-loto dyal bouya','Dyal est la forme marocaine. Ici : nta3.']]],
  ['Ton frère fouille ses poches. Demande-lui « où est ta clé ? »','win rah el-mefta7 nta3ek|win rah mefta7ek|win el-mefta7 nta3ek|el-mefta7 nta3ek win rah|win rah el-mefta7 ta3ek','وين راه المفتاح نتاعك؟',
   'La clé est un mot masculin en darija, el-mefta7 : on demande donc win rah. Puis nta3ek, à toi.',[
    ['win rah el-mefta7 nta3i','Nta3i : la mienne. La tienne : nta3ek.'],['win raha el-mefta7 nta3ek','Raha va avec un féminin. El-mefta7 est masculin : rah.'],['win rah el-mefta7 nta3koum','Nta3koum s’adresse à plusieurs personnes. À lui seul : nta3ek.'],['win rah mefta7 nta3ek','Avec nta3, l’objet garde son article : el-mefta7.']]],
  ['Un livreur appelle. Dis seulement « la porte de notre maison », avec deux noms côte à côte, sans nta3.','bab darna','باب دارنا',
   'Le premier nom perd son article : bab. Le second porte déjà la personne : darna.',[
    ['el-bab darna','Devant un autre nom, bab perd son article.'],['bab dari','Dari : ma maison. Notre maison : darna.'],['el-bab nta3 darna','C’est juste aussi, mais la consigne demande la tournure sans nta3 : bab darna.'],['bab ed-dar','Tu dis « la porte de la maison ». Notre maison : darna.']]],
  ['Compare devant le garage : « ma voiture est petite, mais la voiture de mon frère est grande ».',croise(['el-loto nta3i sghira','loto nta3i sghira','el-loto ta3i sghira'],['el-loto nta3 khouya kbira','loto khouya kbira','nta3 khouya kbira','el-loto ta3 khouya kbira'],['bessa7']).join('|'),'اللوطو نتاعي صغيرة بصّح اللوطو نتاع خويا كبيرة',
   'Nta3i pour toi, nta3 khouya pour lui. L’adjectif s’accorde avec la voiture, féminine : sghira, kbira.',[
    ['el-loto nta3i sghir bessa7 el-loto nta3 khouya kbir','El-loto est féminin dans le cours : sghira, kbira.'],['el-loto nta3 khouya sghira bessa7 el-loto nta3i kbira','Tu as inversé les deux voitures.'],['el-loto nta3i sghira w el-loto nta3 khouya sghira tani','Tu dis que la sienne est petite aussi. Mais… grande : bessa7, kbira.'],['el-loto nta3na sghira bessa7 el-loto nta3 khouya kbira','Nta3na : la nôtre. La mienne : nta3i.']]]],
 surete:[['nta3i, nta3ek, nta3na','M',MOSCOSO+'§ 2.4.1'],['nta3 invariable','M',MOSCOSO+'§ 2.4.1.1'],['el-bab nta3 el-kouzina','M',MOSCOSO+'§ 2.4.2.1'],['bab darna, la porte de notre maison','M',MOSCOSO+'§ 2.4.2'],['nta3i','O',GUERRERO+'§ 4.10'],['tawe3 au pluriel','O',GUERRERO+'§ 4.10'],['dar djeddi, dar 7anna','C','même modèle que bab darna'],['mefta7ek, sans nta3','R','variante acceptée, à confirmer'],['loto au féminin','R','choix du cours, à confirmer']],
 demander:[['À qui est cette voiture ? (Montrer celle de son père, puis la sienne.)','nta3 bouya ; nta3i',1],['Dis « la maison de ta grand-mère ». (Noter si « nta3 » apparaît.)','dar 7anna ; ed-dar nta3 7anna'],['« Ces affaires sont à moi » : comment le dis-tu ? (Noter si le mot change au pluriel.)','nta3i, sans pluriel dans le cours']]},

'v-sante':{
 situation:'Un proche ne va pas bien. Au téléphone, il faut dire qui est malade, depuis quand, où ça fait mal, et insister pour qu’il voie un médecin.',
 comparaison:[
  ['Rani mrid','راني مريض','Je suis malade (un homme)'],
  ['Kount mrid','كنت مريض','J’étais malade (un homme)'],
  ['Rassi youja3ni','راسي يوجعني','J’ai mal à la tête'],
  ['Snani youja3ouni','سنّاني يوجعوني','J’ai mal aux dents']],
 repere:'Pour dire où tu as mal, c’est la partie du corps qui « fait mal » à la personne : rassi youja3ni, mot à mot « ma tête me fait mal ». Le verbe suit donc la tête ou les dents, et -ni veut dire « me ».',
 etapes:[
  ['Dire qui est malade','Ra- et mrid s’accordent tous les deux : rah mrid, raha mrida. Avec men, « depuis », tu précises quand cela a commencé.',[
   ['Rak mrid?','راك مريض؟','Tu es malade ? (à un homme)'],['Raki mrida?','راكي مريضة؟','Tu es malade ? (à une femme)'],['Khouya rah mrid men el-bare7','خويا راه مريض من البارح','Mon frère est malade depuis hier']]],
  ['Dire où ça fait mal','Une seule chose fait mal : youja3ni, ou touja3ni si le mot est féminin, comme la main. Plusieurs : youja3ouni.',[
   ['Rassi youja3ni','راسي يوجعني','J’ai mal à la tête'],['Yeddi touja3ni','يدّي توجعني','J’ai mal à la main'],['Win youja3ek?','وين يوجعك؟','Où as-tu mal ?']]],
  ['La fièvre, le médecin','La fièvre se dit avec 3and-. Le cours emploie es-sekhana ; l’étude de Mostaganem relève « 7emma », et une locutrice de la ville dit « 3andi el-7emma ». Les deux sont acceptés. Pour la chaleur du temps, seul es-sekhana convient. Pour insister : lazem, puis le verbe.',[
   ['3andi es-sekhana','عندي السخانة','J’ai de la fièvre'],['Lazem trou7 3end et-tbib','لازم تروح عند الطبيب','Il faut que tu ailles chez le médecin (à un homme)'],['3ayyet lel-tbib!','عيّط للطبيب!','Appelle le médecin ! (à un homme)']]]],
 essais:[
  ['Tu appelles ta tante pour la prévenir. Dis « ma mère est malade depuis hier ».','yemma raha mrida men el-bare7|yemma mrida men el-bare7|yemma raha mrida men yames|men el-bare7 yemma raha mrida|men el-bare7 w yemma mrida|yemma men el-bare7 raha mrida','يمّا راها مريضة من البارح',
   'Pour elle : raha et mrida. Men el-bare7, mot à mot « depuis hier ».',[
    ['yemma rah mrid men el-bare7','Rah et mrid parlent d’un homme. Pour elle : raha mrida.'],['yemma kanet mrida el-bare7','Tu dis qu’elle l’était hier. Elle l’est encore : raha, et men.'],['yemma raha mrida el-bare7','Il manque men, « depuis ».'],['rani mrida men el-bare7','Rani : c’est toi. Ta mère : yemma raha.']]],
  ['Le bruit te fatigue. Explique pourquoi : « j’ai mal à la tête ».','rassi youja3ni|rah rassi youja3ni|rassi rah youja3ni|youja3ni rassi','راسي يوجعني',
   'Rassi, ma tête, est le sujet. Youja3ni : elle « me » fait mal, avec -ni.',[
    ['rassi youja3ek','-ek veut dire « te ». Pour « me » : -ni.'],['rassi youja3ouni','Youja3ouni va avec plusieurs choses, comme les dents. La tête : youja3ni.'],['snani youja3ouni','Snani, ce sont tes dents. Ta tête : rassi.'],['rassek youja3ek','Rassek : ta tête à toi. Ici, c’est la tienne à toi qui parles : rassi youja3ni.']]],
  ['Le pharmacien t’écoute. Décris deux choses : « j’ai mal aux dents et j’ai de la fièvre ».',croise(['snani youja3ouni','rahoum snani youja3ouni','snani rahoum youja3ouni'],['3andi es-sekhana','3andi sekhana','3andi el-7emma','3andi 7emma'],['w']).join('|'),'سنّاني يوجعوني و عندي السخانة',
   'Les dents sont plusieurs : youja3ouni. La fièvre se dit avec 3andi. El-7emma est accepté aussi.',[
    ['snani youja3ni w 3andi es-sekhana','Youja3ni va avec une seule chose. Les dents : youja3ouni.'],['snani youja3ouni w rani es-sekhana','Pour la fièvre, on emploie 3andi, pas rani.'],['rassi youja3ni w 3andi es-sekhana','Rassi, c’est la tête. Les dents : snani.'],['snani youja3ouni w ma 3andich es-sekhana','Tu dis que tu n’as pas de fièvre.']]],
  ['Ta tante refuse de consulter. Insiste : « il faut que tu ailles chez le médecin ».','lazem trou7i 3end et-tbib|nti lazem trou7i 3end et-tbib|lazem trou7i lel-tbib|lazem trou7i 3end tbib|lazemlek trou7i 3end et-tbib','لازم تروحي عند الطبيب',
   'Lazem ne change pas. C’est trou7i, avec -i, qui s’adresse à une femme.',[
    ['lazem trou7 3end et-tbib','Trou7, sans -i, s’adresse à un homme. À ta tante : trou7i.'],['lazem nrou7 3end et-tbib','Nrou7 : c’est toi qui y vas.'],['ma trou7ich 3end et-tbib','Tu le lui déconseilles ! Il faut : lazem trou7i.'],['lazem trou7i l es-sbitar','Es-sbitar, c’est l’hôpital. Le médecin : et-tbib.']]]],
 surete:[['rak mrid ; raki mrida','M',MOSCOSO+'§ 2.4.3'],['7emma, fièvre','M',MOSCOSO+'§ 2.3.1.2 ; attesté aussi par une locutrice'],['es-sbitar, l’hôpital','M',MOSCOSO+'§ 2.3.4'],['kount mrid','C','kan à la place de ra-'],['rassi youja3ni, snani youja3ouni, yeddi touja3ni','R',ABSENT],['es-sekhana pour la fièvre','R','à comparer avec 7emma'],['men el-bare7, depuis hier','R','forme exacte à confirmer ; men yames, depuis hier, est relevé en annexe p. 21'],['lazem','R',ABSENT],['lazemlek, chez certains','R','variante acceptée, à confirmer']],
 demander:[['Tu as mal à la tête. Comment le dis-tu ? Et aux dents ?','rassi youja3ni ; snani youja3ouni',1],['Ton fils est brûlant. Que dis-tu au médecin ?','3andah es-sekhana ; 7emma accepté',1],['Ta mère est malade depuis hier. Comment l’annonces-tu ?','yemma raha mrida men el-bare7']]},

'v-emotions':{
 situation:'Tu retrouves la famille après une longue absence. Tu dis ta joie, ce qui t’a plu, qui t’a manqué, et tu calmes un ami vexé.',
 comparaison:[
  ['Rani fer7an','راني فرحان','Je suis content (un homme)'],
  ['Fre7t ki cheftek','فرحت كي شفتك','J’ai été content de te voir'],
  ['Mosta 3jebetni','مستا عجبتني','Mosta m’a plu'],
  ['Mosta 3jebetek?','مستا عجبتك؟','Mosta t’a plu ?']],
 repere:'Un état qui dure se dit avec ra- et un adjectif : rani fer7an. Un sentiment né d’un événement se dit avec un verbe au passé : fre7t. Pour « plaire », c’est la chose qui fait l’action, et la personne se colle à la fin.',
 etapes:[
  ['Comment tu te sens','L’adjectif s’accorde avec toi : fer7an, fer7ana, fer7anin. Donne la raison avec 3la khater, parce que.',[
   ['Rani fer7ana','راني فرحانة','Je suis contente (une femme)'],['Rana fer7anin','رانا فرحانين','Nous sommes contents'],['Rani 3ayyan, 3la khater khdemt bezzaf','راني عيّان، على خاطر خدمت بزّاف','Je suis fatigué, parce que j’ai beaucoup travaillé (un homme)']]],
  ['Ce qui t’a plu','Le film m’a plu : el-film 3jebni. Mosta, féminin : 3jebetni. Ne commence pas par « je » : c’est la chose qui plaît, et -ni veut dire « me ».',[
   ['El-film 3jebni','الفيلم عجبني','Le film m’a plu'],['Ed-dar 3jebetni bezzaf','الدار عجبتني بزّاف','La maison m’a beaucoup plu']]],
  ['Le manque, la peur, la colère','Pour le manque, le darija fait l’inverse du français : « ma mère me manque » se dit twa77echt yemma, avec « je » comme sujet. Pour calmer quelqu’un, reprends l’interdiction : ma tez3efch.',[
   ['Twa77echt yemma','توحّشت يمّا','Ma mère me manque'],['Rani khayef men el-b7ar','راني خايف من البحر','J’ai peur de la mer (un homme)'],['Ma tez3efch 3liya','ما تزعفش عليّا','Ne sois pas fâché contre moi (à un homme)']]]],
 essais:[
  ['Tu es une femme et ton frère vient d’arriver. Dis « je suis contente parce que mon frère est venu ».',croise(['rani fer7ana','ana rani fer7ana','ana fer7ana'],['khouya dja','dja khouya'],['3la khater']).join('|'),'راني فرحانة على خاطر خويا جا',
   'Une femme dit fer7ana. Après 3la khater, mets une phrase complète : khouya dja.',[
    ['rani fer7an 3la khater khouya dja','Fer7an : c’est un homme qui parle.'],['rani fer7ana 3la khater khouya ydji','Ydji est au présent. Il est venu : dja.'],['rani za3fana 3la khater khouya dja','Za3fana veut dire « fâchée ».'],['rani fer7ana 3la khater khti djat','Khti, c’est ta sœur. Ton frère : khouya dja.']]],
  ['On te demande ton avis sur la ville. Réponds : « Mosta m’a beaucoup plu ».','mosta 3jebetni bezzaf|3jebetni mosta bezzaf|3jebetni bezzaf mosta','مستا عجبتني بزّاف',
   'Une ville est féminine : 3jebetni. Et -ni, à la fin, veut dire « me ».',[
    ['mosta 3jebni bezzaf','3jebni va avec un masculin, comme el-film. Mosta : 3jebetni.'],['mosta 3jebetek bezzaf','-ek : elle t’a plu, à toi. À moi : -ni.'],['mosta ma 3jebetnich','Tu dis qu’elle ne t’a pas plu.'],['mosta 3jebetna bezzaf','-na : elle nous a plu. À moi : -ni.']]],
  ['Au téléphone, depuis la France, dis « ma grand-mère me manque ».','twa77echt 7anna|rani twa77echt 7anna|ana twa77echt 7anna|twa77echt 7anna bezzaf','توحّشت حنّا',
   'C’est toi le sujet : twa77echt. La personne qui manque vient après, sans mot de liaison.',[
    ['7anna twa77chetni','Là, c’est ta grand-mère à qui tu manques.'],['twa77echna 7anna','-na : elle nous manque. À moi seul : twa77echt.'],['twa77echt yemma','Yemma, c’est ta mère. Ta grand-mère : 7anna.'],['7ebbit 7anna','7ebbit veut dire « j’ai aimé ». Le manque : twa77echt.']]],
  ['Ton ami est vexé. Calme-le : « ne te fâche pas, je ne t’ai pas oublié ».','ma tez3efch ma nsitekch|ma tez3efch ana ma nsitekch|ma tez3efch 3liya ma nsitekch|ma tez3efch rani ma nsitekch','ما تزعفش، ما نسيتكش',
   'Deux négations. L’interdiction garde le t- : ma tez3efch. Puis le passé, nsit, avec -ek, « te », avant le -ch.',[
    ['ma tez3efch nsitek','Tu lui dis que tu l’as oublié ! Entoure le verbe : ma nsitekch.'],['ma tez3fich ma nsitekch|ma tezze3fich ma nsitekch','La marque -i s’adresse à une femme.'],['ma tez3efch ma nensakch','Nensak est au présent. Je ne t’ai pas oublié : ma nsitekch.'],['ma tez3efch ma nsitich','Il manque « te » : nsit, puis -ek, puis -ch.']]]],
 surete:[['yefre7, se réjouir','M',MOSCOSO+'§ 2.2.8'],['3la khater, parce que','M',MOSCOSO+'§ 2.3.4'],['nkhle3t, j’ai pris peur (à reconnaître)','O',GUERRERO+'§ 4.7'],['fer7an, fer7ana, fer7anin','C','modèle des adjectifs du cours'],['fre7t','C','même verbe que yefre7, au passé'],['ma nsitekch','C','nsit, -ek et ma … ch'],['3jebni, 3jebetni','R',ABSENT],['twa77echt yemma','R',ABSENT],['ma tez3efch 3liya','R',ABSENT],['khayef men','R',ABSENT]],
 demander:[['Quelqu’un de ta famille est loin et te manque. Que lui dis-tu au téléphone ?','twa77echtek',1],['Ton ami est vexé. Comment le calmes-tu ?','ma tez3efch'],['Un film t’a plu. Une ville aussi. Comment le dis-tu ?','3jebni ; 3jebetni']]},

'v-argent':{
 situation:'Tu fais des courses avec un cousin. Il faut demander un prix, trouver de la monnaie, insister pour payer, puis régler une petite dette.',
 comparaison:[
  ['Ghedwa nkhelles el-7sab','غدوة نخلّص الحساب','Demain, je paie l’addition'],
  ['Khellest el-7sab','خلّصت الحساب','J’ai payé l’addition'],
  ['Sellef li alf dinar','سلّف لي ألف دينار','Prête-moi mille dinars (à un homme)'],
  ['Nrejje3 lek alf dinar','نرجّع لك ألف دينار','Je te rends mille dinars']],
 repere:'L’argent va dans un sens ou dans l’autre, et c’est le petit mot après le verbe qui le dit : li, à moi ; lek, à toi. Sellef li, prête-moi ; nrejje3 lek, je te rends.',
 etapes:[
  ['Demander et discuter un prix','Ch7al suffit pour « combien ». Hada pour un objet masculin, hadi pour un féminin. Ghali est relevé à Mostaganem pour « cher ».',[
   ['Ch7al hada?','شحال هادا؟','C’est combien ?'],['Rah ghali','راه غالي','C’est cher'],['Nqes li chwiya','نقص لي شويّة','Baisse-moi un peu le prix']]],
  ['Payer et rendre la monnaie','Es-serf, c’est la monnaie. Pour préciser laquelle, ajoute nta3 et le billet : es-serf nta3 mya dinar, la monnaie de cent dinars, est relevé à Mostaganem.',[
   ['3andek es-serf?','عندك الصرف؟','Tu as de la monnaie ?'],['Es-serf nta3 mya dinar','الصرف نتاع مية دينار','La monnaie de cent dinars'],['Khellini nkhelles ana','خلّيني نخلّص أنا','Laisse-moi payer (à un homme)']]],
  ['Prêter, rendre','Celui qui demande dit sellef li. Celui qui promet dit nrejje3 lek. Attention aux grands nombres : beaucoup de gens comptent encore en centimes. En cas de doute, fais répéter le prix.',[
   ['Sellef li alf dinar','سلّف لي ألف دينار','Prête-moi mille dinars (à un homme)'],['Nrejje3houm lek ghedwa','نرجّعهم لك غدوة','Je te les rends demain']]]],
 essais:[
  ['Tu montres un sac au marché et le prix te surprend. Dis « c’est combien ? c’est cher ! »','ch7al hada rah ghali|ch7al hada hada ghali|ch7al hada ghali|ch7al hada ghali bezzaf|b ch7al hada rah ghali|ch7al rah ghali|ch7al hada rah ghali bezzaf','شحال هادا؟ راه غالي!',
   'Ch7al demande le prix. Rah ghali : un état, donc ra-.',[
    ['chta hada rah ghali','Chta veut dire « quoi ». Pour un prix : ch7al.'],['ch7al hada rah rkhis','Rkhis veut dire « pas cher ».'],['ch7al hada ma rahch ghali','Tu dis que ce n’est pas cher.'],['win hada rah ghali','Win demande « où ». Un prix : ch7al.']]],
  ['Tu paies avec un gros billet. Demande au marchand : « tu as la monnaie de deux mille ? »','3andek es-serf nta3 alfin|3andek serf nta3 alfin|3andek es-serf ta3 alfin|3andek es-serf nta3 alfin dinar|3andek serf alfin','عندك الصرف نتاع ألفين؟',
   '3andek, tu as. Nta3 relie la monnaie au billet : alfin, deux mille.',[
    ['3andek es-serf nta3 alf','Alf : mille. Deux mille : alfin.'],['3andi es-serf nta3 alfin','3andi : c’est toi qui l’as. Au marchand : 3andek.'],['ma 3andekch es-serf nta3 alfin','Tu affirmes qu’il n’en a pas. Pour demander simplement : 3andek.'],['3andek ed-drahem nta3 alfin','Ed-drahem, c’est l’argent en général. La monnaie : es-serf.']]],
  ['Ton cousin sort son argent. Insiste : « laisse-moi payer l’addition ».','khellini nkhelles el-7sab|khellini nkhelles ana el-7sab|khellini ana nkhelles el-7sab|khellini nkhelles el-7sab ana','خلّيني نخلّص الحساب',
   'Khellini, laisse-moi. Puis c’est toi qui paies : nkhelles, avec n-.',[
    ['khellini tkhelles el-7sab','Tkhelles : tu paies ou elle paie. Toi : nkhelles.'],['khellih ykhelles el-7sab','Khellih : « laisse-le », lui. Laisse-moi : khellini.'],['ma nkhellesch el-7sab','Tu dis que tu ne paies pas !'],['khellini khellest el-7sab','Khellest est au passé. Après khellini, le présent : nkhelles.']]],
  ['Il te manque de quoi payer. Demande et promets : « prête-moi mille dinars, je te les rends demain ».',croise(['sellef li alf dinar','sellefni alf dinar'],['nrejje3houm lek ghedwa','ghedwa nrejje3houm lek','nrejje3 lek ghedwa','nreddhoum lek ghedwa','ghadi nrejje3houm lek ghedwa'],['','w']).join('|'),'سلّف لي ألف دينار، نرجّعهم لك غدوة',
   'Li : l’argent vient vers toi. Lek : il repart vers lui. -houm, « les », remplace les dinars.',[
    ['sellef lek alf dinar nrejje3houm li ghedwa','Li et lek sont inversés. Prête-moi : li ; je te les rends : lek.'],['sellef li alf dinar trejje3houm lek ghedwa','Trejje3 : tu rends ou elle rend. Toi : nrejje3.'],['sellef li alf dinar rejje3thoum lek el-bare7','Tu dis que tu les as rendus hier. Demain : nrejje3houm lek ghedwa.'],['sellef li alfin dinar nrejje3houm lek ghedwa','Alfin : deux mille. Mille : alf.']]]],
 surete:[['es-serf nta3 mya dinar, la monnaie de cent dinars','M',MOSCOSO+'§ 2.4.2.1'],['ghali, cher','M',MOSCOSO+'§ 2.3.4'],['alfin, deux mille','M',MOSCOSO+'§ 2.3.1.3'],['ch7al, combien','M',MOSCOSO+'§ 2.3.6'],['khelles, payer','O',CORVAM],['nrejje3houm lek','C','-houm et lek, modèles du cours'],['sellef li','R',ABSENT],['sellefni, nreddhoum','R','variantes acceptées, à confirmer'],['khellini nkhelles','R',ABSENT],['nqes li chwiya','R',ABSENT],['compter en centimes','R','usage à préciser avec la famille']],
 demander:[['Tu n’as pas assez d’argent. Demande mille dinars à ton frère et promets de les rendre.','sellef li alf dinar, nrejje3houm lek ghedwa',1],['Ton cousin veut payer à ta place. Que dis-tu ?','khellini nkhelles ana'],['Un kilo de viande coûte combien, en ce moment ? (Noter si la personne compte en dinars ou en centimes.)','aucune forme proposée']]}
};

// Mots nouveaux ou variantes que le reste du cours n'enseigne pas : ils ne sont acceptés qu'ici, et leur niveau est dit
const MOTS=[['nendjem','je peux','C','même verbe que yendjem, relevé à Mostaganem, § 2.3.2.2'],['el-7emma','la fièvre','M',MOSCOSO+'§ 2.3.1.2'],['ddokhli','entre (à une femme)','M',MOSCOSO+'§ 2.1.2.5'],['ggo3di','assieds-toi (à une femme)','C','même consonne double que ddokhli'],['khellest','j’ai payé','C','même verbe que khelles, conjugué comme kemmel'],['baghi, baghya','qui veut','M',MOSCOSO+'§ 2.4.3 et annexe p. 20'],['sellefni','prête-moi','R',ABSENT],['nreddhoum','je les rends','R',ABSENT],['lazemlek','il te faut','R',ABSENT]];

// Typographie française : pas de « : » ni de « ? » tout seul en début de ligne sur un petit écran
const fin=t=>t.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'),ligne=([d,a,f])=>[d,a,fin(f)];
for(const g of Object.values(GUIDES)){g.situation=fin(g.situation);g.repere=fin(g.repere);g.comparaison=g.comparaison.map(ligne);g.etapes=g.etapes.map(([t,x,ex])=>[fin(t),fin(x),ex.map(ligne)]);g.essais=g.essais.map(([cue,ok,a,regle,err])=>[fin(cue),ok,a,fin(regle),err.map(([l,d])=>[l,fin(d)])])}

// Dans le navigateur, les neuf cours rejoignent ceux des étapes 1 à 3
if(typeof METHODE!='undefined'&&METHODE.GUIDES)Object.assign(METHODE.GUIDES,GUIDES);
return{GUIDES,MOTS}})();
if(typeof module!='undefined')module.exports=WahGuidesDemander;
