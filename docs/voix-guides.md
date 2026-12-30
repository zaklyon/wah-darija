# Voix des cours guidés

Les exemples, les dialogues et les modèles des cours guidés avaient 526 phrases muettes. **Les 526 ont maintenant une voix.** `node outils/voix-a-faire.mjs` ne trouve plus rien à produire, sur tout le site.

| Paquet | Étape | Voix |
| --- | --- | --- |
| `g0` | 1 | 21 |
| `g1` | 2 | 27 |
| `g2` | 3 | 129 |
| `g3` | 4 | 121 |
| `g4` | 5 | 190 |
| `g5` | 6 | 38 |

Les 343 premières viennent de la PR #25. Les 183 dernières ont été ajoutées ensuite, dont les 11 rejetées, refaites. Modèle, voix de référence, empreintes et licences : `docs/provenance-voix.md`.

Aucun identifiant existant ne change. Les 1 577 voix déjà présentes ont été comparées une par une avec la version précédente : aucune n'a bougé.

## Contrôle

Chaque enregistrement est réécouté par une reconnaissance vocale, puis comparé au texte. Sur les 183 derniers, 108 sont reconnus à l'identique et le plus grand écart est de 12,5 %. **Personne ne les a encore écoutés**, et ce contrôle ne juge ni l'accent ni le naturel.

### Les 11 refaites

| Phrase | Texte | Entendu avant | Entendu maintenant |
| --- | --- | --- | --- |
| Mnin nti? | منين نتِ؟ | منين انت | منينتي |
| 7na men mosta | حنا من مستا | حن من موستن | حنا من موستا |
| win rah khouh | وين راه خوه؟ | وين راحو | وين راه خوه |
| 3amti | عمّتي | امتي | عمتي |
| ydjou lel-dar | يجو للدار | يا جول الدار | يجو للدار |
| Saye, kemmelt | صايي، كمّلت | صاي كم | صاي كملت |
| Koul el-7out! | كول الحوت! | ڨولو الحوت | ڨول الحوت |
| ma tkhafich men el-kelb | ما تخافيش من الكلب | ماتخافيش من الكلب الكلب الكلب | م تخافيش من الكلب |
| Chta bghiti? | شتا بغيتي؟ | شط بغيتي | شتاب غيتي |
| Dar djeddi | دار جدّي | دور جدي | دار جدي |
| Lqitah | لقيتَه | الكتاه | لقيته |

**« Koul el-7out » est toujours entendu avec un g, et c'est l'outil qui se trompe.** Il fait la même erreur sur presque tous les « koul » et « koli » du site. L'attaque du son a donc été mesurée : avant un « g », plus de 95 % de l'énergie est sous 350 Hz, parce que la voix vibre déjà. C'est le cas des trois « goul » du cours comparés. Pour « Koul el-7out », c'est moins de 10 %, donc un « k ». Une oreille reste nécessaire.

### À écouter en premier

| Phrase | Entendu | Risque |
| --- | --- | --- |
| Koul el-7out! | ڨول الحوت | k ou g |
| Nsit. 3ayyet lah derwek. | نسيت عيط له دروك | fin de phrase |
| aya nrou7ou el-kar rah djay | ايه نروحو لكار راهو جاي | « aya » au début |
| Heyya, nekkhorjou had el-lila! | هي نخرجو هذ الليل | « heyya » au début, « lila » à la fin |
| ila djit ghedwa 3ayyet li | الي جيت غدوة عيطلي | « ila » au début |
| Raha ga3da 7daya. | راه ڨاعدة وحداية | « raha » ou « rah » |
| na3ref mosta khir mennek bessa7 tekhdem kther menni | نعرف مستان خير ومنك بصح تخدم وكثر مني | « mosta khir » |
| Sa7a 3idek! | صح عيدك | expression entière |

## Poids

7,49 Mo pour les six paquets. L'ensemble des voix, gardé pour l'usage hors connexion, passe à 26,3 Mo.

**À intégrer avant la mise en ligne de la #24.** `g0` à `g4` changent de contenu, et `V` reste `wah-lourd-1`. Si les paquets de 343 voix étaient publiés d'abord, les téléphones garderaient ces anciens fichiers : il faudrait alors augmenter `V`, ce qui retélécharge tout.

## Revue d'intégration #24, sur les 343 premières voix

Contrôle indépendant des 343 MP3 : décodage intégral avec FFmpeg, aucun identifiant en double ni réutilisé dans les anciens paquets, aucun fichier identique, durée de 0,674 à 5,186 s (médiane 1,25 s). Les cinq JSON occupent 4 201 622 octets, soit 4,20 Mo (4,01 Mio). Le contrôle technique ne confirme ni la prononciation, ni l'accent, ni l'exactitude de la transcription. La licence du modèle est déclarée ci-dessus par l'auteur et n'a pas été vérifiée séparément lors de cette revue.

Le cache lourd existant est conservé : les nouveaux paquets sont nécessaires au premier chargement de cette version, sans retélécharger les anciens fichiers lourds valides. Une activation réussie reste nécessaire avant de passer en mode avion. Le test navigateur des activités intégrées vérifie le cache et essaie une lecture MP3 réelle par nouveau paquet, serveur coupé, avec contrôle du contenu binaire. Les tests de données vérifient le palier et les doublons entre nouveaux paquets. Pour une banque beaucoup plus volumineuse, prévoir le téléchargement facultatif par étape et un indicateur fiable de disponibilité, plutôt que de supprimer l'accès hors connexion actuel.
