# Étape 3, « Raconter hier » : cours guidés

Suite de `docs/cours-guides.md`. Les neuf leçons de l'étape 3 ont leur cours guidé, dans `guides-passe.js`. **Aucune phrase n'a encore été relue par une personne de Mostaganem.**

| Leçon | Ce qu'on y apprend | Le contraste |
| --- | --- | --- |
| `pa-reg` | La personne passe du début à la fin du verbe | nekhdem, khdemt |
| `pa-creux` | Longue pour lui, elle, eux ; brève pour les autres | nrou7, ro7t ; yrou7, ra7 |
| `pa-fin` | Le -i- de chrit, le -aw de klaw | nechri, chrit ; yaklou, klaw |
| `pa-long` | Kemmelt, mais 7ellit | nkemmel, kemmelt ; n7ell, 7ellit |
| `pasencore` | Nier au passé, mazal, saye | ma yaklouch, ma klawch |
| `impf` | Une habitude ou un fait ; le décor et l'événement | nel3eb, kount nel3eb ; ro7t, kount nrou7 |
| `raconter` | Ki, melli, qbel ma, les repères du récit | winta dja, ki dja |
| `v-transports` | Raconter un trajet et un retard | rah m3ettel, kan m3ettel |
| `v-travail` | Une journée, une période, une parole rapportée | teqra, kanet teqra |

Chaque cours a une situation, quatre phrases comparées, trois étapes expliquées et quatre phrases à écrire. En tout : 108 phrases modèles et **36 productions libres**. La dernière de chaque leçon relie deux faits ou plus.

## Principes

- **Une forme conjuguée vient toujours de `langue.js`.** Quinze essais sont construits directement par le moteur, avec ses confusions déjà nommées. Un test vérifie que les 108 phrases modèles n'emploient aucune forme qu'il ne connaît pas.
- **Aucun choix à cocher.** On écrit la phrase. Chaque essai prévoit au moins trois confusions, avec une explication propre à la phrase.
- **Rien n'est noté ni enregistré**, comme aux étapes 1 et 2.
- `pr-reg` à `v-courses`, la sauvegarde, la synchronisation et le moteur adaptatif ne sont pas touchés.

## D'où viennent les formes

Chaque leçon a une liste `surete`. Quatre niveaux :

| Niveau | Sens |
| --- | --- |
| `M` | Relevé dans l'étude de Moscoso García (2021), sur une méthode écrite à Mostaganem entre 1970 et 1978 |
| `O` | Relevé à Oran : Guerrero (2015) ou le corpus CORVAM. Proche, mais pas une preuve pour Mosta |
| `C` | Conjugué avec la règle, sans relevé de ce verbe-là |
| `R` | Écrit pour le cours, à confirmer en priorité |

Ce que cette recherche apporte :

- **« Hier »** : l'étude de Mostaganem donne `yames`, celle d'Oran `el-bare7`. Le cours garde `el-bare7`, déjà enseigné, et accepte `yames` partout. C'est la première question de la fiche.
- **Relevés à Mostaganem** : -t à un homme et -ti à une femme, `klaw`, `ma djatch`, `ma djawch`, `mazalou ma djawch`, `kount neqra`, `ki wsel 3end el-bab`, `melli`, `saye`, `ga3 ma kmitch`, `gatt li` pour `galet li`, `chetti` pour `chefti`.
- **Absents des études consultées** : `qbel ma`, `men ba3d`, `f el-lekher`, `bekri` (« autrefois »), `walou`, `mchit` pour « je suis allé ». Ils restent dans le cours, classés `R`.
- **« Jamais », « descendre »** : aucune source sûre. Le cours ne les enseigne pas ; la fiche les demande.

Les paragraphes cités ont été lus par un outil d'extraction, puis recoupés une seconde fois. Une étude sur Oran (Moscoso, revue de l'URV) n'a pas pu être ouverte.

## Relecture

`docs/relecture-passe.md`, créée par `node outils/relecture-passe.mjs`. La partie A ne montre aucun modèle : huit questions prioritaires, puis le reste. La partie B sert à comparer ensuite. Un test échoue si la fiche n'est plus à jour.

## Intégration, laissée à ChatGPT

Rien n'est branché : tant que ces lignes manquent, l'app ne change pas.

1. `index.html` : `<script src="guides-passe.js?v=…"></script>` juste après `exercices.js`. Les neuf cours s'ajoutent alors à `METHODE.GUIDES`.
2. `sw.js` : `'guides-passe.js'` après `'exercices.js'` dans `CODE`, et un nouveau numéro de version.
3. `seance.js`, dans `lecon`, sous `${guideComprendre(g)}` : `${WahGuidesPasse.deroule(g,{esc,exemples})}` pour afficher les trois étapes.
4. `seance.js` : `Essayer les trois phrases` devient `Essayer les ${g.essais.length} phrases`, car il y en a quatre ici.
5. `tests/guides-navigateur.mjs`, ligne 44 : `pa-reg` a maintenant un cours guidé. Prendre une leçon sans guide, par exemple `fut`.
6. Annonce « Quoi de neuf » et script dans `package.json` et les workflows, si souhaité.

Ces étapes 1 à 4 ont été faites dans une copie : tests ciblés, `methode` et le test navigateur ci-dessous passent. Seule la ligne du point 5 échoue.

## Tests

- `tests/guides-passe.test.mjs`, lancé par `npm test` : contenu complet, formes acceptées en lettres latines et en arabe, confusions refusées, formes du moteur, sources, fiche à jour, aucun accès à la sauvegarde.
- `node tests/guides-passe-navigateur.mjs` : les cours dans la vraie page, à 320, 390 et 1440 px, avec l'intégration faite à la volée. Pas encore dans les workflows.

Ces tests ne disent rien du naturel des phrases. Seule la relecture le peut.
