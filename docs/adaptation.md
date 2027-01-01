# Moteur de difficulté adaptative

`adaptation.js` décide quel exercice donner, à quel niveau, avec combien d'aide, et quoi faire après une erreur. Depuis l'intégration, il conduit la séance du jour, la séance du planning et les séances du carnet d'erreurs. Le branchement est décrit dans [integration.md](integration.md).

- Fonctions pures : ni écran, ni réseau, ni stockage. Il lit la progression (`S.w`) sans la modifier.
- Rien de nouveau à sauvegarder : tout est recalculé depuis le journal que `suivi.js` tient déjà.
- Il réutilise les 46 leçons, `exercices.js`, `correction.js`, `choix.js`, `langue.js`, `suivi.js`.

Essais : `node --test tests/adaptation.test.mjs`. Rapport des cinq profils : `npm run simule:adaptation`, qui écrit [adaptation-simulation.md](adaptation-simulation.md).

## Ce qu'il fait

| Demande | Réponse du moteur |
|---|---|
| Une difficulté par compétence | Cinq niveaux de 0 à 5, indépendants : conjugaison, grammaire, vocabulaire, compréhension, expression. Chaque leçon a aussi le sien. |
| Erreurs récurrentes | La même règle ratée deux fois ou plus dans les six derniers essais d'une leçon, ou une confusion installée dans le suivi. Un mot oublié n'est pas une règle incomprise : il demande de la pratique. |
| Moins d'aide | Règle et exemple, puis règle, puis indices, puis rien. Deux réussites en retirent, un échec en rend. |
| De reconnaître à produire | Six marches : découvrir, reconnaître, assembler, compléter ou transformer, produire, produire librement. |
| Plus exigeant, sans répéter | Vise environ trois réussites sur quatre. Une leçon ne prend pas plus d'un tiers de la séance, hors remédiation. |
| Remédiation | Quatre temps, quatre phrases : voir la différence, transformer, produire, vérifier plus tard sans aide. Si cela échoue, retour à la leçon d'avant. Après quatre erreurs sur la même règle, on la laisse pour un autre jour. |
| Réveiller l'ancien | Dans une conversation, avec un verbe d'une autre leçon, ou en reliant deux phrases : « ma chratch el-khobz, bessa7 chrat el-7out ». |
| Expliquer, puis réessayer | Nature de l'erreur, règle, les deux formes côte à côte, puis une autre phrase. Pour un mot de vocabulaire : le même mot, seul ou dans sa phrase. |

**Reconnaître n'est pas maîtriser.** Chaque sorte d'exercice a un plafond : cent bons choix ne mènent pas au-delà de 2 sur 5, cent phrases assemblées pas au-delà de 2,5. L'oral jugé par la personne elle-même s'arrête à 3 et n'est jamais présenté comme une note de prononciation.

**Les mauvaises réponses** partent des confusions de la personne : à qui dit « ils » pour « nous », c'est « ils » qu'on propose en face. Le correcteur refuse chacune d'elles.

## Utilisation

```js
const s=WahAdaptation.ouvrir({
  w:S.w, auj:'2027-03-01',
  niveau,                 // facultatif : test de positionnement
  plan,                   // facultatif : planning de la semaine
  taille:12, muet:false,  // muet : « Je ne peux pas parler »
  audio:ar=>aUneVoix(ar)  // sans cette fonction, aucun exercice d'écoute
});
let q; while(q=s.prochaine()){
  const z=/* afficher q, puis C.darija(rep,q), C.francais(rep,q) ou le choix fait */;
  const r=s.repondre(q,z,{aide:indiceDemandé, oral:seJugeSeul, choix:aChoisi, ecrit:aEcritAuLieuDeChoisir});
  // r.explication, r.arret, r.suivi
}
s.bilan();
```

`composer(options)` rend la même séance sous forme de liste, sans ajustement en route.

### La question

C'est une question d'`exercices.js` (`sens, h, lu, ok, ar, fr, voisins, modele…`), avec en plus :

