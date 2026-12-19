import type { Silhouette } from "@/lib/silhouettes";

// Petit dessin au trait d'une silhouette, calculé depuis la largeur des
// épaules, de la taille et des hanches. Volontairement simple et neutre.

type Pt = [number, number];

// Courbe douce qui passe par tous les points (Catmull-Rom → Bézier).
function smooth(points: Pt[]): string {
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function SilhouetteFigure({
  shape,
  className,
  highlight = true,
}: {
  shape: Silhouette["shape"];
  className?: string;
  highlight?: boolean; // petits traits qui montrent épaules, taille et hanches
}) {
  const cx = 60;
  const half = 44;
  const s = shape.shoulders * half;
  const w = shape.waist * half;
  const h = shape.hips * half;
  const bust = Math.max(w, s * 0.86);
  // Côté gauche, de l'épaule à la cheville ; le côté droit est le miroir.
  const left: Pt[] = [
    [cx - 7, 50],
    [cx - s * 0.75, 58],
    [cx - s, 66],
    [cx - bust, 96],
    [cx - w - (shape.belly ? 2 : 0), shape.belly ? 128 : 124],
    [cx - h, 160],
    [cx - h * 0.72, 214],
    [cx - h * 0.42, 266],
  ];
  const right = left.map(([x, y]) => [2 * cx - x, y] as Pt).reverse();
  const outline = smooth(left) + ` L ${cx - 3} 266 L ${cx} 188 L ${cx + 3} 266 L ` + smooth(right).slice(2);

  return (
    <svg viewBox="0 0 120 280" className={className} aria-hidden fill="none">
      <circle cx={cx} cy={27} r={15} fill="currentColor" opacity={0.12} />
      <circle cx={cx} cy={27} r={15} stroke="currentColor" strokeWidth={2} />
      <path d={`M ${cx - 6} 41 L ${cx - 7} 50 M ${cx + 6} 41 L ${cx + 7} 50`} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      <path d={outline + " Z"} fill="currentColor" opacity={0.12} />
      <path d={outline} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      {highlight && (
        <g stroke="#a8446a" strokeWidth={2.5} strokeLinecap="round" strokeDasharray="1 5">
          <line x1={cx - s - 6} y1={66} x2={cx + s + 6} y2={66} />
          <line x1={cx - w - 8} y1={shape.belly ? 128 : 124} x2={cx + w + 8} y2={shape.belly ? 128 : 124} />
          <line x1={cx - h - 6} y1={160} x2={cx + h + 6} y2={160} />
        </g>
      )}
    </svg>
  );
}
