import { photoColors } from "@/data/photo-colors";
import { outfitArticles } from "@/lib/outfit";
import { suitsSilhouette } from "@/lib/silhouettes";
import type { ColorFamily, Look, Material } from "@/lib/types";

// Libellés et pastilles des filtres « couleur », « matière » et « budget ».

export const colorFilters: { slug: ColorFamily; name: string; swatch: string }[] = [
  { slug: "noir", name: "Noir", swatch: "#1c1c1c" },
  { slug: "blanc", name: "Blanc & crème", swatch: "#f6f2e8" },
  { slug: "beige", name: "Beige & camel", swatch: "#d2b48c" },
  { slug: "marron", name: "Marron", swatch: "#6b4430" },
  { slug: "gris", name: "Gris", swatch: "#8a8a8a" },
  { slug: "bleu", name: "Bleu & jean", swatch: "#5d7fa8" },
  { slug: "vert", name: "Vert", swatch: "#4f7a52" },
  { slug: "rose", name: "Rose", swatch: "#f1a7b8" },
  { slug: "rouge", name: "Rouge & bordeaux", swatch: "#8e2232" },
  { slug: "violet", name: "Violet", swatch: "#7d5a9e" },
  { slug: "jaune", name: "Jaune", swatch: "#f0d870" },
  { slug: "dore", name: "Doré & argenté", swatch: "linear-gradient(135deg,#e8c66a,#c9cbd0)" },
];

export const materialFilters: { slug: Material; name: string }[] = [
  { slug: "coton", name: "Coton" },
  { slug: "jean", name: "Jean" },
  { slug: "maille", name: "Maille" },
  { slug: "laine", name: "Laine" },
  { slug: "satin", name: "Satin" },
  { slug: "dentelle-tulle", name: "Dentelle & tulle" },
  { slug: "fluide", name: "Viscose & lyocell" },
  { slug: "cuir", name: "Cuir & daim" },
  { slug: "similicuir", name: "Similicuir" },
  { slug: "paille", name: "Paille" },
  { slug: "synthetique", name: "Polyester & synthétique" },
];

// Budget = prix total de la tenue complète (pièces de la photo et pièces proposées).
export const budgetFilters: { slug: string; name: string; min: number; max: number }[] = [
  { slug: "moins-100", name: "Moins de 100 €", min: 0, max: 100 },
  { slug: "100-150", name: "100 à 150 €", min: 100, max: 150 },
  { slug: "150-250", name: "150 à 250 €", min: 150, max: 250 },
  { slug: "plus-250", name: "Plus de 250 €", min: 250, max: Infinity },
];

export function lookTotal(look: Look): number {
  return Math.round(outfitArticles(look).reduce((sum, a) => sum + (a.price ?? 0), 0) * 100) / 100;
}

export function colorName(slug?: string) {
  return colorFilters.find((c) => c.slug === slug)?.name;
}

export function materialName(slug?: string) {
  return materialFilters.find((m) => m.slug === slug)?.name;
}

export type LookFilter = {
  style?: string;
  event?: string;
  color?: string;
  material?: string;
  budget?: string;
  silhouette?: string; // looks qui vont à cette silhouette (src/lib/silhouettes.ts)
  sort?: string; // ordre d'affichage (voir sortOptions), pas un filtre
};

export const sortOptions = [
  { slug: "recents", name: "Les plus récents" },
  { slug: "populaires", name: "Les plus aimés" },
  { slug: "prix-croissant", name: "Prix croissant" },
  { slug: "prix-decroissant", name: "Prix décroissant" },
];

// likes : nombre de « j'aime » reçus par look (pour « Les plus aimés »).
export function sortLooks(looks: Look[], sort?: string, likes: Record<string, number> = {}): Look[] {
  const list = [...looks];
  if (sort === "populaires") return list.sort((a, b) => (likes[b.id] ?? 0) - (likes[a.id] ?? 0));
  if (sort === "prix-croissant") return list.sort((a, b) => lookTotal(a) - lookTotal(b));
  if (sort === "prix-decroissant") return list.sort((a, b) => lookTotal(b) - lookTotal(a));
  return list; // déjà du plus récent au plus ancien
}

// Couleurs d'un look pour le filtre : pour un look en une seule photo, celles qu'on voit
// sur la photo (src/data/photo-colors.ts) ; sinon celles de ses articles.
export function lookColors(look: Look): ColorFamily[] {
  const seen = look.photo ? photoColors[look.id] : undefined;
  if (seen) return seen;
  return [...new Set(look.articles.map((a) => a.colorFamily).filter((c): c is ColorFamily => Boolean(c)))];
}

export function matchesFilter(look: Look, filter: LookFilter): boolean {
  if (filter.style && look.style !== filter.style) return false;
  if (filter.event && !look.events.includes(filter.event)) return false;
  if (filter.color && !lookColors(look).includes(filter.color as ColorFamily)) return false;
  if (filter.material && !look.articles.some((a) => a.material === filter.material)) return false;
  if (filter.budget) {
    const range = budgetFilters.find((b) => b.slug === filter.budget);
    const total = lookTotal(look);
    if (range && (total < range.min || total >= range.max)) return false;
  }
  if (filter.silhouette && !suitsSilhouette(look, filter.silhouette)) return false;
  return true;
}
