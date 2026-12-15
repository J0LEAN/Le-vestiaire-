import { contours } from "d3-contour";
import type { ItemCategory, Outline } from "@/lib/creation-types";

// Repère les vêtements sur la photo d'un look porté, directement dans le
// navigateur (rien n'est envoyé à un service extérieur). Modèle libre
// « SegFormer clothes » : il colorie chaque pixel selon ce qu'il voit
// (haut, jupe, pantalon, robe, chaussures, sac…). On transforme ensuite
// chaque zone en contour, pour l'entourer au survol.
// Le modèle (29 Mo) est téléchargé une seule fois, puis gardé par le navigateur.

const MODEL = "Xenova/segformer_b2_clothes";

const labelToCategory: Record<string, ItemCategory> = {
  Hat: "chapeau",
  Sunglasses: "lunettes",
  "Upper-clothes": "haut",
  Skirt: "jupe",
  Pants: "pantalon",
  Dress: "robe",
  Belt: "ceinture",
  "Left-shoe": "chaussures",
  "Right-shoe": "chaussures",
  Bag: "sac",
  Scarf: "echarpe",
};

export type DetectedItem = { category: ItemCategory; outline: Outline; area: number };

type Segmenter = (input: string) => Promise<{ label: string | null; mask: { width: number; height: number; channels: number; data: Uint8Array | Uint8ClampedArray } }[]>;
let segmenterPromise: Promise<Segmenter> | null = null;

function loadSegmenter(onProgress?: (percent: number) => void): Promise<Segmenter> {
  segmenterPromise ??= (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.allowLocalModels = false;
    const files = new Map<string, { loaded: number; total: number }>();
    const seg = await pipeline("image-segmentation", MODEL, {
      dtype: "q8",
      progress_callback: (p: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (p.status !== "progress" || !p.file || !p.total) return;
        files.set(p.file, { loaded: p.loaded ?? 0, total: p.total });
        const all = [...files.values()];
        const loaded = all.reduce((s, f) => s + f.loaded, 0);
        const total = all.reduce((s, f) => s + f.total, 0);
        onProgress?.(Math.round((loaded / total) * 100));
      },
    });
    return seg as unknown as Segmenter;
  })();
  segmenterPromise.catch(() => (segmenterPromise = null));
  return segmenterPromise;
}

// Contour simplifié (moins de points, même forme à l'œil).
function simplify(points: [number, number][], tolerance: number): [number, number][] {
  if (points.length <= 4) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let best = -1;
    let bestDist = tolerance;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * points[i][0] - dx * points[i][1] + bx * ay - by * ax) / len;
      if (d > bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (best > 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

// Un contour est fermé (premier point = dernier) : on le coupe en deux
// au point le plus éloigné du départ, puis on simplifie chaque moitié.
function simplifyRing(ring: [number, number][], tolerance: number): [number, number][] {
  const [x0, y0] = ring[0];
  let far = 0;
  ring.forEach(([x, y], i) => {
    if (Math.hypot(x - x0, y - y0) > Math.hypot(ring[far][0] - x0, ring[far][1] - y0)) far = i;
  });
  if (far === 0) return ring;
  const first = simplify(ring.slice(0, far + 1), tolerance);
  const second = simplify(ring.slice(far), tolerance);
  return [...first, ...second.slice(1)];
}

function ringArea(ring: [number, number][]) {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  return Math.abs(s / 2);
}

// Transforme le masque d'une catégorie (pixels 0/255) en contour normalisé.
function maskToOutline(mask: Uint8Array, width: number, height: number): { outline: Outline; area: number } {
  const gridW = 180;
  const gridH = Math.max(1, Math.round((gridW * height) / width));
  const values = new Float64Array(gridW * gridH);
  for (let gy = 0; gy < gridH; gy++) {
    const y0 = Math.floor((gy * height) / gridH);
    const y1 = Math.max(y0 + 1, Math.floor(((gy + 1) * height) / gridH));
    for (let gx = 0; gx < gridW; gx++) {
      const x0 = Math.floor((gx * width) / gridW);
      const x1 = Math.max(x0 + 1, Math.floor(((gx + 1) * width) / gridW));
      let on = 0;
      let n = 0;
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2, n++) if (mask[y * width + x] > 127) on++;
      values[gy * gridW + gx] = n ? on / n : 0;
    }
  }
  const [shape] = contours().size([gridW, gridH]).thresholds([0.5])(Array.from(values));
  const outline: Outline = [];
  let area = 0;
  for (const polygon of shape.coordinates) {
    const rings = polygon
      .map((ring) => simplifyRing(ring.map(([x, y]) => [x / gridW, y / gridH] as [number, number]), 0.0025))
      .map((ring) => ring.map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)] as [number, number]));
    const outer = ringArea(rings[0]);
    if (outer < 0.0006) continue; // petites taches : on ignore
    area += outer;
    outline.push(rings.filter((r, i) => i === 0 || ringArea(r) > 0.0004));
  }
  return { outline, area };
}

export async function detectGarments(
  imageUrl: string,
  onStep: (step: { kind: "download"; percent: number } | { kind: "analyse" }) => void,
): Promise<DetectedItem[]> {
  const segment = await loadSegmenter((percent) => onStep({ kind: "download", percent }));
  onStep({ kind: "analyse" });
  const results = await segment(new URL(imageUrl, window.location.href).toString());

  // Regroupe les catégories (chaussure gauche + droite = « Chaussures »).
  const masks = new Map<ItemCategory, { data: Uint8Array; width: number; height: number }>();
  for (const { label, mask } of results) {
    const category = label ? labelToCategory[label] : undefined;
    if (!category) continue;
    const data = mask.channels === 1 ? Uint8Array.from(mask.data) : Uint8Array.from({ length: mask.width * mask.height }, (_, i) => mask.data[i * mask.channels]);
    const existing = masks.get(category);
    if (existing) for (let i = 0; i < data.length; i++) existing.data[i] = Math.max(existing.data[i], data[i]);
    else masks.set(category, { data, width: mask.width, height: mask.height });
  }

  const items: DetectedItem[] = [];
  for (const [category, { data, width, height }] of masks) {
    const { outline, area } = maskToOutline(data, width, height);
    // Un vêtement (haut, robe, pantalon…) tout petit est sûrement une erreur du modèle.
    const minArea = ["haut", "robe", "jupe", "pantalon"].includes(category) ? 0.012 : 0.0006;
    if (outline.length && area >= minArea) items.push({ category, outline, area });
  }
  // Du haut vers le bas de la silhouette.
  const top = (o: Outline) => Math.min(...o.flatMap((p) => p[0].map(([, y]) => y)));
  return items.sort((a, b) => top(a.outline) - top(b.outline));
}
