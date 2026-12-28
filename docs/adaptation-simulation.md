# Simulation du moteur adaptatif

Fichier produit par `npm run simule:adaptation` : 5 profils, 14 jours, 8 tirages chacun.

**Ce que cela montre** : le moteur, qui ne connaît que les réponses notées dans le suivi, donne à chacun autre chose, et dans le bon sens.
**Ce que cela ne montre pas** : que de vraies personnes apprennent plus vite. Les élèves sont des programmes, leur vitesse d’apprentissage est une hypothèse (`APPREND` dans `tests/eleves.mjs`). Leurs réponses, elles, sont de vraies phrases corrigées par `correction.js`.

« Avant » est la composition de `seance.js` avant l’intégration, sans ses reprises d’erreur ni ses épreuves : elle compare le choix des exercices, pas les deux séances complètes. Et l’élève simulé ne lit jamais le cours avant de répondre, alors que l’app le propose : les résultats du débutant avec la composition d’avant sont donc plus sévères que la réalité.

## Ce que chacun reçoit, le premier jour et le dernier

| Profil | Jour | Réponses justes | Reconnaître | Écrire une phrase | À voix haute | Aide forte | Grammaire | Expression | Remédiation | Ancien réveillé |
|---|---|---|---|---|---|---|---|---|---|---|
| Débutant total | 1er | 53 % | 80 % | 0 % | 15 % | 99 % | 54 % | 3 % | 19 % | 0 % |
| Débutant total | 14e | 68 % | 28 % | 2 % | 15 % | 78 % | 37 % | 28 % | 22 % | 1 % |
| Utilisateur avancé | 1er | 82 % | 8 % | 59 % | 23 % | 5 % | 36 % | 17 % | 17 % | 21 % |
| Utilisateur avancé | 14e | 84 % | 7 % | 50 % | 19 % | 6 % | 44 % | 14 % | 15 % | 12 % |
| Comprend, mais parle difficilement | 1er | 71 % | 21 % | 2 % | 14 % | 81 % | 52 % | 23 % | 21 % | 0 % |
| Comprend, mais parle difficilement | 14e | 84 % | 12 % | 17 % | 16 % | 46 % | 38 % | 30 % | 16 % | 3 % |
| Lacunes en grammaire | 1er | 61 % | 17 % | 22 % | 15 % | 64 % | 37 % | 10 % | 42 % | 12 % |
| Lacunes en grammaire | 14e | 83 % | 11 % | 18 % | 17 % | 39 % | 48 % | 17 % | 18 % | 9 % |
| Reprise après trois mois | 1er | 53 % | 20 % | 2 % | 16 % | 99 % | 41 % | 1 % | 26 % | 55 % |
| Reprise après trois mois | 14e | 84 % | 10 % | 23 % | 17 % | 36 % | 37 % | 20 % | 16 % | 11 % |

« À voix haute » : dit, puis jugé par la personne elle-même ; cela n’est jamais compté comme une preuve. « Aide forte » : règle, exemple ou indice montrés d’office. « Ancien réveillé » : une chose déjà sue, dans une phrase nouvelle.

## Moteur et composition d’avant, moyenne des quatorze jours

| Profil | | Réponses justes | À la bonne hauteur | Produire une phrase | Reconnaître |
|---|---|---|---|---|---|
| Débutant total | moteur | 63 % | 57 % | 4 % | 44 % |
| Débutant total | avant | 16 % | 12 % | 43 % | 7 % |
| Utilisateur avancé | moteur | 83 % | 64 % | 51 % | 8 % |
| Utilisateur avancé | avant | 87 % | 62 % | 64 % | 12 % |
| Comprend, mais parle difficilement | moteur | 79 % | 71 % | 6 % | 16 % |
| Comprend, mais parle difficilement | avant | 57 % | 57 % | 50 % | 7 % |
| Lacunes en grammaire | moteur | 78 % | 55 % | 21 % | 18 % |
| Lacunes en grammaire | avant | 48 % | 45 % | 61 % | 11 % |
| Reprise après trois mois | moteur | 69 % | 69 % | 19 % | 14 % |
| Reprise après trois mois | avant | 47 % | 50 % | 54 % | 7 % |

