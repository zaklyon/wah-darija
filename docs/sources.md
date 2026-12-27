# D'où vient la langue du cours, et comment la corriger

## Ce que disent les étiquettes

| Étiquette | Sens | Mots |
| --- | --- | --- |
| `M` | La forme figure dans une étude sur Mostaganem | 77 |
| `O` | La forme figure dans une étude sur Oran | 15 |
| aucune | Usage algérien courant, sans attribution locale. Ce n'est pas un signe d'erreur | 230 |

Une étiquette atteste le mot dans une étude. Elle ne dit rien de l'orthographe latine choisie, de la voix ni des phrases qui l'emploient. Les phrases, récits, dialogues et proverbes ont été rédigés pour le cours.

**Statut de relecture : aucune entrée n'a encore été validée par une personne de Mostaganem.** L'app le dit dans « Moi », « D'où viennent les mots ».

Études : [Moscoso García, 2021 (Mostaganem)](https://revistas.uca.es/index.php/aam/article/download/7977/8094/37083), [Chachou, 2009 (Mostaganem)](https://www.gerflint.fr/Base/Algerie4/chachou.pdf), [Guerrero, 2015 (Oran)](https://www.academia.edu/9952060/Guerrero_J_2015_Preliminary_Notes_on_the_Current_Arabic_Dialect_of_Oran_Western_Algeria_Romano_Arabica_15_pp_219_233).

## Faire relire

`npm run relecture -- 1 3` crée une fiche par chapitre (transcription, arabe, sens, origine, féminin, colonne pour le verdict). Les fiches de « Saluer » et « Compter et acheter » sont prêtes dans ce dossier. `outils/voix-fragiles.json` liste les 30 voix mal reconnues par le contrôle automatique : à écouter en premier.

Garder une forme partagée avec d'autres régions quand elle s'entend aussi à Mosta. Une variante peut être notée par chaque élève dans le lexique : elle est alors acceptée dans les exercices écrits. Deux mots du cours qui ont la même traduction sont acceptés l'un pour l'autre.

## Corriger sans rien casser

- **Orthographe latine** : `['nouveau','arabe','français','M','ancien']`. L'ancienne forme reste l'identifiant du mot : suivi et version de la famille sont conservés. Une phrase n'a pas d'identifiant, elle se corrige librement (penser à `FEM` si elle y figure).
- **Arabe corrigé, même prononciation** : `MEME_VOIX={'nouvel arabe':'ancien arabe'}` garde la voix et les vocaux des proches.
- **Prononciation changée** : il faut une nouvelle voix dans `voix/<chapitre>.json`, son identifiant dans `GEN` (`app.js`), et augmenter `V` dans `sw.js`.
- **Nouveau contenu** : l'ajouter à la fin d'une leçon ou du cours, jamais au milieu : les étapes sont repérées par leur position. Puis `npm run identifiants`.

`npm test` échoue si un identifiant disparaît, si une étape change de place ou si une voix manque.

## Cours et transformations

Les 48 fiches dans `ateliers.js` suivent les leçons, dans le même ordre. Les tournures courtes et les exercices de transformation sont des modèles pédagogiques. Ils ne constituent pas une transcription d’enregistrements de locuteurs de Mostaganem. Chaque fiche reprend un exemple sonore de la leçon. Les formes nouvelles des tableaux n’ont pas toutes de voix.

Repères consultés dans [Moscoso García, 2021, étude d’une méthode écrite à Mostaganem dans les années 1970](https://rodin.uca.es/bitstream/handle/10498/25575/7977-Texto%20del%20art%C3%ADculo-37083-1-10-20210803.pdf?isAllowed=y&sequence=1).

- § 2.2.1 et 2.2.4 – marques du féminin et du pluriel, variations des verbes.
- § 2.2.8 – emploi de ghadi et possibilité de situer une action future par le contexte.
- § 2.3.2 – pronoms personnels et formes suffixées.
- § 2.4.1 à 2.4.4 – possession, ra- et négation nominale.

Les exemples utilisent la transcription pratique du cours. Les tableaux de « voir » et « travailler » réemploient les modèles de `cours.js`. Les autres paradigmes et les consignes restent à confronter à l’usage actuel en famille. Ne pas traiter une forme absente du corrigé comme nécessairement fausse.

Pour la relecture, faire varier une seule chose à la fois (personne, nombre, temps ou polarité), demander une formulation spontanée avant de montrer le modèle, puis vérifier les deux variantes à l’oral. Dans une réponse écrite, séparer par | les variantes acceptées. Ne pas supprimer les finales qui changent la personne.
