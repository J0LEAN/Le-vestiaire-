import { affiliateUrl } from "@/lib/affiliate";
import type { Article, ShopId } from "@/lib/types";

// Les boutiques. Tant qu'on n'a pas le lien exact d'un article, on renvoie
// vers une recherche de son nom dans la boutique.
// HYPOTHÈSE : formats de recherche relevés de mémoire, à vérifier sur chaque site.
export const shops: Record<ShopId, { name: string; color: string; search: (q: string) => string }> = {
  asos: { name: "ASOS", color: "#2d2d2d", search: (q) => `https://www.asos.com/fr/search/?q=${q}` },
  zalando: { name: "Zalando", color: "#ff6900", search: (q) => `https://www.zalando.fr/catalogue/?q=${q}` },
  mango: { name: "Mango", color: "#1a1a1a", search: (q) => `https://shop.mango.com/fr/fr/search?q=${q}` },
  cos: { name: "COS", color: "#000000", search: (q) => `https://www.cos.com/fr-fr/search?q=${q}` },
  shein: { name: "SHEIN", color: "#222222", search: (q) => `https://fr.shein.com/pdsearch/${q}/` },
  rouje: { name: "Rouje", color: "#b3202a", search: (q) => `https://www.rouje.com/search?q=${q}` },
  balzac: { name: "Balzac Paris", color: "#6e1f2a", search: (q) => `https://www.balzac-paris.fr/search?q=${q}` },
  musier: { name: "Musier Paris", color: "#3a2a20", search: (q) => `https://www.musier-paris.com/search?q=${q}` },
  despetitshauts: { name: "Des Petits Hauts", color: "#2747a8", search: (q) => `https://www.despetitshauts.com/search?q=${q}` },
  polene: { name: "Polène", color: "#6b4230", search: (q) => `https://www.polene-paris.com/search?q=${q}` },
  soeur: { name: "Sœur", color: "#7d8452", search: (q) => `https://www.soeur.fr/search?q=${q}` },
  leonharper: { name: "Leon & Harper", color: "#1d1d1d", search: (q) => `https://www.leonandharper.com/search?q=${q}` },
  petitemendigote: { name: "Petite Mendigote", color: "#4b2440", search: (q) => `https://www.petitemendigote.fr/search?q=${q}` },
  louisemisha: { name: "Louise Misha", color: "#1c2340", search: (q) => `https://www.louisemisha.com/search?q=${q}` },
  jonak: { name: "Jonak", color: "#141414", search: (q) => `https://www.jonak.fr/recherche?q=${q}` },
  stories: { name: "& Other Stories", color: "#1a1a1a", search: (q) => `https://www.stories.com/fr-fr/search/?q=${q}` },
  galerieslafayette: { name: "Galeries Lafayette", color: "#000000", search: (q) => `https://www.galerieslafayette.com/s/${q}` },
  armorlux: { name: "Armor-Lux", color: "#1c2a4a", search: (q) => `https://www.armorlux.com/search?q=${q}` },
  patine: { name: "Patine", color: "#4f6f9a", search: (q) => `https://www.patine.fr/search?q=${q}` },
  bensimon: { name: "Bensimon", color: "#1f2a4a", search: (q) => `https://www.bensimon.com/recherche?q=${q}` },
  motelrocks: { name: "Motel Rocks", color: "#1a1a1a", search: (q) => `https://eu.motelrocks.com/search?q=${q}` },
  pimkie: { name: "Pimkie", color: "#e5007d", search: (q) => `https://www.pimkie.fr/search?q=${q}` },
  sixthjune: { name: "Sixth June", color: "#111111", search: (q) => `https://www.sixthjune.com/search?q=${q}` },
  killstar: { name: "Killstar", color: "#141014", search: (q) => `https://eu.killstar.com/search?q=${q}` },
  hellbunny: { name: "Hell Bunny", color: "#b3202a", search: (q) => `https://www.hellbunny.com/search?q=${q}` },
  amazon: { name: "Amazon", color: "#f08804", search: (q) => `https://www.amazon.fr/s?k=${q}` },
  kiabi: { name: "Kiabi", color: "#00a0df", search: (q) => `https://www.kiabi.com/search?q=${q}` },
  zara: { name: "Zara", color: "#111111", search: (q) => `https://www.zara.com/fr/fr/search?searchTerm=${q}` },
  hm: { name: "H&M", color: "#e50010", search: (q) => `https://www2.hm.com/fr_fr/search-results.html?q=${q}` },
  laredoute: {
    name: "La Redoute",
    color: "#d6003c",
    search: (q) => `https://www.laredoute.fr/psrch/psrch.aspx?kwrd=${q}`,
  },
  decathlon: { name: "Decathlon", color: "#3643ba", search: (q) => `https://www.decathlon.fr/search?Ntt=${q}` },
  vinted: { name: "Vinted", color: "#09b1ba", search: (q) => `https://www.vinted.fr/catalog?search_text=${q}` },
};

export const shopList = Object.values(shops).map((shop) => shop.name);

// Lien « Voir sur la boutique » : page produit exacte (affiliée si réglé
// dans src/lib/affiliate.ts), sinon une recherche dans la boutique.
export function articleUrl(article: Article): string {
  const url = article.shopUrl ?? shops[article.shop].search(encodeURIComponent(article.name));
  return affiliateUrl(article.shop, url);
}

// Photo de la boutique à une taille raisonnable (les photos ASOS acceptent un paramètre de largeur).
export function productImage(url: string, width = 600): string {
  if (url.includes("images.asos-media.com")) return `${url}?$n_${width >= 480 ? 640 : 320}w$&wid=${width}&fit=constrain`;
  if (url.includes("img01.ztat.net") || url.includes("media.cos.com")) return `${url}?imwidth=${width}`;
  if (url.includes("media.mango.com")) return `${url}?wid=${width}`;
  if (url.includes("media.stories.com")) return `${url}?imwidth=${width}`;
  // Boutiques Shopify (Rouje, Balzac, Musier, Polène…) : paramètre width.
  if (url.includes("cdn.shopify.com")) return `${url}${url.includes("?") ? "&" : "?"}width=${width}`;
  // SHEIN : la photo est déjà fournie en 900 px de large.
  return url;
}
