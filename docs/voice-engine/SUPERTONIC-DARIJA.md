# Faire parler Supertonic 3 en darija

Essai du 31 décembre 2026, demandé par Zakaria. **Banc seulement : aucun son de Wah n'est remplacé, aucun son n'est dans le dépôt, aucune personne n'est imitée, 0 €.**

## Le problème

Supertonic a appris l'arabe standard. Devant un texte sans voyelles, il ajoute celles de l'arabe standard : `khrej` devient « kharadj », `trou7ch` devient « trwa7ch », `klit` devient « koulit ». Whisper ne le voyait pas, car il réécrit la phrase en arabe classique.

## Ce qui marche : lui écrire ses voyelles

`voice-engine/darija/vocalise.py` prépare le texte lu par le moteur. L'arabe de Wah donne les consonnes, **l'écriture latine de Wah donne les voyelles qui existent vraiment**. Là où le latin n'en a pas, un soukoun l'interdit.

| Phrase | Avant | Texte préparé |
| --- | --- | --- |
| Khti | ختي | خْتِي |
| Ma tkhafch | ما تخافش | مَتْخَافْش |
| Ma 3labalich | ما على باليش | مَعْلَابَالِيش |
| Goul lha! | ڨول لها! | gُول لْهَا! |

Règles trouvées en mesurant, pas devinées :

- « lel- » garde sa voyelle libre.
- « ma » se colle au verbe, avec un *a* bref : `matrou7ch`. C'est aussi la vraie forme parlée. **Seulement si la phrase prouve la négation** : verbe en -ch, « walou » ou « 7atta » après, « mazal », « hadi » ou « wallah » avant. « Qbel ma » et l'eau ne sont pas collés ; un cas ambigu (`3tini ma bared`) reste séparé et il est signalé.
- Pas de soukoun sur l'article : il abîme la lettre suivante (`el-7out` devenait « el-fout »).
- Le français écrit en lettres latines est épelé, sauf « patron ». Un petit lexique donne une écriture pour chaque mot : `lexique.json`.
  Chaque exception est liée à ses formes arabes : `taxi` en face de « كتاب » est refusé et signalé.
- Un mot dont les deux écritures ne correspondent pas n'est jamais deviné : il reste sans voyelles et il est signalé.

Le texte affiché et les identifiants audio ne changent pas.

**Audit en lecture seule** sur les phrases du site, version combinée : 1 737 phrases, 1 671 entièrement vocalisées (96 %), **aucune consonne changée**. Les 66 autres contiennent surtout un mot français, un nom propre ou un redoublement écrit différemment dans les deux écritures. Elles restent à revoir à la main avant toute fabrication.

```
node voice-engine/darija/audit.mjs <dossier du site> | python voice-engine/darija/vocalise.py --audit
```

## Mesures

Pour chaque phrase, dix prises (seize de plus pour les 41 cas les plus faibles) ; deux écoutes automatiques retiennent la meilleure : `atelier.py`. L'écart compare les sons entendus aux sons attendus d'après le latin. 0 = identique.

| Voix, 30 phrases | Écart avant | Avec voyelles, moyenne des prises | Prise retenue | Voyelles en trop, avant → retenue |
| --- | --- | --- | --- | --- |
| F3 | 0,145 | 0,123 | 0,081 | 12,8 % → 1,0 % |
| F1 | 0,150 | 0,121 | 0,074 | 11,9 % → 3,6 % |
| M5 | 0,152 | 0,116 | 0,083 | 9,8 % → 1,2 % |

**À lire avec prudence** : la colonne « moyenne des prises » montre l'effet de l'écriture seule. La prise retenue est choisie avec ces mêmes oreilles, donc son score est flatteur. VoxCPM2 et Habibi n'ont eu qu'une prise par phrase.

### Ce que dit un juge indépendant

Un Whisper affiné sur l'algérien (OIST), jamais utilisé pour ce premier tri, a transcrit neuf séries. Il écrit vraiment la darija, sans la traduire. Écart sur 26 phrases, sans le français mêlé :

| Série | Écart |
| --- | --- |
| F3 retenue / M5 retenue / F1 retenue | 0,047 / 0,048 / 0,064 |
| F3 avant / M5 avant / F1 avant | 0,060 / 0,060 / 0,065 |
| F3 avec voyelles, première prise, sans tri | 0,066 |
| Habibi, voix inventée, une prise | 0,083 |
| VoxCPM2, une prise | 0,088 |

**Il ne départage pas l'ancienne et la nouvelle écriture** : il comprend déjà tout. Les phrases étaient donc compréhensibles avant ; ce qui change, ce sont les voyelles, donc l'accent. Seule une oreille de Mostaganem dira si c'est mieux.

