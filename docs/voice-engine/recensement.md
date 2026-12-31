# Recensement des voix arabes

40 solutions, licences lues le 30 décembre 2026 sur les fiches et les fichiers de licence. Créé depuis `voice-engine/catalogue.json` par `node voice-engine/recensement.mjs`.

Ceci est une lecture attentive, pas un avis juridique.

## Candidats pour l’application (2)

Droits clairs à la lecture, parle arabe sans imiter personne.

| Solution | Parle | Comment | Licence des poids | Voix | Taille | À savoir |
| --- | --- | --- | --- | --- | --- | --- |
| [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) `7936080b` | arabe, français, 30 langues | description ou extrait | Apache 2.0 | voix conçues, aucune personne nommée | 4,96 Go | La fiche autorise l’usage commercial. Voix décrites par une phrase. Résultat variable d’un essai à l’autre. Version GGUF pour Vulkan, donc AMD. |
| [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) `724fb5ab` | arabe standard, français, 31 langues | voix intégrées | OpenRAIL-M | dix voix, F1 à F5 et M1 à M5 | 0,41 Go | Tourne sur processeur. L’éditeur ne réclame aucun droit sur les sons, sous réserve des usages interdits. Dépôt de code archivé : plus de corrections à attendre. Candidat à tester : l’accent n’est pas validé. |

## Possibles sous condition (13)

Il manque une autorisation, une réponse de l’auteur, un paiement ou une carte plus grosse.

