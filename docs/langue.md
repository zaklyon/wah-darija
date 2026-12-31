# La langue du cours : ce qui est attesté, ce qui est construit, ce qui reste à valider

**Statut : aucune phrase de cette méthode n'a encore été relue par une personne de Mostaganem.** Les tests vérifient la cohérence, pas le naturel.

## Trois niveaux de sûreté

| Niveau | Sens | À l'écran |
| --- | --- | --- |
| Attesté | La forme caractéristique du verbe figure dans une étude sur Mostaganem ou Oran (`A` dans `langue.js`) | Rien |
| Construit | Verbe conjugué avec la règle décrite par ces études, sans attestation de ce verbe-là (`R`) | « Forme construite avec la règle de l'Ouest, à confirmer avec ta famille » |
| Rédigé | Phrases, conversations et vocabulaire écrits pour le cours en algérien courant | Dit dans « Moi » |

Attestés : khdem, kteb, fhem, hder, chrob, khrej, dkhel, g3ed, rged, ftar, sme3, chaf, gal, ra7, chra, bgha, 3ta, seqsa, nsa, qra, bda, kla, ja, 7ebb, 7ell, kemmel, 7awwes.

Construits : l3eb, rje3, qder, 3ref, rkeb, ghsel, dar, jab, kan, ba3, khaf, sag, mcha, kra, neqqa, dda, lqa, stenna, 7ett, 3ayyet, teyyeb, 3awen, safer, t3allem.

## Sources

- Moscoso García, 2021, Mostaganem. Il étudie une méthode écrite sur place dans les années 1970 : la langue a pu bouger depuis.
- Guerrero, 2015, Oran.
- CORVAM, corpus oral, Oran.
- Chachou, 2009, Mostaganem (étude sociolinguistique).

Oran et Mostaganem sont proches, mais une forme d'Oran n'est pas une preuve pour Mosta.

## Les choix de l'Ouest

| Point | Forme du cours | Pourquoi |
| --- | --- | --- |
| Présent devant -i et -ou | tekkhedmi, necchorbou, yekkhorjou, teggo3di, teddokhli, neffehmou | La première consonne double. Attesté dans les deux villes |
| Futur | ghadi nrou7, ghadi yrou7ou | Ghadi ne change pas, attesté dans les deux villes |
| « Son, sa, le » | khouh, darah, cheftah | Suffixe -ah. La forme en -ou est acceptée |
| En train de | rani nakoul | Ra- et le verbe portent la même personne |
| Verbes en -a | nebdaw, na3tou, nechrou, neqrou, tensay, yensou | Formes relevées, pas uniformisées de force |
| Négation | ma … ch | |

## Variantes données par une locutrice de Mostaganem

Attestées par **une seule personne**, le 30 décembre 2026. Elles sont acceptées quand le sens est exactement celui-là ; elles ne remplacent aucun modèle et n'ont pas encore de voix. Deux autres avis sont à recueillir, sur des phrases entières, sans montrer les réponses.

| Variante | Forme du cours | Où elle est acceptée | Où elle ne l'est pas |
| --- | --- | --- | --- |
| qare3ni | stennani | « Attends-moi » | les autres personnes, sauf qare3tek déjà accepté |
| mertou | martah | expliquée dans le cours sur lli et au glossaire : aucun exercice ne demande « sa femme » | les autres possessifs gardent -ah |
| el-7emma | es-sekhana | la phrase « mon fils a de la fièvre » (à traduire ou à compléter), la pharmacie, le cours guidé | « il fait chaud », et le mot seul « la fièvre, la chaleur », qui demande les deux sens |
| la chaîne | es-saf | le mot seul, « la file d'attente » | dans une phrase, tant qu'une phrase entière n'est pas confirmée : twil ou twila ? |
| yak ? | yakhi ? | en fin de phrase, « …, non ? » | au début, pour s'étonner, y compris pour compléter « ____ golt lek ? » |
| kbir 3liya | kber menni | expliquée dans le cours sur la comparaison : aucun exercice ne demande « mon frère est plus âgé que moi » | kbir mennek, kbira 3liya, kbir 3lik |
| koun 3andi | loukan 3andi | « si j'avais… », imaginé | une condition possible, qui garde ila ; les autres personnes |

Aucune règle générale de remplacement : chaque variante est écrite dans l'exercice concerné. Tests : `tests/variantes-mosta.test.mjs`.

## Ce qui n'est pas « marocain »

Beaucoup de mots existent des deux côtés de la frontière : bezzaf, bgha, ghadi, kayen, chouiya. Le correcteur ne les signale jamais.

| Réponse écrite | Effet |
| --- | --- |
| Mot commun | Acceptée |
| mezyan, wakha, b7al : surtout marocains, parfois entendus dans l'Ouest | Acceptée, avec une remarque |
| douka, kifah, ih… : plutôt Alger | Acceptée, avec une remarque |
| ka- devant le verbe, daba, dyal, chnou, zwin, jouj | À reprendre, avec la forme du cours |

Ce classement est le mien. S'il se trompe pour Mosta, il se corrige dans `AILLEURS` (`correction.js`).

## À faire valider en premier

Fiche complète, à imprimer ou à lire au téléphone : `docs/relecture-methode.md`. Elle commence par sept questions, une par leçon concernée. Le plus simple : laisser la personne dire la phrase, **sans lui proposer les deux formes avant**.

| Leçon | Question |
| --- | --- |
| Fatigué, fatiguée, fatigués | Pluriel de mrid : morda ou mrad ? |
| Mon frère, ta maison | À une femme : darek ou darki ? khouk ou khouki ? |
| J'achète, je veux, j'oublie | nensou ou nensaw ? neqrou ou neqraw ? |
| J'ai vu, il a dit | « J'ai dit » : golt ou gelt ? |
| Viens, mange, assieds-toi | À une femme : go3di ou g3odi ? |
| Plus grand que | ghla men ou aghla men ? |
| Un frère, deux frères | tlata bnat ou telt bnat ? |

Ensuite : les 16 conversations (`conversations.js`), puis les 24 verbes construits, puis les 144 mots de `themes.js`.

## Les phrases des épreuves

Les phrases de `epreuves-contenu.js` et des 8 nouvelles conversations reprennent d'abord les mots et les tournures du cours. Mots ajoutés, à faire confirmer en priorité : es-smid, el-7ommos, limounad, bsel, ez-zit, rabbi ychafik, l'heure avec « 3la » (3la el-khemsa). Les prix évitent exprès « trois cents » ou « quatre cents », dont la forme varie (telt mya, tlata mya…).

Le mode « À deux » de l'app pose les mêmes questions que la fiche. Le bouton « Copier les réponses » rassemble ce que la famille a dit, avec l'endroit où la personne a grandi. **Trouver la fiche claire ne vaut pas relecture** : une forme n'est validée que si une personne de Mosta l'a dite.

## Corriger

- Un verbe : `langue.js`, puis `npm test`.
- Une phrase : `methode.js`, `themes.js` ou `conversations.js`. Changer l'arabe change la voix attendue : `node outils/voix-a-faire.mjs` liste celles qui manquent.
- Dans l'app, le bouton « Chez nous, on le dit comme je l'ai écrit » accepte la forme de la famille sur cet appareil.
