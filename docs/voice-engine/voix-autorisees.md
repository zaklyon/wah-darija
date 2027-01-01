# Autoriser une voix

## Aujourd'hui : seulement des voix synthétiques

Décision de Zakaria du 30 décembre 2026 : **aucun clonage de personne**, même volontaire. Le moteur refuse toute autorisation de type « personne ».

Un extrait est accepté s'il est fabriqué par un moteur à description (VoxCPM2), sans enregistrement ni nom de personne. L'autorisation est écrite toute seule par `mission/reference_synthetique.py` :

```json
{"type":"synthetique","accord":"synthetique-banc-2026-12-30","usages":["banc"],"date":"2026-12-30","empreinte_sha256":"…",
 "origine":{"moteur":"voxcpm2","revision":"…","modele":"…","description":"A warm North African woman…","graine":11,"texte":"…","sha256":"…"}}
```

- `accord` renvoie à une ligne de `contrat.json`. Le seul accord écrit couvre le **banc d'essai**, avec Habibi ALG. Changer `usages` à la main n'y change rien.
- Les deux empreintes lient l'autorisation à un fichier son précis. Un extrait modifié est refusé.
- Ces contrôles vérifient que les pièces existent et concordent. **Ils ne valent pas avis juridique.**

Jamais acceptable : une voix de podcast, de TikTok, de démonstration, ou celle d'un autre fournisseur.

## Si la décision change un jour

Il faudra une nouvelle décision, une modification du contrat, et pour chaque personne majeure un accord écrit gardé **hors du dépôt public**, par exemple :

> J'accepte que l'enregistrement de ma voix du [date] serve à créer une voix de synthèse pour l'application Wah Darija.
> Cette voix pourra dire des phrases que je n'ai jamais prononcées, dans une application publique, gratuite ou payante.
> Je peux demander l'arrêt à tout moment. Les nouvelles productions s'arrêtent alors, et les sons déjà créés sont retirés à la mise à jour suivante.
> Elle ne servira ni à me faire passer pour l'auteur de propos, ni à de la publicité, ni à un autre projet.