« À la bonne hauteur » : l’élève avait entre 40 et 92 % de chances de réussir, ni perdu d’avance ni gagné d’avance. Pour l’utilisateur avancé, le moteur n’apporte presque rien sur ce point : la composition d’avant va déjà droit aux dernières leçons, et c’est le cours qui manque de contenu plus difficile.

## Les deux règles fausses de l’élève aux lacunes en grammaire

Il oublie le « ch » de la négation et dit « ils » pour « nous ». Part des fois où la règle fausse s’applique encore, en fin de journée :

| Jour | Négation, moteur | Négation, avant | Personne, moteur | Personne, avant |
|---|---|---|---|---|
| 1er | 27 % | 85 % | 68 % | 70 % |
| 2e | 12 % | 85 % | 59 % | 70 % |
| 3e | 8 % | 85 % | 48 % | 70 % |
| 5e | 5 % | 85 % | 36 % | 70 % |
| 7e | 5 % | 85 % | 26 % | 70 % |
| 10e | 5 % | 85 % | 13 % | 70 % |
| 14e | 5 % | 85 % | 11 % | 70 % |

La baisse dépend de l’hypothèse `APPREND.regle` : une explication ciblée retire un cinquième de la règle fausse. Le modèle ne l’accorde qu’à une explication qui met les deux formes face à face, à un appui ou à un exercice qui vise cette règle, ce que la composition d’avant, simulée ici sans ses reprises, ne donne pas. **Cet écart est donc en partie posé d’avance** ; ce qui est mesuré, c’est que le moteur trouve les deux règles seul et dès les premiers jours.

## Une première séance pour chacun

### Débutant total

Besoin : partir de rien, reconnaître avant de produire, avec beaucoup d’aide.

Vu par le moteur avant la séance : débutant. conjugaison 0, grammaire 0, vocabulaire 0, compréhension 0, expression 0.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | Moi, toi, lui | choisir | une nouvelle leçon | Dis-le en darija · Toi, tu es de Mosta (à un homme) | nta men mosta | juste |
| 2 | Moi, toi, lui | dire | une nouvelle leçon | Moi, je suis de Mosta | ana men mosta | personne |
| 3 | La maison | choisir | une nouvelle leçon | El-7wayej rahoum f ____ · Les vêtements sont sur la terrasse | es-sta7 | juste |
| 4 | Moi, toi, lui | choisir | une nouvelle leçon | ____ men mosta · Toi, tu es de Mosta (à une femme) | nti | personne |
| 5 | Moi, toi, lui | choisir | la même leçon, une autre phrase | Dis en darija · Elle | hiya | personne |
| 6 | Moi, toi, lui | choisir | une règle à éclaircir | Elle, elle est de Mosta | hiya men mosta | juste |
| 7 | La famille | choisir | une nouvelle leçon | Ma femme | mrati | juste |
| 8 | La famille | choisir | une nouvelle leçon | ____ djaw ychoufouna · Les voisins sont venus nous voir | ej-jiran | juste |
| 9 | Celui-ci, celui-là | choisir | une nouvelle leçon | Demande « c’est qui, elle ? ». | chkoun hadi | juste |
| 10 | La maison | mot | une nouvelle leçon | La vaisselle | el-mma3en | inconnu |
| 11 | La maison | choisir | le même mot, autrement | Ana neghsel ____ · Moi, je lave la vaisselle | el-mma3en | mot |
| 12 | La famille | choisir | une nouvelle leçon | Grand, âgé | kbir | juste |
| 13 | La maison | mot | une nouvelle leçon | La chambre, la pièce | el-bit | inconnu |
| 14 | La famille | choisir | une nouvelle leçon | Mon cousin travaille au port | Weld 3ammi yekhdem f el-port | juste |
| 15 | Celui-ci, celui-là | choisir | une nouvelle leçon | had er-radjel ____ · Cet homme est mon oncle | 3ammi | juste |
| 16 | Celui-ci, celui-là | comprendre | une nouvelle leçon | hadik khalti | Celle-là, c’est ma tante | sens |
| 17 | Celui-ci, celui-là | choisir | une nouvelle leçon | Présente tes amis. | hadou s7abi | juste |

### Utilisateur avancé

Besoin : produire librement, ne pas refaire les bases.

