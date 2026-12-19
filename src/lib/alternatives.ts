import { products } from "@/data/products";
import { categoryOf } from "@/lib/categories-of";
import type { Article, Look, Product } from "@/lib/types";

// « Alternatives à un autre prix » : pour chaque article d'un look, on cherche
// dans le catalogue 2 ou 3 pièces qui lui ressemblent (même type de vêtement,
// même couleur, même matière si possible), en priorité MOINS CHÈRES.

const MAX_ALTERNATIVES = 3;

export type Alternative = {
  product: Product;
  article: Article; // la même pièce, sous la forme attendue par les photos et les liens
  difference: number; // prix de l'alternative moins prix de l'article (négatif = moins cher)
};

export function toArticle(p: Product): Article {
  return {
    id: `alt-${p.id}`,
    productId: p.id,
    name: p.name,
    category: categoryOf[p.shape],
    shape: p.shape,
    color: p.color,
    accent: p.accent,
    pattern: p.pattern,
    shop: p.shop,
    price: p.price,
    imageUrl: p.imageUrl,
    shopUrl: p.url,
    colorFamily: p.colorFamily,
    material: p.material,
    composition: p.composition,
  };
}

// Plus le score est haut, plus la pièce ressemble à l'article.
export function resemblance(article: Article, p: Product): number {
  if (categoryOf[p.shape] !== article.category) return 0;
  const sameShape = p.shape === article.shape;
  const sameColor = !!article.colorFamily && p.colorFamily === article.colorFamily;
  const sameMaterial = !!article.material && p.material === article.material;
  // Il faut au moins la même couleur, et en plus le même type exact ou la même matière.
  if (!sameColor || !(sameShape || sameMaterial)) return 0;
  return (sameShape ? 4 : 0) + 3 + (sameMaterial ? 2 : 0) + (p.pattern === article.pattern ? 1 : 0);
}

// catalogue : les articles encore en vente, aux prix vérifiés (voir src/lib/catalogue-live.ts).
export function alternativesFor(article: Article, look?: Look, catalogue: Record<string, Product> = products): Alternative[] {
  if (article.price === undefined) return [];
  const price = article.price;
  const inLook = new Set(look?.articles.map((a) => a.shopUrl ?? a.id));

  const candidates = Object.values(catalogue)
    .filter((p) => p.id !== article.productId && p.url !== article.shopUrl && !inLook.has(p.url))
    .filter((p) => Math.abs(p.price - price) >= 1) // « à un autre prix »
    .map((p) => ({ p, score: resemblance(article, p) }))
    .filter((c) => c.score > 0);

  const byResemblance = (a: { p: Product; score: number }, b: { p: Product; score: number }) =>
    b.score - a.score || Math.abs(b.p.price - price) - Math.abs(a.p.price - price);

  const cheaper = candidates.filter((c) => c.p.price < price).sort(byResemblance);
  const pricier = candidates.filter((c) => c.p.price > price).sort(byResemblance);

  // D'abord les moins chères ; s'il en manque, on complète avec des pièces plus chères.
  const picked = [...cheaper.slice(0, MAX_ALTERNATIVES)];
  picked.push(...pricier.slice(0, MAX_ALTERNATIVES - picked.length));

  return picked
    .sort((a, b) => a.p.price - b.p.price)
    .map(({ p }) => ({ product: p, article: toArticle(p), difference: Math.round((p.price - price) * 100) / 100 }));
}

// Le même look en prenant, pour chaque pièce, l'alternative la moins chère (si elle existe).
export function smallBudgetTotal(look: Look, catalogue: Record<string, Product> = products): { total: number; swapped: number } {
  let total = 0;
  let swapped = 0;
  for (const article of look.articles) {
    const cheapest = alternativesFor(article, look, catalogue)[0];
    if (cheapest && cheapest.difference < 0) {
      total += cheapest.product.price;
      swapped++;
    } else {
      total += article.price ?? 0;
    }
  }
  return { total: Math.round(total * 100) / 100, swapped };
}

// Remplaçant d'une pièce qui n'est plus vendue : la plus ressemblante, au prix
// le plus proche. strict = même type exact de vêtement (pour la pièce principale).
export function replacementFor(
  article: Article,
  look: Look,
  catalogue: Record<string, Product>,
  strict = false,
): Product | undefined {
  const inLook = new Set(look.articles.map((a) => a.productId ?? a.shopUrl ?? a.id));
  const price = article.price ?? 0;
  return Object.values(catalogue)
    .filter((p) => p.id !== article.productId && !inLook.has(p.id) && !inLook.has(p.url))
    .filter((p) => !strict || p.shape === article.shape)
    .map((p) => ({ p, score: resemblance(article, p) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || Math.abs(a.p.price - price) - Math.abs(b.p.price - price))[0]?.p;
}
