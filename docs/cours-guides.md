# Cours guidés — première livraison pédagogique

## Diagnostic et périmètre

Les 46 compétences existantes ont 6 étapes, déjà des tableaux, règles, modèles, des entraînements générés et 23 scénarios. Le problème n'est pas le nombre de fiches : lire des règles puis répondre à des questions adaptatives ne suffit pas toujours à comprendre comment construire sa propre phrase.

Cette livraison enrichit **les 17 leçons des deux premières étapes**, sans modifier les identifiants, les paliers, les questions tirées par le moteur, les comptes ni la synchronisation. Elle apporte 17 situations, 34 modèles comparés et 51 productions écrites ciblées. Chaque phrase a une explication et des erreurs plausibles, pas des choix artificiellement éloignés.

| Étape | Leçons | Travail |
| --- | ---: | --- |
| Dire qui l’on est | 7/7 | pronoms, ra-, accord, démonstratifs, article, possession, famille |
| Parler au présent | 10/10 | présent régulier, creux, final, particulier, négation, en cours, questions, maison, table, courses |
| Raconter hier | 0/9 | prochain lot : passé, contrastes présent/passé, ordre des événements, transports et travail |
| Prévoir et demander | 0/9 | futur, demandes, impératif, volonté, avoir, échanges utiles |
| Relier ses idées | 0/9 | objets, destinataires, prépositions, relatif, comparaisons, liens, pluriels, participes et amis |
| Parler comme à la maison | 0/2 | expressions, naturel des conversations, niveau avancé |

## Approche

1. **Comprendre en situation** : deux phrases modèles côte à côte dans le cours, avec une explication de ce qui change. Le reste de la fiche existante (table, règles, exemples et pièges) est conservé.
2. **Produire** : ouvrir les trois essais, écrire en caractères latins ou arabes, vérifier et se corriger ; le modèle n'apparaît qu'après demande ou réponse. Il reste possible de le consulter sans essai pour apprendre.
3. **Pratiquer réellement** : le bouton S'entraîner lance toujours les exercices habituels, adaptés à la progression. Ce sont eux qui alimentent les compétences. Les essais guidés ne sont ni notés ni sauvegardés ; même une réponse juste après avoir lu les modèles ne prouve pas une maîtrise.

Les réponses de cette phase ne nécessitent ni LLM, ni réseau, ni stockage supplémentaire. Le correcteur habituel reste imparfait pour les variantes inattendues : « À comparer avec le modèle » plutôt que prétendre que le dialecte de la personne est faux. Une réponse de famille déjà enregistrée peut être utilisée; le guide n'enregistre pas de nouvelle variante. Aucun nouvel audio : la voix est proposée seulement lorsqu'elle est déjà disponible, et les formes non enregistrées restent textuelles.

## Provenance et relecture

Les contrastes reprennent des formes et règles de `methode.js`, `langue.js` et `themes.js`, ou les composent à partir de ces formes. Les variantes des verbes proviennent directement du moteur existant. Voir `docs/langue.md` pour la distinction entre formes attestées et construites et les sources du projet. Les phrases ne sont pas un nouveau corpus attesté de Mostaganem ; elles doivent être validées par un locuteur de Mosta. Les choix incertains déjà indiqués dans les fiches n'ont pas été résolus artificiellement. La fiche `docs/relecture-cours-guides.md` est à utiliser sans montrer le modèle à la personne interrogée.

Les tests vérifient la cohérence des modèles et des erreurs attendues, pas la qualité de l'apprentissage ni le naturel du dialecte.

## Tests

- `npm test` : identifiants inchangés, modèles et variantes acceptés, erreurs ciblées refusées, production libre, ra- demandé explicitement, annonces.
- `npm run guides` : test navigateur des 17 cours à 320 px ; écritures erronées puis justes, affichage du modèle, touche Entrée, réouverture, aucune sauvegarde ajoutée, lien vers l'entraînement normal; essai à 820 et 1440 px. Chromium et WebKit sont prévus dans les workflows existants.
- Le test d'un véritable iPhone et la relecture orale en famille restent nécessaires.