| Champ | Sens |
|---|---|
| `forme` | `'choix'` (réponses dans `choix`), `'tuiles'` (mots dans `tuiles`), `'voix'` (à dire), ou rien : à écrire |
| `marche` | 0 à 5 |
| `aides` | 2 ou 1 : indices à la demande ; 0 : aucun |
| `soutien` | `{regle, exemple:{dz,ar,fr}, contraste:[{dz,fr},{dz,fr}], truc}` ou `null`. Ne contient jamais la réponse |
| `competence`, `raison`, `pourquoi` | `pourquoi` se montre tel quel : « à réveiller, dans une phrase nouvelle » |
| `vise`, `etape` | règle travaillée et temps de la remédiation (1 à 4) |
| `encore`, `recul` | nouvelle tentative, retour à une base : ne comptent pas dans le suivi |

### Une question ne compte qu'une fois

`repondre(q,…)` et `passer(q)` n'acceptent que la question affichée, l'objet même rendu par `prochaine()`. Après un double appui, une réponse en retard ou avec une copie, rien ne bouge : `repondre` rend `{perime:true}` avec un `suivi` vide, `passer` rend `false`.

### Après la réponse

- `explication` : `{code, nature, constat, regle, truc, contraste, lecon:{id,titre}, modele}`, ou `null` si c'est juste.
- `arret` : `{code, lecon}` quand il vaut mieux relire la leçon un autre jour, sinon `null`.
- `suivi` : `{noter:[clés], reponse, erreur:[code,détail]|null, apaise:[codes]}`. Ce sont les arguments de `K.noter`, `K.erreur` et `K.apaise`.

**La réponse et l'erreur doivent recevoir la même heure `t`**, comme `seance.js` le fait déjà. Un échec ne dit pas à quoi il est dû ; c'est l'heure commune qui le relie à la confusion. Si deux échecs tombent à la même milliseconde, le lien est ambigu : l'erreur reste comptée en général, sans accuser une leçon.

## Test de positionnement (ChatGPT)