Vu par le moteur avant la séance : avancé. conjugaison 5, grammaire 4,9, vocabulaire 4,8, compréhension 5, expression 5.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | J’ai, tu avais, il n’a pas | répondre en conversation | à réveiller, dans une phrase nouvelle | 3andek es-sekhana? · Non, tu n’as pas de fièvre. | la ma 3andich es-sekhana | manque |
| 2 | J’ai fini, elle a appelé | dire | pour consolider | Ma grand-mère n'a pas fini le travail | 7anna ma kemmletch el-khedma | juste |
| 3 | J’ai, tu avais, il n’a pas | comprendre | pour mieux comprendre | ma 3andkoumch el-waqt | Vous n'avez pas le temps | juste |
| 4 | J’ai, tu avais, il n’a pas | corriger | la même leçon, une autre phrase | La phrase en darija ne dit pas ceci. Réécris-la correctement. · ma 3andhoumch el-waqt · Tu n'as pas le temps (à une femme) | ma 3andekch el-waqt | juste |
| 5 | Les mots qui font naturel | dire | une nouvelle leçon | Il n’y a aucun problème | Ma kan 7atta mochkil | manque |
| 6 | Mon frère, ta maison | répondre en conversation | à réveiller, dans une phrase nouvelle | Sba7 el-kheir! Nta weld men? · Tu es le fils de Fatima. | ana weld fatima | juste |
| 7 | Je veux, je peux, je dois | répondre en conversation | pour consolider | Hayya necchorbou qahwa! · Tu ne peux pas maintenant : tu dois aller chez ta tante. | ma neqderch derwek lazem nrou7 3end khalti | juste |
| 8 | Les mots qui font naturel | dire | la même leçon, une autre phrase | Comme tu veux, je suis avec toi | Kima t7ebb, ana m3ak | juste |
| 9 | Je l’ai vu, il nous connaît | répondre en conversation | une nouvelle leçon | Twa77echtkoum bezzaf! · Dis-lui qu’elle te manque aussi. | 7ta ana twa77echtek | juste |
| 10 | Ce que l’on ressent | dire | à réveiller, dans une phrase nouvelle | Ne sois pas fâché contre moi | Ma tez3efch 3liya | juste |
| 11 | Avec moi, chez toi, sur lui | dire | une nouvelle leçon | Mon père est fâché contre lui | bouya za3fan 3lih | juste |
| 12 | Entre amis | dire | une nouvelle leçon | Si tu étais à ma place, que ferais-tu ? | Loukan nta f blasti, wach tdir? | juste |
| 13 | J’ai fini, elle a appelé | construire | pour t’exprimer avec ce que tu sais | Fais une phrase au passé avec ces éléments | el-bare7 7anna 7awwset 3la el-mefta7 | juste |
| 14 | Celui-ci, celui-là | dire | pour t’exprimer avec ce que tu sais | Présente ta sœur. | hadi khti | juste |

### Comprend, mais parle difficilement

Besoin : passer de ce qu’il comprend à ce qu’il dit, sans l’ennuyer avec de la reconnaissance.

