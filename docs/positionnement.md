# Test de positionnement (v1)

## Usage

Accueil → « Trouve ton niveau », ou Moi → « Faire le test de niveau ». Le test est facultatif. Il ne valide pas les leçons, ne change pas la progression, ne donne aucun point et ne remplace pas les bilans d'étape.

24 questions écrites sans QCM, ou 30 avec écoute lorsque des enregistrements (voix de cours ou voix importée du compte) existent dans chaque tranche. L'utilisateur peut passer une question. Une écoute non lancée ou déclarée inaudible est non évaluée, pas une erreur. Temps annoncé indicatif.

## Moteur

Les cinq domaines sont indépendants : grammaire, conjugaison, vocabulaire, expression écrite (phrase entière à produire à partir d'une consigne en français) et compréhension orale (traduction libre de phrases du catalogue). Six essais maximum par domaine. Une réussite fait explorer la tranche suivante ; deux échecs consécutifs font redescendre d'une tranche. Les dernières questions peuvent confirmer ou nuancer les premières observations. Les questions alternent entre domaines et ne reprennent pas la même phrase. Tous les domaines commencent par les bases, sans supposer la maîtrise d'une règle.

Les tranches correspondent au catalogue, **pas** au CECRL : cours des étapes 1–2, 3–4, 5–6, et étapes 2, 3, 4 pour la conjugaison. Ce sont des heuristiques qui devront être calibrées avec des utilisateurs et une relecture native. Le bilan ne prétend pas mesurer une compétence maîtrisée : une tranche est repérée si au moins deux réponses sont justes et le taux de réussite atteint 60 % dans cette tranche ou dans l'ensemble des tranches égales et supérieures. Les preuves plus difficiles peuvent étayer les repères inférieurs, sans effacer les lacunes. Lorsque moins de deux réponses sont évaluables, le domaine est « non évalué ». Les recommandations sont des cours existants, en priorité les lacunes constatées. Pas de score officiel, pas de reconnaissance vocale, pas de niveau de prononciation ou de fluidité.

Le correcteur et le catalogue existants sont utilisés, y compris les variantes familiales déjà enregistrées pour une phrase. Les formes non encore relues, et les reformulations libres imprévues, peuvent être imparfaitement corrigées. Les formes isolées de « être » et « avoir », ambiguës sans contexte de cours, sont exclues ; les questions courtes complètes sont conservées. La réponse mène directement à la prochaine question. Les réponses et explications sont présentées en fin de séance pour éviter d'apprendre une réponse pendant le diagnostic.

## Intégration future

- `WahPositionnement.cree({audio})` construit un objet de diagnostic temporaire, sans référence à l'état de progression.
- `suivant(p)`, `repond(p,id,rep,options)`, `ecoute(p,id)` gèrent les essais et l'identité de la question.
- `bilan(p)` retourne après la fin un objet versionné : `{version:1,domaines,premiereEtape,repere,lecons,questions}`. Chaque domaine contient `id, niveau, n, ok, parNiveau, nonEvalue, lecons, erreurs`. Le niveau est un repère de 0 à 3 ou null, et ne doit pas être interprété comme un palier de maîtrise.
- Pour le moteur adaptatif de Claude, utiliser les observations comme un point de départ indicatif, distinct de la progression réelle. Ne pas injecter ces résultats dans les historiques de `S.w`.
- Pour Monstro, les identifiants de cours conseillés peuvent servir d'entrées facultatives au planning, sans fabriquer de réussite ni déplacer les révisions échues.
- La persistance des bilans et la synchronisation sont volontairement hors périmètre v1 ; si elles sont ajoutées, utiliser une structure versionnée, bornée et séparée par compte, sans stocker les réponses brutes.

Le module ne fait aucun appel réseau. Les seuls sons sont ceux que Wah possède déjà. Il réutilise la fenêtre de leçon et son nettoyage au changement de compte ; quitter la fenêtre efface son contenu et les résultats restent en mémoire uniquement pendant la séance.

## Tests

`npm test` : simulations des profils débutant, avancé, compréhension orale supérieure à la production, lacune de conjugaison, son indisponible, double validation, isolation des tests et 30 parcours aléatoires. Le calcul du niveau est testé exhaustivement sur les 64 suites possibles de six réponses, dont les 15 suites à quatre réussites.
`npm run positionnement` : scénario complet sous Chromium et `NAVIGATEUR=webkit` dans le moteur WebKit, avec deux comptes fictifs, aucune communication avec le Supabase de production. Vérification du clavier, des petites largeurs, des commandes, du retour vers le cours, de l'absence de mutation locale et du changement de compte.
Test sur iPhone physique à faire ; pas de prétention à une dictée effectuée par une voix native.
