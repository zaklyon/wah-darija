# Simulation du moteur adaptatif

Fichier produit par `npm run simule:adaptation` : 5 profils, 14 jours, 8 tirages chacun.

**Ce que cela montre** : le moteur, qui ne connaît que les réponses notées dans le suivi, donne à chacun autre chose, et dans le bon sens.
**Ce que cela ne montre pas** : que de vraies personnes apprennent plus vite. Les élèves sont des programmes, leur vitesse d’apprentissage est une hypothèse (`APPREND` dans `tests/eleves.mjs`). Leurs réponses, elles, sont de vraies phrases corrigées par `correction.js`.

La colonne « actuelle » est la composition de `seance.js` aujourd’hui, sans ses reprises d’erreur ni ses épreuves : elle compare le choix des exercices, pas les deux séances complètes. Et l’élève simulé ne lit jamais le cours avant de répondre, alors que l’app le propose : les résultats du débutant avec la composition actuelle sont donc plus sévères que la réalité.

## Ce que chacun reçoit, le premier jour et le dernier

| Profil | Jour | Réponses justes | Reconnaître | Produire une phrase | Aide forte | Grammaire | Expression | Remédiation | Ancien réveillé |
|---|---|---|---|---|---|---|---|---|---|
| Débutant total | 1er | 65 % | 89 % | 0 % | 96 % | 51 % | 0 % | 22 % | 0 % |
| Débutant total | 14e | 74 % | 21 % | 7 % | 81 % | 18 % | 32 % | 22 % | 0 % |
| Utilisateur avancé | 1er | 86 % | 7 % | 78 % | 5 % | 36 % | 17 % | 14 % | 21 % |
| Utilisateur avancé | 14e | 77 % | 7 % | 68 % | 5 % | 41 % | 17 % | 20 % | 12 % |
| Comprend, mais parle difficilement | 1er | 72 % | 25 % | 2 % | 86 % | 52 % | 26 % | 21 % | 0 % |
| Comprend, mais parle difficilement | 14e | 85 % | 9 % | 17 % | 52 % | 41 % | 26 % | 14 % | 3 % |
| Lacunes en grammaire | 1er | 58 % | 16 % | 25 % | 58 % | 37 % | 7 % | 42 % | 12 % |
| Lacunes en grammaire | 14e | 85 % | 16 % | 20 % | 28 % | 58 % | 13 % | 14 % | 3 % |
| Reprise après trois mois | 1er | 58 % | 17 % | 5 % | 99 % | 43 % | 1 % | 26 % | 55 % |
| Reprise après trois mois | 14e | 82 % | 10 % | 23 % | 36 % | 36 % | 19 % | 16 % | 8 % |

« Aide forte » : règle, exemple ou indice montrés d’office. « Ancien réveillé » : une chose déjà sue, dans une phrase nouvelle.

## Moteur et composition actuelle, moyenne des quatorze jours

| Profil | | Réponses justes | À la bonne hauteur | Produire une phrase | Reconnaître |
|---|---|---|---|---|---|
| Débutant total | moteur | 66 % | 62 % | 5 % | 43 % |
| Débutant total | actuelle | 16 % | 12 % | 43 % | 7 % |
| Utilisateur avancé | moteur | 84 % | 60 % | 66 % | 7 % |
| Utilisateur avancé | actuelle | 87 % | 62 % | 64 % | 12 % |
| Comprend, mais parle difficilement | moteur | 81 % | 75 % | 12 % | 14 % |
| Comprend, mais parle difficilement | actuelle | 57 % | 57 % | 50 % | 7 % |
| Lacunes en grammaire | moteur | 81 % | 55 % | 23 % | 19 % |
| Lacunes en grammaire | actuelle | 48 % | 45 % | 61 % | 11 % |
| Reprise après trois mois | moteur | 73 % | 74 % | 22 % | 14 % |
| Reprise après trois mois | actuelle | 47 % | 50 % | 54 % | 7 % |