Il a en revanche servi de **veto** ensuite : 30 prises sur 156 ont été remplacées (un k avalé, « telt » devenu « tlata »). Il a aussi trouvé une erreur de règle, corrigée : « lel-souk » était dit « lal-souk ». Les 156 prises gardées sont comprises à 0,12 d'écart au plus. Ce veto est maintenant la commande `juger` de `atelier.py`.

Par type de phrase, écart avant → retenue pour F3 : négations 0,139 → 0,057 ; nombres 0,129 → 0,069 ; expressions 0,154 → 0,086 ; **français mêlé 0,172 → 0,135, encore le point faible** (« rendez-vous », « en retard »).

## Dix-huit rôles, dix-huit voix

`voice-engine/darija/distribution.json`. Supertonic n'a que dix voix, et certaines se ressemblent (F3 et F5 : 0,93). En **mélangeant** ses voix intégrées et en changeant légèrement leur taille, on obtient 18 timbres séparés, mesurés par l'encodeur du banc (1 = même voix) :

- ressemblance entre deux rôles : 0,85 au plus, comme entre F1 et F3 d'origine ; dans la conversation d'essai, 0,76 au plus ;
- stabilité d'une phrase à l'autre : 0,83 pour les trois voix principales, contre 0,66 pour VoxCPM2 et 0,82 pour Habibi avec un extrait fixe ;
- le mélange n'abîme pas la prononciation.

Limites : ces voix restent assez neutres. Aucune ne sonne vraiment âgée ; mami et djeddi sont seulement plus lents et plus graves. Pour elles, VoxCPM2 et Habibi restent à essayer.

## Leçon et conversation d'essai

- Leçon « interdire » du cours guidé : 14 phrases, en voix de femme et en voix d'homme. Elle concentre négations et ordres, dont « Koul el-7out! ».
- Conversation « Le repas chez mami » : 20 répliques, six voix. **Toutes les phrases viennent de Wah**, aucune n'est inventée ; seul leur enchaînement est nouveau et reste à relire par une locutrice.

Textes, réglages, tirages et empreintes : `voice-engine/darija/essai-2026-12-31.json`.

## Habibi avec F5-TTS 1.2.2

Demandé par ChatGPT après la réponse de l'auteur. 24 sons, même extrait synthétique, sur processeur, environ une minute par phrase.

- **Français en lettres latines : moins bon.** « rendez-vous » devient « rand zbous » dans les deux prises, « le médecin » disparaît. L'auteur prévenait que cette version a peu entendu de français. Garder l'écriture arabe (رونديفو), bien comprise.
- **Une seconde ou troisième prise suffit souvent** : six phrases sur huit s'améliorent, dont « 3andi telt wlad w bent », dont la fin était coupée.

Habibi reste donc candidat à égalité. À faire sur la carte de Zakaria : plusieurs prises par phrase et un extrait d'homme.

## Écoute humaine

Une page privée, pour iPhone : 30 phrases, trois voix anonymes par phrase parmi six (F3, F1 et M5 nouvelle écriture, VoxCPM2, Habibi avec voix inventée, F3 ancienne écriture comme témoin). Chaque voix passe 15 fois, chaque paire se rencontre 6 fois. Naturel, accent, prononciation et stabilité sont notés à part, et « Aucune » est toujours possible. Les noms n'apparaissent qu'après dix phrases.

**Une machine ne juge pas l'accent.** Tant qu'une personne de Mostaganem n'a pas répondu, ces chiffres disent seulement que les sons sont plus proches du texte.

## La chaîne, et le prototype du 31 décembre

```
python atelier.py dire      lot.json dossier     # Supertonic : dix prises par phrase
python atelier.py trier     lot.json dossier     # torch, transformers : note chaque prise
python atelier.py completer lot.json dossier     # seize prises de plus pour les phrases faibles, puis « trier »
python atelier.py juger     lot.json dossier     # juge OIST : veto, puis manifeste.json
```

Chaque prise porte l'empreinte de tout ce qui l'a produite : texte préparé, mots à revoir, rôle, mélange, graine, débit, étapes, modèle, versions, règles et lexique. À la reprise, un son absent, abîmé ou remplacé est refait ; une configuration différente est refusée sans rien écraser ; une prise d'un autre lot n'est jamais candidate.

`essai-2026-12-31.json` vient du **prototype** qui a précédé cette chaîne : 156 sons retenus parmi 2 216 prises, suppléments et veto lancés à la main. Il reste tel quel, avec ses empreintes, pour l'écoute en cours. La chaîne a été contrôlée sur trois de ces phrases : elle retrouve les prises retenues à une unité près sur 32 767 (arrondi à l'écriture du fichier), donc pas le même fichier au bit près.

Les deux écoutes : `facebook/wav2vec2-xlsr-53-espeak-cv-ft` et `khier12/wav2vec2-xlsr53-algerian-east-v2`, Apache 2.0. Le juge : `oist/whisper-large-v3-algerian-code-switched`, OpenRAIL-M. Ils servent à mesurer ; rien d'eux n'entre dans Wah.
