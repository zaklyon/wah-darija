# Wah Games — première table

Issue #18. La branche de la PR #20 réunit l'interface et le moteur livré par
Monstro (contrat `WahFamilles`, fichier racine `familles.js`). La page
`games/familles.html` n'est pas reliée à l'accueil et n'est pas ajoutée au cache.
Elle affiche un état d'attente et désactive les modes si ce moteur manque.
Aucun compte, stockage, réseau, micro, écriture de progression, XP ou classement.

## Partie

- 7 familles de 6 membres, mêmes identifiants que la mission Monstro.
- IA locale : reçoit exclusivement la vue filtrée pour son joueur. Le tour
  automatique est annulé lorsque la partie est quittée ou recréée.
- Deux personnes sur le même appareil : un rideau masque la main à chaque
  changement de joueur. Seuls les choix légaux de sa propre main sont proposés.
- Le joueur choisit la carte qu'il veut demander, puis doit dire la demande
  entière. Il confirme lui-même avoir parlé. Ce bouton ne prétend pas vérifier
  la phrase et ne valide aucune compétence. La demande peut être annulée;
  un jeton à usage unique empêche une vieille confirmation de rejouer le coup.
- Chaque famille complétée compte pour la partie uniquement.

## Contenu linguistique à préparer AVANT publication

Ne pas traduire mécaniquement « mon père » par « le père » ou « ma grand-mère »
par « la grand-mère ». Le cours contient des possessifs (bouya, djeddi, etc.),
mais les cartes demandent des membres d'une famille fictive. Faire d'abord
dire naturellement par un locuteur de Mostaganem des demandes de cartes
pendant une vraie partie.

| Familles (identifiants) | Membre |
|---|---|
| fermiers | pere, mere, fils, fille, grand-pere, grand-mere |
| pecheurs | mêmes six rôles |
| boulangers | mêmes six rôles |
| cuisiniers | mêmes six rôles |
| artisans | mêmes six rôles |
| commercants | mêmes six rôles |
| jardiniers | mêmes six rôles |

À recueillir : noms des sept familles et des six rôles (en contexte), tournures
« dans la famille… », « je voudrais… », question « est-ce que tu as… ? »,
réponse affirmative/négative, « pioche », « à toi ». Produire ensuite 42 demandes
avec transcription latine, arabe, français, variantes admises, provenance et
état de relecture. Ne pas imposer un terme de Mosta non attesté; le joueur ne
doit pas être pénalisé s'il parle autrement et se fait comprendre.

Le prototype actuel affiche la consigne française, sans modèle inventé. Il est
utilisable pour une personne qui connaît déjà la demande; ce n'est pas encore
une activité autonome pour un vrai débutant. Pour les débutants, prévoir
un mini-cours avant la partie, lexique repliable et accès au modèle au besoin.
Pour les plus avancés, demander aussi de répondre et de négocier en darija.

## Contrôle écrit et oral, étapes suivantes

- Examiner les variantes validées avant tout retour automatique; distinguer
  le membre et la famille, ne pas tolérer la mauvaise carte par simple distance
  orthographique. Une réponse reconnue au modèle ne signifie pas que la langue
  est maîtrisée. Une réponse inattendue doit être comparée, pas taxée d'erreur
  certaine. Aucun point de maîtrise à partir de la table.
- Écrit d'abord; oral libre disponible sans reconnaissance. Ne pas prétendre
  noter la prononciation via une transcription.
- Si une future reconnaissance vocale est assez robuste pour ce dialecte,
  valider les mots discriminants en conditions réelles (bruit, accents,
  plusieurs locuteurs, mobile). Consentement micro, pas de conservation de
  l'audio par défaut; repli écrit. Aucune pénalité de tournoi pour une panne
  de micro ou une transcription incertaine.
- Tournoi privé/familial plus tard, sans synchroniser la main ni le microphone.
  Le serveur doit arbitrer les tours, ne jamais transmettre le paquet ou la
  main de l'autre joueur; score vérifié côté serveur. Les parties de même
  niveau doivent rester comparables. Pas de tournoi classé lors de cette phase.

## Validation

### Livraison Monstro et revue indépendante

