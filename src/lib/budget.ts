import { lookTotal } from "@/lib/filters";
import { outfitArticles } from "@/lib/outfit";
import type { Article, ColorFamily, Look } from "@/lib/types";

// « Un look complet pour mon budget » : on cherche, pour une occasion et un
// prix maximum, des tenues complètes dont le total ne dépasse pas ce prix.
//
// 1. Les looks du site qui rentrent déjà dans le budget.
// 2. Les looks un peu trop chers, « adaptés » : on remplace leurs pièces les
//    plus chères par des pièces moins chères du même type (robe par robe,
//    chaussures par chaussures…), de la même couleur ou d'une couleur neutre,
//    prises dans d'autres looks de la même occasion.

export type BudgetSearch = {
  event?: string;
  style?: string;
  max: number;
};

export type BudgetLook = {
  look: Look; // la tenue proposée (articles éventuellement remplacés)
  total: number;
  original: Look; // le look du site dont elle vient
  replaced: Set<string>; // ids des articles qui ont été remplacés
  removed: string[]; // accessoires retirés pour rentrer dans le budget
};

export const budgetPresets = [50, 80, 100, 150, 200];
export const MIN_BUDGET = 20;
export const MAX_BUDGET = 1000;
// On garde la pièce principale (robe, ou haut et bas) : au-delà de 3 pièces
// changées sur un look de 3, la tenue ne ressemble plus au look de départ.
const maxSwaps = (look: Look) => Math.max(2, look.articles.length - 1);
// Occasions proches : leurs pièces peuvent se prêter (des escarpins de soirée vont à un mariage).
const closeEvents: Record<string, string[]> = {
  mariage: ["soiree"],
  soiree: ["mariage"],
  "week-end": ["vacances", "quotidien"],
  quotidien: ["week-end", "travail"],
  travail: ["quotidien"],
  vacances: ["week-end"],
};
// La pièce principale garde sa couleur (une robe lilas reste lilas) ; les autres
// peuvent passer à une couleur neutre.
const MAIN: Article["category"][] = ["robe", "haut", "bas"];
const NEUTRALS: ColorFamily[] = ["noir", "blanc", "beige", "gris", "marron", "dore"];

const round = (n: number) => Math.round(n * 100) / 100;
const total = (articles: Article[]) => round(articles.reduce((sum, a) => sum + (a.price ?? 0), 0));
const key = (a: Article) => a.shopUrl ?? `${a.shop}:${a.name}`;

function matches(look: Look, search: BudgetSearch) {
  if (search.event && !look.events.includes(search.event)) return false;
  if (search.style && look.style !== search.style) return false;
  return true;
}

// Version du look qui rentre dans le budget, ou rien si c'est impossible
// sans trop le transformer.
function adapt(look: Look, pool: Article[], max: number): BudgetLook | undefined {
  const articles = [...look.articles];
  const replaced = new Set<string>();
  // On commence par la pièce la plus chère : c'est elle qui fait le plus baisser le total.
  const byPrice = [...articles.keys()].sort((a, b) => (articles[b].price ?? 0) - (articles[a].price ?? 0));

  for (const i of byPrice) {
    if (total(articles) <= max || replaced.size >= maxSwaps(look)) break;
    const current = articles[i];
    const price = current.price ?? 0;
    const used = new Set(articles.map(key));
    const candidates = pool.filter(
      (a) =>
        a.category === current.category &&
        // Des baskets ne remplacent pas des escarpins.
        (current.shape === "baskets" || a.shape !== "baskets") &&
        (a.price ?? 0) < price &&
        !used.has(key(a)) &&
        (a.colorFamily === current.colorFamily ||
          (!MAIN.includes(current.category) && a.colorFamily !== undefined && NEUTRALS.includes(a.colorFamily))),
    );
    if (candidates.length === 0) continue;

    // Même couleur d'abord, puis couleur neutre.
    const sameColor = candidates.filter((a) => a.colorFamily === current.colorFamily);
    const group = sameColor.length > 0 ? sameColor : candidates;
    const rest = total(articles) - price;
    // La pièce la plus chère (donc souvent la plus proche) qui fait rentrer dans le budget…
    const fitting = group.filter((a) => rest + (a.price ?? 0) <= max).sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    // … sinon la moins chère, et on continue avec la pièce suivante.
    const pick = fitting[0] ?? [...group].sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];

    const id = `${look.id}-b${replaced.size + 1}`;
    articles[i] = { ...pick, id, proposed: current.proposed };
    replaced.add(id);
  }

  // Encore trop cher : on retire les accessoires (chapeau, ceinture…), le plus cher d'abord.
  // La tenue reste complète : haut et bas (ou robe), chaussures.
  const removed: string[] = [];
  let kept = articles;
  while (total(kept) > max) {
    const extras = kept.filter((a) => a.category === "accessoire");
    if (extras.length === 0) break;
    const drop = extras.sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0];
    removed.push(drop.name);
    kept = kept.filter((a) => a !== drop);
  }

  const sum = total(kept);
  if (sum > max || (replaced.size === 0 && removed.length === 0)) return undefined;
  return { look: { ...look, articles: kept }, total: sum, original: look, replaced, removed };
}

