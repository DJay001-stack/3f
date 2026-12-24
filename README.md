# 3f

Je te fournis le logo également. Le favicon doit etre aussi au bon format

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0ef8ca72-c672-4841-baee-78694bf9f1a6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Hébergement sur Vercel

Le site conserve TanStack Start (pages rendues côté serveur et fonctions serveur), son animation et Lovable Cloud. `vercel.json` prépare une compilation Vercel ; `vite.config.ts` sélectionne le preset Nitro `vercel` quand `VERCEL=1`. Les aperçus et publications Lovable gardent leur configuration habituelle. Ne pas choisir le preset Vite statique, définir un dossier `dist`, ni ajouter une redirection générale vers `index.html`.

### Procédure

1. Connecter le dépôt Git du projet à Vercel et importer le projet depuis ce dépôt.
2. Choisir **Other** comme framework et **Node.js 22.x** dans les réglages Vercel. Garder les commandes de `vercel.json` et laisser le dossier de sortie sans remplacement : Nitro produit `.vercel/output`.
3. Ajouter les variables ci-dessous dans les environnements Production et Preview, avant la compilation.
4. Fournir une origine publique HTTPS qui sert les images actuelles. Une publication du même site sur Lovable peut servir d’origine, à condition que les images soient accessibles sans connexion. Un lien d’aperçu privé ou temporaire ne convient pas. Vérifier chaque accès sans session ; la compilation refuse les redirections, pages de connexion ou images incomplètes.
5. Déployer puis ajouter l’URL Vercel définitive aux URL autorisées de connexion dans les réglages d’authentification de Lovable Cloud. Le code ne fixe pas cette URL à l’avance.
6. Vérifier l’accueil, le catalogue, l’animation, `/admin`, les liens profonds après actualisation et les fonctions serveur avant d’ouvrir le site aux clients.

### Variables Vercel

| Variable | Valeur et usage |
| --- | --- |
| `VITE_SUPABASE_URL` | Reprendre la valeur publique du fichier `.env` du projet ; intégrée au navigateur pendant la compilation. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Reprendre la clé **publique** du fichier `.env`. |
| `SUPABASE_URL` | La même URL Lovable Cloud, utilisée côté serveur. |
| `SUPABASE_PUBLISHABLE_KEY` | La même clé publique, utilisée côté serveur. |
| `LOVABLE_ASSET_ORIGIN` | Origine HTTPS publique servant les chemins `/__l5e/assets-v1/…`, sans chemin final ni paramètres. |
| `LOVABLE_API_KEY` | Clé privée nécessaire aux notifications email existantes, uniquement côté serveur, si configurée pour cet usage externe. Ne jamais ajouter le préfixe `VITE_`. |

La compilation `build:vercel` télécharge les images existantes dans le dossier public à leurs chemins d’origine, puis Nitro les inclut dans la sortie Vercel. Les pointeurs, les contenus enregistrés et le dépôt restent inchangés ; aucun cookie ni jeton d’aperçu n’est transmis. Une image ajoutée ultérieurement aux pointeurs nécessite un nouveau déploiement. Une image référencée seulement dans le CMS doit également être servie par Vercel à son chemin ou posséder une URL publique absolue.

### Limite importante : opérations privées

**La configuration de déploiement ne suffit pas à rendre toutes les opérations privées utilisables sur Vercel.** Les fonctions actuelles d’enregistrement des messages, de commande et de sauvegarde de l’administration utilisent un client serveur privilégié. Sa clé Lovable Cloud n’est pas disponible à l’export et ne doit pas être recherchée ou remplacée par la clé publique. Le catalogue public et les lectures administrateur autorisées utilisent la clé publique et les permissions de l’utilisateur.

Avant une ouverture commerciale, il faut conserver ces opérations sur un service serveur sécurisé compatible, ou migrer ces opérations et leurs données vers un service dont les accès serveur sont disponibles. Cette préparation ne migre pas les données, ne modifie pas les permissions et ne contourne pas la sécurité. Les notifications email nécessitent aussi une clé et une vérification de livraison depuis Vercel.

### Contrôles

- `bun run test --maxWorkers=2` : tests du projet et validation de la préparation Vercel.
- Avec les variables présentes, `node scripts/prepare-vercel.mjs --check` : contrôle de configuration et des pointeurs, sans téléchargement.
- `VERCEL=1 bun run build:vercel` : préparation des images et compilation complète pour Vercel.
- Après déploiement : vérifier que les images répondent avec le bon type, que les liens profonds s’ouvrent et que les opérations privées et emails aboutissent réellement. Aucun déploiement dans un compte Vercel n’est effectué automatiquement par ces fichiers.