Le bilan de `WahPositionnement.bilan(p)` (PR #8, `version:1`) se passe tel quel : `ouvrir({…, niveau:bilan})`. Ses repères 0, 1, 2, 3 deviennent 0,5, 1,5, 2,8 et 4 sur 5, `ecoute` devient `comprehension`, un domaine non évalué reste inconnu, et une leçon ratée pendant le test n'est pas supposée connue.

Une fois la PR #11 fusionnée, le dernier bilan conservé se lit par `WahPositionnement.lireSauve(S.w)`, qui rend `null` ou le bilan : `ouvrir({…, niveau:WahPositionnement.lireSauve(S.w)})`. Le moteur ne l'écrit jamais.

Un format plus libre est accepté aussi :

```js
{competences:{conjugaison:2.5, grammaire:1, vocabulaire:3, comprehension:4, expression:1.5}, // 0 à 5
 lecons:{'pr-reg':3, nie:1},  // facultatif
 date:'2027-03-01'}
```

Un résultat de test reste une **supposition** : une leçon supposée connue ne dépasse pas 3 sur 5, est marquée « à vérifier », et les vraies réponses l'emportent vite. 

## Planning sur 7 jours (Monstro)

Ce que le moteur donne : `WahAdaptation.pourPlanning(S.w, auj, {niveau, jours:7})`

```js
{competences, traits:['lacunes en grammaire'], reprise:false,
 propositions:[{lecon:'nie', titre:'Ne… pas', competence:'grammaire', raison:'remediation',
   pourquoi:'une règle à éclaircir', jour:'2027-03-01', minutes:4, priorite:1, code:'negation'}, …]}
```

`jour:null` : à placer où l'on veut. Priorité 1 d'abord. Les minutes sont une estimation.

Ce que le moteur reçoit : le résultat du planning tel quel, `ouvrir({…, plan:semaine})`.

```js
{jours:[{date:'2026-12-28', minutes:7,
  activites:[{id:'pr-reg', type:'revision', minutes:2}, {id:'nie', type:'nouvelle', minutes:5}]}], reste:0}
```

Il prend le jour demandé, place les révisions et les nouvelles leçons, puis complète la séance selon les besoins de la personne. Les minutes de chaque activité ne sont pas suivies à la lettre. **Tout ce qui est prévu pour le jour est posé au moins une fois.** Quand il reste trop peu de place, une remédiation attend le lendemain. C'est vérifié avec les vrais résultats de `WahSuivi.planSemaine` (PR #10, enregistrés dans `tests/planning-exemples.json`), et le test appellera directement la fonction dès que les deux branches seront réunies.

Une forme plus libre est acceptée aussi, pour un jour, un tableau de jours ou `{jours}` :

```js
{jours:{'2027-03-01':{minutes:10, focus:['expression'], lecons:['nie'], revisions:['pers'], repos:false}}}
```

`focus` donne plus de place à une compétence sans effacer les autres. `minutes` fixe la taille (1,2 question par minute, entre 4 et 24). `repos` est transmis par `lirePlan`, mais c'est à l'app de ne pas lancer de séance. Une valeur absente ou abîmée est ignorée : le planning ne peut pas bloquer une séance.

## Séances étroites

- `ouvrir({…, seulement:activites})` : uniquement ce que le planning prévoit aujourd'hui, deux questions par révision et cinq par nouvelle leçon.
- `ouvrir({…, cible:{code, lecons}})` : la règle choisie dans le carnet d'erreurs. Remédiation d'abord, puis la même règle dans les autres leçons.
- `ordre(w, auj, {niveau})` : les leçons dans l'ordre utile au planning ; ce que le test suppose connu passe à la fin.
- `apercu(w, auj, {niveau, plan})` : de quoi annoncer la séance sur l'accueil.

- `s.rejuger(q)` : la dernière réponse fausse devient un jugement de la personne. Une seule fois, avant la réponse suivante. Aucun écran ne l'utilise pour l'instant.
- `s.regler({muet, son:false})` : le mode change en cours de séance. Rend `true` si la question affichée a été retirée.

Une question sur cinq environ se dit à voix haute, dès la première séance, sur une leçon déjà réussie. La personne se juge seule : cela aide, mais ne prouve rien.

## Limites

- **Rien n'est calibré sur de vraies personnes.** Difficultés, plafonds et vitesses sont des choix raisonnés. Les élèves simulés prouvent que le moteur réagit bien, pas qu'on apprend mieux.
- **L'expression mesurée est surtout écrite.** Le moteur ne juge jamais une prononciation.
- **Un échec ne dit pas dans quel exercice il a eu lieu**, voir ci-dessus. Les leçons en cours sont donc souvent un peu sous-estimées.
- **Une confusion de personne met plus de temps à céder que la négation** : selon les tirages, elle revient encore environ une fois sur cinq après dix jours, contre 5 %.
- **Le débutant produit peu** : 4 % de phrases écrites, et une ou deux dites à voix haute par séance, au bout de deux semaines. C'est prudent, peut-être trop pour une app qui vise l'oral.
- **Contenu limité pour les très avancés** : environ une question sur trois leur est trop facile, et la composition d'avant faisait presque aussi bien pour eux. Il faudrait des leçons plus dures.
- **Un mot de vocabulaire n'a qu'une phrase** dans le cours : la nouvelle tentative alterne le mot seul et sa phrase.
- **Phrases assemblées automatiquement** : le correcteur les accepte et les tests n'y trouvent aucune forme marocaine, mais une personne de Mostaganem doit en relire. Certaines sont correctes et un peu étranges.
- **Rythme des leçons nouvelles** : trois leçons en cours au plus par domaine. Un débutant en rencontre une dizaine en deux semaines, à ajuster après de vrais essais.


Pour le banc longitudinal de six profils et les limites de la calibration, voir [calibration-pedagogique.md](calibration-pedagogique.md).

Dans une séance réelle, lire le même bilan avec `WahPositionnement.lireSauve(S.w, {avecHeure:true})` pour distinguer les réponses avant et après le test du même jour. Le résumé lu par défaut reste inchangé.
