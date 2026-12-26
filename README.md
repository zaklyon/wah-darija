# Wah, darija de Mosta

Site pour apprendre à comprendre et parler le darija de Mostaganem : 16 chapitres en trois niveaux, 48 leçons orales, récits, dialogues, révisions, mode mains libres, comptes et classement en famille. Il s'installe sur l'écran d'accueil et marche hors connexion.

## Fichiers

- `index.html`, `style.css`, `app.js` : le site, sans étape de compilation
- `cours.js` : les leçons, à modifier pour ajouter des mots ou des chapitres
- `voix/` : une voix par mot et par phrase, un fichier par chapitre
- `config.js` : adresse et clé **publique** du projet Supabase
- `supabase/schema.sql` : tables et règles de sécurité
- `sw.js` : fonctionnement hors connexion

## Mise en ligne

1. Supabase : exécuter `supabase/schema.sql`, puis désactiver « Confirm email » (Authentication, fournisseur Email) tant qu'aucun service d'e-mail n'est configuré.
2. GitHub : Settings, Pages, « Deploy from a branch », branche `main`, dossier `/ (root)`.

Après l'ajout d'un fichier, augmenter le numéro `wah-2` en haut de `sw.js`.

## Données

Avec un compte : prénom, e-mail et progression. Chacun ne peut lire que ses propres données ; sa famille voit prénom, points, série et étapes. Les vocaux importés restent sur l'appareil.

## Crédits

Voix de synthèse : [Habibi-TTS](https://github.com/SWivid/Habibi-TTS) (modèle algérien, Apache 2.0). Polices : Alexandria et Reem Kufi (OFL).
