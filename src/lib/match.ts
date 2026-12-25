import { products } from "@/data/products";
import type { Article, ColorFamily, Look, Product, Shape } from "@/lib/types";

// « J'ai cette pièce, je mets quoi avec ? »
// La visiteuse choisit une pièce qu'elle a déjà (type + couleur). On cherche :
// 1. les looks du site qui contiennent une pièce comme la sienne ;
// 2. les articles qui vont avec, d'après les looks (ce qui est souvent porté
//    ensemble) et quelques règles simples d'accord des couleurs.

// ——— Les types de pièces proposés ———

export type PieceKind =
  | "tshirt"
  | "chemise"
  | "pull"
  | "veste"
  | "manteau"
  | "robe"
  | "jupe"
  | "jean"
  | "pantalon"
  | "short"
  | "chaussures"
  | "sac";

// Groupes de pièces : un look a en général un haut, un bas (ou une robe),
// parfois une veste, des chaussures et un sac.
export type PieceGroup = "haut" | "bas" | "robe" | "veste" | "chaussures" | "sac";

export const pieceKinds: { slug: PieceKind; name: string; group: PieceGroup; icon: string }[] = [
  { slug: "tshirt", name: "T-shirt ou top", group: "haut", icon: "tshirt" },
  { slug: "chemise", name: "Chemise ou blouse", group: "haut", icon: "chemise" },
  { slug: "pull", name: "Pull, gilet ou sweat", group: "haut", icon: "pull" },
  { slug: "veste", name: "Veste ou blazer", group: "veste", icon: "blazer" },
  { slug: "manteau", name: "Manteau ou trench", group: "veste", icon: "manteau" },
  { slug: "robe", name: "Robe ou combinaison", group: "robe", icon: "robe" },
  { slug: "jupe", name: "Jupe", group: "bas", icon: "jupe" },
  { slug: "jean", name: "Jean", group: "bas", icon: "pantalon" },
  { slug: "pantalon", name: "Pantalon (autre qu'un jean)", group: "bas", icon: "pantalon" },
  { slug: "short", name: "Short", group: "bas", icon: "short" },
  { slug: "chaussures", name: "Chaussures", group: "chaussures", icon: "baskets" },
  { slug: "sac", name: "Sac", group: "sac", icon: "sac" },
];

export const groupNames: Record<PieceGroup, string> = {
  haut: "Un haut",
  bas: "Un bas",
  robe: "Une robe",
  veste: "Une veste ou un manteau",
  chaussures: "Des chaussures",
  sac: "Un sac",
};

// Ce qu'on propose d'ajouter, selon la pièce qu'on a déjà.
const groupsToSuggest: Record<PieceGroup, PieceGroup[]> = {
  haut: ["bas", "veste", "chaussures", "sac"],
  bas: ["haut", "veste", "chaussures", "sac"],
  robe: ["veste", "chaussures", "sac"],
  veste: ["haut", "bas", "chaussures", "sac"],
  chaussures: ["haut", "bas", "veste", "sac"],
  sac: ["haut", "bas", "veste", "chaussures"],
};

const shapeKind: Partial<Record<Shape, PieceKind>> = {
  tshirt: "tshirt", debardeur: "tshirt",
  chemise: "chemise",
  pull: "pull", sweat: "pull",
  blazer: "veste", blouson: "veste",
  manteau: "manteau",
  robe: "robe", "robe-longue": "robe", combinaison: "robe",
  jupe: "jupe",
  pantalon: "pantalon",
  short: "short",
  baskets: "chaussures", bottines: "chaussures", escarpins: "chaussures", sandales: "chaussures", mocassins: "chaussures",
  sac: "sac", tote: "sac", pochette: "sac",
};

type Piece = Pick<Article, "shape" | "material" | "colorFamily">;

export function kindOf(piece: Piece): PieceKind | undefined {
  const kind = shapeKind[piece.shape];
  if (kind === "pantalon" && piece.material === "jean") return "jean";
  return kind;
}

export function groupOfKind(kind: PieceKind): PieceGroup {
  return pieceKinds.find((k) => k.slug === kind)!.group;
}

