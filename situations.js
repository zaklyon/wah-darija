// Les objectifs et les explications sont propres aux défis. Le texte en darija,
// le sens et l'audio ont une seule source dans le cours. Vérifié par situations.test.mjs.
const SITUATIONS=[
 ['Au marché','Acheter des pommes de terre',[
  ['Ch7al el-kilo?','Le vendeur te montre les pommes de terre. Demande le prix au kilo.','Ch7al demande « combien ». El-kilo précise pour quelle quantité tu veux connaître le prix.',["Combien le demi-kilo ?", "Combien les deux kilos ?"]],
  ['Ghali bezzaf!','Le prix annoncé dépasse ton budget. Dis que tu trouves ça trop cher.','Ghali signifie « cher ». Bezzaf renforce le mot qui précède. Ici, le prix est excessif.',["Ce n’est pas cher !", "C’était trop cher !"]],
  ['3tini zouj kilo batata','Vous êtes tombés d’accord. Demande deux kilos de pommes de terre.','Après 3tini (« donne-moi »), indique la quantité, zouj kilo, puis le produit, batata.',["Donne-moi un kilo de pommes de terre", "Donne-moi deux kilos de tomates"]]
 ]],
 ['Au café','Commander pour deux',[
  ['Zouj qhawi','Tu es avec un ami. Commande un café pour chacun.','Zouj donne le nombre et qhawi est le pluriel de qahwa. Tu commandes deux cafés.',["Deux thés", "Trois cafés"]],
  ['Qahwa bla sokkor','Pour le tien, précise que tu ne veux pas de sucre.','Bla exprime l’absence. Bla sokkor veut dire « sans sucre ».',["Un café avec du sucre", "Un thé sans sucre"]],
  ['3tini chwiya ma','Tu as encore soif. Demande aussi un peu d’eau.','Chwiya exprime une petite quantité. Ici, ma désigne l’eau.',["Donne-moi beaucoup d’eau", "Donne-moi un peu de lait"]]
 ]],
 ['Quand ça va trop vite','Faire ralentir et répéter',[
  ['Nehder chwiya bed-darja','Un cousin te demande si tu parles darija. Dis que tu en parles un peu.','Nehder veut dire « je parle ». Chwiya nuance ta réponse sans dire que tu ne parles pas du tout.',["Je comprends un peu le darija", "Je parle bien le darija"]],
  ['Ma fhemtch, 3awed','Tu as raté toute sa phrase. Dis que tu n’as pas compris et demande de répéter.','Ma…ch encadre fhemt pour dire que tu n’as pas compris. 3awed demande de recommencer.',["J’ai compris, répète", "Je n’ai pas entendu, répète"]],
  ['Hder bel-3qel','Il recommence aussi vite. Demande-lui de parler doucement.','Hder demande de parler. Bel-3qel précise la manière, doucement. Tu changes le débit.',["Répète doucement", "Parle plus vite"]]
 ]],
 ['Les retrouvailles','Saluer la famille',[
  ['Msa l-kheir 3likoum','Tu arrives le soir chez tes cousins. Salue tout le monde.','Msa l-kheir est le salut du soir. Ici, 3likoum s’adresse à tout le groupe.',["Bonjour à vous", "Bonsoir à toi"]],
  ['Ki raki, labas?','Demande à ta cousine si elle va bien.','Raki s’adresse à une femme. Pour poser la question à un homme, le cours emploie rak.',["Comment vas-tu, ça va ? (à un homme)", "Comment va-t-elle, ça va ?"]],
  ['Rani ghaya, el-7amdoullah','Elle te retourne la question. Réponds que tu vas très bien en remerciant Dieu.','Rani donne de tes nouvelles. Ghaya exprime ici que tu vas très bien.',["Elle va très bien, Dieu merci", "Nous allons très bien, Dieu merci"]]
 ]],
 ['En famille','Présenter ses proches',[
  ['Hadi yemma','Sur une photo, montre ta mère et présente-la.','Hadi sert ici à présenter une femme. Yemma désigne ta mère.',["C’est sa mère", "C’est ma sœur"]],
  ['Hada khouya','Ton cousin désigne le garçon à côté. Présente ton frère.','Compare hada et hadi. Pour ton frère, khouya, on emploie hada.',["C’est ton frère", "C’est mon père"]],
  ['3andek khout?','À ton tour, demande à ton cousin s’il a des frères et sœurs.','3andek interroge sur ce que l’autre a. Pour parler de toi, tu entendras 3andi.',["Il a des frères et sœurs ?", "Tu as des enfants ?"]]
 ]],
 ['En ville','Trouver le port et prendre le bus',[
  ['Win rah el-port?','Tu viens de descendre du train. Demande à un passant où est le port.','Win demande le lieu. Le mot qui suit rah indique ce que tu cherches.',["Où est la plage ?", "Où est l’hôpital ?"]],
  ['Winta ydji el-kar?','Le passant te conseille le bus. Demande quand il arrive.','Winta pose une question sur le moment. Win aurait demandé un lieu.',["Quand part le bus ?", "Où arrive le bus ?"]],
  ['Arwa7 m3aya','Ton frère veut aussi aller au port. Propose-lui de venir avec toi.','Arwa7 invite à venir. M3aya ajoute « avec moi ».',["Venez avec moi", "Viens avec lui"]]
 ]],
 ['Au téléphone','Fixer un rendez-vous',[
  ['Winta tdji?','Un ami prévoit une visite. Demande-lui quand il vient.','Winta veut dire « quand ». Tdji concerne la personne à qui tu parles.',["Quand vient-il ?", "Où vas-tu ?"]],
  ['Ch7al es-sa3a?','Avant de choisir un train, vérifie l’heure qu’il est.','Ch7al s’utilise aussi pour l’heure. Es-sa3a indique que tu ne demandes pas un prix.',["À quelle heure viens-tu ?", "Il est déjà tard ?"]],
  ['Ndji ghedwa es-sba7','Vous inversez les rôles. Annonce que tu arriveras demain matin.','Ndji signifie « je viens ». Ghedwa donne le jour, es-sba7 le moment de la journée.',["Je viens demain soir", "Je viens ce matin"]]
 ]],
 ['À la maison','Recevoir un invité',[
  ['Dkhol, mer7ba bik','Un ami sonne à la porte. Invite-le à entrer et souhaite-lui la bienvenue.','Dkhol invite à entrer. Mer7ba bik accueille la personne.',["Entrez, soyez les bienvenus", "Entre, tu es chez toi"]],
  ['G3od w chrob latay','Montre-lui une chaise et propose-lui du thé.','Les deux invitations, g3od et chrob, sont reliées par w, « et ».',["Assieds-toi et bois du café", "Assieds-toi et apporte le thé"]],
  ['Beslama, thella f rou7ek','Ton ami s’en va. Dis-lui au revoir et de prendre soin de lui.','Après beslama, thella f rou7ek ajoute une attention personnelle.',["Au revoir, prends soin de lui", "Au revoir, prenez soin de vous"]]
 ]],
 ['Après la balade','Raconter sa journée',[
  ['El-bare7 kherejt m3a s7abi','Raconte que tu es sorti avec tes amis hier.','El-bare7 situe l’histoire hier. Kherejt parle de ta propre sortie.',["Hier je suis sorti avec mon ami", "Hier je suis sorti avec mes frères"]],
  ['Men ba3d mchina n7awsou','Poursuis en disant que vous êtes ensuite allés vous promener.','Men ba3d fait avancer ton récit. Mchina indique que vous étiez plusieurs.',["Avant ça, on est allés se promener", "Ensuite ils sont allés se promener"]],
  ['F el-lekher rje3na 3la rejlina','Termine ton récit en précisant que vous êtes rentrés à pied.','F el-lekher marque la fin. 3la rejlina dit comment vous êtes rentrés.',["À la fin ils sont rentrés à pied", "À la fin on est rentrés en bus"]]
 ]],
 ['Un imprévu','Reporter une visite',[
  ['Lazem nrou7 derwek','Tu viens de recevoir un appel. Explique que tu dois partir maintenant.','Lazem marque la nécessité. Derwek précise que c’est maintenant.',["Il faut que tu partes maintenant", "Je peux partir maintenant"]],
  ['Ma neqderch nebqa','Ton ami insiste. Réponds que tu ne peux pas rester.','Ma neqderch exprime l’impossibilité. Nebqa précise ce que tu ne peux pas faire.',["Je ne veux pas rester", "Je ne peux pas partir"]],
  ['Neqder ndji ghedwa?','Propose de revenir demain en demandant la permission.','Sans ma…ch, neqder signifie « je peux ». La question sert ici à demander l’accord.',["Tu peux venir demain ?", "Je peux venir ce soir ?"]]
 ]],
 ['La photo','Décrire et comparer',[
  ['Chkoun hadik el-mra et-twila?','Une grande femme apparaît au fond de la photo. Demande qui c’est.','Chkoun demande une identité. Hadik désigne la personne que tu montres au loin.',["Qui est cette petite femme ?", "Où est cette grande femme ?"]],
  ['Khouya twil w d3if','Ton frère est difficile à repérer. Dis qu’il est grand et mince.','Twil donne sa taille, d3if décrit ici sa silhouette. W relie les deux qualités.',["Mon frère est grand et fort", "Mon frère est petit et mince"]],
  ['Khti kber menni b 3amin','On vous prend pour des jumeaux. Précise que ta sœur a deux ans de plus que toi.','Kber menni indique qui est plus âgé. B 3amin donne l’écart de deux ans.',["Ma sœur a deux ans de moins que moi", "Mon frère a deux ans de plus que moi"]]
 ]],
 ['Une clé perdue','Obtenir de l’aide',[
  ['Semma7li, ghlett','Tu viens de prendre la mauvaise clé. Excuse-toi pour ton erreur.','Semma7li présente l’excuse. Ghlett reconnaît l’erreur.',["Excuse-moi, tu t’es trompé", "Excuse-moi, je me suis perdu"]],
  ['Weddert el-mefta7 nta3i','Après avoir vidé tes poches, annonce que tu as perdu ta clé.','El-mefta7 désigne la clé et nta3i précise qu’elle est à toi.',["J’ai trouvé ma clé", "J’ai oublié ma clé"]],
  ['Teqder t3awenni, rabbi ykhellik?','Demande poliment à ton voisin s’il peut t’aider.','Teqder ouvre la demande. Rabbi ykhellik l’adoucit, comme « s’il te plaît » dans cette situation.',["Tu peux l’aider, s’il te plaît ?", "Vous pouvez m’aider, s’il vous plaît ?"]]
 ]],
 ['Une discussion','Nuancer son avis',[
  ['Rani m3ak f hadi','Ton ami fait une première proposition. Dis que tu es d’accord sur ce point.','F hadi limite ton accord à ce point précis.',["Je ne suis pas d’accord avec toi là-dessus", "Il est d’accord avec toi là-dessus"]],
  ['Men jiha 3andek el-7eqq, men jiha la','Sa deuxième idée te convainc à moitié. Explique que tu es partagé.','Les deux men jiha permettent d’opposer deux points de vue dans la même phrase.',["D’un côté j’ai raison, d’un autre non", "D’un côté il a raison, d’un autre non"]],
  ['Balak ydji, balak la','Vous attendez un autre ami. Dis que tu n’es pas sûr qu’il viendra.','La répétition de balak présente deux possibilités, sa venue ou son absence.',["Peut-être que tu viendras, peut-être pas", "Peut-être qu’il partira, peut-être pas"]]
 ]],
 ['Jour de match','Retrouver les copains',[
  ['Win nitlaqaw el-youm?','Le match approche. Demande où vous vous retrouvez aujourd’hui.','Win demande le lieu. Nitlaqaw parle de vous retrouver ensemble.',["Où est-ce qu’on se retrouve demain ?", "Quand est-ce qu’on se retrouve aujourd’hui ?"]],
  ['Rani f et-trig, khems dqayeq','On t’attend déjà. Annonce que tu es en route et que tu arrives dans cinq minutes.','F et-trig indique que tu es en chemin. Khems dqayeq donne le délai.',["Je suis en route, dix minutes", "Il est en route, cinq minutes"]],
  ['Rbe7na zouj l wa7ed','Après le match, annonce votre victoire deux à un.','Rbe7na signifie « on a gagné ». Zouj l wa7ed donne le score.',["On a perdu deux à un", "On a gagné deux à zéro"]]
 ]],
 ['Un ami déçu','Trouver les mots pour le soutenir',[
  ['Qelbi m3ak','Un ami t’annonce une mauvaise nouvelle. Dis que tu es de tout cœur avec lui.','Qelbi veut dire « mon cœur ». L’expression entière sert à témoigner ton soutien.',["Je suis de tout cœur avec lui", "Nous sommes de tout cœur avec toi"]],
  ['Khirha f ghirha','Il vient de manquer une occasion. Dis-lui que ce sera pour une prochaine fois.','Cette formule aide à relativiser une occasion manquée. Elle se comprend dans son ensemble.',["C’était la dernière fois", "Cette fois, c’est la bonne"]],
  ['Rabbi ysehhel 3lik','Il va retenter sa chance. Souhaite-lui que Dieu lui facilite les choses.','La formule exprime un souhait pour ton interlocuteur. 3lik s’adresse à lui.',["Que Dieu lui facilite les choses", "Que Dieu nous facilite les choses"]]
 ]],
 ['Entre deux pays','Parler de ses origines',[
  ['Tzadit f Fransa, bessa7 asli men Mosta','Dans ce rôle, tu es né en France et tes origines sont à Mosta. Présente-toi.','Bessa7 relie deux informations en les opposant. Asli men introduit les origines.',["Je suis né à Mosta, mais j’ai grandi en France", "Je suis né en France, mais mes origines sont d’Oran"]],
  ['Kbert bin zouj bouldan','Explique que tu as grandi entre deux pays.','Bin signifie « entre ». Zouj bouldan précise qu’il s’agit de deux pays.',["J’ai voyagé entre deux pays", "J’ai grandi entre deux villes"]],
  ['Ki ndji, n7ess rou7i f dari','Dis qu’à chaque visite, tu te sens chez toi.','Ki ndji situe le moment. N7ess rou7i exprime ce que tu ressens.',["Quand je viens, je me sens chez toi", "Quand je viens, je ne me sens pas chez moi"]]
 ]]
];