export function findBudgetLooks(
  allLooks: Look[],
  search: BudgetSearch,
): { ready: BudgetLook[]; adapted: BudgetLook[] } {
  // On cherche avec la tenue entière : pièces de la photo et pièces proposées.
  const looks = allLooks.map((look): Look => ({ ...look, articles: outfitArticles(look), completions: undefined }));
  const candidates = looks.filter((look) => matches(look, search));

  // Prêts : le total rentre déjà. Les plus proches du budget en premier
  // (c'est souvent ce qu'on cherche : profiter de tout son budget).
  const ready = candidates
    .map((look) => ({ look, total: lookTotal(look), original: look, replaced: new Set<string>(), removed: [] }))
    .filter((b) => b.total > 0 && b.total <= search.max)
    .sort((a, b) => b.total - a.total || b.look.buzz - a.look.buzz);

  // Pièces de remplacement : celles des looks de la même occasion (ou d'une
  // occasion proche), et du même style si on en a choisi un, pour rester dans l'esprit.
  const poolEvents = search.event ? [search.event, ...(closeEvents[search.event] ?? [])] : undefined;
  const poolLooks = looks.filter(
    (look) =>
      (!poolEvents || look.events.some((e) => poolEvents.includes(e))) &&
      (!search.style || look.style === search.style),
  );
  const seen = new Set<string>();
  const pool: Article[] = [];
  for (const look of poolLooks) {
    for (const article of look.articles) {
      if (article.price === undefined || seen.has(key(article))) continue;
      seen.add(key(article));
      pool.push(article);
    }
  }

  const adapted = candidates
    .filter((look) => lookTotal(look) > search.max)
    .map((look) => adapt(look, pool, search.max))
    .filter((b): b is BudgetLook => Boolean(b))
    // Le moins de remplacements d'abord : la tenue reste fidèle au look d'origine.
    .sort((a, b) => a.replaced.size + a.removed.length - (b.replaced.size + b.removed.length) || b.total - a.total);

  // Deux adaptations identiques (mêmes pièces) : on n'en garde qu'une.
  const signatures = new Set(ready.map((b) => b.look.articles.map(key).sort().join("|")));
  const unique = adapted.filter((b) => {
    const sig = b.look.articles.map(key).sort().join("|");
    if (signatures.has(sig)) return false;
    signatures.add(sig);
    return true;
  });

  return { ready, adapted: unique };
}

// Lit le budget dans l'adresse (?max=80) ; renvoie undefined s'il est absent ou farfelu.
export function parseBudget(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const n = Math.round(Number(value.replace(",", ".")));
  if (!Number.isFinite(n) || n < MIN_BUDGET) return undefined;
  return Math.min(n, MAX_BUDGET);
}
