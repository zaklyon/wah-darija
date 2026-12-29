# Planning hebdomadaire — Monstro

## Fonctionnement
- Le planning apparaît sous la séance du jour. Choix de 5, 10 ou 15 minutes par jour ; 10 par défaut.
- Sept jours glissants, recalculés d'après la progression du compte courant et la date civile locale. Révisions dues en priorité, une nouvelle leçon au plus par jour, activités reportées si nécessaire. Les durées de 2 et 5 minutes sont indicatives.
- Le bouton dédié lance les activités du jour par le moteur d'exercices actuel (deux essais par révision, cinq par nouvelle leçon). Aucun gain, historique ou validation au seul affichage/lancement. Le bouton historique et le mode sans parler restent inchangés.
- Le budget choisi est temporaire, propre à l'onglet, non synchronisé et non enregistré par compte. Aucun nouveau stockage.
- Ce planning ne tient pas encore compte du diagnostic #8 ni du moteur adaptatif #9. Il ne faut pas présenter l'estimation des durées comme une mesure, ni promettre une progression pédagogique validée.

## Contrat
`WahSuivi.planSemaine(w, WahExercices.LECONS, 'AAAA-MM-JJ', 5|10|15)` retourne `{jours:[{date,minutes,activites:[{id,type,minutes}]}],reste}`. Types : `revision`, `nouvelle`. Les jours repos ont zéro minute et aucune activité ; `reste` est le nombre de révisions dues dans l'horizon mais non placées. Le moteur adaptatif devra consommer ce contrat réel.

## Provenance et tests
Moteur planSemaine issu de Monstro (Qwen local), relu avant la mission d'interface. Rapport MONSTRO-DEV-KIT-RESULTATS-20261228-170818.zip : Qwen3.8:27b, 29→36→39/39, seul seance.js modifié, tests inchangés et vérifiés indépendamment. Portage de ses ajouts sur main f511ffb (logos et mode sans parler conservés), avec date d'affichage stable en UTC, rejet des actions pendant une session, accès immédiat au bouton de lancement et 3 tests supplémentaires. Tests locaux : 42/42 sur les suites planning/suivi. Scénario navigateur ajouté au test silencieux existant (vrai clic, écran 320 px, absence d'écriture du suivi) ; exécution CI requise, Safari physique à vérifier.

Brancher les trois moteurs seulement après revue des PR respectives ; réconcilier la version cache et les paramètres de scripts si #8 est fusionnée avant cette PR. Ne pas mettre en production automatiquement.
