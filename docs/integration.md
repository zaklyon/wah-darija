# Intégration : test de niveau, moteur, planning, suivi, carnet

Réunit les PR #8, #9, #10, #11 et #12. Rien n'est fusionné dans `main` ni mis en ligne.

## Le parcours

1. **Test de niveau** (`positionnement.js`) : facultatif. Le bilan est gardé dans le compte, sans point ni compétence acquise.
2. **Planning** (`planSemaine`, dans `suivi.js`) : reçoit les leçons dans l'ordre donné par `WahAdaptation.ordre`. Ce que le test suppose connu n'est plus proposé comme nouvelle leçon.
3. **Séance du jour** : le moteur choisit les questions une par une. Il pose d'abord tout ce que le planning prévoit, puis complète selon les besoins. Le temps choisi (5, 10 ou 15 minutes) fixe la longueur : 6, 12 ou 18 questions.
4. **Suivi** : chaque réponse est notée une fois, par le même code qu'avant (`K.noter`, `K.erreur`, `K.apaise`).
5. **Carnet d'erreurs** : un appui ouvre une séance sur cette règle, avec le même moteur. La réussir efface peu à peu la confusion.
6. Le lendemain, le planning et la séance repartent de ce suivi.

« Lancer la séance du planning » reste à part : seulement les leçons prévues, rien d'autre.

## Qui écrit quoi

| Donnée | Écrite par | Lue par |
|---|---|---|
| `#leçon`, `=mot`, `!erreur` | `seance.js` et `epreuves.js` | moteur, planning, carnet |
| `@wah-positionnement` | `app.js`, à la fin du test | moteur et planning, par `lireSauve` |
| Points | `seance.js`, une fois par séance | accueil, classement |

Le moteur, le planning et le carnet ne font que lire. Aucun nouveau format de sauvegarde, aucun changement dans Supabase.

## Ce que l'intégration a corrigé

- **Carnet** : après une confusion corrigée, une nouvelle erreur sur la même règle affichait encore l'ancien détail (« ils pour nous » au lieu de « je pour tu »). Le défaut venait de `suivi.js`.
- **Test de niveau** : un élève avancé ne recevait que 29 % de phrases à produire à sa première séance. C'est 55 %.
- **Oral** : avec le moteur, un débutant ne parlait plus. Il dit de nouveau une à trois phrases dès la première séance.
- **Planning** : les durées non choisies étaient écrites en blanc sur blanc, et les sept jours remplissaient l'accueil. Aujourd'hui reste visible, les six autres jours se déplient.
- **Consignes** : « Écris ce que tu entends » s'affichait au-dessus de réponses à choisir.
- **Conflits** : `index.html`, `sw.js` et `app.js` réunis. Tous les scripts et le cache portent le numéro 19. Au changement de compte, le carnet et l'onglet Moi sont vidés tous les deux.

## Ce qui remplace quoi

- Le moteur remplace l'ancienne composition de la séance du jour et l'ancien ciblage des confusions. L'ancien code est retiré.
- La reprise d'erreur de `seance.js` ne sert plus que pour l'entraînement d'une leçon et la révision. Une faute ne revient pas deux fois.
- L'entraînement d'une leçon, la révision, les bilans d'étape, les conversations et les épreuves ne changent pas. Leurs résultats comptent pour le moteur.

## Tests

- `npm test` : 252 tests, dont 10 d'intégration (`tests/integration.test.mjs`).
- `npm run integration` : dans un vrai navigateur, trois élèves virtuels (débutant, intermédiaire, avancé) passent le test puis font trois jours de séances. Puis : erreur qui revient, doubles appuis, sans parler, hors ligne, deux comptes sur deux onglets.
- `parcours`, `methode`, `epreuves`, `silencieux`, `positionnement` et `mise-a-jour` passent aussi.
- GitHub lance l'intégration avec Chromium et avec WebKit, le moteur de Safari.

Tests modifiés, à relire en priorité :
- `planning-interface` : vérifiait la liste donnée à l'ancien générateur. Il vérifie maintenant les activités données au moteur, et joue la séance entière dans un cas.
- `carnet-interface` : reçoit seulement les nouveaux modules.
- `methode`, `silencieux`, `iphone` : savent répondre à un choix quand on peut parler. `silencieux` n'exige plus certains mots dans l'explication, seulement qu'il y en ait une.

## Limites

- Les élèves sont des programmes. Cela prouve que les pièces fonctionnent ensemble, pas qu'on apprend mieux.
- Un débutant réussit environ 60 % des questions, un peu sous l'objectif de 75 %. Il ne lit jamais la leçon avant, contrairement à une vraie personne.
- L'élève intermédiaire écrit encore peu de phrases entières après le test : environ 4 % à la première séance.
- Le temps choisi dans le planning n'est pas gardé quand on ferme l'app (choix de la PR #10).
- Les minutes sont des estimations.
- Le test de niveau se fait au clavier : quelqu'un qui parle bien mais écrit mal sera sous-estimé.
- Pas encore essayé sur un vrai iPhone, ni relu par une personne de Mostaganem.

## Avant une mise en ligne

1. Revue de ChatGPT et accord de Zakaria.
2. Essai sur un vrai iPhone (`docs/verification-iphone.md`).
3. Ajouter une entrée dans `nouveautes.js` pour les personnes qui reviennent.
4. `npm run mise-a-jour`, puis fusion.
