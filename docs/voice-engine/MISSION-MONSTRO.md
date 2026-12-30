# Mission Monstro : banc des voix sur RX 9070 XT

But : mesurer sur ton PC ce qui n'a pas pu l'être ici, avec les mêmes 30 phrases. **Aucune production pour l'application.**

## Interdits

- Aucune dépense, aucun compte payant, aucune clé.
- Aucun extrait de voix d'une personne, y compris les extraits de démonstration de Natiq, KasbahTTS ou 3arab-TTS.
- Ne pas modifier `voix/`, ni aucun fichier de l'application.
- OmniVoice et Natiq sont non commerciaux : ne rien publier de leurs sons.
- Ne pas mettre de sons ni de modèles dans le dépôt.

## Préparation

1. Vérifier l'espace libre : 40 Go.
2. Un dossier et un environnement Python séparés par moteur.
3. Noter la version de Windows, du pilote, de ROCm et de PyTorch.
4. Vérifier la carte : `python -c "import torch;print(torch.__version__,torch.cuda.is_available(),torch.cuda.get_device_name(0))"`. ROCm s'affiche aussi sous « cuda ».

## Essais, dans cet ordre

| # | Moteur | Commande depuis la racine du dépôt | Droit |
| --- | --- | --- | --- |
| 1 | Supertonic 3, processeur | `python voice-engine/adaptateurs/moteur_supertonic.py voice-engine/phrases.json sons` | publiable |
| 2 | VoxCPM2, ROCm | `python voice-engine/adaptateurs/moteur_voxcpm2.py voice-engine/phrases.json sons` | publiable |
| 3 | VoxCPM2, Vulkan | GGUF de [DennisHuang648](https://huggingface.co/DennisHuang648/VoxCPM2-GGUF) avec `llama.cpp-omni`, mêmes descriptions | publiable |
| 4 | Chatterbox V3 | `python voice-engine/adaptateurs/moteur_chatterbox.py voice-engine/phrases.json sons` | origine de la voix à préciser |
| 5 | 3arab-TTS VoiceDesign | Suivre le [dépôt](https://github.com/sherif1313/3arab-TTS), deux descriptions, une femme et un homme. Écrire l'adaptateur avec `commun.py` | à préciser |
| 6 | OmniVoice | `USAGE=comparaison-non-commerciale` puis `moteur_omnivoice.py`. Adaptateur jamais exécuté : le corriger si besoin | comparaison |

Chaque adaptateur reprend où il s'est arrêté. Un son existant n'est jamais refait. Si un moteur ne démarre pas en deux heures, noter l'erreur et passer au suivant.

**En attente d'un accord écrit de Zakaria, ne pas lancer :** Habibi ALG et KasbahTTS avec un extrait conçu par VoxCPM2, et Azure S0.

## Mesures

```
python voice-engine/ecoute_auto.py voice-engine/phrases.json sons
python voice-engine/stabilite.py sons chemin/vers/ve.pt
node voice-engine/bilan.mjs sons > resultats-monstro.json
```

Relever aussi la mémoire maximale de la carte et le temps du premier son. Relancer VoxCPM2 avec trois graines pour la voix « mere ».

## À rendre

Une PR en brouillon vers `claude/voice-engine` avec `resultats-monstro.json`, les versions, les erreurs, et les adaptateurs corrigés. Garder les sons dans un dossier local, pour l'écoute à l'aveugle.
