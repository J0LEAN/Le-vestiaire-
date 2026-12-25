import type { ItemCategory, Outline } from "@/lib/creation-types";
import type { PieceKind } from "@/lib/match";
import type { ColorFamily } from "@/lib/types";
import { MAX_PHOTO_LENGTH } from "@/lib/wardrobe";

// « J'ai cette pièce » : à partir d'une photo, on devine le type de pièce
// (avec la détection déjà utilisée sur /creer) et sa couleur principale.
// Tout se passe dans le navigateur : la photo n'est envoyée nulle part.

const categoryToKind: Partial<Record<ItemCategory, PieceKind>> = {
  haut: "tshirt",
  pull: "pull",
  veste: "veste",
  manteau: "manteau",
  robe: "robe",
  jupe: "jupe",
  pantalon: "pantalon",
  short: "short",
  chaussures: "chaussures",
  sac: "sac",
};
const clothes: ItemCategory[] = ["haut", "pull", "veste", "manteau", "robe", "jupe", "pantalon", "short"];

// Couleur d'un pixel → famille de couleurs du site.
export function colorFamilyOf(r: number, g: number, b: number): ColorFamily {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d > 0) {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    if (max === R) h = 60 * (((G - B) / d) % 6);
    else if (max === G) h = 60 * ((B - R) / d + 2);
    else h = 60 * ((R - G) / d + 4);
    if (h < 0) h += 360;
  }
  // Tons très sombres : on regarde la teinte relative (un chocolat foncé
  // n'est pas du noir), sinon c'est du noir.
  if (max < 0.08) return "noir";
  if (l < 0.3) {
    const relative = d / max;
    if (relative < 0.33) return "noir";
    if (h >= 330 || h < 45) return relative > 0.7 ? "rouge" : "marron";
    if (h < 170) return "vert";
    if (h < 255) return "bleu";
    return "violet";
  }
  if (s < 0.13 || d < 0.07) return l > 0.8 ? "blanc" : l < 0.27 ? "noir" : "gris";
  if (l > 0.9) return "blanc";
  if (h < 15 || h >= 340) return l > 0.68 ? "rose" : s < 0.3 && l < 0.5 ? "marron" : "rouge";
  if (h < 45) return l < 0.42 ? "marron" : "beige";
  if (h < 68) return s > 0.5 && l < 0.8 ? "jaune" : h >= 50 && l < 0.5 ? "vert" : "beige";
  if (h < 170) return "vert";
  if (h < 255) return "bleu";
  if (h < 290) return "violet";
  return l < 0.42 && h < 315 ? "violet" : "rose";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Cette photo n'a pas pu être ouverte. Essaie une photo JPG ou PNG."));
    img.src = src;
  });
}

// Famille de couleur la plus présente dans la zone de la pièce.
function dominantColor(img: HTMLImageElement, outline: Outline | null, isTrousers = false): ColorFamily {
  const scale = Math.min(1, 240 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;

  let inside: (x: number, y: number) => boolean;
  if (outline) {
    const mask = document.createElement("canvas");
    mask.width = w;
    mask.height = h;
    const m = mask.getContext("2d", { willReadFrequently: true })!;
    m.fillStyle = "#fff";
    m.beginPath();
    for (const polygon of outline)
      for (const ring of polygon) ring.forEach(([x, y], i) => (i ? m.lineTo(x * w, y * h) : m.moveTo(x * w, y * h)));
    m.fill("evenodd");
    const maskData = m.getImageData(0, 0, w, h).data;
    inside = (x, y) => maskData[(y * w + x) * 4 + 3] > 128;
  } else {
    // Pas de contour : on regarde le centre de la photo, en ignorant les
    // pixels qui ressemblent au fond (couleur des coins).
    const corners = [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].map(([x, y]) => {
      const i = (Math.max(0, y) * w + Math.max(0, x)) * 4;
      return [pixels[i], pixels[i + 1], pixels[i + 2]];
    });
    inside = (x, y) => {
      if (x < w * 0.2 || x > w * 0.8 || y < h * 0.15 || y > h * 0.85) return false;
      const i = (y * w + x) * 4;
      return corners.every(([r, g, b]) => Math.abs(pixels[i] - r) + Math.abs(pixels[i + 1] - g) + Math.abs(pixels[i + 2] - b) > 60);
    };
  }

  const counts = new Map<ColorFamily, number>();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const i = (y * w + x) * 4;
      const family = colorFamilyOf(pixels[i], pixels[i + 1], pixels[i + 2]);
      counts.set(family, (counts.get(family) ?? 0) + 1);
    }
  // Un jean clair délavé paraît souvent gris ou blanc : s'il y a assez de bleu, c'est du jean.
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  if (isTrousers && (counts.get("bleu") ?? 0) > total * 0.2) return "bleu";
  let best: ColorFamily = "noir";
  let bestCount = -1;
  for (const [family, n] of counts) if (n > bestCount) [best, bestCount] = [family, n];
  return best;
}

// Petite image de la pièce seule (pour « Ma garde-robe »), découpée autour de son contour.
function cropPhoto(img: HTMLImageElement, outline: Outline | null): string | null {
  const points = outline?.flat(2) ?? [];
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const margin = 0.03;
  const [x0, x1] = points.length ? [Math.max(0, Math.min(...xs) - margin), Math.min(1, Math.max(...xs) + margin)] : [0, 1];
  const [y0, y1] = points.length ? [Math.max(0, Math.min(...ys) - margin), Math.min(1, Math.max(...ys) + margin)] : [0, 1];
  const [sw, sh] = [(x1 - x0) * img.naturalWidth, (y1 - y0) * img.naturalHeight];
  const scale = Math.min(1, 280 / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // le JPEG n'a pas de transparence
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, x0 * img.naturalWidth, y0 * img.naturalHeight, sw, sh, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.75, 0.5]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= MAX_PHOTO_LENGTH) return url;
  }
  return null;
}

export type PhotoGuess = { kind: PieceKind | null; color: ColorFamily; photo: string | null };

// Renvoie les pièces repérées, de la plus grande à la plus petite (souvent un
// haut ET un bas sur une photo portée : la visiteuse choisit la sienne).
// Si rien n'est repéré, une seule proposition : la couleur du centre de la photo.
export async function guessPiecesFromPhoto(
  file: File,
  onStep: (step: { kind: "download"; percent: number } | { kind: "analyse" }) => void,
): Promise<PhotoGuess[]> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const { detectGarments } = await import("@/lib/detect-garments");
    let items: Awaited<ReturnType<typeof detectGarments>> = [];
    try {
      items = await detectGarments(url, onStep);
    } catch (e) {
      console.error(e); // détection impossible : on garde au moins la couleur
    }
    const guesses: PhotoGuess[] = [];
    const sorted = items
      .filter((i) => categoryToKind[i.category])
      .sort((a, b) => Number(clothes.includes(b.category)) - Number(clothes.includes(a.category)) || b.area - a.area);
    for (const item of sorted) {
      let kind = categoryToKind[item.category]!;
      const color = dominantColor(img, item.outline, kind === "pantalon");
      if (kind === "pantalon" && color === "bleu") kind = "jean";
      if (!guesses.some((g) => g.kind === kind)) guesses.push({ kind, color, photo: cropPhoto(img, item.outline) });
    }
    return guesses.length ? guesses.slice(0, 4) : [{ kind: null, color: dominantColor(img, null), photo: cropPhoto(img, null) }];
  } finally {
    URL.revokeObjectURL(url);
  }
}
