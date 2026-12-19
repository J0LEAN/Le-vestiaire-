# Le vestiaire

Site de looks : chaque look est une tenue composée d'articles, classée par style et par événement, avec des « j'aime », des comptes et un bouton pour enregistrer la tenue.

## Outils

- **Next.js 16** (App Router, TypeScript) : le site.
- **Tailwind CSS 4** : la mise en forme. Palette dans `src/app/globals.css` (`cream`, `ink`, `rose`, `sand`).
- Polices : Bricolage Grotesque (titres, `font-serif`), Instrument Sans (texte) et Caveat (écriture des tickets, `font-hand`).
- Les vêtements sont des dessins SVG (`src/components/Garment.tsx`) accrochés sur un portant (`src/components/Wardrobe.tsx`). Chaque article choisit une forme (`shape`), une couleur et un motif.
- Hébergement prévu : Vercel (gratuit pour démarrer).
- **Postgres** : la base de données (comptes, « j'aime », tenues enregistrées). N'importe quel hébergeur Postgres convient, par exemple Neon, qui s'ajoute en un clic depuis Vercel.
- **Better Auth** : les comptes (inscription et connexion par e-mail et mot de passe).

## Où sont les choses

| Dossier | Contenu |
| --- | --- |
| `src/lib/types.ts` | Le modèle de données : `Look`, `Article`, `Style`, `Event`. |
| `src/lib/auth.ts` | Les comptes : réglages de Better Auth et `getCurrentUser()` (la personne connectée). |
| `src/lib/activity.ts` | Les « j'aime » et les tenues enregistrées (lecture et écriture dans la base). |
| `src/app/actions/` | Ce qui se passe quand on clique : connexion, inscription, déconnexion, j'aime, enregistrer. |
| `scripts/setup-db.mjs` | Crée les tables de la base (`npm run db:setup`). |
| `src/lib/looks.ts` | Le seul point d'accès aux données (`getLooks`, `getLookBySlug`, `getStyles`, `getEvents`). Les pages n'importent jamais `src/data` directement : le jour où on branche une base de données, seul ce fichier change. |
| `src/data/` | 50 looks d'exemple, styles et événements (provisoires). |
| `src/lib/shops.ts` | Les boutiques (ASOS, Amazon, Kiabi, Zara, H&M, La Redoute, Decathlon, Vinted) et leurs liens de recherche. |
| `src/lib/trending.ts` | Le classement des tenues tendance. |
| `src/components/` | Morceaux réutilisables : en-tête, pied de page, carte de look. |
| `src/app/` | Les pages. `page.tsx` = l'accueil. |

Pages : `/tendances` (classement de la semaine), `/looks` (liste filtrée par `?style=` et `?evenement=`), `/looks/[slug]` (page d'un look), `/connexion`, `/inscription`, `/mot-de-passe-oublie` et `/nouveau-mot-de-passe` (lien reçu par e-mail), `/mes-tenues` (les looks enregistrés).

Le cœur et le marque-page d'un look sont dans `src/components/LookActions.tsx` : il suffit d'y passer le look (`<LookActions look={look} />`). Sans compte, un clic envoie vers la connexion puis ramène sur la page.

## Articles et prix à jour

Chaque nuit (3 h UTC, `vercel.json`), Vercel appelle `/api/verifier-articles` : chaque article du catalogue est vérifié chez la boutique (`src/lib/verify-product.ts`). Résultats dans la table `product_check`, appliqués aux looks par `src/lib/catalogue-live.ts` :

- prix lu sur la boutique → il remplace le prix du catalogue, avec « prix vu le … » ;
- article épuisé ou supprimé **deux nuits de suite** → remplacé par la pièce la plus ressemblante (même type, même couleur) ;
- pièce principale disparue sans remplaçant (ou look en photo portée) → le look disparaît des listes, sa page reste ouverte.

Les boutiques qui bloquent les robots (ASOS, Zalando, COS, Mango, SHEIN, & Other Stories, Galeries Lafayette) gardent leurs prix du catalogue. Les boutiques Shopify (Balzac, Rouje, Musier…), Jonak et Bensimon sont vérifiées.

## Lancer le site sur un ordinateur

```bash
npm install
cp .env.example .env.local   # puis remplir les 3 valeurs
npm run db:setup             # crée les tables (une fois, et après chaque mise à jour des comptes)
npm run dev
```

Sans `DATABASE_URL`, le site s'affiche quand même, avec les compteurs d'exemple, mais sans comptes.

## Mettre en ligne sur Vercel

1. Dans le projet Vercel, onglet *Storage*, ajouter une base Postgres (Neon) et la relier au projet. Vercel remplit `DATABASE_URL` tout seul.
2. Redéployer. Les tables sont créées toutes seules (avant chaque build, et au démarrage du site).
3. Facultatif : `BETTER_AUTH_SECRET` (sinon une clé est tirée de `DATABASE_URL`) et `BETTER_AUTH_URL` (l'adresse du site).
4. Mot de passe oublié : créer un compte gratuit sur resend.com, une clé API, et la mettre dans `RESEND_API_KEY`. Pour envoyer à tout le monde, vérifier le nom de domaine du site chez Resend puis mettre `EMAIL_FROM` (ex. `Le vestiaire <bonjour@levestiaire.fr>`).

Puis ouvrir http://localhost:3000.
