import { coupes } from "@/data/coupes";
import type { Article, ColorFamily, Look } from "@/lib/types";

// Conseils selon la silhouette.
// On ne juge personne : chaque silhouette a ses coupes qui la mettent en valeur.
// Pour chaque look, on regarde la coupe de ses pièces (src/data/coupes.ts ou
// le nom de l'article) et on en tire une phrase « pourquoi ça marche ».

export type Cut =
  | "large" // jambe large, palazzo, flare, cargo…
  | "droit"
  | "ajuste" // près du corps
  | "ample" // haut oversize, boxy
  | "evase" // jupe, robe ou blouse évasée, plissée, trapèze
  | "taille-marquee" // cintré, portefeuille, ceinturé
  | "taille-haute"
  | "ceinture"
  | "fluide"
  | "col-v"
  | "col-bateau"
  | "col-carre"
  | "volume-haut" // manches ballon, volants, épaules marquées
  | "court" // haut court qui s'arrête à la taille
  | "mini"
  | "midi"
  | "long";

export type SilhouetteSlug = "a" | "v" | "h" | "x" | "o";

export type Silhouette = {
  slug: SilhouetteSlug;
  letter: string;
  name: string; // nom court
  description: string; // comment se reconnaître
  goal: string; // ce que les conseils cherchent à faire
  tips: string[];
  // Largeurs relatives du dessin (épaules, taille, hanches), de 0 à 1.
  shape: { shoulders: number; waist: number; hips: number; belly?: boolean };
};

export const silhouettes: Silhouette[] = [
  {
    slug: "a",
    letter: "A",
    name: "Hanches marquées",
    description: "Tes hanches sont un peu plus larges que tes épaules.",
    goal: "Attirer le regard vers le haut et laisser glisser les hanches.",
    tips: [
      "Un haut clair, à motif ou au col bateau attire l'œil vers ton visage.",
      "Les jupes et robes évasées glissent joliment sur les hanches.",
      "Les jeans droits ou à jambe large équilibrent la silhouette.",
    ],
    shape: { shoulders: 0.62, waist: 0.46, hips: 0.86 },
  },
  {
    slug: "v",
    letter: "V",
    name: "Épaules marquées",
    description: "Tes épaules sont un peu plus larges que tes hanches.",
    goal: "Donner du volume en bas et adoucir les épaules.",
    tips: [
      "Les pantalons larges et les jupes amples donnent du volume en bas.",
      "Le col V allonge le buste et adoucit les épaules.",
      "Garde les couleurs vives ou les motifs plutôt pour le bas.",
    ],
    shape: { shoulders: 0.9, waist: 0.55, hips: 0.6 },
  },
  {
    slug: "h",
    letter: "H",
    name: "Silhouette droite",
    description: "Épaules et hanches à peu près alignées, taille peu marquée.",
    goal: "Dessiner la taille et créer des courbes.",
    tips: [
      "Une ceinture, une robe portefeuille ou un haut rentré créent la taille.",
      "La taille haute et les pièces cintrées dessinent des courbes.",
      "Un blazer ou un haut court structure la silhouette.",
    ],
    shape: { shoulders: 0.72, waist: 0.64, hips: 0.72 },
  },
  {
    slug: "x",
    letter: "X",
    name: "Taille marquée",
    description: "Épaules et hanches alignées, avec une taille bien marquée.",
    goal: "Souligner la taille et suivre les courbes.",
    tips: [
      "Ceinture, pièces cintrées ou portefeuille : montre ta taille.",
      "Les coupes ajustées suivent tes courbes sans les cacher.",
      "La taille haute garde l'équilibre entre le haut et le bas.",
    ],
    shape: { shoulders: 0.8, waist: 0.46, hips: 0.8 },
  },
  {
    slug: "o",
    letter: "O",
    name: "Rondeurs au centre",
    description: "Des formes plus douces au niveau du ventre et de la taille.",
    goal: "Allonger la silhouette avec des lignes verticales et des matières fluides.",
    tips: [
      "Le col V et les lignes verticales (manteau long, robe longue) allongent.",
      "Les matières fluides tombent en douceur, sans serrer.",
      "Le ton sur ton crée une ligne continue de la tête aux pieds.",
    ],
    shape: { shoulders: 0.74, waist: 0.8, hips: 0.76, belly: true },
  },
];

export function getSilhouette(slug?: string): Silhouette | undefined {
  return silhouettes.find((s) => s.slug === slug);
}

