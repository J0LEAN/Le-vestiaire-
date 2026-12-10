# Le vestiaire

Site de looks : chaque look est une tenue composée d'articles, classée par style et par événement, avec des « j'aime », des comptes et un bouton pour enregistrer la tenue.

## Outils

- **Next.js 16** (App Router, TypeScript) : le site.
- **Tailwind CSS 4** : la mise en forme. Palette dans `src/app/globals.css` (`cream`, `ink`, `rose`, `sand`).
- Polices : Playfair Display (titres, `font-serif`) et Inter (texte).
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
| `src/data/` | Looks, styles et événements d'exemple (provisoires). |
| `src/components/` | Morceaux réutilisables : en-tête, pied de page, carte de look. |
| `src/app/` | Les pages. `page.tsx` = l'accueil. |

Pages des comptes : `/connexion`, `/inscription`, `/mes-tenues` (les looks enregistrés).

Pages prévues, pas encore créées : `/looks` (liste filtrée par `?style=` et `?evenement=`), `/looks/[slug]` (page d'un look).

Le cœur et le marque-page d'un look sont dans `src/components/LookActions.tsx` : il suffit d'y passer le look (`<LookActions look={look} />`). Sans compte, un clic envoie vers la connexion puis ramène sur la page.

## Lancer le site sur un ordinateur

```bash
npm install
cp .env.example .env.local   # puis remplir les 3 valeurs
npm run db:setup             # crée les tables (une fois, et après chaque mise à jour des comptes)
npm run dev
```

Sans `DATABASE_URL`, le site s'affiche quand même, avec les compteurs d'exemple, mais sans comptes.

## Mettre en ligne sur Vercel

1. Dans le projet Vercel, onglet *Storage*, ajouter une base Postgres (Neon). Vercel remplit `DATABASE_URL` tout seul.
2. Dans *Settings > Environment Variables*, ajouter `BETTER_AUTH_SECRET` (une longue suite au hasard) et `BETTER_AUTH_URL` (l'adresse du site).
3. Lancer une fois `npm run db:setup` avec cette `DATABASE_URL` pour créer les tables.

Puis ouvrir http://localhost:3000.
