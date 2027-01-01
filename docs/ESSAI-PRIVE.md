# Essai privé sur PC, iPhone et iPad

La vraie application avec des comptes inventés, sur le PC de Zakaria. Aucun lien avec Supabase ni avec les vrais comptes.

## Lancer

Il faut Node.js 22 et Tailscale déjà connecté sur le PC et les appareils, avec le même compte.

```bash
git clone -b claude/version-essai https://github.com/zaklyon/wah-darija.git wah-essai
cd wah-essai
npm ci --ignore-scripts
npm run essai:verifier
npm run essai
```

`essai:verifier` ne fait que lire. `essai` affiche l'adresse `https://…ts.net:8444/` à ouvrir sur l'iPhone et l'iPad. Ctrl+C referme l'accès.

Les e-mails finissent par `@essai.test`, les autres sont refusés. N'utiliser aucun vrai mot de passe. Pour tout effacer : arrêter, puis supprimer le dossier `.essai/`.

## Ce que l'outil change dans Tailscale

Une seule chose, le temps de l'essai : une entrée Serve au premier plan, sur un port libre parmi 8444, 8445, 8446 et 9444. Il n'y a ni `--bg`, ni Funnel, ni règle d'accès, ni port ouvert sur le routeur ou le pare-feu. À la fermeture, l'outil compare la configuration Serve à celle du départ et le dit si elle diffère.

Il s'arrête sans rien activer si les certificats HTTPS du réseau Tailscale sont désactivés ou si Tailscale demande un consentement.

Si les règles existantes n'autorisent pas le port choisi entre les appareils, l'iPhone ne joindra pas l'adresse. L'outil ne modifie pas ces règles : c'est à Zakaria de décider.

Le premier certificat inscrit le nom `machine.reseau.ts.net` dans les registres publics de certificats. Le nom devient visible, pas l'accès.

## Protections

| Risque | Protection |
|---|---|
| Accès depuis le Wi-Fi ou Internet | Écoute sur `127.0.0.1` seulement |
| Autre membre du réseau Tailscale, appareil étiqueté | Seul le compte propriétaire, annoncé par Serve, est admis |
| Funnel | Port que Funnel ne sait pas servir, et refus de toute demande marquée Funnel |
| Identité déclarée par le navigateur | Session gardée côté serveur, 30 jours, révocable ; seule son empreinte est stockée |
| SQL venu du navigateur | Liste fermée de 14 opérations, champs et types vérifiés |
| Mots de passe | scrypt avec sel, jamais en clair, jamais journalisés |
| Essais répétés | Freins par adresse et pour tout le serveur, 20 comptes au plus |
| Demandes cassées ou trop grosses | Refus 400, 405, 413 ou 415, sans détail interne |
| Page piégée | Vérification du nom d'hôte et de l'origine, politique de contenu limitée au site |

Un programme malveillant déjà présent sur le PC pourrait imiter les en-têtes de Tailscale. Il lui faudrait encore le mot de passe d'un compte inventé.

`tests/serveur.mjs` et `tests/faux-supabase.js` restent un double de test qui fait confiance au navigateur. Ils ne servent qu'aux tests automatiques, sur `127.0.0.1`.

## Ce qui est prouvé

`tests/serveur-essai.test.mjs` attaque le serveur par HTTP. `tests/essai-prive.test.mjs` vérifie les commandes envoyées à Tailscale. `tests/essai-navigateur.mjs` joue tout le chemin dans Chromium : HTTPS, micro après accord, mode avion, synchronisation, deux comptes.

Le relais Tailscale y est simulé d'après son code source. Le vrai Tailscale, le vrai iPhone et le vrai iPad restent à essayer.
