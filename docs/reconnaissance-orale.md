# Chantier reconnaissance vocale — phase 0, laboratoire indépendant

But : comprendre ce qui a été dit en darija algérien de Mosta, pas donner une note à l'accent. Cette PR ne branche aucun service dans l'application, ne change pas `micro.js`, ne capture aucune voix de joueur, n'envoie rien et n'écrit ni XP ni progression. Le micro et l'auto-évaluation existants restent tels quels. En tournoi, pas de classement automatique tant que la fiabilité et l'équité ne sont pas démontrées.

## Quatre candidats à comparer, pas de vainqueur annoncé

| Candidat | Intérêt | Limite connue |
| --- | --- | --- |
| Whisper multilingue **small** puis **large-v3-turbo** via whisper.cpp | Référence reproductible, accélération Vulkan sur AMD ; choix initial pour Monstro | Pas spécialisé en darija ; comparaison taille/vitesse/qualité, modèle multilingue (jamais `.en`) |
| Sawt-DZ v3 (whisper-small, quantifié GGML) | Spécialisé algérien, format déjà adapté à whisper.cpp ; Apache-2.0 déclaré sur sa fiche | Évaluation auteur sur seulement 25 extraits, CER 30,14 % ; vérifier provenance et révision avant utilisation |
| EL-ANKA / EL-ANKA-Lite (Whisper medium/small + LoRA) | Piste particulièrement intéressante pour le dialecte | Déploiement distinct via Transformers/PEFT, résultats auteur non reproduits ; séparation train/test non documentée et licence communautaire avec restrictions, droits des données à vérifier |
| Omnilingual ASR (Meta) | Piste multilingue distincte à investiguer | Vérifier le support exact du dialecte, sa licence de poids, et les ressources nécessaires avant conversion |

