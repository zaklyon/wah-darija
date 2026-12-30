# Version combinée : Academy, Games et conversations
Branche de travail en brouillon, aucun changement de production. Parents intégrés : #23 (lui-même descendant de #19), #20, #22, #25. Monstro : moteurs des familles et de l'IA et audit/QCM contextuels déjà intégrés dans les parents ; Claude : cours guidés ; ChatGPT : revue, interface, intégration et Mot mystère.

## Ce qui est réuni
- 46 cours guidés en six étapes, 178 productions guidées, avec les derniers 11 dialogues de #23. Le lecteur et le moteur adaptatif ne changent pas.
- Trois conversations à embranchements (café, marché, rendez-vous), neuf chemins possibles, réponse libre écrite. Mode guidé et immersion ; voix publiques quand présentes. La prononciation n'est pas notée.
- Les 7 familles : 42 cartes, deux modes (sur le même appareil ou IA déterministe), trois difficultés de l'adversaire. Écrans de passage du téléphone. Pas de reconnaissance de la phrase. Les noms complets de familles et membres en darija restent à relire avec un locuteur de Mosta. Les seuls modèles d'aide ajoutés sont ceux du cours (bghit, 3andek, 3tini).
- Mot mystère : 20 cartes fondées sur le lexique actuel, 8 manches sans répétition, alternance de deux joueurs, guide (2 mots interdits et piste) ou défi (3 mots interdits). Le partenaire confirme les réponses, aucune notation automatique.
- Accueil : deux accès supplémentaires ; sous-menus Scénarios / Conversations libres et Réviser / Wah Games. Aucun sixième bouton au pied de la page. Les activités reviennent à leur hub.
- Cache 24 : les pages et dépendances des trois activités précachées après installation du service worker. Pas de données des joueurs dans ce cache. Le jeu et les dialogues ne créent aucun état pédagogique ni XP.
- 526 nouvelles voix des cours guidés (six étapes), 7,49 Mo supplémentaires dans le cache lourd. Aucune phrase guidée ne reste sans enregistrement. Voir [voix-guides.md](voix-guides.md) et [provenance-voix.md](provenance-voix.md).
- Quoi de neuf v7.

## Revue des derniers cours
Plusieurs retours mélangeaient le point de vue du locuteur et de l'interlocuteur. Corrections explicites de -ni/-ek, de na3refha/ta3refni, nekhdem, na3tik, ndji, nkhemmem, lek, nestennak, 7kit lek, n3ayyet lek, nb3et lek et terje3. La règle relative distingue maintenant un nom sujet d'un nom complément. La forme indéfinie avec lli reste incertaine : acceptée pour éviter une pénalisation injustifiée, contrairement à une attestation locale. Les listes de sûreté restent visibles et les fiches sont régénérées ; aucune nouvelle affirmation d'attestation. La correction arabe de langue.js et les ID de voix ne sont pas modifiés.

## Vérification avant décision de fusion
1. Vérifier les workflows Tests, Safari (WebKit + simulateur iPhone), Wah Games, Wah Dialogues, Wah Activités intégrées sur le même commit.
2. Sur un iPhone physique : mise à jour depuis la production, cache prêt, mode avion ; ouvrir chaque activité pour la première fois sans réseau. Vérifier passage du téléphone, boutons, écran 320 px, son, micro dans le cours existant. Revenir aux activités puis aux cours ; aucun XP issu des parties.
3. Relire les fiches des cours avec un locuteur de Mostaganem ; notamment les entrées R, les phrases complètes des familles et les nouveaux dialogues. Les nouvelles voix de synthèse doivent être écoutées par un locuteur de Mosta. Ne pas traiter la transcription comme une prononciation certifiée.
4. Informer des trois limites : pas de multijoueur distant, pas de reconnaissance vocale, pas de classement de tournoi. Tester le gain pédagogique réel avec quelques personnes débutantes et intermédiaires.
5. Le jour d'une mise en ligne autorisée, fusion normale de cette branche (garder l'historique des parents) après vérification de main et du cache. Ne pas fusionner chaque PR ancêtre séparément.
