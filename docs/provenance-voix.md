# Provenance des voix de synthèse

Toutes les voix livrées dans `voix/` sont synthétiques. Aucune n'est celle d'une personne de Mostaganem. Elles sortent toutes de la chaîne ci-dessous.

## En bref

| Élément | Rôle | Licence | État |
| --- | --- | --- | --- |
| Habibi-TTS, modèle spécialisé `ALG` | Produit la parole | Apache 2.0 | Vérifié |
| Vocos | Transforme le résultat en son | MIT | Vérifié |
| Piper `ar_JO-kareem-medium` | A fabriqué l'extrait de référence, donc le timbre | Dépôt des voix : MIT. **Enregistrements d'origine : aucune licence trouvée** | **À régler** |
| EL-ANKA (reconnaissance vocale) | Contrôle interne, rien n'en est livré | Usage non commercial | Correct tant que Wah est gratuit |

**L'Apache 2.0 du modèle algérien ne couvre pas la voix de référence.** Ce sont deux droits séparés.

## Le modèle

| | |
| --- | --- |
| Dépôt | [`SWivid/Habibi-TTS`](https://huggingface.co/SWivid/Habibi-TTS) |
| Fichier | `Specialized/ALG/model_100000.safetensors` (1 348 751 153 octets) |
| Révision | `3ad11a152851245c002156526c5e1d0b12f2b9d5` |
| SHA-256 des poids | `d376ce3da8a07e5f407fce09751d03de22e3634262b1850918ae71077136244c` |
| Vocabulaire | `Specialized/ALG/vocab.txt`, SHA-256 `a959e14efa69a068f1bd14ad5c335a82e3bcad5083ebd1c72f5c4eb3925f5c4e` |

L'empreinte a été recalculée sur le fichier utilisé. Elle est identique à celle que Hugging Face a donnée au téléchargement. Ce n'est donc ni le modèle unifié, ni SAU, ni UAE, qui sont en CC-BY-NC-SA 4.0.

Architecture : DiT de F5-TTS, `dim=1024, depth=22, heads=16, ff_mult=2, text_dim=512, conv_layers=4`.

Vocodeur : [`charactr/vocos-mel-24khz`](https://huggingface.co/charactr/vocos-mel-24khz), révision `0feb3fdd929bcd6649e0e7c5a688cf7dd012ef21`, SHA-256 des poids `97ec976ad1fd67a33ab2682d29c0ac7df85234fae875aefcc5fb215681a91b2a`.

## La voix de référence

Le modèle imite le timbre d'un court extrait. Cet extrait n'est pas un enregistrement : c'est déjà une voix de synthèse.

| | |
| --- | --- |
| Fichier de travail | `kareem2.wav`, 3,228 s, mono, 22 050 Hz, non livré |
| SHA-256 | `181ca263cb54bb9f90729bf9812697c25dd36c76272e51d452badc18d705b12d` |
| Texte dit | صَبَاحُ الخَيْر، كَيْفَ حَالُكَ اليَوْم؟ (arabe littéral, « Bonjour, comment vas-tu aujourd'hui ? ») |
| Fabriqué avec | Piper 1.9.2, voix `ar/ar_JO/kareem/medium/ar_JO-kareem-medium.onnx` (arabe de Jordanie, un locuteur) |
| Dépôt | [`rhasspy/piper-voices`](https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/kareem), révision `6992629d6fdfcf57cbf19cae34e747a532a390f6` |
| SHA-256 de la voix | `4b8adef5312e5fce20abb2b10a2426f423b83a662e1dbb32aa12127a4af38bca` |

### Ce qui n'est pas réglé

La fiche de cette voix Piper renvoie, pour les enregistrements, à [`AliMokhammad/arabicttstrain`](https://github.com/AliMokhammad/arabicttstrain/), avec la mention « License: See URL ». Sur la page de ce dépôt :

- aucun fichier de licence ni texte sur les droits ;
- la personne enregistrée n'est pas nommée ;
- rien sur son accord.

Le contenu des dossiers de données n'a pas pu être consulté. « Aucune licence trouvée » ne prouve pas un usage interdit, mais rien ne prouve non plus une autorisation.

Le timbre concerne **toutes** les voix du site, y compris celles déjà en ligne, pas seulement les nouvelles.

### Pour régler la question

1. **Remplacer la référence** par un extrait d'environ 3 secondes dont les droits sont clairs, par exemple une personne qui donne son accord écrit. Il faudrait alors tout reproduire. Les identifiants audio ne changeraient pas, puisqu'ils dépendent du texte.
2. **Demander** au propriétaire du dépôt la licence et l'accord du locuteur.

## Les personnages

Les voix des dialogues joués (`voix/p*.json` et une partie de `e*.json` et `c.json`) partent du même `kareem2.wav`. Sa hauteur et son timbre ont été modifiés avec FFmpeg (`rubberband`) avant de servir de référence. Aucune autre personne n'a été imitée. La question des droits est la même.

## Réglages

- Étapes de calcul : 10 au premier essai, puis 14 à 20 pour les reprises. `cfg_strength=2`, `sway_sampling_coef=-1`.
- Texte : voyelles retirées, avec quelques réécritures pour aider la prononciation (`نتَ` → `نتا`, `نتِ` → `نتي`, `مستا` → `موستا`, `ـَه` → `ـاه`).
- Son : silences coupés, volume égalisé, MP3 mono 24 kHz, 48 kbit/s pour les cours guidés et 56 kbit/s pour les paquets plus anciens.
- Versions : f5-tts 1.2.1, vocos 0.1.0, torch 2.16.0 (processeur), Python 3.13.

## Le contrôle automatique

Chaque voix est réécoutée par une reconnaissance vocale : Whisper `small` avec l'adaptateur algérien EL-ANKA, révision `8bf7a5d7979da4bd7473d27bfe16b552daa91368`. Sa licence réserve l'usage gratuit aux projets non commerciaux. **Si Wah devient payant ou publicitaire, il faudra un accord ou un autre outil.**

Il entend souvent un « g » à la place d'un « k » au début de « koul » : voir `docs/voix-guides.md`.

Ce contrôle dit si les mots sont reconnus. Il ne valide ni l'accent, ni le naturel.