Sources : [whisper.cpp](https://github.com/ggml-org/whisper.cpp), [Sawt-DZ](https://huggingface.co/Termuxphone/whisper-small-sawt-dz-v3), [EL-ANKA](https://huggingface.co/algerian-nlp/EL-ANKA), [EL-ANKA-Lite](https://huggingface.co/algerian-nlp/EL-ANKA-Lite), [Omnilingual ASR](https://github.com/facebookresearch/omnilingual-asr). Les chiffres publiés ne sont PAS des résultats sur Wah. Le corpus [Casablanca, Algerie](https://huggingface.co/datasets/UBC-NLP/Casablanca/tree/main/Algeria) est déclaré CC BY-NC-ND 4.0 ; ne pas le recopier dans le dépôt, ni le réutiliser pour un produit sans clarifier les droits. On privilégie notre propre corpus de test consenti.

## Exécuter le banc localement (Windows ou Linux)

Prérequis : Node.js, FFmpeg et un exécutable whisper-cli déjà vérifié, plus les poids GGML correspondants. Sur RX 9070 XT, whisper.cpp offre une compilation Vulkan (`cmake -B build -DGGML_VULKAN=1` puis `cmake --build build --config Release`). Vérifier précisément le backend et le GPU utilisés sur un extrait ; la présence du GPU seule ne prouve pas l'accélération. Pas d'installation automatique ni d'ouverture de port. Ne pas télécharger tous les modèles avant le contrôle.

Depuis le dépôt, choisir un dossier de données **hors du dépôt**, qui n'existe pas :

```powershell
node outils/oral/preparer.mjs "$env:USERPROFILE\wah-oral-smoke"
node outils/oral/whisper-local.mjs "$env:USERPROFILE\wah-oral-smoke\manifest.json" "C:\chemin\whisper-cli.exe" "C:\chemin\ggml-small.bin" "$env:USERPROFILE\wah-oral-smoke\small.json"
node outils/oral/rapport.mjs "$env:USERPROFILE\wah-oral-smoke\manifest.json" "$env:USERPROFILE\wah-oral-smoke\small.json"
```

Remplacer les deux chemins exemples par les vrais. FFmpeg convertit 24 MP3 existants en WAV 16 kHz mono et crée deux silences, sans générer de voix supplémentaire. 12 paires, 52 cas : correct, phrase voisine (dans les deux sens), hors sujet et silence. Lancer les mêmes fichiers pour chaque modèle avec un nom de sortie différent. Le runner ne donne que le WAV et la langue arabe au moteur, jamais la réponse attendue ou un prompt contenant la cible, et ne conserve pas les sorties temporaires. Il publie zéro donnée. Le manifest fixe les empreintes des WAV ; le runner refuse un fichier modifié. Le JSON local inclut les empreintes des poids et de l'exécutable ; un processus neuf par fichier mesure la latence froide, chargement inclus. Un service persistant et le temps de démarrage devront être mesurés séparément. Échec du premier fichier = arrêt, pas de faux rapport de succès.

Les modèles LoRA et Omnilingual nécessiteront un autre adaptateur compatible, non livré ici. Un adaptateur externe doit écrire des résultats JSON contenant `manifestSha256`, `moteur` (nom, révision, empreintes et configuration) et `resultats` (objets `{id, statut:"ok", texte, ms}` ou `{id, statut:"erreur", ms}`). Les IDs doivent correspondre au manifest ; les manquants et erreurs sont séparés du silence. Aucun moteur n'est installé ou testé par cette PR.

## Métriques et corpus humain

- Séparer strictement synthèse, voix humaines et silence. La synthèse sert seulement à vérifier la chaîne technique, pas à choisir un moteur pour les apprenants.
- WER et CER : distances d'édition sur mots et caractères normalisés, rapportées séparément. Calcul uniquement sur les transcriptions abouties ; afficher toujours la couverture, les échecs et les absents. Ces métriques mesurent la transcription, pas la qualité de prononciation.
- Correspondances cibles, faux positifs sur négatifs, faux positifs parmi fichiers lus **et pire cas sur les fichiers non lus**, confusions identifiées, silences hallucinés et latence p50/p95. Indicateurs par axe (genre, personne, négation, temps, possession…).
- Aucune correction floue : accents/diacritiques arabes facultatifs, variantes d'alef et ponctuation normalisés ; ne pas fusionner ق et ڨ, ة et ه, mots, suffixes ou négation. Une autre transcription non explicitement acceptée vaut « incertain », jamais « mauvaise prononciation ». Pas de score compétitif.
- Constituer un second manifest **local** de voix humaines avec accord des participants (et responsable légal si applicable), noms pseudonymes, droit de retirer un fichier. Ne rien téléverser ni conserver par défaut dans Wah. Chaque objet enregistrement contient `id, source:"humain", ref, fichier, audioSha256` (SHA-256 du WAV en minuscules ; sous Windows, utiliser Get-FileHash). Chaque objet cas contient `id, audio, axe, attendu, cibles[], voisines[]`. La référence est ce qui a réellement été dit, vérifié par un humain, pas la cible affichée. Séparer locuteurs de développement et de test ; aucune correction des variantes après observation du test final. Documenter les subdivisions (Mosta, autres accents, débutants, bruit) dans des manifests séparés, sans identité réelle.
- Premier objectif de collecte (proposition, pas résultat) : 5 à 10 locuteurs volontaires, 20 à 40 phrases par personne, voix et téléphones variés, phrases correctes et volontairement autres, plus bruits/silences. Des phrases nouvelles hors cours, pour éviter de gagner en mémorisant les exemples déjà synthétisés. Un locuteur fluent valide le sens et l'orthographe ; ne pas déduire une erreur d'accent de l'ASR.
- Ne pas présumer qu'un petit test est représentatif. Avant test public, proposer : couverture >= 95 %, correspondances sur les réponses justes >= 85 %, faux positifs <= 5 % parmi les négatifs (et pire cas déclaré), ventilation par accent et niveau, latence interactive mesurée sur un moteur chaud. Ces objectifs n'autorisent pas une note automatique : il faut une évaluation humaine indépendante, des intervalles d'incertitude et revoir les seuils en fonction des résultats. En cas de doute aucun malus. Un tournoi aura besoin de critères et contrôles distincts et plus sévères (homologation, triche, équité).

## Suite architecture

1. Comparer les moteurs localement sur la RX 9070 XT ; tester bruit, hésitations, réponses trop courtes et silence, vérifier performances et licences.
2. Choisir le moteur. Expérimenter dans une page isolée, avec activation volontaire ; pas de stockage permanent des voix. Interface « J'ai entendu… », possibilité de réécouter, corriger ou passer. Le feedback de grammaire n'est qu'une proposition liée à la transcription ; il n'est pas une analyse phonétique.
3. Étudier un moteur sur appareil (Whisper quantifié / WebGPU ou WASM, téléchargement facultatif, mesure sur iPhone/iPad) et/ou serveur privé distant avec HTTPS et consentement, effacement à la fin de la requête, quotas et contrôle d'accès. Aucune dépendance au PC de Zak pour que le site actuel fonctionne. Hors connexion, revenir au mode oral actuel si aucun moteur local compatible.
4. Si l'intégration se fait : réutiliser `WahMicro` et ses garanties de génération, annuler réellement le travail au changement de compte, à la fermeture de leçon ou à la remise à zéro ; ne pas écrire de données sur une réponse obsolète. Tests deux onglets, réseau interrompu, micro refusé, Safari physique. Aucun point ou correction de prononciation sur une transcription non validée. Ne jamais donner accès au moteur distant sans l'accord explicite de l'utilisateur.
