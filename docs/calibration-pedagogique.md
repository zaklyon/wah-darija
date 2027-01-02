# Audit et calibration pédagogique — janvier 2027

Base : version d'essai privée #34, commit `557c1e39901bd4dafd16962344f33881151860a2`. Aucun changement du catalogue, de l'audio, des comptes, du schéma SQL, ni des données existantes. La branche ne doit pas être fusionnée automatiquement.

## Trois anomalies reproductibles

1. `suivi.noter()` gardait la sorte d'exercice seulement en cas de réussite. Six échecs d'écoute sur une leçon, avec un repère de 3/5 partout, laissaient la compréhension à **3/5** mais abaissaient l'expression à **1,8/5**. Les échecs et réponses partielles des leçons conservent désormais leur sorte, dans le suffixe existant du journal (pas de migration). Les anciens échecs dépourvus de genre restent lisibles ; on ne suppose plus qu'ils testaient l'expression. Un contresens reste une indication de compréhension. Les mots gardent l'ancien format pour limiter le poids du journal.
2. Le dernier test de niveau était utilisé comme point de départ avant de rejouer tout l'historique, y compris les réponses précédant ce test. Dans un exemple avec 36 vieux échecs, un nouveau repère de 3 redescendait à **0** sans nouvelle réponse. Réinitialiser uniquement l'estimation des domaines effectivement retestés à la date/heure de ce bilan (heure déjà enregistrée, exposée à la lecture). Les anciennes réponses restent disponibles pour le suivi des leçons et les domaines non retestés. À date seule, les réponses de la journée sont conservées ; une horloge d'appareil erronée reste une limite. Le bilan frais n'est pas artificiellement vieilli par une ancienne pause. Aucun palier acquis n'est offert par un test de niveau.
3. L'effectif des preuves était figé au début de la séance pour la mise à jour des compétences générales. Il avance au fil des réponses, avec des poids fractionnaires gardés pendant la séance ; le rejugement revient aussi sur cet effectif et la confiance. Les remédiations influencent la difficulté immédiate comme avant, mais ne sont pas ajoutées en double au journal durable.

Le cache de code est `wah-26` sur cette branche (cache lourd inchangé) ; à coordonner avec la version privée #34 lors d'une future intégration.

## Banc d'essai reproductible

Commande : `node outils/audit-pedagogique.mjs 7 3` (durée en jours, nombre de graines). Les élèves virtuels utilisent les vraies questions, le correcteur et le journal. Le banc leur ajoute une sonde fixe de 92 questions, évaluée **sans les faire répondre ni apprendre** : on lit la probabilité produite par le modèle synthétique. Le profil « oublie vite » subit trois fois la décroissance nocturne du débutant. Après sept jours d'entraînement, 14 nuits supplémentaires sans exercices. Aucun enregistrement oral réel, aucun niveau CECR, aucune preuve d'efficacité humaine. L'effet des réponses et du temps sur l'apprentissage est choisi par `tests/eleves.mjs`, pas mesuré chez des personnes.

Résultats (3 graines par profil, mêmes graines et catalogue, budgets totaux proches : 1 975 questions avant, 1 972 après). Pourcentages = probabilité moyenne sur la sonde, pas résultat humain. Attention : les séances diffèrent et les nombres de questions par profil ne sont pas strictement égaux. Les valeurs sont arrondies au point de pourcentage.

| Profil | Départ | J7 avant | J7 après | J21 avant | J21 après |
|---|---:|---:|---:|---:|---:|
| Débutant total | 13 % | 36 % | 35 % | 33 % | 33 % |
| Utilisateur avancé | 92 % | 90 % | 90 % | 79 % | 78 % |
| Comprend, mais parle difficilement | 53 % | 62 % | 62 % | 57 % | 57 % |
| Lacunes en grammaire | 69 % | 72 % | 73 % | 63 % | 64 % |
| Reprise après trois mois | 51 % | 62 % | 63 % | 55 % | 56 % |
| Débutant qui oublie vite | 13 % | 35 % | 33 % | 29 % | 28 % |

Les débutants ordinaires ou à oubli rapide progressent en simulation mais légèrement moins qu’avant ; l’avancé régressait déjà légèrement et régresse encore. Les gains sont modestes pour les autres profils. **Ne pas présenter cette branche comme une amélioration démontrée de l’apprentissage.** Elle corrige trois défauts de mesure et de mise à jour, pas les paramètres de mémoire. À explorer séparément : rappels de récupération sans aide, mesure d’oubli propre à une leçon, maintien d’un niveau avancé, et test réel sur plusieurs semaines avec consentement. Ne pas optimiser seulement les scores synthétiques.

## Vérifications

`node --test tests/pedagogie-calibration.test.mjs tests/suivi.test.mjs tests/positionnement.test.mjs` : 28 tests locaux verts, dont 8 nouveaux cas (7 échouaient sur l’ancienne version). Les anciennes sauvegardes et la fusion de journaux sont couvertes. Les suites adaptation, intégration et variantes Mosta : 59/59 tests verts (dont les simulations historiques, le chargement navigateur VM, la version de cache et la fusion logique). Total : 87 tests ciblés réussis. La suite intégrale de tout le dépôt et la CI restent à vérifier sur la PR ; la simulation de synchronisation Postgres n’a pas été exécutée localement (PGlite absent).
