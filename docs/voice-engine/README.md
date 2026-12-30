# Wah Voice Engine

Trouver des voix gratuites et publiables pour Wah, puis pouvoir en changer sans toucher à l'application. **Rien n'est branché : aucun des 1 760 sons existants n'est modifié, aucune dépense, aucune voix imitée.**

## Ce qu'il faut retenir

1. **Aucun modèle gratuit ne donne aujourd'hui, prêt à l'emploi, une voix algérienne aux droits clairs.** Les modèles algériens demandent un extrait de voix (Habibi ALG, KasbahTTS) ou reposent sur des enregistrements sans accord documenté (EL-HARRACHI, Hadra).
2. **Supertonic 3 est le meilleur candidat gratuit immédiat** : dix voix intégrées, processeur seul, droits clairs. Mais il parle arabe standard. Son accent n'a pas été jugé.
3. **La piste la plus prometteuse combine deux modèles Apache 2.0** : concevoir une voix qui n'appartient à personne avec VoxCPM2, puis s'en servir comme extrait pour Habibi ALG. Non testée : elle demande l'accord de Zakaria, puisque la consigne est de ne rien cloner sans autorisation.
4. **Azure n'est pas gratuit pour nous, mais presque.** Les conditions n'accordent l'usage des sons qu'à l'offre payante. Tout le site fait 27 384 caractères : environ **0,41 $ par voix, une seule fois**, au tarif de 15 $ le million.

## Licences : quatre questions, pas une

Le code, les poids, la voix et le son produit ont chacun leurs droits. Ce que la vérification a montré :

- **Hadra-TTS Kokoro et EL-HARRACHI-Lite sont le même fichier** (SHA-256 `81623d48…`), l'un en Apache 2.0, l'autre en licence non commerciale. L'auteur écrit que les droits sur 100 % des enregistrements ne sont pas confirmés.
- **f5tts-algerian-darja et EL-HARRACHI sont aussi le même fichier** (`940fb193…`), sous deux licences.
- **Des dizaines de copies d'OmniVoice affichent « Apache 2.0 ».** Les poids d'origine sont en CC-BY-NC.
- **Natiq-dz-ARG** dépend de Higgs TTS 3 : deux licences non commerciales à lever, pas une.
- **Edge Read Aloud (`edge-tts`)** donne accès aux voix d'Azure sans compte, mais sans droit de diffusion.
- **Azure** interdit aussi d'utiliser ses services pour créer un produit concurrent. Prudence : ne pas prendre Amina ou Ismael comme extrait pour un autre moteur.

Les 40 solutions sont dans [recensement.md](recensement.md).

## Banc d'essai

30 phrases dans `voice-engine/phrases.json` : grammaire, négations, nombres, expressions, français mêlé, contrastes. Pour chacune, ce qu'il faut écouter. 28 ont déjà un son dans Wah (PR #29), donc un point de comparaison sans rien régénérer.

### Mesures du 30 décembre, processeur à 2 cœurs, sans carte graphique

| Moteur, voix | Sons | Écart médian | Bien reconnues | Perdues | Timbre stable | Calcul / durée |
| --- | --- | --- | --- | --- | --- | --- |
| Supertonic 3, M5 | 30 | 0 % | 26 | 1 | 0,83 | 0,26 |
| Supertonic 3, F3 | 30 | 4,8 % | 25 | 1 | 0,83 | 0,23 |
| Supertonic 3, M1 | 30 | 5,0 % | 26 | 1 | 0,81 | 0,25 |
| Supertonic 3, F1 | 30 | 5,3 % | 25 | 1 | 0,81 | 0,22 |
| Supertonic 3, F5 | 30 | 5,9 % | 24 | 1 | 0,82 | 0,24 |
| Supertonic 3, F4 | 30 | 6,7 % | 25 | 2 | 0,8 | 0,24 |
| Supertonic 3, F2 | 30 | 7,1 % | 26 | 1 | 0,79 | 0,23 |
| Supertonic 3, M4 | 30 | 8,0 % | 26 | 2 | 0,84 | 0,27 |
| Supertonic 3, M3 | 30 | 8,0 % | 25 | 1 | 0,84 | 0,26 |
| Supertonic 3, M2 | 30 | 8,3 % | 25 | 1 | 0,82 | 0,24 |
| **Wah aujourd’hui**, kareem | 28 | 8,3 % | 23 | 1 | 0,79 | — |
| Chatterbox V3, integree | 30 | 13,0 % | 18 | 0 | 0,79 | 7,61 |
| VoxCPM2, mere | 30 | 17,6 % | 13 | 1 | 0,67 | 4,74 |
| VoxCPM2, grand-pere | 30 | 25,0 % | 10 | 5 | 0,68 | 5,62 |
| VoxCPM2, ami | 30 | 25,0 % | 7 | 5 | 0,68 | 4,83 |
| VoxCPM2, prof | 5 | 53,3 % | 2 | 2 | 0,66 | 5,22 |