// ——— Accords de couleurs ———
// Règles simples de stylistes : les neutres (noir, blanc, beige, gris, bleu jean)
// vont avec presque tout ; on évite de mélanger deux couleurs vives qui se battent.

const harmony: Record<ColorFamily, ColorFamily[]> = {
  noir: ["blanc", "gris", "beige", "rouge", "rose", "bleu", "dore", "marron", "vert", "jaune", "violet"],
  blanc: ["noir", "beige", "bleu", "marron", "gris", "vert", "rose", "rouge", "jaune", "violet", "dore"],
  beige: ["blanc", "marron", "noir", "bleu", "vert", "rose", "rouge", "dore"],
  marron: ["beige", "blanc", "bleu", "vert", "noir", "rose", "dore"],
  gris: ["noir", "blanc", "rose", "bleu", "rouge", "violet", "jaune"],
  bleu: ["blanc", "beige", "marron", "noir", "gris", "rouge", "rose", "jaune"],
  vert: ["beige", "blanc", "marron", "noir", "bleu", "dore"],
  rose: ["blanc", "gris", "beige", "noir", "bleu", "marron", "rouge"],
  rouge: ["noir", "blanc", "beige", "bleu", "gris", "rose"],
  violet: ["gris", "blanc", "noir", "beige", "rose"],
  jaune: ["bleu", "blanc", "gris", "noir", "beige"],
  dore: ["noir", "blanc", "beige", "marron", "vert", "rouge"],
};

// Couleurs « proches » : un pull crème peut remplacer un pull blanc dans un look.
const nearby: Record<ColorFamily, ColorFamily[]> = {
  noir: ["gris"],
  blanc: ["beige"],
  beige: ["blanc", "marron"],
  marron: ["beige"],
  gris: ["noir", "blanc"],
  bleu: [],
  vert: [],
  rose: ["rouge", "violet"],
  rouge: ["rose"],
  violet: ["rose"],
  jaune: ["beige", "dore"],
  dore: ["jaune", "beige"],
};

// Un conseil pour apprendre en regardant, selon la couleur de la pièce.
export const colorTips: Record<ColorFamily, string> = {
  noir: "Le noir va avec tout. Pour éviter l'effet tout sombre, ajoute une pièce claire (blanc, beige) ou une touche de couleur près du visage.",
  blanc: "Le blanc va avec tout. Avec du beige ou du marron, c'est doux ; avec du noir ou du bleu marine, c'est net et chic.",
  beige: "Le beige aime les tons chauds : blanc, marron, camel. Avec du noir, il fait tout de suite plus habillé.",
  marron: "Le marron se marie très bien avec le beige, le crème et le bleu jean. Les accessoires dorés le réchauffent.",
  gris: "Le gris est un neutre doux : il met en valeur le rose, le bordeaux et le bleu, et reste sobre avec noir et blanc.",
  bleu: "Le bleu (et le jean) va avec presque tout : blanc pour un look frais, beige ou marron pour un look doux, une touche de rouge pour réveiller.",
  vert: "Le vert va bien avec les couleurs de la nature : beige, marron, crème. Garde le reste simple pour qu'il ressorte.",
  rose: "Le rose s'adoucit avec le gris ou le beige et devient plus moderne avec du bleu jean ou du noir.",
  rouge: "Le rouge attire l'œil : entoure-le de neutres (noir, blanc, beige, jean) et garde une seule pièce rouge.",
  violet: "Le violet est élégant avec le gris, le noir ou le crème. Évite d'ajouter une autre couleur vive.",
  jaune: "Le jaune est lumineux avec le bleu jean, le blanc et le gris. Une seule pièce jaune suffit.",
  dore: "Le doré illumine le noir, le blanc et le beige. Garde le reste de la tenue sobre.",
};

export function goesWith(color: ColorFamily): ColorFamily[] {
  return harmony[color];
}

// Deux couleurs différentes qui vont bien ensemble ?
export function colorsMatch(a: ColorFamily, b: ColorFamily): boolean {
  return harmony[a].includes(b) || harmony[b].includes(a);
}

