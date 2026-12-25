import { outfitArticles } from "@/lib/outfit";
import { colorsMatch, groupOfKind, kindOf, similarColor, type PieceGroup, type PieceKind } from "@/lib/match";
import type { Article, ColorFamily, Look } from "@/lib/types";

// « Ma garde-robe » : les vêtements qu'une personne possède déjà, et les tenues
// qu'on peut faire avec. Partagé entre le navigateur et le serveur.

export type WardrobePiece = { kind: PieceKind; color: ColorFamily };
export type WardrobeItem = WardrobePiece & { id: string; photo: string | null }; // photo : petite image « data:… »

export const MAX_ITEMS = 100;
export const MAX_PHOTO_LENGTH = 40_000; // environ 30 Ko

// ——— Des tenues avec seulement ses vêtements ———

const slots: PieceGroup[] = ["haut", "robe", "bas", "veste", "chaussures", "sac"];

// Couleurs vives : au plus une par tenue, sauf si c'est deux fois la même.
const vivid: ColorFamily[] = ["vert", "rose", "rouge", "violet", "jaune", "dore"];

function harmony(pieces: WardrobePiece[]): number {
  let score = 0;
  for (let i = 0; i < pieces.length; i++)
    for (let j = i + 1; j < pieces.length; j++) {
      const [a, b] = [pieces[i].color, pieces[j].color];
      if (a === b) score += vivid.includes(a) ? -1 : 0.5;
      else if (!colorsMatch(a, b)) score -= 3;
      else score += vivid.includes(a) && vivid.includes(b) ? 0 : 1;
    }
  return score;
}

// Un haut et un bas (ou une robe), puis la veste, les chaussures et le sac qui
// s'accordent le mieux. Les tenues proposées varient : une base n'est montrée
// qu'une fois, et une même pièce n'est pas dans toutes les tenues.
export function outfitsFrom(items: WardrobeItem[], limit = 6): WardrobeItem[][] {
  const of = (group: PieceGroup) => items.filter((item) => groupOfKind(item.kind) === group);
  const bases: WardrobeItem[][] = [
    ...of("robe").map((dress) => [dress]),
    ...of("haut").flatMap((top) => of("bas").map((bottom) => [top, bottom])),
  ].filter((base) => harmony(base) >= 0);

  const used = new Map<string, number>();
  const usage = (item: WardrobeItem) => used.get(item.id) ?? 0;
  const outfits: WardrobeItem[][] = [];
  while (bases.length && outfits.length < limit) {
    const value = (base: WardrobeItem[]) => harmony(base) - 2 * base.reduce((n, item) => n + usage(item), 0);
    bases.sort((a, b) => value(b) - value(a));
    const outfit = [...bases.shift()!];
    for (const group of ["chaussures", "veste", "sac"] as const) {
      const gain = (item: WardrobeItem) => harmony([...outfit, item]) - harmony(outfit);
      const best = of(group)
        .filter((item) => gain(item) >= 0)
        .sort((a, b) => gain(b) - usage(b) - (gain(a) - usage(a)))[0];
      if (best) outfit.push(best);
    }
    for (const item of outfit) used.set(item.id, usage(item) + 1);
    outfits.push(outfit.sort((a, b) => slots.indexOf(groupOfKind(a.kind)) - slots.indexOf(groupOfKind(b.kind))));
  }
  return outfits;
}

// ——— Les looks du site qu'on peut presque porter ———

export type WardrobeLook = { look: Look; owned: Article[]; missing: Article[]; price: number };

// Les looks dont on a déjà une partie des pièces (même type, couleur identique ou
// proche), ceux où il manque le moins de choses d'abord.
export function looksWith(looks: Look[], pieces: WardrobePiece[], limit = 9): WardrobeLook[] {
  const found: (WardrobeLook & { key: string; score: number })[] = [];
  for (const look of looks) {
    const left = pieces.map((piece, index) => ({ ...piece, index }));
    const owned: Article[] = [];
    const missing: Article[] = [];
    const usedPieces: number[] = [];
    let exact = 0;
    for (const article of outfitArticles(look)) {
      const kind = kindOf(article);
      const color = article.colorFamily;
      const fits = kind && color ? left.filter((p) => p.kind === kind && similarColor(p.color, color)) : [];
      const match = fits.find((p) => p.color === color) ?? fits[0];
      if (!match) {
        missing.push(article);
        continue;
      }
      if (match.color === color) exact++;
      left.splice(left.indexOf(match), 1);
      usedPieces.push(match.index);
      owned.push(article);
    }
    // Avoir seulement le sac ou les chaussures ne suffit pas : il faut un vêtement.
    const hasGarment = owned.some((a) => !["chaussures", "sac"].includes(groupOfKind(kindOf(a)!)));
    if (!hasGarment) continue;
    const price = Math.round(missing.reduce((sum, a) => sum + (a.price ?? 0), 0) * 100) / 100;
    const score = owned.length / (owned.length + missing.length) + exact * 0.05 - price / 2000;
    found.push({ look, owned, missing, price, score, key: usedPieces.sort((a, b) => a - b).join(",") });
  }
  found.sort((a, b) => b.score - a.score);
  // Pas plus de 3 looks avec exactement les mêmes pièces de la garde-robe, puis on complète.
  const perKey = new Map<string, number>();
  const varied = found.filter(({ key }) => {
    const n = perKey.get(key) ?? 0;
    perKey.set(key, n + 1);
    return n < 3;
  });
  const rest = found.filter((entry) => !varied.includes(entry));
  return [...varied, ...rest].slice(0, limit).map(({ look, owned, missing, price }) => ({ look, owned, missing, price }));
}