Vu par le moteur avant la séance : comprend mieux qu’il ne parle. conjugaison 1,8, grammaire 1,8, vocabulaire 2,4, compréhension 4,2, expression 0,8.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | Je travaille, nous travaillons | assembler | une nouvelle leçon | Mets cette phrase à la forme négative · nel3eb m3a ed-drari · Je joue avec les enfants | ma nel3ebch m3a ed-drari | juste |
| 2 | Être, en ce moment | compléter | une nouvelle leçon | ma rahach ____ · Elle n'est pas malade | mrida | vide |
| 3 | Moi, toi, lui | compléter | une nouvelle leçon | ____ men mosta · Moi, je suis de Mosta | ana | inconnu |
| 4 | Être, en ce moment | compléter | une nouvelle leçon | ma ranich ____ · Je ne suis pas occupé | mechghoul | juste |
| 5 | Être, en ce moment | assembler | la même leçon, une autre phrase | Dis-le en darija · Elle n'est pas occupée | ma rahach mechghoula | vide |
| 6 | Moi, toi, lui | assembler | la même leçon, une autre phrase | On veut dire ceci, mais la phrase en darija ne convient pas. Réécris-la. · mnin nta · D’où es-tu ? (à une femme) | mnin nti | juste |
| 7 | Être, en ce moment | dire | pour t’exprimer avec ce que tu sais | Tu n'es pas occupé (à un homme) | ma rakch mechghoul | vide |
| 8 | Je travaille, nous travaillons | assembler | une nouvelle leçon | Ma sœur travaille | khti tekhdem | juste |
| 9 | Être, en ce moment | choisir | la même leçon, une autre phrase | Dis-le en darija · Elle n'est pas contente | ma rahach fer7ana | juste |
| 10 | La famille | mot | une nouvelle leçon | Ma tante (sœur du père) | 3amti | inconnu |
| 11 | Moi, toi, lui | comprendre | une nouvelle leçon | ana wah hiya la | Moi oui, elle non | juste |
| 12 | Je travaille, nous travaillons | assembler | une nouvelle leçon | Cette phrase contient une erreur. Réécris-la correctement. · dayman ntouma yehder bel-3qel · Vous parlez toujours doucement (à plusieurs) | dayman tehhedrou bel-3qel | juste |
| 13 | Moi, toi, lui | comprendre | une nouvelle leçon | hiya men mosta | Elle, elle est de Mosta | juste |
| 14 | La maison | compléter | une nouvelle leçon | ____ nta3i sghir · Ma chambre est petite | el-bit | vide |
| 15 | La famille | compléter | une nouvelle leçon | ____ chbaba bezzaf · La mariée est très belle | el-3rousa | inconnu |
| 16 | Je vois, je fais, je vais | assembler | une nouvelle leçon | Nous allons au marché | nrou7ou lel-souk | juste |

### Lacunes en grammaire

Besoin : réparer la négation et la personne, sans freiner le reste.

Vu par le moteur avant la séance : lacunes en grammaire. conjugaison 3,3, grammaire 0,1, vocabulaire 4,1, compréhension 3,4, expression 3,4.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | Je suis en train de… | dire, verbe d’une autre leçon | à réveiller, dans une phrase nouvelle | Maintenant, mon grand-père est en train d'oublier la clé | derwek djeddi rah yensa el-mefta7 | juste |
| 2 | J’ai vu, il a dit, nous sommes allés | choisir | une règle à éclaircir | Ils n'ont pas dit la vérité | ma galouch el-7eqq | negation |
| 3 | J’ai vu, il a dit, nous sommes allés | nier | une règle à éclaircir | Mets cette phrase à la forme négative · khafou men el-b7ar · Ils ont eu peur de la mer | ma khafouch men el-b7ar | negation |
| 4 | Fatigué, fatiguée, fatigués | assembler | la suite de ta leçon | Ma mère est fatiguée | yemma raha 3ayyana | personne |
| 5 | J’ai travaillé, elle a compris | assembler | la base de cette règle | Hier, elle a écrit le numéro | el-bare7 ketbet en-nimiro | juste |
| 6 | J’ai vu, il a dit, nous sommes allés | assembler | la même règle, une autre phrase | Ils n'ont pas eu peur du chien | ma khafouch men el-kelb | negation |
| 7 | Je suis en train de… | changer de personne | pour t’exprimer avec ce que tu sais | Même phrase, avec « nous » · derwek raha testenna el-kar · Maintenant, elle est en train d'attendre le bus | derwek rana nestennaw el-kar | personne |
| 8 | Fatigué, fatiguée, fatigués | choisir | la même règle, une autre phrase | Mon père est inquiet | bouya rah mqelleq | juste |
| 9 | Se déplacer | compléter | la suite de ta leçon | Ndirou ____ f el-blad? · On fait un tour en ville ? | doura | juste |
| 10 | J’ai vu, il a dit, nous sommes allés | assembler | la même règle, une autre phrase | Ils n'ont pas apporté de pain | ma jabouch el-khobz | juste |
| 11 | J’ai vu, il a dit, nous sommes allés | dire | une règle à éclaircir | Ils n'ont pas fait le ménage | ma darouch el-ménage | juste |
| 12 | Je travaille, nous travaillons | dire, verbe d’une autre leçon | à réveiller, dans une phrase nouvelle | Chaque jour, mes amis commencent tôt | koul nhar s7abi yebdaw bekri | juste |
| 13 | Quand j’étais petit, je jouais | comprendre | pour mieux comprendre | kount nechrob latay | Je buvais du thé | juste |
| 14 | Ne… pas | assembler | la suite de ta leçon | Elle ne veut pas de café | ma tebghich qahwa | juste |
| 15 | Je suis en train de… | dire | la suite de ta leçon | Maintenant, ma grand-mère est en train de manger du pain | derwek 7anna raha takoul el-khobz | juste |
| 16 | Où, quand, qui, pourquoi | assembler | pour t’exprimer avec ce que tu sais | La phrase en darija ne dit pas ceci. Réécris-la correctement. · win nekhdem · Où travailles-tu ? | win tekhdem | juste |
| 17 | Fatigué, fatiguée, fatigués | assembler | la suite de ta leçon | Dis-le en darija · Les voisins sont inquiets | ej-jiran rahoum mqelqin | juste |

