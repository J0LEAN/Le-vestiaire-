// Modèle de données du site Le vestiaire.
// Toutes les pages passent par ces types : si on branche une base de données
// plus tard, seules les fonctions de src/lib/looks.ts changent.

export type Style = {
  slug: string; // identifiant dans l'URL, ex. "chic"
  name: string; // nom affiché, ex. "Chic"
};

export type Event = {
  slug: string; // ex. "mariage"
  name: string; // ex. "Mariage"
};

export type ArticleCategory =
  | "haut"
  | "bas"
  | "robe"
  | "veste"
  | "chaussures"
  | "sac"
  | "accessoire";

export type Article = {
  id: string;
  name: string;
  brand?: string;
  category: ArticleCategory;
  price?: number; // en euros
  imageUrl?: string; // photo de l'article (vide = couleur de remplacement)
  shopUrl?: string; // lien vers la boutique
  color: string; // couleur de remplacement tant qu'il n'y a pas de photo
};

export type Look = {
  id: string;
  slug: string; // URL de la page du look : /looks/<slug>
  title: string;
  description: string;
  styles: Style["slug"][];
  events: Event["slug"][];
  articles: Article[];
  coverImageUrl?: string;
  likes: number; // compteur affiché ; deviendra une vraie table de "j'aime"
  createdAt: string; // date ISO
};
