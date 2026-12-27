// Les objectifs et les explications sont propres aux défis. Le texte en darija,
// le sens et l'audio ont une seule source dans le cours. Vérifié par situations.test.mjs.
const SITUATIONS=[
 ['Au marché','Acheter des pommes de terre',[
  ['Ch7al el-kilo?','Le vendeur te montre les pommes de terre. Demande le prix au kilo.','Ch7al demande « combien ». El-kilo précise pour quelle quantité tu veux connaître le prix.'],
  ['Ghali bezzaf!','Le prix annoncé dépasse ton budget. Dis que tu trouves ça trop cher.','Ghali signifie « cher ». Bezzaf renforce le mot qui précède. Ici, le prix est excessif.'],
  ['3tini zouj kilo batata','Vous êtes tombés d’accord. Demande deux kilos de pommes de terre.','Après 3tini (« donne-moi »), indique la quantité, zouj kilo, puis le produit, batata.']
 ]],
 ['Au café','Commander pour deux',[
  ['Zouj qhawi','Tu es avec un ami. Commande un café pour chacun.','Zouj donne le nombre et qhawi est le pluriel de qahwa. Tu commandes deux cafés.'],
  ['Qahwa bla sokkor','Pour le tien, précise que tu ne veux pas de sucre.','Bla exprime l’absence. Bla sokkor veut dire « sans sucre ».'],
  ['3tini chwiya ma','Tu as encore soif. Demande aussi un peu d’eau.','Chwiya exprime une petite quantité. Ici, ma désigne l’eau.']
 ]],
 ['Quand ça va trop vite','Faire ralentir et répéter',[
  ['Nehder chwiya bed-darja','Un cousin te demande si tu parles darija. Dis que tu en parles un peu.','Nehder veut dire « je parle ». Chwiya nuance ta réponse sans dire que tu ne parles pas du tout.'],
  ['Ma fhemtch, 3awed','Tu as raté toute sa phrase. Dis que tu n’as pas compris et demande de répéter.','Ma…ch encadre fhemt pour dire que tu n’as pas compris. 3awed demande de recommencer.'],
  ['Hder bel-3qel','Il recommence aussi vite. Demande-lui de parler doucement.','Hder demande de parler. Bel-3qel précise la manière, doucement. Tu changes le débit.']
 ]],
 ['Les retrouvailles','Saluer la famille',[
  ['Msa l-kheir 3likoum','Tu arrives le soir chez tes cousins. Salue tout le monde.','Msa l-kheir est le salut du soir. Ici, 3likoum s’adresse à tout le groupe.'],
  ['Ki raki, labas?','Demande à ta cousine si elle va bien.','Raki s’adresse à une femme. Pour poser la question à un homme, le cours emploie rak.'],
  ['Rani ghaya, el-7amdoullah','Elle te retourne la question. Réponds que tu vas très bien en remerciant Dieu.','Rani donne de tes nouvelles. Ghaya exprime ici que tu vas très bien.']
 ]],
 ['En famille','Présenter ses proches',[
  ['Hadi yemma','Sur une photo, montre ta mère et présente-la.','Hadi sert ici à présenter une femme. Yemma désigne ta mère.'],
  ['Hada khouya','Ton cousin désigne le garçon à côté. Présente ton frère.','Compare hada et hadi. Pour ton frère, khouya, on emploie hada.'],
  ['3andek khout?','À ton tour, demande à ton cousin s’il a des frères et sœurs.','3andek interroge sur ce que l’autre a. Pour parler de toi, tu entendras 3andi.']
 ]],
 ['En ville','Trouver le port et prendre le bus',[
  ['Win rah el-port?','Tu viens de descendre du train. Demande à un passant où est le port.','Win demande le lieu. Le mot qui suit rah indique ce que tu cherches.'],
  ['Winta ydji el-kar?','Le passant te conseille le bus. Demande quand il arrive.','Winta pose une question sur le moment. Win aurait demandé un lieu.'],
  ['Arwa7 m3aya','Ton frère veut aussi aller au port. Propose-lui de venir avec toi.','Arwa7 invite à venir. M3aya ajoute « avec moi ».']
 ]],
 ['Au téléphone','Fixer un rendez-vous',[
  ['Winta tdji?','Un ami prévoit une visite. Demande-lui quand il vient.','Winta veut dire « quand ». Tdji concerne la personne à qui tu parles.'],
  ['Ch7al es-sa3a?','Avant de choisir un train, vérifie l’heure qu’il est.','Ch7al s’utilise aussi pour l’heure. Es-sa3a indique que tu ne demandes pas un prix.'],
  ['Ndji ghedwa es-sba7','Vous inversez les rôles. Annonce que tu arriveras demain matin.','Ndji signifie « je viens ». Ghedwa donne le jour, es-sba7 le moment de la journée.']
 ]],
 ['À la maison','Recevoir un invité',[
  ['Dkhol, mer7ba bik','Un ami sonne à la porte. Invite-le à entrer et souhaite-lui la bienvenue.','Dkhol invite à entrer. Mer7ba bik accueille la personne.'],
  ['G3od w chrob latay','Montre-lui une chaise et propose-lui du thé.','Les deux invitations, g3od et chrob, sont reliées par w, « et ».'],
  ['Beslama, thella f rou7ek','Ton ami s’en va. Dis-lui au revoir et de prendre soin de lui.','Après beslama, thella f rou7ek ajoute une attention personnelle.']
 ]],
 ['Après la balade','Raconter sa journée',[
  ['El-bare7 kherejt m3a s7abi','Raconte que tu es sorti avec tes amis hier.','El-bare7 situe l’histoire hier. Kherejt parle de ta propre sortie.'],
  ['Men ba3d mchina n7awsou','Poursuis en disant que vous êtes ensuite allés vous promener.','Men ba3d fait avancer ton récit. Mchina indique que vous étiez plusieurs.'],
  ['F el-lekher rje3na 3la rejlina','Termine ton récit en précisant que vous êtes rentrés à pied.','F el-lekher marque la fin. 3la rejlina dit comment vous êtes rentrés.']
 ]],
 ['Un imprévu','Reporter une visite',[
  ['Lazem nrou7 derwek','Tu viens de recevoir un appel. Explique que tu dois partir maintenant.','Lazem marque la nécessité. Derwek précise que c’est maintenant.'],
  ['Ma neqderch nebqa','Ton ami insiste. Réponds que tu ne peux pas rester.','Ma neqderch exprime l’impossibilité. Nebqa précise ce que tu ne peux pas faire.'],
  ['Neqder ndji ghedwa?','Propose de revenir demain en demandant la permission.','Sans ma…ch, neqder signifie « je peux ». La question sert ici à demander l’accord.']
 ]],
 ['La photo','Décrire et comparer',[
  ['Chkoun hadik el-mra et-twila?','Une grande femme apparaît au fond de la photo. Demande qui c’est.','Chkoun demande une identité. Hadik désigne la personne que tu montres au loin.'],
  ['Khouya twil w d3if','Ton frère est difficile à repérer. Dis qu’il est grand et mince.','Twil donne sa taille, d3if décrit ici sa silhouette. W relie les deux qualités.'],
  ['Khti kber menni b 3amin','On vous prend pour des jumeaux. Précise que ta sœur a deux ans de plus que toi.','Kber menni indique qui est plus âgé. B 3amin donne l’écart de deux ans.']
 ]],
 ['Une clé perdue','Obtenir de l’aide',[
  ['Semma7li, ghlett','Tu viens de prendre la mauvaise clé. Excuse-toi pour ton erreur.','Semma7li présente l’excuse. Ghlett reconnaît l’erreur.'],
  ['Weddert el-mefta7 nta3i','Après avoir vidé tes poches, annonce que tu as perdu ta clé.','El-mefta7 désigne la clé et nta3i précise qu’elle est à toi.'],
  ['Teqder t3awenni, rabbi ykhellik?','Demande poliment à ton voisin s’il peut t’aider.','Teqder ouvre la demande. Rabbi ykhellik l’adoucit, comme « s’il te plaît » dans cette situation.']
 ]],
 ['Une discussion','Nuancer son avis',[
  ['Rani m3ak f hadi','Ton ami fait une première proposition. Dis que tu es d’accord sur ce point.','F hadi limite ton accord à ce point précis.'],
  ['Men jiha 3andek el-7eqq, men jiha la','Sa deuxième idée te convainc à moitié. Explique que tu es partagé.','Les deux men jiha permettent d’opposer deux points de vue dans la même phrase.'],
  ['Balak ydji, balak la','Vous attendez un autre ami. Dis que tu n’es pas sûr qu’il viendra.','La répétition de balak présente deux possibilités, sa venue ou son absence.']
 ]],
 ['Jour de match','Retrouver les copains',[
  ['Win nitlaqaw el-youm?','Le match approche. Demande où vous vous retrouvez aujourd’hui.','Win demande le lieu. Nitlaqaw parle de vous retrouver ensemble.'],
  ['Rani f et-trig, khems dqayeq','On t’attend déjà. Annonce que tu es en route et que tu arrives dans cinq minutes.','F et-trig indique que tu es en chemin. Khems dqayeq donne le délai.'],
  ['Rbe7na zouj l wa7ed','Après le match, annonce votre victoire deux à un.','Rbe7na signifie « on a gagné ». Zouj l wa7ed donne le score.']
 ]],
 ['Un ami déçu','Trouver les mots pour le soutenir',[
  ['Qelbi m3ak','Un ami t’annonce une mauvaise nouvelle. Dis que tu es de tout cœur avec lui.','Qelbi veut dire « mon cœur ». L’expression entière sert à témoigner ton soutien.'],
  ['Khirha f ghirha','Il vient de manquer une occasion. Dis-lui que ce sera pour une prochaine fois.','Cette formule aide à relativiser une occasion manquée. Elle se comprend dans son ensemble.'],
  ['Rabbi ysehhel 3lik','Il va retenter sa chance. Souhaite-lui que Dieu lui facilite les choses.','La formule exprime un souhait pour ton interlocuteur. 3lik s’adresse à lui.']
 ]],
 ['Entre deux pays','Parler de ses origines',[
  ['Tzadit f Fransa, bessa7 asli men Mosta','Dans ce rôle, tu es né en France et tes origines sont à Mosta. Présente-toi.','Bessa7 relie deux informations en les opposant. Asli men introduit les origines.'],
  ['Kbert bin zouj bouldan','Explique que tu as grandi entre deux pays.','Bin signifie « entre ». Zouj bouldan précise qu’il s’agit de deux pays.'],
  ['Ki ndji, n7ess rou7i f dari','Dis qu’à chaque visite, tu te sens chez toi.','Ki ndji situe le moment. N7ess rou7i exprime ce que tu ressens.']
 ]]
];
