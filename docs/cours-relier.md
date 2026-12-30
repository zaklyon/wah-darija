# Étapes 5 et 6 : les onze derniers cours guidés

Suite de `docs/cours-demander.md`. Avec `guides-relier.js`, les 46 leçons ont leur cours guidé. **Aucune phrase n'a encore été relue par une personne de Mostaganem.**

| Leçon | Ce qu'on y apprend | Le contraste | Le dialogue |
| --- | --- | --- | --- |
| `objet` | Le pronom se colle au verbe et suit le genre du mot en darija | cheft khouya, cheftah | La clé introuvable |
| `datif` | À qui ? li, lek, lah ; la chose puis la personne | chrit el-7out, chrit lkoum el-7out | Le message de la tante |
| `prep` | La préposition porte la personne, et se retient avec le verbe | m3a khouya, m3ah ; 7awwes 3la | « Vous êtes où ? » |
| `lli` | Désigner quelqu'un ; un seul mot pour qui, que, dont, où | er-radjel dja, er-radjel lli dja | L'album de famille |
| `comparer` | L'adjectif change de forme ; que = men | kbir, kber menni | Quelle voiture ? |
| `relier` | Cause, but, condition possible, condition imaginée | ila, loukan | On sort, si… |
| `pluriel` | Compter, puis accorder l'adjectif et le verbe | ed-dar kbira, ed-dyar kbar | La voisine fait connaissance |
| `participe` | L'état en ce moment, pas le fait ni l'habitude | rged, rah ragued | « Le dîner est chaud ! » |
| `v-amis` | Proposer, refuser sans vexer, prendre des nouvelles | ma nendjemch, …bessa7 ghedwa ndji | Refuser sans vexer |
| `v-expressions` | Placer un petit mot au bon endroit | chwiya, chwiya bark | À table chez ta tante |
| `v-algerie` | Passer d'un temps à l'autre dans une démarche | lazem nrou7, ro7t | Au guichet |

Chaque cours : une situation, quatre exemples comparés, trois étapes, **un dialogue** de six répliques avec une consigne d'écoute, puis **cinq productions libres**. En tout : 131 phrases modèles, 66 répliques, 55 productions, 221 confusions expliquées une par une. Aucun choix à cocher.

- La quatrième production fait réutiliser une étape précédente : passé, imparfait, négation, ordres, possession.
- La cinquième donne une réplique **en darija, non traduite**. Il faut la comprendre pour répondre.

## Sources

[Moscoso García (2021)](https://rodin.uca.es/bitstream/handle/10498/25575/7977-Texto%20del%20art%C3%ADculo-37083-1-10-20210803.pdf?isAllowed=y&sequence=1), étude d'une méthode écrite à Mostaganem dans les années 1970. L'annexe, p. 19 à 24, a été relue sur les images : elle couvre directement `lli`, `belli`, `bach`, `ila`, `khir men` et les participes.

Sur 113 formes classées : 70 relevées à Mostaganem (`M`), 1 à Oran (`O`), 12 construites avec la règle (`C`), 30 à valider (`R`). `M` veut dire que la forme citée est dans l'étude, pas que toute la phrase du cours y est.

La méthode a cinquante ans et s'adressait à des étrangers. Une forme relevée peut donc avoir vieilli : la famille garde le dernier mot.

### Ce que l'étude a changé

| Point | Le reste du cours | L'étude | Choix fait ici |
| --- | --- | --- | --- |
| Attendre | `stenna` | `qare3` ; `stenna` y est attribué à Alger (annexe, p. 23) | Les deux acceptés, question posée |
| Trouver | `lqa` | `sab` (p. 21) | Les deux acceptés |
| Sa femme | `-ah` partout | `mertou`, avec -ou (§ 2.4.1) | `martah`, marqué `R`, question posée |
| Devant | `goddam` | Relevé pour « avant », pas pour « devant » | Marqué `R`, question posée |
| Trois, devant un nom | `tlata bnat` ou `telt bnat` | Forme courte : `telt`, `temn` (§ 2.3.1.4) | `telt` enseigné, `tlata` accepté |
| Plus (quantité) | `kther` | `akther` (§ 2.3.5) | Les deux acceptés |
| La file | `es-saf` | `la kola` (§ 2.3.1.1.2) | `es-saf`, marqué `R` |

## À valider par un locuteur

Les plus importantes, parce qu'elles touchent une règle entière :

1. `3andi khouya yekhdem`, sans `lli` après « un frère ».
2. `ma lqitahch` : le `-ch` après le pronom.
3. `loukan 3andi…` sans `kan`. L'étude relève `loukan dji m3ana`, pas `loukan 3andi`.
4. `kber men`, `sgher men` : aucun exemple dans les études consultées. `khir men` est relevé.
5. `yakhi`, `aya`, `khatrat`, `bla mziya` : absents, alors que `v-expressions` repose dessus. `heyya` et `balek` sont relevés.
6. `el-baladiya`, `el-wraq`, `nzourou`, `sa7a 3idek`.

Absent d'une étude ne veut pas dire faux. La liste complète est en tête de la partie B de `docs/relecture-relier.md`, créée par `node outils/relecture-relier.mjs`. La partie A pose les questions sans montrer nos versions. Chaque dialogue y est aussi à relire en entier.

## Intégration

- Branché directement : `index.html`, `sw.js`, `package.json`, les deux workflows.
- Le numéro de cache reste **23**, celui de la PR #19. Si la v23 est mise en ligne avant ces cours, il faudra passer à 24.
- Le dialogue est ajouté comme quatrième étape : `WahGuidesPasse.deroule()` l'affiche sans modification. Le nom de la personne est devant la transcription, jamais dans le texte arabe, qui sert à retrouver les voix.
- `tests/guides-navigateur.mjs` vérifiait qu'`objet` n'avait pas de cours guidé. Il vérifie maintenant que les 46 leçons en ont un.
- Rien ne change dans la synchronisation, les identifiants audio, la progression, `langue.js`, `methode.js` ni `seance.js`.
- « Quoi de neuf » n'est pas modifié. Proposition : « Les 46 leçons ont leur cours guidé, avec un dialogue pour les onze dernières. »

Les nouvelles phrases et répliques n'ont pas de voix, comme aux étapes 3 et 4 : le bouton d'écoute n'apparaît que si la voix existe.

## Tests

- `tests/guides-relier.test.mjs`, lancé par `npm test` : structure, dialogues, formes acceptées et refusées, accords, vocabulaire, sources, fiche, branchement.
- `npm run guides:relier` : dans la vraie page, à 320, 390 et 1440 px. `NAVIGATEUR=webkit` pour le moteur de Safari.

Ces tests ne disent rien du naturel des phrases.
