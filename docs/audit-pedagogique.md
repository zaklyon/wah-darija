# Audit automatique des exercices (Monstro)

Outil de développement, uniquement. Ni interface, ni service worker, ni données d'élève modifiés.

## Reproduire sur la version courante

```sh
node outils/audit-pedagogie.mjs > rapport.json
node --test tests/audit-pedagogie.test.mjs
```

Le script simule deux graines (413, 901) pour les paliers 0, 2 et 4 de toutes les leçons, puis ajoute les exercices guidés disponibles. Il redémarre la graine à chaque combinaison. Il demande au moteur de choix des propositions lorsqu'une question demande du darija, et vérifie leur acceptation par le correcteur. Il peut aussi recevoir en argument le chemin d'un échantillon JSON archivé au format de la mission. Les alertes détaillées reprennent la consigne et les choix. On ne mesure ni les compétences des élèves ni la proportion réelle de QCM dans les séances adaptatives.

## Première mission Monstro (29 décembre 2026)

Qwen3.8:27b, 58/66 couches GPU, 13,936 Gio VRAM. Validation du kit en 3 min 27 s, 12/12 tests dès la première tentative ; contrôle indépendant sur les tests, le rapport et les données d'origine inchangés : 12/12. Revue : les longueurs et la distance utilisaient les unités UTF-16 au lieu des points de code Unicode. Correction et test supplémentaire : 13/13, rapport original identique. Le comparateur de codes retourne également 0 pour les égalités.

Échantillon archivé de la mission sur PR #14 (f555d26) : 327 questions, 71 libres, 256 QCM potentiels, 0 invalide, 59 alertes de distance (23,0 % des QCM), 4 alertes de longueur (1,6 %), 60 questions différentes avec au moins une alerte. 0 choix insuffisants, nombre incorrect de bonnes réponses, doublons normalisés ou incohérences de correction.

Exemple : « Dar, c'est une maison. Dis la maison » → el-qahwa / es-souk / la gare / ed-dar. Les trois mauvaises réponses désignent d'autres lieux ; pour s'entraîner à l'article, privilégier les transformations contextualisées du même nom. Ce n'est pas une validation dialectale ni une preuve que les mots employés sont incorrects.

Le nouveau générateur reproductible utilise son propre déroulement de tirage ; ses chiffres ne se comparent pas directement à l'archive :
- base de la PR #13 : 276 questions, 248 QCM simulés, 28 libres, 35 alertes de distance et 1 de longueur.
- PR #14 : mêmes questions simulées et 51 productions guidées ; 327 au total, 248 QCM et 79 libres.
- aucun des quatre autres codes d'alerte sur ces deux tirages ; 13 tests passent sur chacune des deux copies locales.

## Interpréter

Les quatre premiers codes contrôlent des incohérences structurelles ou du correcteur. Les deux autres sont des indices de surface, à relire humainement : des mots orthographiquement proches ne sont pas forcément des distracteurs plausibles, tandis que des mots différents peuvent convenir pour une question de vocabulaire. Ne pas optimiser aveuglément le taux d'alertes ; ne pas forcer de faux choix ambigus. Priorité : production libre, vrais contrastes grammaticaux, contexte, bonne réponse unique ; relecture par une personne de Mosta. Aucun score d'apprentissage réel n'est déduit.