- **Écart** : différence entre le texte et ce que comprend Whisper large-v3-turbo. **Bien reconnues** : écart de 15 % au plus. **Perdues** : 60 % ou plus. C4 est souvent « perdue » à tort, parce que Whisper écrit « 120 » en chiffres.
- **Timbre stable** : ressemblance médiane entre les phrases d'une même voix, 1 étant identique.
- **Calcul / durée** : 0,25 veut dire quatre fois plus vite que la parole.
- Les sons actuels de Wah avaient été choisis parmi plusieurs essais, les autres sont des premiers jets. La comparaison leur est donc favorable.

**Ces chiffres ne disent rien de l'accent.** Whisper comprend mieux l'arabe standard : un moteur peut gagner ici et sonner étranger à Mostaganem. Seule l'écoute tranche.

### Ce que la moyenne cachait

- **Supertonic ne connaît pas `ڨ`.** Remplacé par `گ`, « goul lha » devient « oul lha » avec les dix voix. Un `g` latin au milieu de l'arabe règle le problème. Sur les deux voix mesurées, le son vibre bien avant l'attaque : c'est un « g », pas un « q ».
- **VoxCPM2 change de timbre d'une phrase à l'autre** quand on ne lui donne qu'une description, et il se perd sur les phrases courtes. La voix « prof » n'a que 5 sons, faute de mémoire ici : ne pas la comparer.
- **Chatterbox V3** est stable, mais moins bien compris, surtout sur les négations.

### Non testés ici

OmniVoice, 3arab-TTS, Natiq et Azure. KasbahTTS et Habibi ALG attendent un extrait autorisé. La mission est prête : [MISSION-MONSTRO.md](MISSION-MONSTRO.md).

## Carte RX 9070 XT

AMD la liste officiellement pour Windows dans le [HIP SDK](https://rocm.docs.amd.com/projects/install-on-windows/en/latest/reference/system-requirements.html). Aucun essai n'a été fait sur la carte de Zakaria.

| Moteur | Chemin conseillé |
| --- | --- |
| Supertonic 3 | Processeur, la carte est inutile |
| VoxCPM2 | GGUF avec Vulkan (`llama.cpp-omni`), sinon PyTorch ROCm. Environ 8 Go annoncés |
| Chatterbox, OmniVoice, Habibi | PyTorch ROCm. À vérifier, les auteurs ne testent que CUDA |
| Natiq avec Higgs | 16 Go au minimum annoncés : très juste |

## Architecture

L'application ne connaît que des identifiants et des fichiers MP3. L'identifiant vient du texte et du personnage, comme aujourd'hui : **changer de moteur ne change ni un identifiant, ni la progression.**

```
phrases + personnage → voix.json (qui parle) → moteurs.json (avec quoi, quels droits)
                     → adaptateurs/moteur_*.py (production sur le PC) → voix/*.json → application
```

- `voix.json` : 18 voix. Les 12 personnages déjà présents dans l’application gardent leur nom, qui fait partie de l’identifiant du son. S’y ajoutent deux voix de cours, un grand-père, une sœur, un frère et un animateur. Chacune a un profil, des usages et un repli. Aucun moteur n'est attribué tant qu'une écoute ne l'a pas validé.
- `moteurs.json` : chaque moteur porte ses quatre droits. `moteur.mjs` refuse de choisir un moteur dont l'un n'est pas établi.
- `adaptateurs/` : un petit fichier par moteur, tous avec les mêmes entrées et sorties. En ajouter un ne change rien ailleurs.
- **Fiche de chaque son** : texte, voix, moteur, révision, réglages, empreinte. Si un droit tombe, `aRefaire()` donne la liste exacte des sons à refaire.
- `ajouter()` refuse de remplacer un son existant.
- Habibi refuse de démarrer sans [autorisation](voix-autorisees.md). Azure ne fait que chiffrer le coût tant que `ACCORD_DEPENSE=oui` n'est pas écrit.

## Relancer

```
python voice-engine/adaptateurs/moteur_supertonic.py voice-engine/phrases.json sons
python voice-engine/ecoute_auto.py voice-engine/phrases.json sons
python voice-engine/stabilite.py sons ve.pt
node voice-engine/bilan.mjs sons
```

Les sons du banc restent hors du dépôt. Tests : `npm test`.

## Décisions à prendre

1. Écoute à l'aveugle par Zakaria et sa famille : la page est prête (12 phrases, 6 voix anonymes mélangées), et lui a été remise en privé.
2. Autoriser ou non une voix conçue par VoxCPM2 comme extrait pour Habibi ALG.
3. Autoriser ou non environ 0,41 $ par voix chez Azure, comme solution de secours.
4. Demander par écrit : les droits de Kareem, ceux de KasbahTTS et de Natiq, et l'origine de la voix intégrée de Chatterbox.
