# Carnet d’erreurs — Monstro / revue ChatGPT

Dans S’entraîner (onglet révision), les confusions existantes sont classées par poids puis par date, avec leur détail connu. Une seule erreur est « À revoir », un poids d’au moins deux est « Prioritaire ». Les confusions apaisées disparaissent du carnet sans effacer le suivi. Aucune nouvelle donnée, aucun point et aucun changement de compte ne sont créés par ce module.

Implémentation produite par Monstro (Qwen 27B) : 19/19 tests initiaux, rejoués indépendamment. Revue : bornes de limite, détail vide ignoré, échappement de secours, vrais boutons et contrôle du compte courant au clic. Le carnet remplace la liste déjà présente dans cet onglet : le bilan de séance conserve son propre résumé.

Le bouton réutilise la fonction de ciblage existante de seance.js, donc des leçons de la catégorie et non une reconstruction exacte de l’erreur passée. Les exercices et leur notation restent ceux de l’application. Le panneau est vidé lors d’un changement de compte. Les tests navigateur sont à exécuter dans la CI Chromium/WebKit. Le cache PWA est renouvelé.

Branche autonome sur main : à la fusion avec les autres chantiers, conserver tous les imports et versions de cache et réunir les nettoyages de compte dans app.js. Aucun déploiement demandé.
