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
  // SHEIN : la photo est déjà fournie en 900 px de large.
  return url;
}
