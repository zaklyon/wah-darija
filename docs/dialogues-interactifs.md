# Conversations libres à embranchements

Prototype indépendant de la version en ligne et du chantier Academy. Point
d'entrée : `dialogues/index.html`. Il ne remplace ni les scénarios existants ni
les épreuves. Il n'est pas encore relié à l'accueil et ses fichiers ne sont pas
ajoutés au service worker. Après validation, prévoir une entrée « Conversations
libres » dans Scénarios, puis le précache du code et les packs de voix utilisés.

## Pédagogie

- 3 scènes, 9 chemins complets : au café (3 chemins), au marché (4) et avec un
  ami (2). La phrase tapée détermine directement l'embranchement et ses
  conséquences : commande, sucre, prix négocié, quantité, total, jour, heure,
  lieu du rendez-vous. Aucune option en darija n'est affichée d'emblée.
- Guidé : traduction visible dès le début. Immersion : traduction cachée ;
  à tout moment, indice, traduction ou modèles peuvent être révélés. Ils
  n'envoient jamais la réponse à la place du joueur. Bilan séparant répliques
  reconnues avec ou sans assistance (y compris traduction en mode guidé).
- Écrit libre, en alphabet latin ou arabe. Le moteur reconnaît les formes
  listées et normalise ponctuation, espaces, casse et marques diacritiques.
  Pas de distance phonétique pour les embranchements : il ne faut pas
  confondre « avec sucre » et « sans sucre », ou une heure et une autre.
  Une réponse naturelle qui ne fait pas partie des variantes peut ne pas être
  reconnue ; on le signale sans l'appeler incorrecte. Les options du modèle
  sont des aides, pas un QCM évalué. Il reste à élargir les variantes avec les
  retours de locuteurs, sans devenir permissif sur les détails discriminants.
- La traduction et les modèles sont visibles à la demande mais aucune
  reconnaissance vocale ni prononciation notée. Rien n'est ajouté au suivi,
  aux XP ni au classement. Pas de compte, micro, stockage persistant ni
  transmission du texte écrit. Chaque partie est en RAM et se réinitialise.

## Sources et audio

`contenu.js` référence chaque réplique/variante au corpus existant
(`conversations.js`, `epreuves-contenu.js`, `cours.js`). Les phrases reprises
sont R, à relire avec quelqu'un de Mosta ; les combinaisons construites sur
les modèles sont C et également à vérifier (pas de nouvelle revendication
d'attestation régionale). Les prix sont fictifs, pour pratiquer les nombres.

Pour les voix : utilise uniquement les packs publics déjà indexés dans
`voix-methode.js` et leurs identifiants actuels ; aucun nouvel asset et aucun
accès aux vocaux personnels. 20 des 24 nœuds de conversation ont une
correspondance dans l'index. Le bouton n'est proposé qu'à ces nœuds ; si le
pack est indisponible le texte reste utilisable. Ne pas prétendre avoir
vérifié la prononciation ou la naturalité de ces voix dans cette revue.

## Tests

`node --test tests/dialogues-interactifs.test.mjs` : parcours complet des
graphes et de chaque modèle, variantes arabes et latines, conséquences
arithmétiques, erreurs critiques, jetons contre les anciens appuis, réponses
vides/inconnues, aides, bilan, reset.

`node dialogues/navigateur.mjs` et `NAVIGATEUR=webkit node dialogues/navigateur.mjs` :
3 tailles d'écran, six parcours complets, aides, résultats concrets, absence
de stockage et de requête externe. Workflow dédié sur Chromium/WebKit.

Les 8 tests du moteur et de l’intégration statique ont réussi en local. L'environnement n'a pas les
binaires Playwright : validation navigateur demandée sur GitHub ; iPhone
physique et relecture linguistique encore nécessaires avant intégration.
