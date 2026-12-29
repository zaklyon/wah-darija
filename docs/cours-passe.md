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

Chaque leçon a une liste `surete`. Cinq niveaux :

| Niveau | Sens |
| --- | --- |
| `M` | Relevé dans l'étude de Moscoso García (2021), sur une méthode écrite à Mostaganem entre 1970 et 1978 |
| `O` | Relevé à Oran : Guerrero (2015) ou le corpus CORVAM. Proche, mais pas une preuve pour Mosta |
| `F` | Entendu dans une famille de Mosta. Un témoignage, pas une enquête |
| `C` | Conjugué avec la règle, sans relevé de ce verbe-là |
| `R` | Écrit pour le cours, à confirmer en priorité |

Ce que cette recherche apporte :

- **« Hier »** : l'étude de Mostaganem donne `yames`, celle d'Oran `el-bare7`. Le cours garde `el-bare7`, déjà enseigné, et accepte `yames` parmi les variantes en lettres latines des phrases générées avec `el-bare7`. Le correcteur utilise encore un seul modèle arabe par phrase. `el-bare7` est entendu dans une famille de Mosta (30 décembre 2026) : la question n'est plus prioritaire.
- **Relevés à Mostaganem** : -t à un homme et -ti à une femme, `klaw`, `ma djatch`, `ma djawch`, `mazalou ma djawch`, `kount neqra`, `ki wsel 3end el-bab`, `melli`, `saye`, `ga3 ma kmitch`, `gatt li` pour `galet li`, `chetti` pour `chefti`.
- **Absents des études consultées** : `qbel ma`, `men ba3d`, `f el-lekher`, `bekri` (« autrefois »), `mchit` pour « je suis allé ». Ils restent dans le cours, classés `R`.
- **Walou** : l’annexe de l’étude de Mostaganem (p. 21, Divers) atteste ce mot dans une négation sans -ch. La phrase du cours est construite sur cet exemple, pas citée comme attestation exacte.
- **« Jamais », « descendre »** : aucune source sûre. Le cours ne les enseigne pas ; la fiche les demande.

Les paragraphes cités ont été lus par un outil d'extraction, puis recoupés une seconde fois. Une étude sur Oran (Moscoso, revue de l'URV) n'a pas pu être ouverte.

## Relecture

`docs/relecture-passe.md`, créée par `node outils/relecture-passe.mjs`. La partie A ne montre aucun modèle : sept questions prioritaires, puis le reste. La partie B sert à comparer ensuite. Un test échoue si la fiche n'est plus à jour.

## Intégration (branche de la PR #16)

Les scripts de la page et du cache incluent maintenant `guides-passe.js` (version wah-21). Les étapes sont affichées sous la comparaison, le bouton indique le nombre réel de phrases, les modèles sans voix sont alignés. L'annonce « Quoi de neuf » présente les neuf nouveaux cours. Les deux workflows lancent le test navigateur du passé sur la vraie page sans injection de code.

## Revue des formes de ChatGPT

- Le modèle féminin de « ma mère n’a pas dormi » suit maintenant `langue.js` ; deux tests fixent le contraste et le modèle ma … ch dans pasencore.
- Les variantes sans -ch sont à faire relire : ne les présenter ni comme acquises ni comme impossibles en darija. Même statut pour mazalha, construit par analogie. Les règles ne tranchent pas toutes les variantes régionales.
- Les listes de sûreté ont été rectifiées après vérification de [l'étude de Moscoso García (2021)](https://rodin.uca.es/handle/10498/25575) : notamment § 2.1.2, § 2.3.4–6 et annexe p. 21. Le mot walou, kounna et belli figurent dans l'annexe. Le sens de kount neqra attesté est « je lisais » ; le cours l'emploie aussi dans un contexte d'études. Les références d'Oran héritées de la PR n'ont pas toutes été revérifiées indépendamment.
- Les exemples restent à relire auprès d'une personne de Mostaganem ; une étude d'une méthode des années 1970 ne garantit pas la parole d'aujourd'hui. Aucun audio ajouté.

## Tests

- `tests/guides-passe.test.mjs`, lancé par `npm test` : contenu complet, formes acceptées en lettres latines et en arabe, confusions refusées, formes du moteur, sources, fiche à jour, aucun accès à la sauvegarde.
- `node tests/guides-passe-navigateur.mjs` : les cours dans la vraie page, à 320, 390 et 1440 px, avec les fichiers réellement chargés. Désormais dans les workflows Chromium et WebKit.

Ces tests ne disent rien du naturel des phrases. Seule la relecture le peut.
