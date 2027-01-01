# Wah Voice Engine

Trouver des voix gratuites et publiables pour Wah, puis pouvoir en changer sans toucher à l'application. **Rien n'est branché : aucun des 1 760 sons existants n'est modifié, aucune dépense, aucune voix imitée.**

## Ce qu'il faut retenir

1. **Aucun modèle gratuit ne donne aujourd'hui, prêt à l'emploi, une voix algérienne aux droits clairs.** Les modèles algériens demandent un extrait de voix (Habibi ALG, KasbahTTS) ou reposent sur des enregistrements sans accord documenté (EL-HARRACHI, Hadra).
2. **Supertonic 3 est le meilleur candidat gratuit immédiat** : dix voix intégrées, processeur seul, aucun droit réclamé sur les sons. Il parle arabe standard, mais on peut l'amener vers la darija en lui écrivant ses voyelles : [SUPERTONIC-DARIJA.md](SUPERTONIC-DARIJA.md). L'accent reste à juger à l'oreille.
3. **La piste algérienne la plus prometteuse combine deux modèles** : concevoir une voix qui n'appartient à personne avec VoxCPM2, puis s'en servir comme extrait pour Habibi ALG. Accord de Zakaria donné pour le banc. L'auteur ne s'oppose pas à l'usage commercial des sons ; la publication attend la décision de Zakaria et de ChatGPT. Sur cinq phrases, Zakaria trouve l'accent bien algérien.
4. **Azure n'est pas gratuit pour nous, mais presque.** Les conditions n'accordent l'usage des sons qu'à l'offre payante. Tout le site fait 27 384 caractères : environ **0,41 $ par voix, une seule fois**, au tarif de 15 $ le million. Écarté pour l'instant, par décision de Zakaria.

## Licences : quatre questions, pas une

Le code, les poids, la voix et le son produit ont chacun leurs droits. Ce que la vérification a montré :

- **Hadra-TTS Kokoro et EL-HARRACHI-Lite sont le même fichier** (SHA-256 `81623d48…`), l'un en Apache 2.0, l'autre en licence non commerciale. L'auteur écrit que les droits sur 100 % des enregistrements ne sont pas confirmés.
- **f5tts-algerian-darja et EL-HARRACHI sont aussi le même fichier** (`940fb193…`), sous deux licences.
- **Des dizaines de copies d'OmniVoice affichent « Apache 2.0 ».** Les poids d'origine sont en CC-BY-NC.
- **Natiq-dz-ARG** dépend de Higgs TTS 3 : deux licences non commerciales à lever, pas une.
- **Edge Read Aloud (`edge-tts`)** donne accès aux voix d'Azure sans compte, mais sans droit de diffusion.
- **Azure** interdit aussi d'utiliser ses services pour créer un produit concurrent. Prudence : ne pas prendre Amina ou Ismael comme extrait pour un autre moteur.

Les 40 solutions sont dans [recensement.md](recensement.md).

### Trois questions à ne pas mélanger

| Question | Où on en est | Qui peut y répondre |
| --- | --- | --- |
| **Les poids** de Habibi ALG peuvent-ils servir à une application publique ? | L'auteur les publie en Apache 2.0, mais ils partent de F5-TTS, en CC-BY-NC 4.0 | L'auteur de Habibi |
| **Le timbre** Kareem, utilisé pour les 1 760 sons actuels, a-t-il été donné pour cela ? | Aucune licence trouvée pour les enregistrements | Les responsables du corpus Kareem |
| **Les sons produits** peuvent-ils être diffusés ? | Seulement si les deux réponses précédentes sont « oui » | Les deux |

Un « oui » de l'auteur de Habibi ne règle donc **pas** la question des sons actuels : il resterait celle du timbre.

Ce que l'auteur a déjà écrit, sur son dépôt GitHub `SWivid/Habibi-TTS` (relevé le 31 décembre 2026) :

