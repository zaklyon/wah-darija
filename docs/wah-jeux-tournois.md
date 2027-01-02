# Suite de Wah Games : jeu distant et tournois

Objectif : parler réellement en darija pour jouer. Pas de récompense de maîtrise quand la personne clique simplement, ni de classement faussé par un modèle vocal incertain.

| Phase | Livrable | Validation avant la suite |
| --- | --- | --- |
| 1 | Jeux locaux, IA tactique, conversations libres | Partie complète sans réseau, retours de vrais joueurs, vocabulaire de Mosta validé |
| 2 | Parties privées sur deux appareils, code d'invitation et reconnexion | Deux comptes de test, déconnexions, reprise, coups simultanés, données privées isolées |
| 3 | Défis écrits équitables, invitations familiales | Réponses contextualisées, variantes arbitrées, score indépendant du cours |
| 4 | Banc de mesure vocal volontaire | Échantillons consentis, plusieurs voix et variantes de Mosta, mesure des erreurs par type de phrase |
| 5 | Tournoi oral non classé, puis compétition si la validation est suffisante | Possibilité de contester une transcription ; pas de victoire ou défaite sur une mesure incertaine |

## Contrat du jeu distant à proposer avant de toucher à Supabase
- Une partie possède un identifiant opaque, deux joueurs autorisés, une révision, un état serveur et une liste de coups acceptés. Chaque coup comprend l'identifiant de partie, un idempotency ID et la révision attendue. Le serveur vérifie tour, demande légale, identité et état avant de décider.
- Distribuer et conserver le secret côté serveur. Un client ne lit que sa main, la taille de l'autre, les familles gagnées, les demandes publiques. Ni seed ni pioche ni contenu adverse ne transitent vers lui. Pas de lecture directe de la table d'état privée. RLS et RPC avec contrôle du membre à chaque demande ; pas d'usage du rôle de service dans le navigateur.
- Resynchroniser la vue après reconnexion ou révision périmée ; ne pas accepter un coup en double. Annulation/abandon avec règles connues ; les règles de temps et de forfait doivent être choisies avec Zak.
- La famille réelle de l'utilisateur et les vocaux importés ne sont jamais exposés au salon du jeu.
- Pas de chat ouvert ni de mise en relation avec inconnus pour le premier lancement : code privé entre proches, suppression et expiration des parties. Pas de migration sur la base de production sans revue.

## Idées de modes
- **7 familles** : chaque demande orale doit préciser famille/membre ; validation du sens, pas d'un accent unique. Un modèle à révéler si nécessaire.
- **Mot mystère** : à tour de rôle, expliquer une notion sans mot interdit, en coopératif. Une variante orale distante nécessite une politique de consentement et de transmission avant développement.
- **Marché express** : commande dictée, prix, quantités, négociation et monnaie ; mêmes conditions pour les deux joueurs, réponses libres.
- **Relais de phrases** : transformer passé/présent, personne ou négation en contexte. Les distracteurs n'accordent aucun “point de maîtrise”.
- **Tournoi** : rondes de compréhension, vocabulaire en situation, conjugaison et production libre ; matchmaking de niveau, manches courtes, pas d'élimination sur une seule transcription incertaine. Classement de tournoi distinct des XP éducatifs.

## Voix : conditions de lancement
Le moteur doit reconnaître les variantes de transcription et les différences de sens (négation, pronoms, chiffres). Tester des dizaines de locuteurs volontaires à terme, accents régionaux et familiaux, bruit et appareils variés. Mesurer refus erronés et acceptations erronées, et publier les limites ; prévoir un état “je n'ai pas compris” qui ne pénalise pas, un mode sans micro et un arbitrage humain. Ne jamais présenter le résultat d'une reconnaissance vocale comme une évaluation phonétique si le système ne sait que transcrire. Pas d'enregistrement conservé ou partagé par défaut. Décider fournisseur, traitement local/distant, consentement et budget séparément. 