« À la bonne hauteur » : l’élève avait entre 40 et 92 % de chances de réussir, ni perdu d’avance ni gagné d’avance. Pour l’utilisateur avancé, le moteur n’apporte presque rien sur ce point : la composition actuelle va déjà droit aux dernières leçons, et c’est le cours qui manque de contenu plus difficile.

## Les deux règles fausses de l’élève aux lacunes en grammaire

Il oublie le « ch » de la négation et dit « ils » pour « nous ». Part des fois où la règle fausse s’applique encore, en fin de journée :

| Jour | Négation, moteur | Négation, actuelle | Personne, moteur | Personne, actuelle |
|---|---|---|---|---|
| 1er | 28 % | 85 % | 65 % | 70 % |
| 2e | 12 % | 85 % | 65 % | 70 % |
| 3e | 6 % | 85 % | 50 % | 70 % |
| 5e | 5 % | 85 % | 39 % | 70 % |
| 7e | 5 % | 85 % | 24 % | 70 % |
| 10e | 5 % | 85 % | 17 % | 70 % |
| 14e | 5 % | 85 % | 13 % | 70 % |

La baisse dépend de l’hypothèse `APPREND.regle` : une explication ciblée retire un cinquième de la règle fausse. Le modèle ne l’accorde qu’à une explication qui met les deux formes face à face, à un appui ou à un exercice qui vise cette règle, ce que la composition actuelle, simulée ici sans ses reprises, ne donne pas. **Cet écart est donc en partie posé d’avance** ; ce qui est mesuré, c’est que le moteur trouve les deux règles seul et dès les premiers jours.

## Une première séance pour chacun

### Débutant total

Besoin : partir de rien, reconnaître avant de produire, avec beaucoup d’aide.

Vu par le moteur avant la séance : débutant. conjugaison 0, grammaire 0, vocabulaire 0, compréhension 0, expression 0.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | Moi, toi, lui | choisir | une nouvelle leçon | Dis-le en darija · Toi, tu es de Mosta (à un homme) | nta men mosta | juste |
| 2 | Moi, toi, lui | choisir | une nouvelle leçon | Moi, je suis de Mosta | ana men mosta | juste |
| 3 | La maison | choisir | une nouvelle leçon | ____ nta3i sghir · Ma chambre est petite | el-bit | mot |
| 4 | Moi, toi, lui | choisir | une nouvelle leçon | Lui, il est de Mosta | houwa men mosta | juste |
| 5 | La famille | choisir | une nouvelle leçon | Le mariage (la fête) | el-3ers | mot |
| 6 | La maison | choisir | la même leçon, une autre phrase | La terrasse, le toit | es-sta7 | mot |
| 7 | Moi, toi, lui | compléter | une nouvelle leçon | ____ men mosta · Elle, elle est de Mosta | hiya | vide |
| 8 | La famille | compléter | le même mot, autrement | ____ ghadi ykoun f es-sif · Le mariage sera en été | el-3ers | inconnu |
| 9 | La maison | compléter | le même mot, autrement | El-7wayej rahoum f ____ · Les vêtements sont sur la terrasse | es-sta7 | inconnu |
| 10 | La famille | choisir | une nouvelle leçon | Les voisins | ej-jiran | juste |
| 11 | Celui-ci, celui-là | choisir | une nouvelle leçon | Montre une femme au loin : « celle-là, c’est ma tante, la sœur de ma mère ». | hadik khalti | juste |
| 12 | La maison | choisir | une nouvelle leçon | Les escaliers | ed-droudj | mot |
| 13 | Celui-ci, celui-là | choisir | une nouvelle leçon | Demande « c’est qui, elle ? ». | chkoun hadi | juste |
| 14 | La famille | choisir | une nouvelle leçon | Ma cousine (fille de la tante maternelle) | bent khalti | mot |
| 15 | Celui-ci, celui-là | choisir | une nouvelle leçon | ____ s7abi · Ce sont mes amis | hadou | precis |

