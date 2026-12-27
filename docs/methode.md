# Audit de l'existant et méthode

## Ce que j'ai trouvé dans la PR #4

Rejouée chez moi : 54 tests sur 54 et le parcours complet passent. Je l'ai gardée comme base.

| Gardé | Pourquoi |
| --- | --- |
| Les 48 fiches et leurs voix | Seul contenu avec du son partout |
| Les 16 situations, l'entraînement oral | Utiles et testés |
| Comptes, synchronisation, vocaux, micro | Fiables, revus quatre fois |

| Manque | Constat | Réponse |
| --- | --- | --- |
| Correction | Sur 17 réponses plausibles, 14 refusées (« rani mreed », l'arabe…) | `correction.js` compare les sons, pas les lettres |
| Explication | Juste ou faux, sans dire pourquoi | Chaque erreur est nommée : personne, temps, négation, genre, article, ordre |
| Triche involontaire | « Je savais » validait une réponse écrite fausse | Bouton retiré dans ce cas |
| Conjugaison | Deux transformations par fiche, toujours les mêmes | 51 verbes, 10 constructions, 8 personnes, phrases composées à la demande |
| Suivi | Par mot, monté par auto-évaluation | Par leçon, mot et type d'erreur, sur plusieurs jours |
| Conversation | Répliques à relire | 8 conversations où il faut écrire sa réponse |

## Le chemin

Six étapes, 46 leçons : se présenter, le présent, raconter hier, prévoir et demander, relier ses idées, parler comme à la maison. Chaque leçon : une règle, un tableau, des exemples, le piège, puis dix questions.

## Les exercices

Conjuguer, traduire dans les deux sens, nier, changer de sujet, changer de temps, compléter, corriger une phrase fausse, construire, mot, dictée, écoute. La même sorte revient deux fois de suite dans moins de 5 % des cas (mesuré sur 20 séries par leçon).

## Quand dit-on « acquis » ?

| État | Condition |
| --- | --- |
| Solide | Palier 3 |
| Acquis | Palier 4, réussites sur trois jours différents, dont une production libre |

Un palier par jour au maximum. Prochaine révision à 1, 3, 7, 16 puis 35 jours. Une réponse orale jugée par soi-même ne dépasse pas le palier 3. Une erreur fait redescendre.

## Limites

- Les conversations suivent des réponses prévues. Une réponse juste mais inattendue peut être refusée : le bouton « même sens, dit autrement » la rattrape.
- Aucune évaluation de la prononciation.
- Voix de synthèse, pas de voix de Mosta. Les phrases composées à la demande n'ont pas de son.
- Safari iOS 26.2 (iPhone simulé d'Apple) affiche et enchaîne tout, décode les voix et garde la progression. Mais ce simulateur ne sait pas relever le doigt, même sur une page témoin avec un seul bouton : le toucher réel, le clavier, le micro et le haut-parleur restent à essayer sur un vrai iPhone.