- **Modèle irakien** ([n° 19](https://github.com/SWivid/Habibi-TTS/issues/19)) : oui à l'usage commercial du modèle et de ses sons. Pas de réponse à la seconde question, sur F5-TTS.
- **Modèle égyptien** ([n° 14](https://github.com/SWivid/Habibi-TTS/issues/14)) : Apache 2.0 et pas d'objection, mais sous réserve des licences en amont.
- **Modèle marocain** ([n° 12](https://github.com/SWivid/Habibi-TTS/issues/12)) : pas d'intention de restreindre un usage commercial légitime.

**Modèle algérien** : notre question ([n° 21](https://github.com/SWivid/Habibi-TTS/issues/21)), posée le 31 décembre avec les quatre points demandés par Zakaria, a reçu deux réponses le jour même.

| Point | Réponse |
| --- | --- |
| 1. Application gratuite ou commerciale | **Aucune objection** à l'usage commercial des sons produits avec Specialized/ALG |
| 2. Diffusion des sons | **Aucune objection** à leur diffusion |
| 3. Apache 2.0 malgré F5-TTS | « Yes », mais en ne citant que « ALG is released under Apache 2.0 ». **La partie sur F5-TTS n'est pas reprise** |
| 4. Extrait entièrement synthétique | **Oui** |

La seconde réponse porte sur les sons, donc sur ce que Wah diffuserait. F5-TTS n'y est toujours pas nommé, mais c'est le même auteur qui publie les deux modèles. Il ajoute que cette version a sans doute peu entendu de français. **Ce n'est pas un avis juridique : ouvrir le contrat revient à Zakaria et à ChatGPT.** Il reste fermé d'ici là. Cette réponse ne dit rien du timbre Kareem. Sources et révisions exactes : `voice-engine/provenance/habibi-alg.json`.

L'auteur conseille `f5-tts` 1.2.2, publiée le jour même. C'est la version de la mission. Vérifié sur les 30 phrases et l'extrait : le texte préparé est identique à celui de la 1.2.1, donc les sons déjà faits restent valables.

## Banc d'essai

30 phrases dans `voice-engine/phrases.json` : grammaire, négations, nombres, expressions, français mêlé, contrastes. Pour chacune, ce qu'il faut écouter. 28 ont déjà un son dans Wah (PR #29), donc un point de comparaison sans rien régénérer.

### Mesures du 30 décembre, processeur à 2 cœurs, sans carte graphique

Toutes les voix sont comparées sur les **mêmes 26 phrases**. C3, C4, M3, M5 sont écartées : Whisper y écrit des chiffres, ou Wah n'a pas encore le son. L'ordre du tableau n'est pas un classement.

| Voix | Écart médian | Bien reconnues sur 26 | À réécouter | Timbre stable | Calcul / durée |
| --- | --- | --- | --- | --- | --- |
| Chatterbox V3, integree | 11,7 % | 16 | N1, E2, K1 | 0,79 | 7,61 |
| Supertonic 3, F1 | 6,0 % | 23 | — | 0,81 | 0,22 |
| Supertonic 3, F2 | 6,9 % | 23 | — | 0,79 | 0,23 |
| Supertonic 3, F3 | 2,4 % | 24 | — | 0,83 | 0,23 |
| Supertonic 3, F4 | 6,5 % | 23 | E3 | 0,8 | 0,24 |
| Supertonic 3, F5 | 5,6 % | 23 | — | 0,82 | 0,24 |
| Supertonic 3, M1 | 2,5 % | 24 | — | 0,81 | 0,25 |
| Supertonic 3, M2 | 8,3 % | 23 | N1 | 0,82 | 0,24 |
| Supertonic 3, M3 | 6,0 % | 23 | K2 | 0,84 | 0,26 |
| Supertonic 3, M4 | 5,9 % | 23 | N5 | 0,84 | 0,27 |
| Supertonic 3, M5 | 0,0 % | 23 | G6, K2 | 0,83 | 0,26 |
| VoxCPM2, mere | 13,3 % | 14 | G5, E1, E2, E5, M2, M3, M1, K2 | 0,67 | 4,74 |
| VoxCPM2, ami | 24,0 % | 6 | G3, N1, N5, C5, E1, E5, M3, M4, M5, K1, M1, K2 | 0,68 | 4,83 |
| VoxCPM2, grand-pere | 20,7 % | 8 | G3, N2, C3, E2, M3, M4, K1, N3, M1, K2, K3 | 0,68 | 5,62 |
| **Wah aujourd’hui**, kareem | 6,5 % | 22 | N2 | 0,79 | — |

La voix « prof » de VoxCPM2 n'a que 5 sons, faute de mémoire ici : elle n'est pas comparée.

- **Écart** : différence entre le texte et ce que comprend Whisper large-v3-turbo. **Bien reconnues** : écart de 15 % au plus. **À réécouter** : 30 % ou plus.
- **Timbre stable** : ressemblance médiane entre les phrases d'une même voix, 1 étant identique.
- **Calcul / durée** : 0,25 veut dire quatre fois plus vite que la parole.
- Les sons actuels de Wah avaient été choisis parmi plusieurs essais, les autres sont des premiers jets.

**Sur les mêmes phrases, Supertonic et la voix actuelle sont à égalité.** Une première version de ce tableau donnait l'avantage à M5 : il venait des nombres et de phrases différentes. Ces chiffres repèrent des sons à réécouter, ils ne choisissent pas une voix. **L'accent, la négation, les consonnes et les nombres se jugent à l'oreille.**

**Marge d'erreur.** Les 453 sons ont été réécoutés le 31 décembre, chacun lié à son empreinte. 80 transcriptions ont changé par rapport à la veille, sur des sons identiques, parce que la lecture du fichier ne passe plus par FFmpeg. Un écart de quelques points entre deux voix ne veut donc rien dire.

**Limite de ces mesures.** Les sons datent d'avant les contrôles actuels. Le journal annonçait pour Supertonic la révision `3cadd1e`, alors que `724fb5a` était chargée. Les fichiers du modèle ont été comparés ensuite : ils sont identiques. Pour VoxCPM2, les poids ont la bonne empreinte, mais la mémoire réservée avait été réduite dans la configuration ; ce réglage est maintenant noté. Un nouvel essai part d'un dossier vide.

### Habibi ALG avec une voix inventée, 31 décembre

Les 30 phrases, sur processeur, avec le code actuel et l'extrait de femme conçu par VoxCPM2. Premier jet, aucune erreur.

| Écart médian, mêmes 26 phrases | Bien reconnues | Timbre stable | Calcul / durée |
| --- | --- | --- | --- |
| 17,5 % | 11 | 0,83 | 37,8 |

- **Le timbre tient** d'une phrase à l'autre : 0,83, contre 0,67 pour VoxCPM2 seul. L'extrait fixe la voix.
- **L'écart se lit avec prudence.** Sur plusieurs phrases, Whisper traduit en arabe classique : « ما تروحش للسوق » devient « لا تذهب للسوق ». Il a compris le sens, pas transcrit la forme. Cela ne prouve ni une bonne, ni une mauvaise prononciation.
- **À réécouter en priorité** : G1, G2, G6, N2, E5, K2.
- 37,8 veut dire une minute par phrase ici. La carte graphique est nécessaire pour travailler normalement.
- L'extrait d'homme n'a pas pu être créé, faute de mémoire.

Ces sons ne sont pas dans `resultats.json`, qui garde les voix mesurées ensemble le 30 décembre.

### Première écoute à l'aveugle, 31 décembre

Douze phrases, six voix mélangées à chaque phrase, une seule question : « la plus naturelle ». **Une personne : Zakaria, qui apprend la darija.**

| Voix | Choisie | Droits de publication |
| --- | --- | --- |
| Supertonic F3 | 4 | établis |
| VoxCPM2 mère | 3 | établis |
| Supertonic F1 | 2 | établis |
| Supertonic M5 | 1 | établis |
| Habibi ALG, voix inventée | 1 | doute sur F5-TTS |
| Wah aujourd'hui | 0 | timbre Kareem sans licence trouvée |
| Aucune (« Koul el-7out! ») | 1 | |

- **Dix choix sur douze vont à des voix que le contrat laisse publier.** Le doute sur Habibi bloque donc moins que prévu.
- **Ce n'est pas encore un classement.** En choisissant au hasard, F3 obtiendrait 4 voix ou plus une fois sur huit, et Wah aucune une fois sur neuf. Supertonic avait trois voix sur six.
- « Naturelle » ne veut pas dire « de chez nous ». Supertonic parle arabe standard : l'accent et les mots restent à juger par une personne de Mostaganem.

### Ce que la moyenne cachait

- **Supertonic ne connaît pas `ڨ`.** Remplacé par `گ`, « goul lha » devient « oul lha » avec les dix voix. Un `g` latin au milieu de l'arabe règle le problème. Sur les deux voix mesurées, le son vibre bien avant l'attaque : c'est un « g », pas un « q ».
- **VoxCPM2 change de timbre d'une phrase à l'autre** quand on ne lui donne qu'une description, et il se perd sur les phrases courtes. La voix « prof » n'a que 5 sons, faute de mémoire ici : ne pas la comparer.
- **Chatterbox V3** est stable, mais moins bien compris, surtout sur les négations.

### Non testés ici

3arab-TTS attend son tour. OmniVoice et Natiq ne sont pas lancés : leur licence non commerciale ne permet pas clairement ce test. La suite se fait sur la carte de Zakaria : [MISSION-MONSTRO.md](MISSION-MONSTRO.md).

## Carte RX 9070 XT

AMD la liste officiellement pour Windows dans le [HIP SDK](https://rocm.docs.amd.com/projects/install-on-windows/en/latest/reference/system-requirements.html). Aucun essai n'a été fait sur la carte de Zakaria.

| Moteur | Chemin conseillé |
| --- | --- |
| Supertonic 3 | Processeur, la carte est inutile |
| VoxCPM2 | GGUF avec Vulkan (`llama.cpp-omni`), sinon PyTorch ROCm. Environ 8 Go annoncés |
| Chatterbox, Habibi | PyTorch ROCm. À vérifier, les auteurs ne testent que CUDA |

## Architecture

L'application ne connaît que des identifiants et des fichiers MP3. L'identifiant vient du texte et du personnage, comme aujourd'hui : **changer de moteur ne change ni un identifiant, ni la progression.**

```
phrases + personnage → voix.json (qui parle) → moteurs.json (avec quoi, quels droits)
                     → adaptateurs/moteur_*.py (production sur le PC) → voix/*.json → application
```

- `voix.json` : 18 voix. Les 12 personnages déjà présents dans l’application gardent leur nom, qui fait partie de l’identifiant du son. S’y ajoutent deux voix de cours, un grand-père, une sœur, un frère et un animateur. Chacune a un profil, des usages et un repli. Aucun moteur n'est attribué tant qu'une écoute ne l'a pas validé.
- `contrat.json` : les règles de droits, lues par le code JavaScript **et** par le code Python. Exactement quatre droits, chacun dans un état connu. **Tout ce qui est absent, inconnu ou mal écrit est refusé.** Ces contrôles vérifient que les pièces existent et concordent, pas leur valeur juridique.
- `moteurs.json` : les droits de chaque moteur. Azure et OmniVoice sont désactivés et n'ont pas d'adaptateur.
- `modeles.json` : révision et empreinte de chaque fichier de modèle. Un fichier différent arrête tout avant le premier son.
- `adaptateurs/` : un petit fichier par moteur. En ajouter un ne change rien ailleurs.

**Reprise.** Le son est écrit à part, relu, puis renommé, et seulement ensuite inscrit au journal. À la reprise, chaque son est comparé à son empreinte ; un fichier abîmé est mis de côté et refait. Un autre texte, un autre réglage, un autre modèle ou une autre version d'un logiciel dans le même dossier est refusé.

**Appareil.** VoxCPM2, Habibi et Chatterbox refusent de démarrer sans choix écrit : `WAH_APPAREIL=carte` ou `WAH_APPAREIL=processeur`. Chaque processus cherche la carte par son nom, y fait un calcul, charge le modèle, puis vérifie que tous les poids y sont. Sinon, il s'arrête avant le premier son. Le journal garde l'appareil réel.

**Traçabilité.** La fiche d'un son garde la voix demandée, la voix réellement produite en cas de repli, le modèle et son empreinte, le texte envoyé et ses transformations, les réglages, l'empreinte du son, la date, et l'accord pour l'extrait s'il y en a un. Ni nom, ni extrait privé.

- `verifierExport()` part de **la liste des fichiers réellement publiés**, pas du manifeste : un fichier sans fiche bloque la sortie. Chaque son est décodé, et son modèle doit être celui que `modeles.json` verrouille.
- `ajouter()` refuse de remplacer un son. Seule une `migration()` complète (moteur, motif, date, sons et empreintes actuelles) le permet, une fois par son. La rejouer à l'identique ne change rien.
- **Limite** : ces contrôles attrapent les oublis et les incohérences. Une fausse fiche écrite exprès, avec les bonnes empreintes, passerait. Ils ne prouvent pas l'origine d'un son.
- `sansFiche()` : un son sans fiche a des droits **inconnus**. C'est le cas des 1 760 sons d'aujourd'hui, qui ne bougent pas.

## Relancer

```
python voice-engine/mission/mission.py                      # ce qui serait téléchargé, sans rien faire
python voice-engine/adaptateurs/moteur_supertonic.py voice-engine/phrases.json sons
python voice-engine/ecoute_auto.py voice-engine/phrases.json sons
python voice-engine/stabilite.py sons
node voice-engine/bilan.mjs sons
```

Les 30 phrases sont figées : un test refuse tout changement. D'autres formes iront dans un second banc. Les sons restent hors du dépôt. Tests : `npm test`, sans modèle, ni carte, ni réseau.

## Décisions

**Prises par Zakaria le 30 décembre 2026** : solutions gratuites d'abord, ni Azure ni abonnement, aucun clonage de personne. Un essai de Habibi ALG avec une voix entièrement synthétique est accepté pour le banc, si les droits le permettent.

**À prendre ensuite** :

1. Le choix à l'oreille. Zakaria a répondu le 31 décembre, et une locutrice de Mostaganem a validé l'écoute, sans détail voix par voix. Une seconde page mesure séparément naturel, accent, prononciation et stabilité.
2. Ouvrir ou non la publication pour Habibi ALG avec une voix inventée, au vu des deux réponses de l'auteur.
3. Demander les droits du timbre Kareem : c'est une autre question, avec un autre interlocuteur. Demander aussi l'origine de la voix intégrée de Chatterbox.
