# Wah Référence · consultation locale
Vision publique : issue #27. Branche fondée sur #24, commit 955aa453d439081123b32292b91256ab6b252988.
Aucun écran ni fichier applicatif existant touché : aucune modification de l'accueil, de la progression, des données, du correcteur ou du cache. Ouvrir `labo-reference/index.html` depuis une copie servie du dépôt. Pas de service distant ni compte demandé.

## Corpus et recherche

- 466 entrées de vocabulaire (322 du cours et 144 des thèmes) : ce sont des entrées sourcées, pas 466 mots uniques. Chaque ligne conserve sa source, son indication M/O éventuelle, ses trois écritures et les exemples disponibles. L'absence de code ne prouve pas une région.
- Les formes alternatives déjà présentes dans les thèmes et le cours sont affichées et recherchables. Les variantes d'une phrase (8e champ dans #32) restent rattachées à son exemple précis ; une concordance avec une variante contextuelle est indiquée comme telle, pas comme un synonyme du mot générique.
- 7 notes distinctes de terrain issues de #31 et #32 au SHA `7623af8` (une locutrice du 30 décembre 2026). qare3ni, el-7emma, la chaîne, yak, koun 3andi, mertou, kbir 3liya. Cette couche ne change pas les exercices et ne déduit aucune morphologie, région, graphie arabe ni attestation générale. Les limites sont visibles dans chaque note. Les notes ne font pas partie des 466 entrées initiales. Le lien avec les formes effectivement acceptées dans les exercices dépend de l'intégration de #32.
- Recherche français / darija latin / arabe, priorité aux concordances exactes ; accents, ponctuation, ligatures françaises normalisés pour la recherche uniquement. Ne pas réutiliser cette normalisation pour juger le sens d'une réponse. Les homonymes restent séparés.

## Conjugueur
51 verbes ; 5 constructions à huit personnes (présent, passé, futur, en train de, imparfait) en forme affirmative et négative ; ordre et interdiction à trois personnes, sauf l'ordre affirmatif de lqa, absent du moteur. **4 383 lignes affichables** (4 080 + 303). Chaque ligne utilise `WahLangue.phrase` directement, sans inférer de forme supplémentaire. La mention A/R et la note du moteur sont affichées sans prétendre certifier une région. Une recherche de forme exacte, par exemple `ma nekhdemch`, retrouve aussi le temps et la polarité. Les préfixes retrouvent le verbe mais ne prétendent pas identifier une conjugaison exacte. En cas de formes identiques, la première construction correspondante du moteur est présentée ; les autres restent accessibles par le sélecteur. Aucun changement de règle de correction ou de prononciation.

## Tests et intégration
- Unité : `node --test tests/reference.test.mjs`, 10/10 verts localement (dont contrôle exhaustif des 4 383 lignes, contexte des variantes et recherche de formes).
- Navigateur : `node tests/reference-navigateur.mjs`, prévu à 320/390/1280 px sur Chromium et WebKit, recherche après coupure réseau, défilement, stockage vide et zéro nouvelle requête. Seul un véritable lancement attestera le résultat. Workflow dédié, à attendre sur le SHA final.
- Les fonctions marchent après chargement sans réseau. **Pas encore d'ouverture hors ligne à froid** : service worker inchangé. La branche d'intégration doit inscrire les quatre fichiers `labo-reference/{index.html,reference.js,notes-mosta.js,interface.js}` dans son cache et vérifier une première ouverture hors réseau après installation. Garder les scripts cours/themes/langue déjà servis par le site. Préserver les parcours, le cache audio, les comptes et les sauvegardes. Aucun déploiement sans validation.
