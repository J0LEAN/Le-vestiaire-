# Le vestiaire

Site de looks : chaque look est une tenue composée d'articles, classée par style et par événement, avec des « j'aime », des comptes et un bouton pour enregistrer la tenue.

## Outils

- **Next.js 16** (App Router, TypeScript) : le site.
- **Tailwind CSS 4** : la mise en forme. Palette dans `src/app/globals.css` (`cream`, `ink`, `rose`, `sand`).
- Polices : Playfair Display (titres, `font-serif`) et Inter (texte).
- Hébergement prévu : Vercel (gratuit pour démarrer).

## Où sont les choses

| Dossier | Contenu |
| --- | --- |
| `src/lib/types.ts` | Le modèle de données : `Look`, `Article`, `Style`, `Event`. |
| `src/lib/looks.ts` | Le seul point d'accès aux données (`getLooks`, `getLookBySlug`, `getStyles`, `getEvents`). Les pages n'importent jamais `src/data` directement : le jour où on branche une base de données, seul ce fichier change. |
| `src/data/` | Looks, styles et événements d'exemple (provisoires). |
| `src/components/` | Morceaux réutilisables : en-tête, pied de page, carte de look. |
| `src/app/` | Les pages. `page.tsx` = l'accueil. |

Pages prévues, pas encore créées : `/looks` (liste filtrée par `?style=` et `?evenement=`), `/looks/[slug]` (page d'un look), `/connexion`.

## Lancer le site sur un ordinateur

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000.
