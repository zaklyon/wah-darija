# Wah Games — première table

Issue #18. Cette branche prépare l'interface sans fournir ni remplacer le moteur
de Monstro (contrat `WahFamilles`, fichier racine `familles.js`). La page
`games/familles.html` n'est pas reliée à l'accueil et n'est pas ajoutée au cache.
Elle affiche un état d'attente et désactive les modes tant que ce moteur manque.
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

Après réception du moteur : copier le fichier validé `familles.js` à la racine.
Depuis la racine : `node --test games/tests/table-familles.test.mjs`.
Les tests acceptent aussi un moteur de référence par la variable
`WAH_FAMILLES_MOTEUR` (uniquement pour le banc local).

5 tests réussis localement avec le moteur de référence indépendant, y compris
24 parties complètes, actions périmées, confidentialité, inexistance d'une
demande hors tour et deux modes. Les scripts ont passé `node --check`. Tests
navigateur Chromium/WebKit, véritable moteur Monstro, téléphone et relecture
des formulations restent à faire. Ne pas fusionner cette branche seule.
