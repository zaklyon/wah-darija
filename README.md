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

`npm ci`, puis `npm test` (fusion, synchronisation, SQL, cours et voix) et `npm run parcours` (toutes les étapes dans un navigateur, deux appareils, mode avion). Le site lui-même n'a besoin d'aucune installation.

## Données

Avec un compte : prénom, e-mail et progression. Chacun ne peut lire que ses propres données ; sa famille voit prénom, points, série et étapes. Les vocaux importés restent sur l'appareil, séparés par compte sauf partage choisi.

## Crédits

Voix de synthèse : [Habibi-TTS](https://github.com/SWivid/Habibi-TTS) (modèle algérien, Apache 2.0). Polices : Alexandria et Reem Kufi (OFL).