// ——— Lire la coupe d'un article ———

export function cutsFromName(name: string, category: Article["category"], shape: Article["shape"]): Cut[] {
  const n = name.toLowerCase();
  const cuts = new Set<Cut>();
  const isBottom = category === "bas";
  const isTop = category === "haut" || category === "veste";
  if (isBottom && /large|palazzo|flare|wide|barrel|baggy|cargo|ample|culotte/.test(n)) cuts.add("large");
  if (isTop && /oversize|ample|boxy|baggy|hoodie|teddy/.test(n)) cuts.add("ample");
  if (/\bdroit|\bdroite/.test(n)) cuts.add("droit");
  if (/taille haute/.test(n)) cuts.add("taille-haute");
  if (/cintr|portefeuille|basque|smock/.test(n) || (shape === "blazer" && /croisé|ajusté/.test(n) && !/ample/.test(n)))
    cuts.add("taille-marquee");
  if (/ceintur/.test(n) || shape === "ceinture") cuts.add("ceinture");
  if (/ajust|près du corps|slim|moulant|power stretch/.test(n)) cuts.add("ajuste");
  if ((category === "robe" || shape === "jupe") && /évas|plissé|trapèze|patineuse|volant|godet|tulle|bohème/.test(n)) cuts.add("evase");
  if (/midi|mi-longue/.test(n)) cuts.add("midi");
  if (shape === "short" || ((category === "robe" || shape === "jupe") && /mini|courte|débardeur/.test(n))) cuts.add("mini");
  if (isTop && /courte?\b|crop/.test(n)) cuts.add("court");
  if (shape === "robe-longue" || (shape === "manteau" && /long|trench/.test(n)) || (shape === "jupe" && /longue/.test(n))) cuts.add("long");
  if (/satin|crêpe|fluide|drap|mousseline|bohème|lyocell|viscose/.test(n)) cuts.add("fluide");
  if (/col v\b|col en v|encolure v|portefeuille|cache-cœur/.test(n)) cuts.add("col-v");
  if (/bateau|marinière/.test(n)) cuts.add("col-bateau");
  if (isTop && /bouffant|ballon|volant|épaulette|cape/.test(n)) cuts.add("volume-haut");
  if (shape === "robe-longue" && /cape/.test(n)) cuts.add("volume-haut");
  return [...cuts];
}

export function cutsOf(article: Article): Cut[] {
  const manual = article.productId ? coupes[article.productId] : undefined;
  const fromName = cutsFromName(article.name, article.category, article.shape);
  if (!manual) return fromName;
  // La fiche produit gagne ; le nom ajoute seulement ce qu'elle ne dit pas (matière, longueur…).
  return [...new Set<Cut>([...manual, ...fromName.filter((c) => c === "fluide" || c === "long")])];
}

// ——— Nommer une pièce dans une phrase ———

type Piece = { label: string; f: boolean }; // f : nom féminin

const nouns: [RegExp, string, boolean][] = [
  [/^mini-?robe/, "la mini-robe", true],
  [/^minijupe/, "la minijupe", true],
  [/^jupe-culotte/, "la jupe-culotte", true],
  [/^robe/, "la robe", true],
  [/^jupe/, "la jupe", true],
  [/^jean/, "le jean", false],
  [/^pantalon/, "le pantalon", false],
  [/^short/, "le short", false],
  [/^manteau/, "le manteau", false],
  [/^trench/, "le trench", false],
  [/^parka/, "la parka", true],
  [/^doudoune/, "la doudoune", true],
  [/^blazer/, "le blazer", false],
  [/^veste/, "la veste", true],
  [/^bomber/, "le bomber", false],
  [/^cardigan/, "le cardigan", false],
  [/^gilet/, "le gilet", false],
  [/^pull/, "le pull", false],
  [/^sweat/, "le sweat", false],
  [/^hoodie/, "le sweat", false],
  [/^chemise/, "la chemise", true],
  [/^blouse/, "la blouse", true],
  [/^tunique/, "la tunique", true],
  [/^vareuse/, "la vareuse", true],
  [/^caraco/, "le caraco", false],
  [/^top/, "le top", false],
  [/^marinière/, "la marinière", true],
  [/^(t-shirt|tee)/, "le tee-shirt", false],
  [/^ceinture/, "la ceinture", true],
];

