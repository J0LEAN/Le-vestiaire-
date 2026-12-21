import { accessoryProfiles } from "@/data/accessoires";
import { looks as catalogueLooks } from "@/data/looks";
import { toArticle } from "@/lib/alternatives";
import { categoryOf } from "@/lib/categories-of";
import { goesWith } from "@/lib/match";
import type { Article, ArticleCategory, ColorFamily, Look, Product, Shape } from "@/lib/types";

// Compléter les tenues : la photo d'une boutique montre une tenue entière,
// mais souvent une seule pièce est vendue avec. On propose ce qui manque
// (haut, bas, chaussures, sac) en piochant dans le catalogue des pièces qui
// vont avec : même style, même occasion, couleurs accordées, prix comparable.
//
// Ces pièces ne sont PAS celles de la photo : elles restent à part
// (look.completions, article.proposed) et le site le dit clairement.
//
// Le choix est toujours le même pour un look donné. Si une pièce proposée
// n'est plus vendue, elle disparaît du catalogue et la suivante la remplace.

const NEUTRALS: ColorFamily[] = ["noir", "blanc", "beige", "gris", "marron"];

// Styles qui se prêtent des vêtements quand il n'y a rien d'assez bien dans le style exact.
const closeStyles: Record<string, string[]> = {
  chic: ["parisienne", "minimaliste", "glamour"],
  casual: ["minimaliste", "streetwear", "parisienne"],
  boheme: ["romantique", "parisienne"],
  streetwear: ["casual", "y2k"],
  minimaliste: ["casual", "parisienne", "chic"],
  parisienne: ["chic", "minimaliste", "casual"],
  romantique: ["boheme", "parisienne"],
  glamour: ["chic", "y2k"],
  rock: ["streetwear", "y2k"],
  retro: ["parisienne", "romantique"],
  y2k: ["streetwear", "glamour", "casual"],
};

type Profile = { styles: Set<string>; events: Set<string> };

// Pour un vêtement, les styles et occasions des looks où il est porté.
const clothesProfiles = new Map<string, Profile>();
for (const look of catalogueLooks) {
  for (const { productId } of look.articles) {
    if (!productId) continue;
    const profile = clothesProfiles.get(productId) ?? { styles: new Set(), events: new Set() };
    profile.styles.add(look.style);
    look.events.forEach((e) => profile.events.add(e));
    clothesProfiles.set(productId, profile);
  }
}
const shoeAndBagProfiles = new Map<string, Profile>(
  Object.entries(accessoryProfiles).map(([id, p]) => [id, { styles: new Set(p.styles), events: new Set(p.events) }]),
);

export function missingCategories(look: Look): ArticleCategory[] {
  const has = (c: ArticleCategory) => look.articles.some((a) => a.category === c);
  const missing: ArticleCategory[] = [];
  if (!has("robe")) {
    if (!has("haut")) missing.push("haut");
    if (!has("bas")) missing.push("bas");
  }
  if (!has("chaussures")) missing.push("chaussures");
  if (!has("sac")) missing.push("sac");
  return missing;
}