| Solution | Parle | Comment | Licence des poids | Voix | Taille | À savoir |
| --- | --- | --- | --- | --- | --- | --- |
| [Habibi-TTS, modèle ALG](https://huggingface.co/SWivid/Habibi-TTS) `3ad11a15` | algérien | extrait | Apache 2.0 pour ALG, EGY, IRQ, MAR et MSA, selon l’auteur ; CC-BY-NC-SA pour unifié, SAU et UAE | aucune voix intégrée | 1,35 Go | Moteur des 1 760 sons actuels. Affiné depuis F5-TTS, que le même auteur publie en CC-BY-NC 4.0. Il a accepté l’usage commercial des modèles irakien et égyptien, sans trancher sur F5-TTS. Question posée pour ALG le 31 décembre 2026 (n° 21). Il lui faut un extrait. |
| [KasbahTTS V0](https://huggingface.co/Voice213/KasbahTTS-V0) `b53155e3` | algérien | extrait | MIT | aucune voix intégrée | 1,35 Go | Annoncé comme affiné depuis Habibi. Son vocabulaire est identique, octet pour octet, à celui du modèle ALG, ce qui va dans le sens de cette base, avec la même question sur F5-TTS. Données d’entraînement non décrites. Pas de français, pas de chiffres. Les trois extraits de démonstration n’ont ni nom ni accord : ne pas les utiliser. |
| [Chatterbox Multilingual V3](https://huggingface.co/ResembleAI/chatterbox) `5bb1f6ee` | arabe standard, français | voix intégrée ou extrait | MIT | une voix, origine non précisée | 3,2 Go | Une seule voix intégrée ; la fiche ne nomme pas son locuteur. Filigrane inaudible dans chaque son. |
| [3arab-TTS VoiceDesign](https://huggingface.co/sherif1313/3arab-TTS-500M-v2-VoiceDesign) `05dd0eb7` | arabe standard, égyptien | description | Apache 2.0 | voix conçues, aucune personne nommée | 1,05 Go | 70 descriptions de voix. Entraîné en grande partie sur des contenus publics trouvés en ligne : les droits d’origine ne sont pas détaillés. Pas d’algérien. Filigrane annoncé. |
| [MOSS-TTS 1.5](https://huggingface.co/OpenMOSS-Team/MOSS-TTS-v1.5) `e67c3af9` | arabe, français, 31 langues | extrait ou voix directe | Apache 2.0 | — | 17 Go | Parle aussi sans extrait. Trop gros pour les 16 Go de la carte sans réduction. |
| [MOSS-TTS Nano](https://huggingface.co/OpenMOSS-Team/MOSS-TTS-Nano-100M) `06763950` | arabe, français, 20 langues | extrait | Apache 2.0 affiché | — | 0,24 Go | Très léger, mais demande un extrait. La fiche se contredit : elle prévient aussi que la redistribution n’est pas encore autorisée. |
| [ZONOS3 Mini](https://huggingface.co/Zyphra/ZONOS3-Mini) `8843977b` | arabe, français | voix intégrées ou extrait | Apache 2.0 | 27 voix, issues d’extraits | 32,7 Go avec toutes les variantes | 27 voix intégrées. Aucune des 27 n’est arabe, et l’origine de leurs extraits est à vérifier. |
| [SILMA TTS v1](https://huggingface.co/silma-ai/silma-tts) `226dd7a6` | arabe standard, anglais | extrait | Apache 2.0 | — | 2,6 Go | 150 millions de paramètres. Pas de dialecte, pas de français. |
| [Fish Audio Drama 3](https://huggingface.co/fishaudio/drama-3) `9718202c` | arabe, français | extrait | Licence communautaire Fish Audio | — | 41,5 Go | Commercial gratuit sous un seuil de revenus. Très gros pour la carte. |
| [Habibi DODa](https://huggingface.co/Jip7e/habibi-tts-doda-darija) `0f9beec1` | marocain | extrait | Apache 2.0 | sept voix de référence du corpus | 6,07 Go | Le corpus DODa a été enregistré par des volontaires consentants, selon sa fiche. Rare et précieux, mais marocain. Base Habibi à préciser. |
| [Piper darija](https://huggingface.co/maromoya/piper-darija) `9fa37c69` | marocain | voix intégrée | CC-BY 4.0 | — | 0,06 Go | Très léger. Affiné depuis la voix Kareem : le doute sur Kareem s’étend à ce modèle. |
| [Piper ClArTTS](https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/clartts) | arabe classique | voix intégrée | Dépôt MIT ; corpus CC-BY 4.0 | — | 0,06 Go | Droits clairs, mais une voix de livre audio classique, avec toutes les voyelles finales : très loin du darija. |
| [Azure Speech, Amina et Ismael](https://azure.microsoft.com/en-us/pricing/details/speech/) | algérien (ar-DZ) | voix intégrées | Service | deux voix algériennes sous contrat Microsoft | — | Référence de qualité. L’usage des sons n’est accordé qu’à l’offre payante. Les conditions interdisent de s’en servir pour créer un produit concurrent : ne pas les prendre comme extrait pour un autre moteur. Écarté pour l’instant par Zakaria : ni Azure, ni abonnement. |

## Comparaison seulement (4)

À écouter, jamais à publier : usage non commercial.

| Solution | Parle | Comment | Licence des poids | Voix | Taille | À savoir |
| --- | --- | --- | --- | --- | --- | --- |
| [Natiq-dz-ARG](https://huggingface.co/Natiq-Studio/Natiq-dz-ARG) `2774dd67` | algérien, français | extrait | CC-BY-NC 4.0 | — | 0,14 Go, plus 9,3 Go de base | Adaptateur de Higgs TTS 3, lui aussi non commercial : deux accords seraient nécessaires. 303 heures de darija. Licence commerciale possible auprès de Natiq Studio. Non lancé, même raison qu’OmniVoice. |
| [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) `3fc979d1` | algérien (arq) parmi 600 langues | description ou extrait | CC-BY-NC | voix aléatoire ou décrite | 3,27 Go | Seul modèle qui déclare l’algérien et parle sans extrait. La voix par description n’a été entraînée qu’en chinois et en anglais. Non lancé : l’évaluation pour un produit public n’est pas clairement permise. |
| [Golha](https://huggingface.co/Oussamamaat/golha-darija-tts) `ec469494` | marocain, français | extrait | CC-BY-NC 4.0 | — | 0,38 Go, plus la base | Chatterbox affiné sur des extraits YouTube sans licence, l’auteur le dit lui-même. |
| [Higgs TTS 3](https://huggingface.co/bosonai/higgs-tts-3-4b) `239f63fb` | arabe, français | extrait ou voix directe | Recherche et usage non commercial | — | 9,3 Go | Une exception gratuite existe pour les créateurs de contenus. Une application n’entre pas clairement dedans : à demander par écrit. |

## Écartés (21)

Licence impossible, contradictoire ou absente, voix de personnes sans accord documenté, ou mauvais dialecte.

| Solution | Parle | Comment | Licence des poids | Voix | Taille | À savoir |
| --- | --- | --- | --- | --- | --- | --- |
| [EL-HARRACHI-Lite](https://huggingface.co/algerian-nlp/EL-HARRACHI-Lite) `9ea4be44` | algérien | voix intégrées | Licence communautaire 1.0, usage non commercial | kahwa, rawi, loubna : personnes réelles, accord non documenté | 0,33 Go | Trois voix tirées de podcasts et de conteuses. La fiche dit que les droits sur 100 % des enregistrements ne sont pas confirmés. |
| [Hadra-TTS Kokoro](https://huggingface.co/touati-kamel/Hadra-TTS-kokoro) `9bf067cc` | algérien | voix intégrées | Apache 2.0 affiché | mêmes voix, accord non documenté | 0,66 Go | Même fichier de poids que EL-HARRACHI-Lite (SHA-256 81623d48…), publié par le même auteur sous une licence non commerciale. Les deux affirmations se contredisent. L’exemple « de production » utilise am_adam, une voix américaine de Kokoro. |
| [EL-HARRACHI](https://huggingface.co/algerian-nlp/EL-HARRACHI) `077aa662` | algérien, français | extrait | Licence communautaire 1.0, usage non commercial | — | 3,54 Go | La fiche indique que les licences non commerciales des modèles parents restent applicables. Droits des enregistrements non confirmés. |
| [F5-TTS Algerian Darja](https://huggingface.co/touati-kamel/f5tts-algerian-darja) `9ebd0f32` | algérien, français | extrait | CC-BY-NC 4.0 | — | 3,54 Go | Même fichier que EL-HARRACHI (SHA-256 940fb193…). À ne compter qu’une fois. |
| [Hadra-TTS XTTS](https://huggingface.co/touati-kamel/Hadra-TTS-xtts) `68831e82` | algérien | extrait | CPML, usage non commercial | — | 5,83 Go | Affiné depuis XTTS-v2. La licence couvre aussi les sons produits. |
| [Lahgtna v2](https://huggingface.co/oddadmix/lahgtna-omnivoice-v2) `55c38a61` | dialectes arabes, dont algérien | extrait | Aucune licence indiquée | — | 2,46 Go | Dérivé d’OmniVoice : hérite du CC-BY-NC. |
| [Copies d’OmniVoice](https://huggingface.co/bilalRHCH/Arabic-text-to-speech) `85c0649b` | algérien déclaré | description ou extrait | Apache 2.0 affiché | — | 3,27 Go | Des dizaines de copies d’OmniVoice affichent « Apache 2.0 ». La licence d’origine des poids est CC-BY-NC : une copie ne la change pas. |
| [NAMAA Saudi](https://huggingface.co/NAMAA-Space/NAMAA-Saudi-TTS) `d95c1ab6` | saoudien | extrait | MIT | — | 5,36 Go | Mauvais dialecte. |
| [MOSS VoiceGenerator](https://huggingface.co/OpenMOSS-Team/MOSS-VoiceGenerator) `702ec467` | chinois, anglais | description | Apache 2.0 | — | 4,24 Go | Conçoit des voix, mais seulement en chinois et en anglais. |
| [MSA F5-TTS](https://huggingface.co/NightPrince/MSA-F5-TTS-Arabic) `ce9ed13d` | arabe standard | extrait | CC0 affiché | — | 5,37 Go | Dérivé de F5-TTS, dont les poids sont en CC-BY-NC : le CC0 paraît impossible. |
| [Arabic F5-TTS v2](https://huggingface.co/IbrahimSalah/Arabic-F5-TTS-v2) `9fffcc6c` | arabe standard | extrait | Recherche non commerciale | — | 5,65 Go | Base de plusieurs modèles algériens ci-dessus. |
| [XTTS-v2](https://huggingface.co/coqui/XTTS-v2) `6c2b0d75` | arabe standard, français | voix intégrées ou extrait | Coqui Public Model License | — | 2,09 Go | Non commercial, y compris pour les sons produits. |
| [MMS arabe](https://huggingface.co/facebook/mms-tts-ara) `afba26a4` | arabe standard | voix unique | CC-BY-NC 4.0 | — | 0,29 Go | Qualité ancienne. Il n’y a pas de version algérienne ouverte (« arq » introuvable). |
| [VoiceTut](https://huggingface.co/mohammedaly22/VoiceTut-TTS) `b36bdf44` | égyptien | voix intégrées ou extrait | Apache 2.0 affiché | — | 2,47 Go | Affiné depuis OmniVoice, dont les poids sont en CC-BY-NC. |
| [DarijaTTS v0.1](https://huggingface.co/KandirResearch/DarijaTTS-v0.1-500M) `50e0d221` | marocain | extrait | Apache 2.0 affiché | — | 2,55 Go | La base OuteTTS-0.2-500M est en CC-BY-NC 4.0 : l’Apache affiché ne tient pas. Mauvais dialecte. |
| [NeuTTS Air Darija](https://huggingface.co/Tilas/neutts-air-darija-v1) `38b2eba3` | marocain | extrait | Apache 2.0 | — | 3,02 Go | Mauvais dialecte. |
| [Tunisian TTS](https://huggingface.co/Nouira-Oussema/Tunisian-TTS) `c86df2d6` | tunisien | extrait | CC-BY-NC 4.0 | — | 5,36 Go | Mauvais dialecte, non commercial, accès sur demande. |
| [Piper Kareem](https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/kareem) | arabe standard | voix intégrée | Dépôt MIT ; corpus « See URL » | — | 0,06 Go | Origine du timbre actuel de Wah. Aucune licence trouvée pour les enregistrements. |
| [tts-arabic-pytorch](https://github.com/nipponjo/tts-arabic-pytorch) | arabe standard | voix intégrées | Aucune licence affichée dans la recherche GitHub | — | — | FastPitch et Tacotron2. Pas de licence, donc pas d’usage. |
| [Klaam](https://github.com/ARBML/klaam) | arabe standard | voix intégrée | Code MIT ; poids à vérifier | — | — | Projet ancien, surtout pour la reconnaissance. |
| [edge-tts](https://pypi.org/project/edge-tts/) | algérien, via Microsoft Edge | voix intégrées | Outil libre, service non prévu pour ça | — | — | Donne accès aux mêmes voix sans compte. Rien n’accorde le droit d’en diffuser les sons. À ne pas utiliser. |