const shapeNouns: Partial<Record<Article["shape"], Piece>> = {
  robe: { label: "la robe", f: true },
  "robe-longue": { label: "la robe longue", f: true },
  jupe: { label: "la jupe", f: true },
  pantalon: { label: "le pantalon", f: false },
  manteau: { label: "le manteau", f: false },
  blazer: { label: "le blazer", f: false },
  ceinture: { label: "la ceinture", f: true },
};

function pieceOf(article: Article): Piece {
  const after = (article.name.split(" – ")[1] ?? article.name).toLowerCase();
  for (const [re, label, f] of nouns) if (re.test(after)) return { label, f };
  return shapeNouns[article.shape] ?? { label: "cette pièce", f: true };
}

const adj = (p: Piece, m: string, f: string) => (p.f ? f : m);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ——— Les règles ———

const LIGHT: ColorFamily[] = ["blanc", "beige", "rose", "jaune", "dore"];
const DARK: ColorFamily[] = ["noir", "marron"];
// Le bleu compte comme foncé seulement s'il l'est vraiment (marine, brut, indigo…).
const isDark = (a?: Article) =>
  Boolean(a?.colorFamily && (DARK.includes(a.colorFamily) || (a.colorFamily === "bleu" && /marine|brut|foncé|indigo|nuit|midnight/i.test(a.name))));
const isLight = (a?: Article) => Boolean(a?.colorFamily && LIGHT.includes(a.colorFamily));
const isClothes = (a: Article) => a.category === "haut" || a.category === "bas" || a.category === "robe" || a.category === "veste";
const hasPattern = (a: Article) => Boolean(a.pattern && !["uni", "denim", "cotele"].includes(a.pattern));
const isSkirtOrDress = (a: Article) => a.shape === "jupe" || a.category === "robe";

type Ctx = {
  articles: { a: Article; cuts: Set<Cut>; p: Piece }[];
  top?: Article;
  bottom?: Article;
};

type Rule = {
  weight: number; // négatif : la pièce va moins bien à cette silhouette
  // Renvoie l'article concerné (pour la phrase), true pour tout le look, ou rien.
  find: (ctx: Ctx) => { p?: Piece } | undefined;
  // La raison en deux morceaux : [la pièce, ce qu'elle fait].
  why?: (p: Piece) => [string, string];
};

function piece(ctx: Ctx, test: (a: Article, cuts: Set<Cut>) => boolean) {
  const hit = ctx.articles.find(({ a, cuts }) => test(a, cuts));
  return hit ? { p: hit.p } : undefined;
}

function whole(ok: boolean) {
  return ok ? {} : undefined;
}

const lightTopDarkBottom = (c: Ctx) => isLight(c.top) && isDark(c.bottom);
const darkTopLightBottom = (c: Ctx) => isDark(c.top) && isLight(c.bottom);
const toneOnTone = (c: Ctx) => {
  const families = c.articles.filter(({ a }) => isClothes(a)).map(({ a }) => a.colorFamily);
  return families.length >= 2 && families.every((f) => f && f === families[0]);
};
const waistMarked = (cuts: Set<Cut>) => cuts.has("taille-marquee") || cuts.has("ceinture");
const lookHasWaist = (c: Ctx) => c.articles.some(({ cuts }) => waistMarked(cuts) || cuts.has("taille-haute"));

