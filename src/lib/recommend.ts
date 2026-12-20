import { toArticle } from "@/lib/alternatives";
import { categoryOf } from "@/lib/categories-of";
import { lookColors, lookTotal } from "@/lib/filters";
import type { Article, ArticleCategory, ColorFamily, Look, Material, Product, ShopId } from "@/lib/types";

// Recommandations « Pour toi » : des looks et des pièces choisis d'après ce
// que la personne aime (cœur), enregistre (marque-page) et son style trouvé
// avec le questionnaire. Aucune lecture de la base ici : les pages passent
// les goûts (src/lib/pour-toi.ts), ce qui garde ce calcul facile à tester.
//
// Le principe : chaque look aimé ou enregistré est un « modèle ». Un look est
// recommandé s'il ressemble à ces modèles (même style, mêmes occasions,
// mêmes couleurs, mêmes matières, mêmes boutiques, prix proche, pièces en
// commun), et si d'autres membres qui aiment les mêmes looks l'aiment aussi.

export type Taste = {
  liked: string[]; // ids des looks aimés, le plus récent d'abord
  saved: string[]; // ids des looks enregistrés, le plus récent d'abord
  style?: string; // style du questionnaire « Trouve ton style »
  colors?: ColorFamily[]; // couleurs choisies au questionnaire
  // Looks aimés ou enregistrés par les membres qui aiment les mêmes looks :
  // id du look -> nombre de ces membres.
  alsoLiked?: Record<string, number>;
};

export type LookReason =
  | { kind: "comme"; look: Look; how: "aime" | "enregistre" }
  | { kind: "membres"; count: number }
  | { kind: "style"; style: string }
  | { kind: "couleurs"; colors: ColorFamily[] }
  | { kind: "tendance" };

export type LookRecommendation = { look: Look; reason: LookReason; score: number };

export type ProductReason =
  | { kind: "ressemble"; article: Article; look: Look }
  | { kind: "gouts"; colors: ColorFamily[]; material?: Material };

export type ProductRecommendation = { product: Product; article: Article; reason: ProductReason; score: number };

// Ce que la personne aime, résumé : la part de chaque style, couleur…
// dans ses looks modèles (de 0 à 1).
export type TasteProfile = {
  seeds: { look: Look; weight: number; how: "aime" | "enregistre" }[];
  styles: Map<string, number>;
  events: Map<string, number>;
  colors: Map<ColorFamily, number>;
  materials: Map<Material, number>;
  shops: Map<ShopId, number>;
  categories: Map<ArticleCategory, number>;
  price?: number; // prix habituel d'un look (moyenne géométrique)
  piecePrice: Map<ArticleCategory, number>; // prix habituel d'une pièce, par type
  productIds: Set<string>;
};

const SAVE_WEIGHT = 1.5; // enregistrer une tenue compte un peu plus qu'un cœur
const LIKE_WEIGHT = 1;
const QUIZ_WEIGHT = 1.5; // le style du questionnaire vaut un look et demi

export function hasTaste(taste: Taste): boolean {
  return taste.liked.length > 0 || taste.saved.length > 0 || Boolean(taste.style);
}

function materialsOf(look: Look): Material[] {
  return [...new Set(look.articles.map((a) => a.material).filter((m): m is Material => Boolean(m)))];
}

function shopsOf(look: Look): ShopId[] {
  return [...new Set(look.articles.map((a) => a.shop))];
}

function add<K>(map: Map<K, number>, key: K, value: number) {
  map.set(key, (map.get(key) ?? 0) + value);
}

function normalize<K>(map: Map<K, number>): Map<K, number> {
  const total = [...map.values()].reduce((s, v) => s + v, 0);
  if (total > 0) for (const [k, v] of map) map.set(k, v / total);
  return map;
}

