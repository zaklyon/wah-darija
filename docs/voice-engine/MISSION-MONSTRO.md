# Mission Monstro : comparer trois moteurs sur la RX 9070 XT

But : les mêmes 30 phrases avec Supertonic 3, VoxCPM2 et Habibi ALG, ce dernier avec deux voix **entièrement synthétiques**. Tout tient dans un script. **Aucune production pour l'application.**

## Avant de commencer

1. Montrer à Zakaria ce qui sera téléchargé, et attendre son accord :

   ```
   python voice-engine/mission/mission.py
   ```

   Cette commande ne télécharge rien.
2. Python 3.11, 3.12 ou 3.13, Node, et 40 Go libres.
3. Pilote AMD Adrenalin 26.11.2 ou plus récent, celui que cite AMD pour ROCm 10.2.

## Lancer

Choisir un dossier **hors du dépôt**, par exemple `D:\wah-banc`.

```
python voice-engine/mission/mission.py lancer --dossier D:\wah-banc --court
python voice-engine/mission/mission.py lancer --dossier D:\wah-banc
```

La première fait 2 phrases, pour vérifier la carte. La seconde fait les 30. **Après un arrêt ou une erreur, relancer la même commande** : les sons déjà bons sont contrôlés et gardés, les autres sont refaits.

## Ce que fait le script

| Étape | Contenu |
| --- | --- |
| Environnements | Trois environnements Python séparés, dans le dossier choisi |
| Carte | Cherche la RX 9070 XT par son nom et fait un vrai calcul. Sans elle, VoxCPM2 et Habibi sont bloqués : pas de repli silencieux sur le processeur |
| Supertonic 3 | 10 voix intégrées, sur processeur |
| VoxCPM2 | 4 voix décrites, plus deux graines de « mere » pour mesurer la stabilité |
| Extraits | VoxCPM2 invente une femme et un homme, trois essais chacun. L'essai le plus fidèle au texte est gardé, avec sa fiche d'origine |
| Habibi ALG | Les 30 phrases avec ces deux extraits |
| Mesures | Écoute automatique, stabilité du timbre, vitesse, mémoire de la carte |
| Écoute | `page/index.html`, à l'aveugle : 8 voix au plus, dans un ordre différent à chaque phrase |

## Droits de Habibi

L'auteur publie le modèle algérien en Apache 2.0. Il est pourtant affiné depuis F5-TTS, que le même auteur publie en CC-BY-NC 4.0. Le script l'autorise donc **pour ce banc seulement**, et le moteur refuse toute publication tant que l'auteur n'a pas répondu.

## Ce qui a déjà été essayé

Le 30 décembre, passage court sur processeur, sans carte : installations réelles, modèles téléchargés et contrôlés, sons de Supertonic, VoxCPM2 et Habibi, mesures et page d'écoute. L'essai a aussi été coupé plusieurs fois, faute de mémoire (8 Go) : il a repris sans perdre de son. Seul l'extrait de femme a pu être fabriqué ici.

Les paquets existent pour Windows avec Python 3.11, 3.12 et 3.13 : la liste complète a été résolue, pas installée. **Rien n'a encore tourné sous Windows ni sur la RX 9070 XT.** C'est ce que le passage court doit vérifier.

## Interdits

- Aucune dépense, aucun compte, aucune clé. Ni Azure, ni abonnement.
- Aucun extrait d'une personne, d'une démonstration ou d'un autre fournisseur.
- Ni OmniVoice, ni Natiq : leur licence non commerciale ne permet pas clairement ce test.
- Ne pas toucher à `voix/` ni à l'application. Ni sons, ni modèles, ni journaux dans le dépôt.
- Ne pas forcer un contrôle qui refuse un fichier. Noter le message et s'arrêter là.

## À rendre

1. Une PR en brouillon vers `claude/voice-engine`, avec seulement `resultats-monstro.json` et les corrections du script s'il y en a. Le relire avant : il ne contient ni nom ni chemin, mais décrit la machine.
2. La page d'écoute reste sur le PC, pour Zakaria et sa famille. Leur avis copié passe avant les chiffres.

Si une étape échoue deux fois, joindre les 30 dernières lignes de `journaux/<étape>.log`, sans chemin personnel, et passer à la suite.