const rules: Record<SilhouetteSlug, Rule[]> = {
  a: [
    { weight: 3, find: (c) => piece(c, (a, k) => isSkirtOrDress(a) && k.has("evase")), why: (p) => [`${p.label} ${adj(p, "évasé", "évasée")}`, "glisse sur les hanches"] },
    { weight: 3, find: (c) => piece(c, (a, k) => a.category === "bas" && k.has("large")), why: (p) => [`${p.label} à jambe large`, "équilibre les hanches"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.shape === "pantalon" && k.has("droit")), why: (p) => [`${p.label} ${adj(p, "droit", "droite")}`, "tombe sans marquer les hanches"] },
    { weight: 2, find: (c) => whole(lightTopDarkBottom(c)), why: () => ["le haut clair et le bas foncé", "attirent le regard vers ton visage"] },
    { weight: 2, find: (c) => piece(c, (a, k) => k.has("col-bateau")), why: (p) => [`${p.label} au col bateau`, "élargit joliment les épaules"] },
    { weight: 2, find: (c) => piece(c, (a, k) => k.has("volume-haut")), why: (p) => [p.label, "donne du volume aux épaules"] },
    { weight: 2, find: (c) => piece(c, (a) => a.category === "haut" && hasPattern(a)), why: (p) => [`${p.label} à motif`, "attire l'œil vers le haut"] },
    { weight: 1, find: (c) => piece(c, (a, k) => waistMarked(k)), why: (p) => [p.label, "marque la taille"] },
    { weight: -2, find: (c) => piece(c, (a, k) => a.category === "bas" && k.has("ajuste")) },
    { weight: -1, find: (c) => piece(c, (a, k) => a.category === "bas" && k.has("mini")) },
    { weight: -1, find: (c) => piece(c, (a) => a.category === "bas" && hasPattern(a)) },
    { weight: -1, find: (c) => whole(darkTopLightBottom(c)) },
  ],
  v: [
    { weight: 3, find: (c) => piece(c, (a, k) => a.category === "bas" && k.has("large")), why: (p) => [`${p.label} à jambe large`, "équilibre les épaules"] },
    { weight: 3, find: (c) => piece(c, (a, k) => isSkirtOrDress(a) && k.has("evase")), why: (p) => [`${p.label} ${adj(p, "évasé", "évasée")}`, "donne du volume en bas"] },
    { weight: 2, find: (c) => piece(c, (a, k) => k.has("col-v")), why: (p) => [`${p.label} col V`, "allonge le buste"] },
    { weight: 2, find: (c) => whole(darkTopLightBottom(c)), why: () => ["le bas plus clair que le haut", "attire le regard vers les jambes"] },
    { weight: 2, find: (c) => piece(c, (a) => a.category === "bas" && hasPattern(a)), why: (p) => [`${p.label} à motif`, "équilibre la silhouette"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.category !== "veste" && k.has("fluide")), why: (p) => [`${p.label} fluide`, "tombe en douceur"] },
    { weight: -2, find: (c) => piece(c, (a, k) => k.has("col-bateau")) },
    { weight: -2, find: (c) => piece(c, (a, k) => k.has("volume-haut")) },
    { weight: -1, find: (c) => piece(c, (a) => a.category === "haut" && hasPattern(a)) },
  ],
  h: [
    { weight: 3, find: (c) => piece(c, (a, k) => k.has("ceinture")), why: (p) => p.label.includes("ceinture") ? [p.label, "crée la taille"] : [`${p.label} ${adj(p, "ceinturé", "ceinturée")}`, "dessine la taille"] },
    { weight: 3, find: (c) => piece(c, (a, k) => k.has("taille-marquee")), why: (p) => [p.label, "dessine la taille"] },
    { weight: 2, find: (c) => piece(c, (a, k) => k.has("taille-haute")), why: (p) => [`${p.label} taille haute`, "crée une jolie courbe"] },
    { weight: 2, find: (c) => piece(c, (a, k) => isSkirtOrDress(a) && k.has("evase")), why: (p) => [`${p.label} ${adj(p, "évasé", "évasée")}`, "donne des courbes"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.category === "haut" && k.has("court")), why: (p) => [`${p.label} ${adj(p, "court", "courte")}`, "souligne la taille"] },
    { weight: 1, find: (c) => piece(c, (a) => a.shape === "blazer"), why: (p) => [p.label, "structure la silhouette"] },
    { weight: -1, find: (c) => whole(!lookHasWaist(c) && c.articles.some(({ a, cuts }) => a.category === "haut" && cuts.has("ample"))) },
    { weight: -1, find: (c) => piece(c, (a, k) => a.category === "robe" && k.has("droit")) },
  ],
  x: [
    { weight: 3, find: (c) => piece(c, (a, k) => k.has("ceinture")), why: (p) => p.label.includes("ceinture") ? [p.label, "souligne ta taille"] : [`${p.label} ${adj(p, "ceinturé", "ceinturée")}`, "souligne ta taille"] },
    { weight: 3, find: (c) => piece(c, (a, k) => k.has("taille-marquee")), why: (p) => [p.label, "marque joliment la taille"] },
    { weight: 2, find: (c) => piece(c, (a, k) => a.category !== "accessoire" && k.has("ajuste")), why: (p) => [`${p.label} ${adj(p, "ajusté", "ajustée")}`, "épouse ta silhouette"] },
    { weight: 2, find: (c) => piece(c, (a, k) => k.has("taille-haute")), why: (p) => [`${p.label} taille haute`, "met ta taille en valeur"] },
    { weight: 1, find: (c) => piece(c, (a, k) => isSkirtOrDress(a) && k.has("evase")), why: (p) => [`${p.label} ${adj(p, "évasé", "évasée")}`, "garde l'équilibre entre haut et bas"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.category === "haut" && k.has("court")), why: (p) => [`${p.label} ${adj(p, "court", "courte")}`, "montre la taille"] },
    { weight: -2, find: (c) => whole(!lookHasWaist(c) && c.articles.some(({ a, cuts }) => a.category === "haut" && cuts.has("ample"))) },
    { weight: -1, find: (c) => piece(c, (a, k) => a.category === "robe" && k.has("droit")) },
  ],
  o: [
    { weight: 3, find: (c) => piece(c, (a, k) => k.has("col-v")), why: (p) => [`${p.label} col V`, "allonge le buste"] },
    { weight: 2, find: (c) => piece(c, (a, k) => a.category !== "accessoire" && k.has("fluide")), why: (p) => [`${p.label} fluide`, "tombe sans serrer"] },
    { weight: 2, find: (c) => piece(c, (a, k) => k.has("long")), why: (p) => [`${p.label} ${adj(p, "long", "longue")}`, "dessine une ligne verticale qui allonge"] },
    { weight: 2, find: (c) => whole(toneOnTone(c)), why: () => ["le ton sur ton", "crée une ligne continue qui allonge"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.shape === "pantalon" && k.has("large")), why: (p) => [`${p.label} à jambe large`, "tombe bien sans serrer"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.shape === "pantalon" && k.has("droit")), why: (p) => [`${p.label} ${adj(p, "droit", "droite")}`, "tombe bien sans serrer"] },
    { weight: 1, find: (c) => piece(c, (a, k) => a.category === "haut" && (k.has("droit") || k.has("ample")) && !k.has("court")), why: (p) => [p.label, "glisse en douceur sur la taille"] },
    { weight: -2, find: (c) => piece(c, (a, k) => (a.category === "haut" || a.category === "robe") && k.has("ajuste")) },
    { weight: -2, find: (c) => piece(c, (a, k) => a.category === "haut" && k.has("court")) },
    { weight: -1, find: (c) => piece(c, (a, k) => k.has("mini")) },
  ],
};