// Assez proches pour que l'une remplace l'autre dans une tenue ?
export function similarColor(a: ColorFamily, b: ColorFamily): boolean {
  return a === b || nearby[a].includes(b);
}

// ——— Recherche ———

export type LookMatch = {
  look: Look;
  piece: Article; // l'article du look qui joue le rôle de la pièce de la visiteuse
  level: "meme-piece" | "couleur-proche" | "meme-couleur";
};

export type Suggestion = { group: PieceGroup; products: Product[] };

export type MatchResult = {
  looks: LookMatch[];
  suggestions: Suggestion[];
};

const levelRank = { "meme-piece": 0, "couleur-proche": 1, "meme-couleur": 2 } as const;

// catalogue : les articles encore en vente (voir src/lib/catalogue-live.ts).
export function findMatches(
  allLooks: Look[],
  kind: PieceKind,
  color: ColorFamily,
  maxLooks = 12,
  catalogue: Record<string, Product> = products,
): MatchResult {
  const group = groupOfKind(kind);

  // 1. Les looks qui ont une pièce comme la sienne.
  const matches: LookMatch[] = [];
  for (const look of allLooks) {
    let best: LookMatch | undefined;
    for (const article of look.articles) {
      if (!article.colorFamily) continue;
      const k = kindOf(article);
      if (!k) continue;
      let level: LookMatch["level"] | undefined;
      if (k === kind && article.colorFamily === color) level = "meme-piece";
      else if (k === kind && nearby[color].includes(article.colorFamily)) level = "couleur-proche";
      else if (groupOfKind(k) === group && article.colorFamily === color) level = "meme-couleur";
      if (level && (!best || levelRank[level] < levelRank[best.level])) best = { look, piece: article, level };
    }
    if (best) matches.push(best);
  }
  matches.sort((a, b) => levelRank[a.level] - levelRank[b.level] || b.look.buzz - a.look.buzz);
  const shownLooks = matches.slice(0, maxLooks);

  // 2. Les articles qui vont avec. Un article gagne des points s'il est porté
  //    dans les looks trouvés (surtout ceux avec la même pièce), et si sa
  //    couleur s'accorde avec celle de la pièce.
  const score = new Map<string, number>();
  const productOf = new Map<string, Product>();
  const byUrl = new Map(Object.values(catalogue).map((p) => [p.url, p]));
  for (const m of matches) {
    const weight = m.level === "meme-piece" ? 3 : m.level === "couleur-proche" ? 2 : 1;
    for (const article of m.look.articles) {
      if (article === m.piece || !article.shopUrl) continue;
      const p = byUrl.get(article.shopUrl);
      if (!p) continue;
      productOf.set(p.id, p);
      score.set(p.id, (score.get(p.id) ?? 0) + weight);
    }
  }
  const colorScore = (c: ColorFamily) => {
    const i = harmony[color].indexOf(c);
    if (i >= 0) return 2 - i * 0.1; // les premiers accords sont les plus sûrs
    return c === color && ["noir", "blanc", "beige", "gris"].includes(c) ? 1 : -Infinity; // ton sur ton : seulement pour les neutres
  };

  const suggestions: Suggestion[] = groupsToSuggest[group].map((g) => {
    const candidates = Object.values(catalogue)
      .filter((p) => {
        const k = kindOf(p);
        return k && groupOfKind(k) === g;
      })
      .map((p) => ({ p, s: (score.get(p.id) ?? 0) + colorScore(p.colorFamily) }))
      .filter((c) => c.s > -Infinity)
      .sort((a, b) => b.s - a.s || a.p.price - b.p.price);
    // On varie les couleurs : pas plus de 2 articles de la même couleur.
    const picked: Product[] = [];
    const perColor = new Map<ColorFamily, number>();
    for (const { p } of candidates) {
      const n = perColor.get(p.colorFamily) ?? 0;
      if (n >= 2) continue;
      perColor.set(p.colorFamily, n + 1);
      picked.push(p);
      if (picked.length === 4) break;
    }
    return { group: g, products: picked };
  });

  return { looks: shownLooks, suggestions: suggestions.filter((s) => s.products.length > 0) };
}
