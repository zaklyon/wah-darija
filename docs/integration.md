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
- **Oral** : avec le moteur, un débutant ne parlait plus. Il dit de nouveau au moins une phrase dès la première séance.
- **Planning** : les durées non choisies étaient écrites en blanc sur blanc, et les sept jours remplissaient l'accueil. Aujourd'hui reste visible, les six autres jours se déplient.
- **Consignes** : « Écris ce que tu entends » s'affichait au-dessus de réponses à choisir.
- **Conflits** : `index.html`, `sw.js` et `app.js` réunis. Tous les scripts et le cache portent le numéro 19. Au changement de compte, le carnet et l'onglet Moi sont vidés tous les deux.

## Après la revue de la PR #13

- **« J'avais le même sens »** : une seule réponse compte, la même dans le suivi, dans le bilan et pour le moteur, plafonnée à 3 sur 5 comme l'oral. Voir « Une réponse s'écrit une fois ».
- **Son coupé** : une question à écouter est remplacée tout de suite, sans être notée. S'il ne reste que de l'écoute, la séance se termine proprement. Le moteur connaît le mode sans parler dès le départ et suit ses changements.
- **Planning du jour et carnet** : ils ne sortent plus de leurs leçons. Si une règle bloque, la séance finit plus tôt avec un message. Un retour à une leçon de base reste possible et dit pourquoi.
- **Écran figé** (trouvé en corrigeant) : une question pouvait mettre 2 à 7 secondes à arriver sur l'ordinateur de test, surtout en vocabulaire. Le pire cas mesuré est maintenant d'environ 0,3 seconde. La comparaison des phrases a été accélérée dans `correction.js` ; 60 000 distances et 2 211 corrections donnent exactement les mêmes résultats qu'avant.

Les tests sont dans `tests/revue-13.test.mjs`, et dans la partie 7 de `tests/integration.mjs` pour le vrai navigateur.

### Une réponse s'écrit une fois

Le suivi réunit les réponses de plusieurs appareils. Une réponse écrite ne change donc plus jamais.

- Presque toutes s'écrivent tout de suite. Seule exception : une traduction libre refusée, tant que la personne peut encore toucher « J'avais le même sens ». La réponse attend alors sa décision, notée sur l'appareil.
- **Décidée** : une ligne `^`, jugée par la personne, sans erreur au carnet.
- **Pas décidée** : une ligne d'échec. Elle s'écrit quand on continue, quitte, change de compte, recharge, ferme l'app ou passe à une autre app. Au retour, le bouton a disparu puisque c'est décidé.
- La ligne porte le jour et l'heure de la réponse, même décidée après minuit.
- Le format est exactement celui de la version en ligne : `suivi.js` ne change que d'une ligne d'affichage (le détail d'une confusion corrigée) et reçoit `planSemaine`.

**App fermée ou tuée pendant l'attente.** WebKit, le moteur de Safari, prévient l'app qu'elle se ferme mais peut jeter ce qu'elle écrit à ce moment-là, sans erreur (mesuré sur GitHub ; Chromium garde tout). L'app ne dépend donc plus de la fermeture :

- La réponse est notée sur l'appareil dès qu'elle est donnée (`wah-attente…`, dans `memoire.js`), avec ses lignes déjà prêtes, son heure et la remise à zéro en vigueur. Cette note n'est jamais synchronisée et ne change pas le format des sauvegardes.
- **Une seule décision par note, sans verrou.** La personne a deux minutes pour toucher « J'avais le même sens » ; ensuite le bouton disparaît et la réponse compte comme un échec. Un autre onglet, ou l'app rouverte, ne range la note qu'après trois minutes. Même appareil, même horloge : les deux ne peuvent pas agir en même temps. Écrire l'échec deux fois ne risque rien, ce sont exactement les mêmes lignes.
- Pas de verrou pour cela : sous WebKit, la page d'un onglet fermé peut garder les siens et répondre encore (mesuré aussi).
- La note n'est enlevée que si l'écriture a réussi. Si la décision ne peut pas être notée (stockage plein), la réponse reste un échec.
- Jusqu'à ce que la note soit rangée, un autre téléphone ne voit pas encore cette réponse.

### « Tout effacer » pendant une séance

Une séance et ses notes appartiennent à la progression où elles ont commencé. Si elle est effacée depuis un autre onglet ou un autre appareil, la séance se ferme avec un message. Ni ses réponses, ni ses points, ni une note retrouvée plus tard n'entrent dans la nouvelle progression.

Vérifié par `tests/revue-13.test.mjs` (même milliseconde, minuit, 300 mélanges avec le vrai suivi en ligne, gardé dans `tests/en-ligne/`), par `npm run integration` (onze façons de décider ou de partir, dont une app dont les dernières écritures sont jetées, et « Tout effacer » pendant une séance de quatre façons) et par `npm run mise-a-jour` (ancien et nouvel onglet ouverts ensemble).

## Ce qui remplace quoi

- Le moteur remplace l'ancienne composition de la séance du jour et l'ancien ciblage des confusions. L'ancien code est retiré.
- La reprise d'erreur de `seance.js` ne sert plus que pour l'entraînement d'une leçon et la révision. Une faute ne revient pas deux fois.
- L'entraînement d'une leçon, la révision, les bilans d'étape, les conversations et les épreuves ne changent pas. Leurs résultats comptent pour le moteur.

## Tests

- `npm test` : 279 tests, dont 10 d'intégration (`tests/integration.test.mjs`) et 22 pour les revues (`tests/revue-13.test.mjs`).
- `npm run integration` : dans un vrai navigateur, trois élèves virtuels (débutant, intermédiaire, avancé) passent le test puis font trois jours de séances. Puis : erreur qui revient, doubles appuis, sans parler, hors ligne, deux comptes sur deux onglets, onze façons de décider ou de partir après « J'avais le même sens », son coupé.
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
3. `npm run mise-a-jour`, puis fusion. L'annonce « Quoi de neuf » est prête dans `nouveautes.js`.