export type SilhouetteMatch = { score: number; why?: string };

const SUITS_AT = 3; // à partir de ce score, on dit que le look va bien

export function matchSilhouette(look: Look, slug: SilhouetteSlug): SilhouetteMatch {
  const ctx: Ctx = {
    articles: look.articles.map((a) => ({ a, cuts: new Set(cutsOf(a)), p: pieceOf(a) })),
    top: look.articles.find((a) => a.category === "haut"),
    bottom: look.articles.find((a) => a.category === "bas"),
  };
  let score = 0;
  const reasons: { weight: number; label: string; subject: string; does: string }[] = [];
  for (const rule of rules[slug]) {
    const hit = rule.find(ctx);
    if (!hit) continue;
    score += rule.weight;
    if (rule.why && rule.weight > 0) {
      const p = hit.p ?? { label: "", f: false };
      const [subject, does] = rule.why(p);
      reasons.push({ weight: rule.weight, label: p.label, subject, does });
    }
  }
  if (score < SUITS_AT || reasons.length === 0) return { score };
  reasons.sort((x, y) => y.weight - x.weight);
  const [first, ...rest] = reasons;
  // Une deuxième raison sur la même pièce se colle à la première :
  // « La jupe évasée glisse sur les hanches et marque la taille. »
  const same = rest.find((r) => r.label && r.label === first.label && r.does !== first.does);
  const other = rest.find((r) => r.label !== first.label || !r.label);
  let why = `${first.subject} ${first.does}`;
  if (same && (!other || same.weight >= other.weight)) why += ` et ${same.does}`;
  else if (other) why += `, et ${other.subject} ${other.does}`;
  return { score, why: `${cap(why)}.` };
}

export function suitsSilhouette(look: Look, slug: string): boolean {
  const s = getSilhouette(slug);
  return Boolean(s && matchSilhouette(look, s.slug).why);
}

// Toutes les silhouettes à qui ce look va bien, avec la raison.
export function silhouettesFor(look: Look): { silhouette: Silhouette; why: string }[] {
  return silhouettes.flatMap((s) => {
    const m = matchSilhouette(look, s.slug);
    return m.why ? [{ silhouette: s, why: m.why }] : [];
  });
}