ZIP `MONSTRO-DEV-KIT-RESULTATS-20261230-005543.zip`, mission
`wah-familles-moteur`, Qwen 3.8 27B sur El-Monstro. Selon son rapport, une
tentative (1/18 à 18/18) en 2 min 16 au total ; 58/66 couches GPU, 13,936 Gio
de VRAM. L'original de la mission et des tests a été comparé au ZIP ; les
tests sont intacts et seul le moteur a changé. Les 18 tests ont été rejoués
avec succès indépendamment, puis les cinq tests de la table avec le vrai moteur.
Le commit d'import conserve le code de Monstro sans modification.

Une subtilité de contrat a été corrigée dans le commit suivant : la graine
explicite 0 était assimilée à 1 à cause de `||1`. Une nouvelle régression sur
huit entrées rejoue exactement le Fisher–Yates de la spécification ; elle
échoue sur le moteur original et passe après correction. La graine par
défaut reste 1. Les tests de la mission sont inchangés.

Depuis la racine :

```sh
node --test tests/familles.test.mjs tests/familles-revue.test.mjs games/tests/table-familles.test.mjs
node games/tests/familles-navigateur.mjs
NAVIGATEUR=webkit node games/tests/familles-navigateur.mjs
```

24/24 tests unitaires locaux (dont 60 parties du moteur et 24 parties de
la table), avec le moteur Monstro relu. Le nouveau test navigateur vérifie
les trois tailles d'écran, les deux modes, le rideau, une partie complète,
l'annulation, les doubles appuis, l'IA et les stockages intacts. Le binaire
de navigateur manque dans l'environnement local ; exécution demandée à
GitHub Actions sur Chromium et WebKit dans un workflow indépendant.

Le téléphone réel, les modèles linguistiques et la validation native restent
à faire. La page est un prototype non intégré à l'accueil ; ne pas fusionner
cette branche seule en tant qu'activité pédagogique définitive.

### Deuxième mission Monstro : adversaire tactique

ZIP `MONSTRO-DEV-KIT-RESULTATS-20261230-011849.zip`, mission
`wah-familles-ia`. Qwen3.8:27b, 58/66 couches GPU, 13,936 Gio VRAM.
Durée totale 3 min 48 ; 2/12 au départ, deux propositions invalides rejetées,
9/12 à la troisième tentative. Tests et moteur de départ vérifiés octet par
octet ; reproduction indépendante des trois échecs. Le candidat modifiait
l'historique fourni, utilisait le numéro du joueur comme score au lieu de
la possession adverse et privilégiait la famille la plus remplie avant la
carte dont le propriétaire est connu. En parcourant l'historique à l'envers,
il écrasait également les gains récents par des gains anciens.

Correction : parcours chronologique unique, sans mutation ; comparaison
dans l'ordre propriétaire adverse connu, famille proche d'être complète, puis
dernière demande adverse valide. Les deux joueurs sont traités symétriquement,
et chaque égalité est départagée par le hasard injecté. Le niveau facile
choisit uniformément parmi les cartes légales, le normal complète ses
familles, l'expert se sert également des événements publics. Le joueur choisit
son niveau avant une partie solo ; une nouvelle partie ne conserve pas
l'historique. Aucun modèle génératif n'est requis pour jouer : l'IA tourne
entièrement dans le navigateur, sans réseau ni GPU.

Les tests originaux (12) restent inchangés. Ils réussissent après correction,
plus deux régressions et une vérification de l'intégration des trois niveaux
dans la table. Le total est de 39 tests réussis, avec 123 parties complètes
simulées par les tests. La suite navigateur a été étendue aux choix expert et
facile ; les résultats du nouveau code sur GitHub restent à vérifier.

Mesure exploratoire reproductible : `node games/tests/simule-familles-ia.mjs`.
900 parties (150 distributions par confrontation, places inversées) ;
aucune partie bloquée. Normal contre facile : 164/300 ; expert contre
facile : 177/300 ; expert contre normal : 154/300. L'avantage expert/normal
est faible, donc ne pas annoncer un mode expert imbattable ni un gain
d'apprentissage démontré. Il faudra mesurer avec des joueurs humains et
ajuster la difficulté après retour d'usage.