export function tasteProfile(taste: Taste, allLooks: Look[]): TasteProfile {
  const byId = new Map(allLooks.map((l) => [l.id, l]));
  const weights = new Map<string, { weight: number; how: "aime" | "enregistre"; rank: number }>();
  // Les plus récents comptent un peu plus (les goûts changent).
  const recency = (i: number) => 1 / (1 + i * 0.04);
  taste.saved.forEach((id, i) => {
    weights.set(id, { weight: SAVE_WEIGHT * recency(i), how: "enregistre", rank: i });
  });
  taste.liked.forEach((id, i) => {
    const prev = weights.get(id);
    const w = LIKE_WEIGHT * recency(i);
    if (prev) prev.weight += w;
    else weights.set(id, { weight: w, how: "aime", rank: i });
  });

  const seeds = [...weights.entries()]
    .map(([id, v]) => ({ look: byId.get(id), weight: v.weight, how: v.how }))
    .filter((s): s is { look: Look; weight: number; how: "aime" | "enregistre" } => s.look !== undefined);

  const styles = new Map<string, number>();
  const events = new Map<string, number>();
  const colors = new Map<ColorFamily, number>();
  const materials = new Map<Material, number>();
  const shops = new Map<ShopId, number>();
  const categories = new Map<ArticleCategory, number>();
  const priceSums = new Map<ArticleCategory, { log: number; w: number }>();
  const productIds = new Set<string>();
  let logPrice = 0;
  let priceWeight = 0;

  for (const { look, weight } of seeds) {
    add(styles, look.style, weight);
    for (const e of look.events) add(events, e, weight / look.events.length);
    const lc = lookColors(look);
    for (const c of lc) add(colors, c, weight / lc.length);
    const lm = materialsOf(look);
    for (const m of lm) add(materials, m, weight / lm.length);
    const ls = shopsOf(look);
    for (const s of ls) add(shops, s, weight / ls.length);
    for (const a of look.articles) {
      add(categories, a.category, weight / look.articles.length);
      if (a.productId) productIds.add(a.productId);
      if (a.price) {
        const p = priceSums.get(a.category) ?? { log: 0, w: 0 };
        p.log += Math.log(a.price) * weight;
        p.w += weight;
        priceSums.set(a.category, p);
      }
    }
    const total = lookTotal(look);
    if (total > 0) {
      logPrice += Math.log(total) * weight;
      priceWeight += weight;
    }
  }

  if (taste.style) add(styles, taste.style, QUIZ_WEIGHT);
  for (const c of taste.colors ?? []) add(colors, c, QUIZ_WEIGHT / (taste.colors?.length ?? 1));

  return {
    seeds,
    styles: normalize(styles),
    events: normalize(events),
    colors: normalize(colors),
    materials: normalize(materials),
    shops: normalize(shops),
    categories: normalize(categories),
    price: priceWeight > 0 ? Math.exp(logPrice / priceWeight) : undefined,
    piecePrice: new Map([...priceSums].map(([k, v]) => [k, Math.exp(v.log / v.w)])),
    productIds,
  };
}

