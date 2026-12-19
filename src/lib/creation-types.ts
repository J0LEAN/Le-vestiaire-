import type { ShopId } from "@/lib/types";

// Looks créés par les membres du site (méthode « photo du look porté »
// ou « plusieurs photos d'articles »). Partagé entre le navigateur et le serveur.

export type CreationMode = "photo" | "articles";

export const itemCategories = {
  haut: "Haut",
  pull: "Pull",
  veste: "Veste",
  manteau: "Manteau",
  robe: "Robe",
  jupe: "Jupe",
  pantalon: "Pantalon",
  short: "Short",
  chaussures: "Chaussures",
  sac: "Sac",
  chapeau: "Chapeau",
  lunettes: "Lunettes",
  ceinture: "Ceinture",
  echarpe: "Écharpe",
  bijou: "Bijou",
  autre: "Autre",
} as const;

export type ItemCategory = keyof typeof itemCategories;

// Contour d'un article sur la photo : une ou plusieurs formes (ex. les deux
// chaussures), chacune faite d'anneaux de points [x, y] entre 0 et 1.
export type Outline = [number, number][][][];

export type CreationItem = {
  name: string;
  category: ItemCategory;
  url: string | null; // page de l'article dans la boutique
  price: number | null;
  photoId: string | null; // méthode « articles » : photo de l'article
  outline: Outline | null; // méthode « photo » : zone de l'article sur la photo
};

export type Creation = {
  id: string;
  mode: CreationMode;
  title: string;
  description: string;
  style: string | null;
  event: string | null;
  photoId: string | null; // méthode « photo » : la photo du look porté
  photoWidth: number | null;
  photoHeight: number | null;
  author: string;
  authorIsNew: boolean; // inscrit depuis moins de 30 jours : badge « Nouveau membre »
  authorId: string;
  createdAt: string;
  items: CreationItem[];
};

// Ce que le formulaire envoie au serveur.
export type CreationInput = Omit<Creation, "id" | "author" | "authorIsNew" | "authorId" | "createdAt" | "photoWidth" | "photoHeight">;

// Les looks créés ont un identifiant qui commence par « c- » : il sert aussi
// pour les « j'aime » et les tenues enregistrées.
export const isCreationId = (id: string) => id.startsWith("c-");

// Reconnaît la boutique d'après le lien collé, pour afficher son nom
// et ajouter l'identifiant d'affiliation quand il existe.
const shopHosts: [RegExp, ShopId][] = [
  [/(^|\.)asos\.com$/, "asos"],
  [/(^|\.)zalando\.fr$/, "zalando"],
  [/(^|\.)mango\.com$/, "mango"],
  [/(^|\.)cos\.com$/, "cos"],
  [/(^|\.)shein\.com$/, "shein"],
  [/(^|\.)amazon\.fr$/, "amazon"],
  [/(^|\.)kiabi\.com$/, "kiabi"],
  [/(^|\.)zara\.com$/, "zara"],
  [/(^|\.)hm\.com$/, "hm"],
  [/(^|\.)laredoute\.fr$/, "laredoute"],
  [/(^|\.)decathlon\.fr$/, "decathlon"],
  [/(^|\.)vinted\.fr$/, "vinted"],
];

export function shopFromUrl(url: string): ShopId | null {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return shopHosts.find(([re]) => re.test(host))?.[1] ?? null;
  } catch {
    return null;
  }
}

// Nom court du site d'un lien, ex. « asos.com ».
export function siteName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\d?\./, "");
  } catch {
    return "la boutique";
  }
}

// Chemin SVG d'un contour (repère 0-1).
export function outlinePath(outline: Outline): string {
  return outline
    .flatMap((polygon) => polygon.map((ring) => `M${ring.map(([x, y]) => `${x},${y}`).join("L")}Z`))
    .join("");
}

// Point où placer l'étiquette d'un contour : centre de sa plus grande forme.
export function outlineCenter(outline: Outline): [number, number] {
  let best = outline[0][0];
  let bestSize = -1;
  for (const polygon of outline) {
    const ring = polygon[0];
    const xs = ring.map((p) => p[0]);
    const ys = ring.map((p) => p[1]);
    const size = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    if (size > bestSize) {
      bestSize = size;
      best = ring;
    }
  }
  const xs = best.map((p) => p[0]);
  const ys = best.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
}