### Reprise après trois mois

Besoin : retrouver ce qui était su, sans nouvelle leçon ni retour à zéro.

Vu par le moteur avant la séance : reprise. conjugaison 3,1, grammaire 3,2, vocabulaire 3, compréhension 3,3, expression 3,3.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | Manger, venir, appeler, aimer | conjuguer | pour te remettre dans le bain | « Chercher » (7awwes) au présent · je | n7awwes | juste |
| 2 | Où, quand, qui, pourquoi | compléter | pour te remettre dans le bain | win ____ · Où travailles-tu ? | tekhdem | precis |
| 3 | Quand j’étais petit, je jouais | assembler | la suite de ta leçon | Remplace « koul nhar » par « bekri » (avant) et adapte le verbe · koul nhar 7anna tsafer m3a el-3ayla · Chaque jour, ma grand-mère voyage avec ma famille | bekri 7anna kanet tsafer m3a el-3ayla | juste |
| 4 | À table | mot | la suite de ta leçon | Le poulet | ed-djadj | inconnu |
| 5 | Où, quand, qui, pourquoi | assembler | la même leçon, une autre phrase | La phrase en darija ne dit pas ceci. Réécris-la correctement. · winta ndji · Quand viens-tu ? | winta tdji | juste |
| 6 | Celui-ci, celui-là | assembler | pour te remettre dans le bain | La phrase en darija ne dit pas ceci. Réécris-la correctement. · hadak khalti · Celle-là, c’est ma tante | hadik khalti | inconnu |
| 7 | À table | choisir | le même mot, autrement | Ghedwa nteyyeb ____ · Demain je prépare du poulet | ed-djadj | juste |
| 8 | Et puis, avant, à la fin | assembler | la suite de ta leçon | On veut dire ceci, mais la phrase en darija ne convient pas. Réécris-la. · qbel ro7t 3end 7anna · Ensuite je suis allé chez ma grand-mère | men ba3d ro7t 3end 7anna | vide |
| 9 | Celui-ci, celui-là | choisir | la même leçon, une autre phrase | Demande « c’est qui, elle ? ». | chkoun hadi | juste |
| 10 | La maison | compléter | pour te remettre dans le bain | ____ tqeta3 el-bare7 · Le courant a été coupé hier | ed-dou | vide |
| 11 | Et puis, avant, à la fin | choisir | la même leçon, une autre phrase | Dis-le en darija · Depuis que je suis petit, je parle darija | melli kount sghir nehder ed-darja | juste |
| 12 | J’achète, je veux, j’oublie | nier | pour te remettre dans le bain | Mets cette phrase à la forme négative · tseqsi bouya · Tu demandes à mon père (à une femme) | ma tseqsich bouya | juste |
| 13 | Le, la : l’article qui se fond | assembler | pour te remettre dans le bain | On veut dire ceci, mais la phrase en darija ne convient pas. Réécris-la. · ed-dar kbira · La grande maison | ed-dar el-kbira | precis |
| 14 | Moi, toi, lui | assembler | pour te remettre dans le bain | La phrase en darija ne dit pas ceci. Réécris-la correctement. · ntaya men mosta · Elle, elle est de Mosta | hiya men mosta | juste |
| 15 | Je travaille, nous travaillons | nier | pour te remettre dans le bain | Mets cette phrase à la forme négative · tel3eb m3a ed-drari · Elle joue avec les enfants | ma tel3ebch m3a ed-drari | juste |
| 16 | Pas encore, déjà, jamais | assembler | pour te remettre dans le bain | Ce matin, il n'a pas travaillé à Mosta | es-sba7 ma khdemch f Mosta | vide |