function jaccard<T>(a: T[], b: T[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const sb = new Set(b);
  const inter = a.filter((x) => sb.has(x)).length;
  return inter / (a.length + b.length - inter);
}

// 1 quand les prix sont égaux, 0 quand l'un est 3 fois l'autre (ou plus).
function priceCloseness(a: number, b: number): number {
  if (a <= 0 || b <= 0) return 0;
  return Math.max(0, 1 - Math.abs(Math.log(a / b)) / Math.log(3));
}

// Ressemblance entre deux looks, de 0 à environ 1.
export function lookSimilarity(a: Look, b: Look): number {
  const shared = a.articles.filter((x) => x.productId && b.articles.some((y) => y.productId === x.productId)).length;
  const score =
    2 * Number(a.style === b.style) +
    1 * jaccard(a.events, b.events) +
    1.5 * jaccard(lookColors(a), lookColors(b)) +
    1 * jaccard(materialsOf(a), materialsOf(b)) +
    0.5 * jaccard(shopsOf(a), shopsOf(b)) +
    1 * priceCloseness(lookTotal(a), lookTotal(b)) +
    1.5 * Math.min(shared, 2) / 2;
  return score / 8.5;
}

// Ressemblance d'un look avec l'ensemble des goûts (de 0 à environ 1).
function profileFit(look: Look, profile: TasteProfile) {
  const style = profile.styles.get(look.style) ?? 0;
  const event = Math.max(0, ...look.events.map((e) => profile.events.get(e) ?? 0));
  const lc = lookColors(look);
  const colors = lc.length ? lc.reduce((s, c) => s + (profile.colors.get(c) ?? 0), 0) / Math.sqrt(lc.length) : 0;
  const lm = materialsOf(look);
  const materials = lm.length ? lm.reduce((s, m) => s + (profile.materials.get(m) ?? 0), 0) / Math.sqrt(lm.length) : 0;
  const shops = shopsOf(look).reduce((s, x) => s + (profile.shops.get(x) ?? 0), 0);
  const price = profile.price ? priceCloseness(lookTotal(look), profile.price) : 0;
  const sharedPieces = look.articles.filter((a) => a.productId && profile.productIds.has(a.productId)).length;
  return {
    style,
    colors,
    total:
      2.5 * style +
      1 * Math.min(1, event * 1.5) +
      1.5 * Math.min(1, colors * 1.5) +
      0.8 * Math.min(1, materials * 1.5) +
      0.5 * Math.min(1, shops * 1.5) +
      0.8 * price +
      0.6 * Math.min(sharedPieces, 2) / 2,
  };
}

// Les couleurs préférées (celles qui pèsent vraiment dans les goûts).
export function favouriteColors(profile: TasteProfile, max = 3): ColorFamily[] {
  return [...profile.colors]
    .filter(([, v]) => v >= 0.12)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([c]) => c);
}

export function favouriteStyles(profile: TasteProfile, max = 2): string[] {
  return [...profile.styles]
    .filter(([, v]) => v >= 0.2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([s]) => s);
}

export function recommendLooks(taste: Taste, allLooks: Look[], count = 12): LookRecommendation[] {
  const available = allLooks.filter((l) => !l.withdrawn);
  const known = new Set([...taste.liked, ...taste.saved]);

  // Personne de nouveau : les tendances, en attendant ses premiers cœurs.
  if (!hasTaste(taste)) {
    return [...available]
      .sort((a, b) => b.buzz - a.buzz)
      .slice(0, count)
      .map((look) => ({ look, reason: { kind: "tendance" }, score: 0 }));
  }

  const profile = tasteProfile(taste, allLooks);
  const maxAlso = Math.max(1, ...Object.values(taste.alsoLiked ?? {}));
  const totalSeedWeight = profile.seeds.reduce((s, x) => s + x.weight, 0);

  const scored = available
    .filter((look) => !known.has(look.id))
    .map((look) => {
      const fit = profileFit(look, profile);
      // Le look modèle le plus ressemblant (pour dire « comme … »).
      let best: { look: Look; how: "aime" | "enregistre"; sim: number } | undefined;
      let knn = 0;
      for (const seed of profile.seeds) {
        const sim = lookSimilarity(look, seed.look);
        knn += sim * seed.weight;
        if (!best || sim > best.sim) best = { look: seed.look, how: seed.how, sim };
      }
      knn = totalSeedWeight > 0 ? knn / totalSeedWeight : 0;
      const members = taste.alsoLiked?.[look.id] ?? 0;
      const score =
        fit.total +
        3 * (best?.sim ?? 0) +
        2 * knn +
        2 * (members / maxAlso) +
        (look.photo ? 0.3 : 0) +
        look.buzz / 250;

      const liked = favouriteColors(profile);
      const matchingColors = lookColors(look).filter((c) => liked.includes(c));
      let reason: LookReason;
      if (best && best.sim >= 0.55) reason = { kind: "comme", look: best.look, how: best.how };
      else if (members >= 2) reason = { kind: "membres", count: members };
      else if (fit.style >= 0.3) reason = { kind: "style", style: look.style };
      else if (matchingColors.length > 0) reason = { kind: "couleurs", colors: matchingColors };
      else if (best && best.sim >= 0.35) reason = { kind: "comme", look: best.look, how: best.how };
      else reason = { kind: "style", style: look.style };
      return { look, reason, score };
    })
    .sort((a, b) => b.score - a.score);

  // De la variété : on évite d'aligner 12 fois le même style ou le même
  // « comme … » ; chaque répétition baisse un peu le score des suivants.
  const picked: LookRecommendation[] = [];
  const pool = scored.slice(0, count * 4);
  while (picked.length < count && pool.length > 0) {
    let bestIndex = 0;
    let bestScore = -Infinity;
    pool.forEach((c, i) => {
      const sameStyle = picked.filter((p) => p.look.style === c.look.style).length;
      const sameSeed =
        c.reason.kind === "comme"
          ? picked.filter((p) => p.reason.kind === "comme" && p.reason.look.id === (c.reason as { look: Look }).look.id).length
          : 0;
      const adjusted = c.score - 0.35 * Math.max(0, sameStyle - 2) - 0.6 * sameSeed;
      if (adjusted > bestScore) {
        bestScore = adjusted;
        bestIndex = i;
      }
    });
    picked.push(pool.splice(bestIndex, 1)[0]);
  }
  return picked;
}

