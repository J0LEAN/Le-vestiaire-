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

// Forme du dessin de l'article (vêtement sur cintre, chaussure sur l'étagère…).
export type Shape =
  // sur un cintre
  | "tshirt"
  | "chemise"
  | "pull"
  | "sweat"
  | "debardeur"
  | "blazer"
  | "manteau"
  | "blouson"
  | "robe"
  | "robe-longue"
  | "jupe"
  | "pantalon"
  | "short"
  | "combinaison"
  | "echarpe"
  // accroché par la anse
  | "sac"
  | "tote"
  // sur l'étagère
  | "baskets"
  | "bottines"
  | "escarpins"
  | "sandales"
  | "mocassins"
  | "pochette"
  | "chapeau"
  | "casquette"
  | "lunettes"
  | "collier"
  | "ceinture";

export type Pattern = "uni" | "rayures" | "pois" | "fleurs" | "carreaux" | "denim" | "cotele" | "leopard";

export type ShopId =
  | "asos"
  | "amazon"
  | "kiabi"
  | "zara"
  | "hm"
  | "laredoute"
  | "decathlon"
  | "vinted";

export type Article = {
  id: string;
  name: string;
  category: ArticleCategory;
  shape: Shape;
  color: string; // couleur principale du dessin
  accent?: string; // deuxième couleur (motif, semelle, boutons…)
  pattern?: Pattern;
  shop: ShopId; // boutique où le trouver
  price?: number; // en euros, prix indicatif
  imageUrl?: string; // photo de l'article (sinon, le dessin)
  shopUrl?: string; // lien exact vers l'article (sinon, une recherche dans la boutique)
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
  likes: number; // compteur d'exemple, affiché seulement sans base de données
  buzz: number; // popularité de départ (0-100) pour classer les tendances avant les premiers "j'aime"
  createdAt: string; // date ISO
};
