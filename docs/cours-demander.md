# Étape 4, « Prévoir et demander » : cours guidés

Suite de `docs/cours-passe.md`. Les neuf leçons de l'étape 4 ont leur cours guidé, dans `guides-demander.js`. **Aucune phrase n'a encore été relue par une personne de Mostaganem.**

| Leçon | Ce qu'on y apprend | Le contraste |
| --- | --- | --- |
| `fut` | Ghadi ne change pas, le verbe porte la personne | nrou7, ghadi nrou7 |
| `ordre` | Enlever le t-, garder -i et -ou | techrob, chrob ; takli, koli |
| `interdit` | Garder le t-, entourer de ma … ch | rou7, ma trou7ch |
| `vouloir` | Deux verbes conjugués, vouloir que quelqu'un fasse | nechrob, bghit nechrob ; bghit khouya ydji |
| `avoir` | Chez moi, il y avait, 3and- ou ra- | 3andi, kan 3andi ; 3andi 3echrin 3am, rani ji3an |
| `nta3` | Avec ou sans nta3 | ed-dar nta3 djeddi, dar djeddi |
| `v-sante` | Qui est malade, où ça fait mal | rassi youja3ni, snani youja3ouni |
| `v-emotions` | État ou événement, plaire, manquer | rani fer7an, fre7t ; 3jebni, 3jebetni |
| `v-argent` | Le sens de l'argent : li, lek | sellef li, nrejje3 lek |

Chaque cours a une situation, quatre exemples comparés, trois étapes et quatre phrases à écrire. En tout : 107 phrases modèles et **36 productions libres**. Huit leçons sur neuf finissent par une phrase qui relie deux idées.

## À valider par un locuteur

C'est ce qui manque le plus à cette étape. Les études consultées ne donnent **aucun exemple d'interdiction**, ni de `lazem`, ni de verbe pour « avoir mal », « plaire » ou « manquer ». Ces formes sont dans le cours, marquées `R`.

| Question | Forme du cours | Ce qu'on a trouvé |
| --- | --- | --- |
| « Je ne peux pas » | `ma neqderch` | L'étude de Mostaganem relève `ma yendjemch`. Les deux sont acceptés |
| « Je ne vais pas y aller » | `ma ghadich nrou7` | Aucun exemple nié avec ghadi |
| « N'y va pas » | `ma trou7ch` | Aucun exemple d'interdiction |
| « Nous avions » | `kan 3andna` | Aucun exemple au passé. `kanet` accepté devant un féminin |
| « De la fièvre » | `es-sekhana` | L'étude relève `7emma`. Les deux sont acceptés |
| « Il faut que » | `lazem` | Absent des études |

La liste complète, 29 formes, est en tête de la partie B de `docs/relecture-demander.md`, créée par `node outils/relecture-demander.mjs`. La partie A pose les questions sans montrer nos versions, douze prioritaires d'abord.

**Relevés à Mostaganem** : `ghadi trou7i`, `bgha yrou7`, `chta bghiti`, `dkhol` et `ddokhli`, `arwa7i`, `3andah`, `3andna`, `nta3i`, `el-bab nta3 el-kouzina`, `bab darna`, `rak mrid`, `ji3an`, `3la khater`, `es-serf nta3 mya dinar`, `ghali`.

Mêmes niveaux que l'étape 3 : `M` relevé à Mostaganem, `O` à Oran, `C` construit avec la règle, `R` à valider. Les paragraphes ont été lus par un outil d'extraction. L'annexe de l'étude, que ChatGPT a pu consulter, est une image pour cet outil : **je n'ai pas pu y vérifier `lazem`, l'interdiction ni `ma 3andich`**.

## Principes

- Les formes conjuguées viennent de `langue.js`. Un test vérifie que chaque mot est déjà enseigné, vient du moteur, ou figure dans `MOTS`, la liste des neuf mots nouveaux avec leur niveau.
- Un autre test vérifie l'accord du verbe avec le sujet nommé, dans tous les exemples. C'est l'erreur trouvée par ChatGPT à l'étape 3.
- Rien n'est noté ni enregistré. Aucun choix à cocher.

## Intégration, laissée à ChatGPT

Aucun fichier existant n'est modifié : tant que ces lignes manquent, l'app ne change pas. L'écran affiche déjà les étapes et le bon nombre de phrases.

1. `index.html` : `<script src="guides-demander.js?v=…"></script>` après `guides-passe.js`.
2. `sw.js` : `'guides-demander.js'` après `'guides-passe.js'`, et un nouveau numéro de version.
3. `package.json` et les deux workflows : `node tests/guides-demander-navigateur.mjs`, comme pour `guides:passe`.
4. Tests qui supposaient `fut` sans cours guidé, dans `guides-navigateur.mjs` : prendre `objet`, à l'étape 5.
5. Annonce « Quoi de neuf », si souhaité.

## Vu en passant dans le moteur

Pour les verbes en -a, `langue.js` écrit « n'oublie pas » ما تنسىش. Devant ش, on attend plutôt ما تنساش, comme dans la fiche `interdit`. Je donne la bonne forme dans ce cours, sans toucher au moteur commun.

## Tests

- `tests/guides-demander.test.mjs`, lancé par `npm test`.
- `node tests/guides-demander-navigateur.mjs` : dans la vraie page, à 320, 390 et 1440 px. Le script est ajouté à la volée tant qu'il n'est pas dans `index.html`.
- Les lignes 1 et 2 ont été faites dans une copie, le 30 décembre 2026 : les cours passent sous Chromium et sous WebKit. Seul `guides-navigateur.mjs`, ligne 44, échoue (point 4).

Ces tests ne disent rien du naturel des phrases.
