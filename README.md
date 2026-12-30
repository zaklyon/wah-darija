# Wah, darija de Mosta

Site pour apprendre à comprendre et parler le darija de Mostaganem : 16 chapitres en trois niveaux, 48 leçons orales, récits, dialogues, révisions, mode mains libres, comptes et classement en famille. Il s'installe sur l'écran d'accueil et marche hors connexion.

## Fichiers

- `index.html`, `style.css`, `app.js` : le site, sans étape de compilation
- `etat.js` : progression, gains par appareil et fusion (fonctions pures)
- `synchro.js` : envoi au serveur, conflits et nouveaux essais
- `memoire.js` : copie locale, un emplacement et un compteur par onglet
- `vocaux.js` : à qui sont les vocaux importés sur l'appareil
- `micro.js` : réponse orale pendant une leçon, jetée dès qu'on en sort
- `cours.js` : les leçons, à modifier pour ajouter des mots ou des chapitres
- `adaptation.js` : choisit chaque question selon la personne (`docs/adaptation.md`, `docs/integration.md`)
- `carnet.js` : le carnet d'erreurs, lu dans le suivi (`docs/carnet.md`)
- `langue.js` : conjugue et compose les phrases (51 verbes, 10 constructions)
- `lexique.js` : les formes connues et leur sens, pour ne pas prendre un vrai mot pour une faute d'orthographe
- `nouveautes.js` : la fenêtre « Quoi de neuf » pour les personnes qui reviennent. Pour annoncer une mise à jour, ajouter une entrée en tête de liste
- `choix.js` : répondre sans parler ; fabrique les mauvaises réponses à partir de la bonne
- `outils/logo.mjs` : refait les icônes de l'app
- `correction.js` : compare les sons, accepte les écritures et nomme l'erreur
- `methode.js`, `themes.js`, `conversations.js` : les 46 leçons, le vocabulaire en phrases, les conversations
- `exercices.js`, `suivi.js`, `seance.js` : les questions, ce qui est acquis, les écrans
- `positionnement.js` : diagnostic initial adaptatif, indépendant de la sauvegarde ; [méthode et limites](docs/positionnement.md)
- `epreuves.js`, `epreuves-contenu.js` : les six épreuves sans clavier et leurs phrases
- `voix/` : une voix par mot et par phrase, un fichier par chapitre
- `config.js` : adresse et clé **publique** du projet Supabase
- `supabase/schema.sql` puis `supabase/migrations/` : tables et règles de sécurité
- `docs/` : sources, fiches de relecture, vérification sur iPhone
- `outils/` : fiches de relecture et registre des identifiants
- `tests/` : tests automatiques, lancés par GitHub Actions
- `sw.js` : fonctionnement hors connexion

## Mise en ligne

1. Supabase : exécuter `supabase/schema.sql`, puis les fichiers de `supabase/migrations/` dans l'ordre, puis désactiver « Confirm email » (Authentication, fournisseur Email) tant qu'aucun service d'e-mail n'est configuré.
2. GitHub : Settings, Pages, « Deploy from a branch », branche `main`, dossier `/ (root)`.

3. Mot de passe oublié (facultatif) : configurer un service d'e-mail dans Supabase (Authentication, Emails, SMTP), ajouter l'adresse du site dans URL Configuration, puis passer `mail` à `true` dans `config.js`.

À chaque modification : augmenter `C` en haut de `sw.js`, et `V` si une voix, une police ou une icône change.

## Tests

`npm ci`, puis `npm test` (fusion, synchronisation, SQL, cours et voix) et `npm run parcours` (toutes les étapes dans un navigateur, deux appareils, mode avion) et `npm run methode` et `npm run epreuves` (chaque leçon, chaque bouton, chaque épreuve jouée en entier ; `NAVIGATEUR=webkit` pour le moteur de Safari). `npm run integration` joue le parcours complet avec trois élèves virtuels, hors ligne et sur deux comptes. `npm run positionnement` vérifie le diagnostic complet, le clavier et le changement de compte sur deux onglets. GitHub lance aussi `tests/iphone.mjs` dans l'iPhone simulé d'Apple. Avant une mise en ligne, `npm run mise-a-jour` répète le passage de la version en production à la nouvelle, puis le retour arrière.

`node outils/apercu.mjs <dossier>` fabrique une copie d'essai sans compte. `npm run relecture:methode` refait la fiche à donner à la famille.

Documentation : `docs/methode.md` (audit et méthode), `docs/langue.md` (sources et doutes), `docs/benchmark.md` (42 outils), `docs/relecture-methode.md` (à faire valider). Le site lui-même n'a besoin d'aucune installation.

## Données

Avec un compte : prénom, e-mail et progression. Chacun ne peut lire que ses propres données ; sa famille voit prénom, points, série et étapes. Les vocaux importés restent sur l'appareil, séparés par compte sauf partage choisi.

## Crédits

Voix de synthèse : [Habibi-TTS](https://github.com/SWivid/Habibi-TTS) (modèle algérien, Apache 2.0) et [Vocos](https://huggingface.co/charactr/vocos-mel-24khz) (MIT), à partir d'un extrait de référence fabriqué avec la voix [Piper](https://huggingface.co/rhasspy/piper-voices) `ar_JO-kareem-medium`. Les droits sur les enregistrements d'origine de cette voix ne sont pas établis : voir `docs/provenance-voix.md`. Polices : Alexandria et Reem Kufi (OFL).
