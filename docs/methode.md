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

## Les épreuves

Retour après la première séance : trop scolaire, pas assez interactif. Les questions-réponses restent, et des épreuves s'ajoutent. Aucune ne demande le clavier, sauf pour noter une réponse de la famille.

| Épreuve | Ce qu'on fait | Ce que ça travaille |
| --- | --- | --- |
| 16 conversations | On te parle, tu réponds à voix haute. Le texte n'apparaît qu'après. « 3awed » et « Bel-3qel » font répéter et ralentir | Suivre une conversation sans lire |
| 3 courses (yemma, le café, le couscous de mami) | Écouter qui veut quoi, commander, repérer ce qui manque, négocier, payer le prix entendu | Quantités, nombres, demandes |
| 3 trajets (ton ami, la mer, le taxi) | Suivre des indications, ou les donner soi-même au chauffeur | Gauche, droite, « après la mosquée » |
| Trois rendez-vous | Noter le jour, l'heure et le lieu de trois messages, puis confirmer | Jours, heures, lieux |
| Réflexe | Dire la phrase avant la fin du temps, qui s'ajuste à la personne | Répondre sans traduire dans sa tête |
| La machine à phrases | Entendre une phrase, retrouver qui, quand, oui ou non | Entendre la conjugaison |
| À deux | La fiche de relecture, un téléphone entre deux personnes | Parler avec sa famille, et vérifier le cours |

### Un personnage, une voix

Au départ, tout le monde parlait avec la même voix d'homme. Chacun des douze personnages a maintenant la sienne (`outils/personnages.md`). Les modèles à répéter gardent la voix du cours.

### Les menus

| Onglet | Contenu |
| --- | --- |
| Accueil | La séance du jour, un scénario conseillé, un accès direct à chaque page |
| Scénarios | Les 23 scénarios : au téléphone, en ville, en famille |
| S'entraîner | Réflexe, machine à phrases, à deux, révisions, situations |
| Cours | Leçons, parcours oral, lexique |
| Moi | Progrès, famille, réglages, aide |

La séance du jour alterne aussi trois façons de répondre : assembler des mots (avec des mots voisins en trop), parler, écrire. Seules les réponses produites sans aide comptent pour « acquis ».

L'oral est jugé par la personne elle-même : l'app ne prétend pas reconnaître sa voix.

## Quand dit-on « acquis » ?

| État | Condition |
| --- | --- |
| Solide | Palier 3 |
| Acquis | Palier 4, réussites sur trois jours différents, dont une production libre |

Un palier par jour au maximum. Prochaine révision à 1, 3, 7, 16 puis 35 jours. Une réponse orale jugée par soi-même ne dépasse pas le palier 3. Une erreur fait redescendre.

## Limites

- Les conversations écrites suivent des réponses prévues. Une réponse juste mais inattendue peut être refusée : le bouton « même sens, dit autrement » la rattrape.
- Aucune évaluation de la prononciation.
- Voix de synthèse, pas de voix de Mosta. Les phrases composées à la demande n'ont pas de son.
- Safari iOS 26.2 (iPhone simulé d'Apple) affiche et enchaîne tout, décode les voix et garde la progression. Mais ce simulateur ne sait pas relever le doigt, même sur une page témoin avec un seul bouton : le toucher réel, le clavier, le micro et le haut-parleur restent à essayer sur un vrai iPhone.

## Ce que l'app compte comme preuve

**Deux mots proches ne se confondent pas.** Le correcteur pardonne l'orthographe, mais demande d'abord à `lexique.js` si la réponse est déjà un autre mot du cours : *3ayyet* (appelle) n'est pas *3yit* (je suis fatigué), « partons » n'est pas « parlons ». La confusion est nommée. `tests/lexique.test.mjs` compare tout le vocabulaire et tous les verbes deux à deux. Écrire h pour 7, k pour q, r pour gh ou oublier le 3 reste accepté : si l'écriture tombe sur un autre mot, une phrase passe avec une remarque, un mot seul (*kra* pour *qra*) est refusé. Limites : en arabe sans voyelles, *nta* et *nti*, *khir* et *kheyyer* s'écrivent pareil ; *3ayit* est accepté pour *3yit* en attendant l'avis d'une personne de Mosta ; en français, un mot courant absent du lexique peut encore passer pour une coquille.

**Deux appareils réunissent leurs réponses.** Pour les compétences, les mots des leçons et les confusions, on garde les réponses datées et on recalcule le palier en les rejouant dans l'ordre. Une réussite faite hors ligne n'est plus effacée par l'autre appareil, un échec non plus, et deux réussites le même jour ne valent qu'un palier. Chaque réponse porte un identifiant tiré au hasard : deux réponses données à la même milliseconde restent deux réponses. Bornes : 12 jours travaillés et 6 réponses par jour pour une compétence, 6 jours et 3 réponses pour un mot, 30 par confusion. Les totaux affichés portent donc sur les réponses récentes. Ces bornes tiennent la progression loin des 300 000 octets que la base accepte, même après des années d'usage intensif (`tests/base.test.mjs`). Les compteurs de points n'ont pas changé. Le vocabulaire du parcours oral (format déjà en production), les épreuves jouées et les réponses de la famille gardent la valeur la plus récente.

**Une réussite n'efface que ce qu'elle a testé.** Une phrase affirmative ne dit rien de la négation, une phrase à assembler ne prouve que ce que ses intrus permettaient de confondre (`points` dans `exercices.js`). Une réponse que l'on juge soi-même ou donnée avec un indice n'apaise aucune confusion. La fin de séance sépare ce que l'app a vérifié, ce que la personne a jugé et ce qui a demandé un indice.

## Sans parler

Dans le bus ou au travail, on ne parle pas à son téléphone, et l'app ne reconnaît pas la parole. « Je ne peux pas parler » remplace alors chaque demande orale par un choix : séance, scénarios, Réflexe, parcours oral, situations. Seul À deux, fait pour parler à quelqu'un, ne change pas. Le réglage reste sur l'appareil jusqu'à ce qu'on le coupe, avec un rappel visible, et « Couper le son » juste à côté.

**Des choix qui obligent à lire.** Chaque mauvaise réponse part de la bonne : une autre personne, un autre temps, une négation, hier pour demain, gauche pour droite. Deux changements sont croisés quand la phrase le permet, sinon la bonne réponse serait celle qui ressemble le plus aux autres. Le correcteur refuse chacune des mauvaises, donc il n'y a jamais deux bonnes réponses. Mesuré sur les 69 répliques : choisir la plus ressemblante, la plus longue ou la plus courte ne marche pas mieux que le hasard (`tests/choix.test.mjs`). Une erreur dit ce que la phrase choisie signifie.

**Reconnaître n'est pas produire.** Une réponse choisie ne dépasse pas le palier 2 : une leçon ne devient solide qu'en parlant ou en écrivant. Quand une phrase n'offre pas de bonnes ressemblances, la séance propose d'écrire.
