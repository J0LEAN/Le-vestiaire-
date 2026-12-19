import { products } from "@/data/products";
import { replacementFor, toArticle } from "@/lib/alternatives";
import type { Article, Look, Product } from "@/lib/types";

// Le catalogue « en direct » : on applique aux articles et aux looks le
// résultat de la vérification de la nuit (src/app/api/verifier-articles).
// - prix vérifié → il remplace le prix relevé à la main ;
// - article épuisé ou supprimé (constaté 2 nuits de suite) → remplacé par la
//   pièce la plus ressemblante du catalogue ;
// - pièce principale disparue sans remplaçant proche (ou look en photo
//   portée, où la photo ne correspondrait plus) → le look est retiré des listes.

export type ProductCheck = {
  state: "ok" | "out_of_stock" | "gone";
  price: number | null; // prix vérifié (déjà contrôlé : même ordre de grandeur que le catalogue)
  streak: number; // nombre de vérifications d'affilée avec ce résultat
  seenAt: string | null; // dernière fois vu en vente (date ISO)
};
export type ProductChecks = Record<string, ProductCheck>;

// On attend deux nuits de suite avant de déclarer un article disparu : une
// page en panne un soir ne doit pas faire disparaître un look.
export const CONFIRMATIONS = 2;

export function isUnavailable(check: ProductCheck | undefined): boolean {
  return !!check && check.state !== "ok" && check.streak >= CONFIRMATIONS;
}

function livePrice(product: Product, check: ProductCheck | undefined): number {
  return check?.state === "ok" && check.price !== null ? check.price : product.price;
}

// Les articles encore en vente, à leur prix vérifié.
export function liveCatalogue(checks: ProductChecks): Record<string, Product> {
  const live: Record<string, Product> = {};
  for (const p of Object.values(products)) {
    const check = checks[p.id];
    if (isUnavailable(check)) continue;
    live[p.id] = { ...p, price: livePrice(p, check) };
  }
  return live;
}

// La pièce qui fait le look : la robe, sinon la plus chère des hauts, bas et vestes.
export function mainPiece(look: Look): Article | undefined {
  const dress = look.articles.find((a) => a.category === "robe");
  if (dress) return dress;
  return look.articles
    .filter((a) => a.category === "haut" || a.category === "bas" || a.category === "veste")
    .sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0];
}

function refresh(article: Article, checks: ProductChecks): Article {
  const check = article.productId ? checks[article.productId] : undefined;
  if (!check || check.state !== "ok") return article;
  return {
    ...article,
    price: check.price ?? article.price,
    checkedAt: check.seenAt ?? undefined,
  };
}

export function liveLook(look: Look, checks: ProductChecks, catalogue: Record<string, Product>): Look {
  if (!look.articles.some((a) => a.productId && checks[a.productId])) return look;
  const main = mainPiece(look);
  let withdrawn = false;
  let missing = 0;

  const articles = look.articles.map((article): Article => {
    if (!article.productId || !isUnavailable(checks[article.productId])) return refresh(article, checks);
    const isMain = article === main;
    const gone: Article = { ...article, unavailable: true, price: undefined, shopUrl: undefined };
    // Sur une photo portée, la pièce principale ne peut pas être remplacée : la photo mentirait.
    if (isMain && look.photo) {
      withdrawn = true;
      return gone;
    }
    const replacement = replacementFor(article, look, catalogue, isMain);
    if (!replacement) {
      if (isMain) withdrawn = true;
      missing++;
      return gone;
    }
    const check = checks[replacement.id];
    return {
      ...toArticle(replacement),
      id: article.id,
      spot: article.spot,
      similar: look.photo ? true : undefined,
      replaces: article.name,
      checkedAt: check?.state === "ok" ? (check.seenAt ?? undefined) : undefined,
    };
  });

  // Deux pièces manquantes sans remplaçant : la tenue n'est plus complète.
  if (missing >= 2) withdrawn = true;
  return { ...look, articles, withdrawn: withdrawn || undefined };
}
