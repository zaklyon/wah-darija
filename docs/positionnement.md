# Test de positionnement (v1)

## Usage

Accueil → « Trouve ton niveau », ou Moi → « Faire le test de niveau ». Le test est facultatif. Il ne valide pas les leçons, ne change pas la progression, ne donne aucun point et ne remplace pas les bilans d'étape.

24 questions écrites sans QCM, ou 30 avec écoute lorsque des enregistrements (voix de cours ou voix importée du compte) existent dans chaque tranche. L'utilisateur peut passer une question. Une écoute non lancée ou déclarée inaudible est non évaluée, pas une erreur. Temps annoncé indicatif.

## Moteur

Les cinq domaines sont indépendants : grammaire, conjugaison, vocabulaire, expression écrite (phrase entière à produire à partir d'une consigne en français) et compréhension orale (traduction libre de phrases du catalogue). Six essais maximum par domaine. Une réussite fait explorer la tranche suivante ; deux échecs consécutifs font redescendre d'une tranche. Les dernières questions peuvent confirmer ou nuancer les premières observations. Les questions alternent entre domaines et ne reprennent pas la même phrase. Tous les domaines commencent par les bases, sans supposer la maîtrise d'une règle.

Les tranches correspondent au catalogue, **pas** au CECRL : cours des étapes 1–2, 3–4, 5–6, et étapes 2, 3, 4 pour la conjugaison. Ce sont des heuristiques qui devront être calibrées avec des utilisateurs et une relecture native. Le bilan ne prétend pas mesurer une compétence maîtrisée : une tranche est repérée si au moins deux réponses sont justes et le taux de réussite atteint 60 % dans cette tranche ou dans l'ensemble des tranches égales et supérieures. Les preuves plus difficiles peuvent étayer les repères inférieurs, sans effacer les lacunes. Lorsque moins de deux réponses sont évaluables, le domaine est « non évalué ». Les recommandations sont des cours existants, en priorité les lacunes constatées. Pas de score officiel, pas de reconnaissance vocale, pas de niveau de prononciation ou de fluidité.

Le correcteur et le catalogue existants sont utilisés, y compris les variantes familiales déjà enregistrées pour une phrase. Les formes non encore relues, et les reformulations libres imprévues, peuvent être imparfaitement corrigées. Les formes isolées de « être » et « avoir », ambiguës sans contexte de cours, sont exclues ; les questions courtes complètes sont conservées. La réponse mène directement à la prochaine question. Les réponses et explications sont présentées en fin de séance pour éviter d'apprendre une réponse pendant le diagnostic.

## Intégration et persistance

- `WahPositionnement.cree({audio})` construit un objet de diagnostic temporaire, sans référence à l'état de progression.
- `suivant(p)`, `repond(p,id,rep,options)`, `ecoute(p,id)` gèrent les essais et l'identité de la question.
- `bilan(p)` retourne après la fin un objet versionné : `{version:1,domaines,premiereEtape,repere,lecons,questions}`. Chaque domaine contient `id, niveau, n, ok, parNiveau, nonEvalue, lecons, erreurs`. Le niveau est un repère de 0 à 3 ou null, et ne doit pas être interprété comme un palier de maîtrise.
- Pour le moteur adaptatif de Claude, utiliser les observations comme un point de départ indicatif, distinct de la progression réelle. Ne pas injecter ces résultats dans les historiques de `S.w`.
- Pour Monstro, les identifiants de cours conseillés peuvent servir d'entrées facultatives au planning, sans fabriquer de réussite ni déplacer les révisions échues.
- `WahPositionnement.lireSauve(w)` fournit le dernier bilan synthétique version:1 avec sa date de réalisation, les cinq domaines, leurs effectifs, recommandations et les identifiants/codes des erreurs. Compatible avec `WahAdaptation.lirePositionnement`. Aucun texte de réponse, modèle, détail de correction ou vocal n'est conservé.
- L'enveloppe datée `w['@wah-positionnement']={t,bilan}` est une métadonnée réservée, comme `@nouveautes`, jamais un mot, une leçon ou un journal de réussite. Ce choix conserve la compatibilité avec les clients antérieurs : WahEtat.merge applique son registre daté déjà existant et WahSuivi ignore le préfixe @. Aucun nouveau tableau Supabase ni compteur. La réinitialisation de la progression efface aussi ce bilan. En cas de tests sur deux appareils, le dernier horodatage gagne ; un décalage d'horloge entre appareils peut fausser l'ordre, et l'historique des bilans précédents n'est pas conservé.
- Seul un diagnostic terminé et suffisamment renseigné peut être enregistré. Un abandon ne remplace pas le dernier bilan. Au commencement, l'identité du compte et la génération de remise à zéro sont capturées ; elles sont vérifiées avant sauvegarde, après reprise du stockage courant. Au changement de compte, le contenu de Moi est effacé (même caché) puis redessiné quand nécessaire.
- Dans Moi → Progrès, les repères de diagnostic et les véritables cours solides/acquis sont séparés. Les trois familles de cours (grammaire, conjugaison, vocabulaire) ont des indicateurs de couverture, pas des pourcentages de maîtrise. L'écoute et l'expression écrite restent des résultats diagnostiques. Pas d'évaluation de prononciation ou de production orale.
- Les modules #9 et #10 demeurent non branchés ; leur consommation du résumé doit être testée dans la branche d'intégration.

Le module ne fait aucun appel réseau. Les seuls sons sont ceux que Wah possède déjà. Il réutilise la fenêtre de leçon et son nettoyage au changement de compte ; quitter la fenêtre efface son contenu et les réponses détaillées restent en mémoire uniquement pendant la séance. Le bilan résumé est conservé dans la sauvegarde du compte, synchronisé par le mécanisme existant lorsque le compte est connecté.

## Tests

`npm test` : simulations des profils débutant, avancé, compréhension orale supérieure à la production, lacune de conjugaison, son indisponible, double validation, isolation des tests et 30 parcours aléatoires. Le calcul du niveau est testé exhaustivement sur les 64 suites possibles de six réponses, dont les 15 suites à quatre réussites.
`npm run positionnement` : scénario complet sous Chromium et `NAVIGATEUR=webkit` dans le moteur WebKit, avec deux comptes fictifs, aucune communication avec le Supabase de production. Vérification du clavier, des petites largeurs, des commandes, du retour vers le cours, de l'absence de mutation de la progression, de la sauvegarde sans texte brut, de la relance et du changement de compte. Six tests supplémentaires couvrent la confidentialité du format, la compatibilité, les données invalides, le merge et la remise à zéro.
Test sur iPhone physique à faire ; pas de prétention à une dictée effectuée par une voix native.