// Un nombre entre 0 et 1, toujours le même pour un look et un article : il
// varie les propositions d'un look à l'autre sans les changer à chaque visite.
function variation(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

const WARM: Shape[] = ["manteau", "pull", "sweat"];
const hasPrint = (a: { pattern?: string }) => !!a.pattern && a.pattern !== "uni" && a.pattern !== "denim" && a.pattern !== "cotele";

function colorScore(color: ColorFamily, worn: ColorFamily[]): number {
  let score = 0;
  for (const c of worn) {
    if (c === color) score += NEUTRALS.includes(c) ? 1 : 0.5;
    else if (goesWith(c).includes(color)) score += NEUTRALS.includes(color) ? 1 : 0.4;
    else return -Infinity; // couleurs qui ne vont pas ensemble
  }
  // Une couleur vive de plus que celles déjà portées ferait trop.
  const vivid = (c: ColorFamily) => !NEUTRALS.includes(c) && c !== "bleu" && c !== "dore";
  if (vivid(color) && worn.some((c) => vivid(c) && c !== color)) return -Infinity;
  return score / Math.max(1, worn.length);
}

function score(look: Look, worn: Article[], reference: number, category: ArticleCategory, p: Product): number {
  const accessory = category === "chaussures" || category === "sac";
  const profile = (accessory ? shoeAndBagProfiles : clothesProfiles).get(p.id);
  if (!profile) return -Infinity;

  let total = 0;
  if (profile.styles.has(look.style)) total += 3;
  else if (!closeStyles[look.style]?.some((s) => profile.styles.has(s))) return -Infinity;

  const shared = look.events.filter((e) => profile.events.has(e)).length;
  if (shared === 0) return -Infinity;
  total += (2 * shared) / look.events.length;
  // Un mariage demande des chaussures habillées : pas de baskets ni de grosses bottines.
  if (category === "chaussures" && look.events.includes("mariage") && !profile.events.has("mariage")) total -= 4;
  if (p.shape === "baskets" && look.events.includes("soiree")) total -= 2;

  const colors = [...new Set(worn.map((a) => a.colorFamily).filter((c): c is ColorFamily => Boolean(c)))];
  const harmony = colorScore(p.colorFamily, colors);
  if (harmony === -Infinity) return harmony;
  total += 1.5 * harmony;

  if (hasPrint(p) && worn.some(hasPrint)) return -Infinity;

  // Saison : pas de sandales ni de paille avec un pull ou un manteau, pas de short avec un manteau.
  const warm = worn.some((a) => WARM.includes(a.shape) || a.material === "laine");
  if (warm && (p.shape === "sandales" || p.shape === "short" || p.material === "paille")) return -Infinity;
  const summer = worn.some((a) => a.shape === "short") || (look.events.length === 1 && look.events[0] === "vacances");
  if (summer && WARM.includes(p.shape)) return -Infinity;

  if (look.events.includes("vacances") && /fourr/i.test(p.name)) return -Infinity;

  // Prix : proche de celui des pièces de la photo, nettement plus bas de préférence.
  // Une pièce à 25 € n'appelle pas des bottes à 395 €.
  if (p.price > Math.max(50, reference * 1.1)) return -Infinity;
  total -= Math.abs(Math.log(p.price / Math.max(25, reference * 0.6)));

  // Chaussures et sac de la même couleur : une tenue pensée.
  if (category === "sac" && worn.some((a) => a.category === "chaussures" && a.colorFamily === p.colorFamily)) total += 0.8;

  return total + 1.6 * variation(`${look.id}:${p.id}`);
}

export type Pools = Partial<Record<ArticleCategory, Product[]>>;

// Les pièces du catalogue qu'on peut proposer, rangées par catégorie.
export function completionPools(catalogue: Record<string, Product>): Pools {
  const pools: Pools = {};
  for (const p of Object.values(catalogue)) {
    if (!p.imageUrl || !(clothesProfiles.has(p.id) || shoeAndBagProfiles.has(p.id))) continue;
    (pools[categoryOf[p.shape]] ??= []).push(p);
  }
  return pools;
}

export function completeLook(look: Look, pools: Pools): Look {
  const missing = missingCategories(look);
  if (missing.length === 0) return look;
  const prices = look.articles.map((a) => a.price).filter((n): n is number => n !== undefined);
  const reference = prices.length > 0 ? prices.reduce((a, b) => a + b, 0) / prices.length : 40;

  const completions: Article[] = [];
  for (const category of missing) {
    const worn = [...look.articles, ...completions];
    let best: Product | undefined;
    let bestScore = -Infinity;
    for (const p of pools[category] ?? []) {
      const s = score(look, worn, reference, category, p);
      if (s > bestScore) {
        best = p;
        bestScore = s;
      }
    }
    if (best) completions.push({ ...toArticle(best), id: `${look.id}-c-${category}`, proposed: true });
  }
  return completions.length > 0 ? { ...look, completions } : look;
}
