# Voix des cours guidés

Les exemples et les modèles des cours guidés n'avaient presque pas de son : 526 phrases muettes. **343 ont maintenant une voix.**

| Paquet | Étape | Voix ajoutées | Phrases muettes au départ |
| --- | --- | --- | --- |
| `g0` | 1 | 17 | 21 |
| `g1` | 2 | 26 | 27 |
| `g2` | 3 | 128 | 129 |
| `g3` | 4 | 117 | 121 |
| `g4` | 5 | 55 | 190 |
| `g5` | 6 | 0 | 38 |

Même voix et même modèle que le reste du site : Habibi-TTS, modèle algérien, Apache 2.0. Aucun identifiant existant ne change, aucun paquet existant n'est modifié. Les phrases sans voix gardent leur comportement : pas de bouton d'écoute.

## Contrôle

Chaque enregistrement a été réécouté par une reconnaissance vocale, puis comparé au texte. Seuls ceux qui s'en écartent de moins de 15,5 % sont gardés. **Personne ne les a encore écoutés**, et ce contrôle ne juge pas l'accent.

Écartés, à refaire :

| Phrase | Texte | Entendu |
| --- | --- | --- |
| Mnin nti? | منين نتِ؟ | منين انت |
| 7na men mosta | حنا من مستا | حن من موستن |
| win rah khouh | وين راه خوه؟ | وين راحو |
| 3amti | عمّتي | امتي |
| ydjou lel-dar | يجو للدار | يا جول الدار |
| Saye, kemmelt | صايي، كمّلت | صاي كم |
| Koul el-7out! | كول الحوت! | ڨولو الحوت |
| ma tkhafich men el-kelb | ما تخافيش من الكلب | ماتخافيش من الكلب الكلب الكلب |
| Chta bghiti? | شتا بغيتي؟ | شط بغيتي |
| Dar djeddi | دار جدّي | دور جدي |
| Lqitah | لقيتَه | الكتاه |

## Il reste 183 phrases

Les 11 ci-dessus et 172 des étapes 5 et 6, surtout les plus longues : la production a été arrêtée avant la fin. `node outils/voix-a-faire.mjs` les liste.

## Poids

4,2 Mo de plus. Le site garde les voix pour l'usage hors connexion : la première installation passe d'environ 18 à 23 Mo. `V` ne change pas dans `sw.js`, car aucun fichier lourd existant n'est remplacé : seuls les nouveaux paquets sont téléchargés.
