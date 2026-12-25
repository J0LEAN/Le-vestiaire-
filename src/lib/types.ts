// Modèle de données du site Petit cintre.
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
  | "zalando"
  | "mango"
  | "cos"
  | "shein"
  | "rouje"
  | "balzac"
  | "musier"
  | "despetitshauts"
  | "polene"
  | "soeur"
  | "leonharper"
  | "petitemendigote"
  | "louisemisha"
  | "jonak"
  | "stories"
  | "galerieslafayette"
  | "armorlux"
  | "patine"
  | "bensimon"
  | "motelrocks"
  | "pimkie"
  | "sixthjune"
  | "killstar"
  | "hellbunny"
  | "amazon"
  | "kiabi"
  | "zara"
  | "hm"
  | "laredoute"
  | "decathlon"
  | "vinted";

// Familles de couleurs et de matières utilisées par les filtres.
export type ColorFamily =
  | "noir"
  | "blanc"
  | "beige"
  | "marron"
  | "gris"
  | "bleu"
  | "vert"
  | "rose"
  | "rouge"
  | "violet"
  | "jaune"
  | "dore";

export type Material =
  | "coton"
  | "jean"
  | "maille"
  | "laine"
  | "satin"
  | "dentelle-tulle"
  | "fluide"
  | "cuir"
  | "similicuir"
  | "paille"
  | "synthetique"
  | "autre";

// Un vrai article vendu en ligne (voir src/data/products.ts).
export type Product = {
  id: string;
  name: string;
  shop: ShopId;
  url: string; // page produit exacte, SANS paramètre d'affiliation (ajouté par src/lib/affiliate.ts)
  imageUrl: string; // photo fournie par la boutique
  price: number; // en euros, relevé à la date du catalogue
  shape: Shape; // dessin de secours si la photo ne charge pas
  color: string; // couleur du dessin
  colorFamily: ColorFamily;
  material: Material;
  composition: string; // texte de la fiche produit, ex. "100% coton"
  pattern?: Pattern;
  accent?: string;
};

export type Article = {
  id: string;
  productId?: string; // identifiant dans le catalogue (src/data/products.ts), si l'article en vient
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
  colorFamily?: ColorFamily;
  material?: Material;
  composition?: string;
  // Looks en une seule photo : position du vêtement sur la photo (0 à 1,
  // depuis le coin en haut à gauche) et « similaire » quand la pièce vendue
  // n'est pas exactement celle portée sur la photo.
  spot?: [number, number];
  similar?: boolean;
  // Vérification de la nuit (src/lib/catalogue-live.ts) :
  checkedAt?: string; // date ISO du dernier passage où l'article était en vente à ce prix
  replaces?: string; // nom de l'article d'origine, quand il n'est plus vendu et que celui-ci le remplace
  unavailable?: boolean; // plus vendu, et rien d'assez proche pour le remplacer
  proposed?: boolean; // proposé par Petit cintre pour compléter la tenue : PAS sur la photo
};

export type Look = {
  id: string;
  slug: string; // URL de la page du look : /looks/<slug>
  title: string;
  description: string;
  style: Style["slug"]; // un seul style par look
  events: Event["slug"][];
  articles: Article[];
  // Pièces proposées par Petit cintre pour compléter la tenue (src/lib/completer.ts).
  completions?: Article[];
  // Photo de la tenue portée. Quand elle existe, le look s'affiche avec
  // cette seule photo et on touche les vêtements pour voir les articles.
  photo?: { url: string; credit: string };
  // « Pourquoi ça marche » : une phrase qui explique la tenue (src/data/why.ts).
  why: string;
  likes: number; // compteur d'exemple, affiché seulement sans base de données
  buzz: number; // popularité de départ (0-100) pour classer les tendances avant les premiers "j'aime"
  createdAt: string; // date ISO
  // Sa pièce principale n'est plus vendue : le look n'apparaît plus dans les
  // listes (sa page reste ouverte pour celles qui l'ont enregistré).
  withdrawn?: boolean;
};