// Des pièces à acheter seules, choisies d'après les goûts : on n'y met pas
// celles des looks déjà aimés ou enregistrés (la personne les connaît).
export function recommendProducts(
  taste: Taste,
  allLooks: Look[],
  catalogue: Record<string, Product>,
  count = 12,
): ProductRecommendation[] {
  if (!hasTaste(taste)) return [];
  const profile = tasteProfile(taste, allLooks);
  const seedArticles = profile.seeds.flatMap(({ look, weight }) => look.articles.map((article) => ({ article, look, weight })));
  const seenUrls = new Set(seedArticles.map((s) => s.article.shopUrl).filter(Boolean));
  const favColors = favouriteColors(profile);

  const scored = Object.values(catalogue)
    .filter((p) => p.imageUrl && !profile.productIds.has(p.id) && !seenUrls.has(p.url))
    .map((product) => {
      const category = categoryOf[product.shape];
      const color = profile.colors.get(product.colorFamily) ?? 0;
      const material = profile.materials.get(product.material) ?? 0;
      const shop = profile.shops.get(product.shop) ?? 0;
      const usual = profile.piecePrice.get(category);
      const price = usual ? priceCloseness(product.price, usual) : 0;
      // La pièce d'un look modèle à laquelle elle ressemble le plus.
      let best: { article: Article; look: Look; sim: number } | undefined;
      for (const s of seedArticles) {
        if (s.article.category !== category) continue;
        const sim =
          (product.colorFamily === s.article.colorFamily ? 0.45 : 0) +
          (product.shape === s.article.shape ? 0.3 : 0) +
          (product.material === s.article.material ? 0.15 : 0) +
          (product.pattern === s.article.pattern ? 0.1 : 0);
        const weighted = sim * Math.min(1, s.weight);
        if (!best || weighted > best.sim) best = { article: s.article, look: s.look, sim: weighted };
      }
      const score =
        2 * Math.min(1, color * 2) +
        1.2 * Math.min(1, material * 2) +
        0.5 * Math.min(1, shop * 2) +
        0.8 * Math.min(1, (profile.categories.get(category) ?? 0) * 4) +
        0.8 * price +
        2.5 * (best?.sim ?? 0);
      const reason: ProductReason =
        best && best.sim >= 0.75
          ? { kind: "ressemble", article: best.article, look: best.look }
          : {
              kind: "gouts",
              colors: favColors.includes(product.colorFamily) ? [product.colorFamily] : [],
              material: material >= 0.12 && product.material !== "autre" ? product.material : undefined,
            };
      return { product, article: toArticle(product), reason, score, category };
    })
    .sort((a, b) => b.score - a.score);

  // Variété : pas plus de 3 pièces du même type (hauts, chaussures…) au début.
  const picked: (typeof scored)[number][] = [];
  const perCategory = new Map<ArticleCategory, number>();
  for (const c of scored) {
    if (picked.length >= count) break;
    if ((perCategory.get(c.category) ?? 0) >= 3) continue;
    picked.push(c);
    add(perCategory, c.category, 1);
  }
  for (const c of scored) {
    if (picked.length >= count) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked.map(({ product, article, reason, score }) => ({ product, article, reason, score }));
}