### Utilisateur avancé

Besoin : produire librement, ne pas refaire les bases.

Vu par le moteur avant la séance : avancé. conjugaison 5, grammaire 4,9, vocabulaire 4,8, compréhension 5, expression 5.

| | Leçon | Exercice | Pourquoi | Énoncé | Réponse attendue | |
|---|---|---|---|---|---|---|
| 1 | J’ai, tu avais, il n’a pas | répondre en conversation | à réveiller, dans une phrase nouvelle | 3andek es-sekhana? · Non, tu n’as pas de fièvre. | la ma 3andich es-sekhana | manque |
| 2 | J’ai fini, elle a appelé | dire | pour consolider | Ce matin, mon frère n'a pas aimé le café | es-sba7 khouya ma 7ebbch el-qahwa | juste |
| 3 | J’ai, tu avais, il n’a pas | comprendre | pour mieux comprendre | ma 3andkoumch el-waqt | Vous n'avez pas le temps | juste |
| 4 | J’ai, tu avais, il n’a pas | corriger | la même leçon, une autre phrase | La phrase en darija ne dit pas ceci. Réécris-la correctement. · ma 3andhoumch el-waqt · Tu n'as pas le temps (à une femme) | ma 3andekch el-waqt | juste |
| 5 | Les mots qui font naturel | dire | une nouvelle leçon | Il n’y a aucun problème | Ma kan 7atta mochkil | juste |
| 6 | Mon frère, ta maison | répondre en conversation | à réveiller, dans une phrase nouvelle | Sba7 el-kheir! Nta weld men? · Tu es le fils de Fatima. | ana weld fatima | juste |
| 7 | Je veux, je peux, je dois | dire | pour consolider | Nous devons comprendre | lazem neffehmou | juste |
| 8 | Je l’ai vu, il nous connaît | dire | une nouvelle leçon | La clé (el-mefta7, masculin) : dis « je l’ai oubliée ». | nsitah | juste |
| 9 | Ce que l’on ressent | dire | à réveiller, dans une phrase nouvelle | Sois tranquille, tout va bien | Koun mhenni, kolchi mli7 | juste |
| 10 | Avec moi, chez toi, sur lui | corriger | une nouvelle leçon | On veut dire ceci, mais la phrase en darija ne convient pas. Réécris-la. · rani n7awwes m3a khouya · Je cherche mon frère | rani n7awwes 3la khouya | vide |
| 11 | Entre amis | dire | une nouvelle leçon | Attends-moi devant le café | Stennani goddam el-qahwa | juste |
| 12 | J’ai fini, elle a appelé | dire | pour t’exprimer avec ce que tu sais | Tu as cherché la clé (à un homme) | 7awwest 3la el-mefta7 | juste |
| 13 | Avec moi, chez toi, sur lui | dire | la même leçon, une autre phrase | Ma sœur est venue avec vous | khti djat m3akoum | juste |
| 14 | Celui-ci, celui-là | dire | pour t’exprimer avec ce que tu sais | Montre une femme au loin : « celle-là, c’est ma tante, la sœur de ma mère ». | hadik khalti | juste |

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
| 7 | Je travaille, nous travaillons | assembler | une nouvelle leçon | Même phrase, avec « il » · tekketbi briya · Tu écris une lettre (à une femme) | yekteb briya | vide |
| 8 | Être, en ce moment | choisir | la même leçon, une autre phrase | Dis-le en darija · Elle n'est pas contente | ma rahach fer7ana | juste |
| 9 | La famille | compléter | une nouvelle leçon | ____ seknet bekri f Mosta · Ma tante a habité à Mosta autrefois | 3amti | vide |
| 10 | Je travaille, nous travaillons | choisir | la même leçon, une autre phrase | Même phrase, avec « ils / elles » · dayman tecchorbi el-ma · Tu bois toujours de l'eau (à une femme) | dayman yecchorbou el-ma | juste |
| 11 | Moi, toi, lui | comprendre | une nouvelle leçon | 7na men mosta | Nous, nous sommes de Mosta | juste |
| 12 | Je travaille, nous travaillons | comprendre | une nouvelle leçon | neggo3dou hna | Nous restons ici | juste |
| 13 | Moi, toi, lui | comprendre | une nouvelle leçon | hiya men mosta | Elle, elle est de Mosta | juste |
| 14 | La maison | choisir | une nouvelle leçon | Yemma raha f ____ · Ma mère est dans la cuisine | el-kouzina | juste |
| 15 | La famille | choisir | une nouvelle leçon | Le mariage (la fête) | el-3ers | juste |
| 16 | La maison | compléter | une nouvelle leçon | 7ett el-khobz foug ____ · Pose le pain sur la table | et-tabla | juste |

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
| 7 | Fatigué, fatiguée, fatigués | choisir | la même règle, une autre phrase | Mon père est inquiet | bouya rah mqelleq | juste |
| 8 | Se déplacer | compléter | la suite de ta leçon | ____ m3ammra bel-loto · La rue est pleine de voitures | ez-zenqa | juste |
| 9 | J’ai vu, il a dit, nous sommes allés | assembler | la même règle, une autre phrase | Ils n'ont pas apporté de pain | ma jabouch el-khobz | juste |
| 10 | J’ai vu, il a dit, nous sommes allés | dire | une règle à éclaircir | Ils n'ont pas fait le ménage | ma darouch el-ménage | negation |
| 11 | Je travaille, nous travaillons | dire, verbe d’une autre leçon | à réveiller, dans une phrase nouvelle | Chaque jour, ils viennent avec mon frère | koul nhar ydjou m3a khouya | juste |
| 12 | Quand j’étais petit, je jouais | comprendre | pour mieux comprendre | kounna nerrogdou | Nous dormions | juste |
| 13 | Ne… pas | assembler | la suite de ta leçon | Dis « il n’y a pas de pain ». | ma kanch el-khobz | precis |
| 14 | Je suis en train de… | conjuguer | la suite de ta leçon | « Travailler » (khdem) avec ra- (en train de) · tu (à un homme) | rak tekhdem | juste |
| 15 | Où, quand, qui, pourquoi | compléter | pour t’exprimer avec ce que tu sais | win ____ · Où travailles-tu ? | tekhdem | juste |
| 16 | La santé | dire | une nouvelle leçon | Je suis tombé dans les escaliers et j’ai mal à la main | Te7t f ed-droudj w yeddi touja3ni | juste |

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
| 12 | J’achète, je veux, j’oublie | assembler | pour te remettre dans le bain | Mets cette phrase à la forme négative · tseqsi bouya · Tu demandes à mon père (à une femme) | ma tseqsich bouya | juste |
| 13 | Le, la : l’article qui se fond | assembler | pour te remettre dans le bain | On veut dire ceci, mais la phrase en darija ne convient pas. Réécris-la. · ed-dar kbira · La grande maison | ed-dar el-kbira | precis |
| 14 | Moi, toi, lui | assembler | pour te remettre dans le bain | La phrase en darija ne dit pas ceci. Réécris-la correctement. · ntaya men mosta · Elle, elle est de Mosta | hiya men mosta | juste |
| 15 | Je travaille, nous travaillons | assembler | pour te remettre dans le bain | Mets cette phrase à la forme négative · tel3eb m3a ed-drari · Elle joue avec les enfants | ma tel3ebch m3a ed-drari | juste |
| 16 | Pas encore, déjà, jamais | assembler | pour te remettre dans le bain | Ce matin, il n'a pas travaillé à Mosta | es-sba7 ma khdemch f Mosta | vide |

