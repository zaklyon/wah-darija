# Corriger une question traduite en français

Concerne uniquement les exercices où la personne traduit en français une phrase qui contient un « ? ». Les affirmations et le darija passent par l'ancien chemin, inchangé.

## Ce qui n'allait pas

L'ancien correcteur (`dfr`) compare deux suites de mots avec des tolérances. Trois d'entre elles changent le sens d'une question :

| Tolérance | Effet |
|---|---|
| Mots-outils à 0,12 au lieu de 1 (`FAC`) | « d'où » = « où », « la » = « les », « on l'a » = « on a » |
| Coquille de 1 ou 2 lettres (`mfr`) | « arrivent » = « arrive », « travaillais » = « travailles » |
| Repère de temps retiré de la phrase (`quand`) | Bon ordre, mais comparaison à part |

Et il compare dans l'ordre : « tu travailles où » est refusé pour « Où travailles-tu ? ».

Mes deux premières corrections remettaient les mots de la réponse en ordre avant la même comparaison. Chaque remise en ordre ajoutait des façons de tomber juste par hasard.

## Ce qui doit rester identique

| Invariant | Exemple refusé |
|---|---|
| Ce qui est demandé, avec sa préposition | où / d'où, de qui / à qui, combien / combien de |
| Sujet | tu / vous / il |
| Objet | je le connais / je la connais, tu me / tu te |
| Rôle | qui appelle mon frère / mon frère appelle qui |
| Genre et nombre | le bus / les bus, le petit / la petite |
| Référent | mon / ton, la clé / une clé |
| Négation | pas, plus, ou un « ne » ajouté |
| Temps et mode | fais / faisais / feras / ferais, arrive / est arrivé |
| Quantité | un / deux, deux mille / trois mille |
| Type | question, affirmation, morceau de phrase |

Article et pronom s'écrivent pareil (« le kilo », « je le connais ») : aucun des deux n'est toléré, donc il n'y a pas à deviner lequel c'est.

## Comment ça marche

1. La question du cours est découpée : mot interrogatif, personne ou groupe nominal, pronoms, verbe, reste.
2. Des règles nommées en tirent la liste des tournures justes : inversion, « est-ce que », ordre parlé, reprise (« il est où, l'hôpital »), prix, identité, « A ou B », lieu et moment.
3. La réponse doit être dans la liste, mot à mot. Sinon elle est refusée.

La réponse n'est jamais réordonnée. Seules écritures neutralisées : accents, majuscules, ponctuation, « t'es », « qu' », « stp », le « t » de « a-t-il », un « ne » oublié, une terminaison muette (« travaille / travailles »), et une coquille au milieu d'un mot de cinq lettres ou plus.

Une forme que le découpage ne reconnaît pas n'a qu'une tournure : elle-même. Le doute donne un refus, affiché « Presque » avec la bonne réponse.

## Le banc

`tests/banc/questions-francais.txt` couvre les 49 questions que les cours posent. Il a été écrit à la main et enregistré avant le code (commit « Banc d'essai… »). Les ajouts faits après sont dans des sections datées, qui disent comment ils ont été trouvés.

```bash
node outils/banc-questions.mjs                                        # version du dossier
node outils/banc-questions.mjs e174743 90766d3 d13e221 .              # comparaison
node outils/banc-questions.mjs --nouveau=e174743                      # ce qui change, à relire
node --test tests/questions-francais.test.mjs
```

## Limites

- Le banc et le code ont le même auteur. Une relecture extérieure reste nécessaire.
- Des tournures justes sont refusées par prudence. Elles sont notées « ~ » dans le banc : « la clé, tu l'as mise où ? », « tu viens d'où ? », « on ne mange toujours pas ? ».
- Un synonyme hors de la petite liste `SYN` est refusé.
- « en arabe » passe pour « en darija », comme avant.
- L'accent de « où » n'est pas exigé. « mangé », « mange » et « mangent » se confondent quand le reste de la phrase est juste.
- Un nom dont le genre ne se voit pas (« mon », « l' ») n'a de reprise par « il » ou « elle » que s'il est dans la liste `FEM` ou `MASC`.
- Les affirmations gardent les tolérances de l'ancien correcteur, avec les mêmes défauts possibles.
