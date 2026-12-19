import { useId } from "react";
import type { Article, Pattern, Shape } from "@/lib/types";

// Dessins des articles, en SVG : les vêtements pendent sur un cintre,
// les sacs à un crochet, les chaussures et accessoires sont posés sur l'étagère.

export type Zone = "cintre" | "crochet" | "etagere";

const hanging: Shape[] = [
  "tshirt", "chemise", "pull", "sweat", "debardeur", "blazer", "manteau", "blouson",
  "robe", "robe-longue", "jupe", "pantalon", "short", "combinaison", "echarpe",
];

export function zoneOf(shape: Shape): Zone {
  if (hanging.includes(shape)) return "cintre";
  if (shape === "sac" || shape === "tote") return "crochet";
  return "etagere";
}

// Assombrit une couleur #rrggbb (pour les contours et les ombres).
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 - amount))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 170;
}

function PatternDef({ id, pattern, color, accent }: { id: string; pattern: Pattern; color: string; accent: string }) {
  switch (pattern) {
    case "rayures":
      return (
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill={color} />
          <rect width="10" height="3.5" fill={accent} />
        </pattern>
      );
    case "pois":
      return (
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={color} />
          <circle cx="3" cy="3" r="1.8" fill={accent} />
          <circle cx="9" cy="9" r="1.8" fill={accent} />
        </pattern>
      );
    case "fleurs":
      return (
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill={color} />
          {[
            [5, 5],
            [14, 13],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`} fill={accent}>
              <circle cx={x - 1.8} cy={y} r="1.6" />
              <circle cx={x + 1.8} cy={y} r="1.6" />
              <circle cx={x} cy={y - 1.8} r="1.6" />
              <circle cx={x} cy={y + 1.8} r="1.6" />
              <circle cx={x} cy={y} r="1.1" fill="#f6e7a1" />
            </g>
          ))}
        </pattern>
      );
    case "carreaux":
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill={color} />
          <rect width="14" height="4" y="5" fill={accent} opacity="0.55" />
          <rect width="4" height="14" x="5" fill={accent} opacity="0.55" />
        </pattern>
      );
    case "denim":
      return (
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="6" height="6" fill={color} />
          <rect width="6" height="1.2" fill={shade(color, -0.25)} opacity="0.5" />
        </pattern>
      );
    case "cotele":
      return (
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
          <rect width="5" height="5" fill={color} />
          <rect width="1.4" height="5" fill={shade(color, 0.12)} />
        </pattern>
      );
    case "leopard":
      return (
        <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={color} />
          <ellipse cx="5" cy="5" rx="3" ry="2.2" fill="none" stroke={accent} strokeWidth="1.4" />
          <ellipse cx="15" cy="14" rx="3.2" ry="2.4" fill="none" stroke={accent} strokeWidth="1.4" />
          <circle cx="14" cy="4" r="1.2" fill={accent} />
          <circle cx="4" cy="15" r="1.2" fill={accent} />
        </pattern>
      );
    default:
      return null;
  }
}

// Le cintre en bois, commun à tous les vêtements.
function Hanger() {
  return (
    <g>
      <path d="M60 22 V16 C60 13 66 12.5 66 7.5 A6 6 0 0 0 54 7.5" fill="none" stroke="#7d7d7d" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M60 21 L20 39 Q16 42 21 43 L99 43 Q104 42 100 39 Z" fill="#c8915c" stroke="#9c6a3c" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M26 41 L94 41" stroke="#e2b588" strokeWidth="1" />
    </g>
  );
}

// Formes des vêtements sur cintre (cadre 120 × 170).
function hangingPaths(shape: Shape): { body: string; details?: string[]; dots?: [number, number][] } {
  switch (shape) {
    case "tshirt":
      return {
        body: "M42 40 Q60 52 78 40 L100 50 L108 70 L92 76 L86 66 L86 128 L34 128 L34 66 L28 76 L12 70 L20 50 Z",
        details: ["M48 42 Q60 52 72 42"],
      };
    case "chemise":
      return {
        body: "M42 40 Q60 46 78 40 L98 48 L106 120 L94 122 L86 74 L86 134 L34 134 L34 74 L26 122 L14 120 L22 48 Z",
        details: ["M48 40 L60 54 L72 40", "M60 54 L60 134", "M94 118 L106 116", "M14 116 L26 118"],
        dots: [[63, 66], [63, 82], [63, 98], [63, 114]],
      };
    case "pull":
      return {
        body: "M44 40 Q60 54 76 40 L98 48 L108 118 L94 122 L86 74 L88 132 L32 132 L34 74 L26 122 L12 118 L22 48 Z",
        details: ["M47 42 Q60 56 73 42", "M33 124 L87 124", "M94 114 L107 111", "M13 111 L26 114"],
      };
    case "sweat":
      return {
        body: "M44 40 Q60 52 76 40 L98 48 L108 118 L94 122 L86 74 L88 132 L32 132 L34 74 L26 122 L12 118 L22 48 Z",
        details: ["M40 40 Q60 74 80 40", "M44 96 L76 96 L80 116 L40 116 Z", "M56 52 L54 70", "M64 52 L66 70", "M33 124 L87 124"],
      };
    case "debardeur":
      return {
        body: "M46 40 Q47 58 38 66 L36 128 L84 128 L82 66 Q73 58 74 40 L68 40 Q60 62 52 40 Z",
      };
    case "blazer":
      return {
        body: "M42 40 Q60 44 78 40 L98 48 L106 124 L94 126 L86 76 L88 140 L32 140 L34 76 L26 126 L14 124 L22 48 Z",
        details: ["M46 40 L60 100 L74 40", "M46 40 L52 62 L46 66", "M74 40 L68 62 L74 66", "M40 112 L52 112", "M68 112 L80 112", "M60 100 L60 140"],
        dots: [[63, 108], [63, 122]],
      };
    case "manteau":
      return {
        body: "M42 40 Q60 44 78 40 L98 48 L108 132 L96 134 L88 80 L94 162 L26 162 L32 80 L24 134 L12 132 L22 48 Z",
        details: ["M46 40 L60 82 L74 40", "M30 104 L90 104", "M30 110 L90 110", "M60 82 L60 162"],
        dots: [[66, 92], [66, 124], [66, 140]],
      };
    case "blouson":
      return {
        body: "M42 40 Q60 46 78 40 L98 48 L106 118 L94 120 L86 72 L86 116 L34 116 L34 72 L26 120 L14 118 L22 48 Z",
        details: ["M46 40 L54 54 L60 50 L66 54 L74 40", "M60 50 L60 116", "M38 64 L54 64 L54 76 L38 76 Z", "M66 64 L82 64 L82 76 L66 76 Z", "M34 106 L86 106"],
        dots: [[63, 62], [63, 80], [63, 96]],
      };
    case "robe":
      return {
        body: "M48 40 Q60 50 72 40 L76 66 Q74 74 78 80 L98 134 Q60 144 22 134 L42 80 Q46 74 44 66 Z",
        details: ["M43 78 Q60 84 77 78", "M48 40 L48 34", "M72 40 L72 34"],
      };
    case "robe-longue":
      return {
        body: "M48 40 Q60 50 72 40 L76 66 Q74 74 78 80 L100 162 Q60 170 20 162 L42 80 Q46 74 44 66 Z",
        details: ["M43 78 Q60 84 77 78", "M48 40 L48 34", "M72 40 L72 34"],
      };
    case "jupe":
      return {
        body: "M38 46 L82 46 L82 54 L100 118 Q60 128 20 118 L38 54 Z",
        details: ["M38 54 L82 54", "M60 56 L56 120", "M42 46 L42 40", "M78 46 L78 40"],
      };
    case "pantalon":
      return {
        body: "M38 46 L82 46 L86 162 L64 162 L60 78 L56 162 L34 162 Z",
        details: ["M38 54 L82 54", "M60 54 L60 78", "M44 60 Q50 70 58 60", "M42 46 L42 40", "M78 46 L78 40"],
      };
    case "short":
      return {
        body: "M38 46 L82 46 L88 102 L64 104 L60 76 L56 104 L32 102 Z",
        details: ["M38 54 L82 54", "M60 54 L60 76", "M42 46 L42 40", "M78 46 L78 40"],
      };
    case "combinaison":
      return {
        body: "M48 40 Q60 50 72 40 L76 72 L82 162 L64 162 L60 108 L56 162 L38 162 L44 72 Z",
        details: ["M44 76 L76 76", "M48 40 L48 34", "M72 40 L72 34"],
      };
    case "echarpe":
      return {
        body: "M44 40 L56 40 L58 150 L46 150 Z M64 40 L76 40 L76 128 L64 128 Z",
        details: ["M46 150 L46 158 M50 150 L50 158 M54 150 L54 158 M58 150 L58 158", "M64 128 L64 136 M68 128 L68 136 M72 128 L72 136 M76 128 L76 136"],
      };
    default:
      return { body: "" };
  }
}

// Formes des objets posés ou accrochés (cadre 120 × 90 pour l'étagère).
function shelfPaths(shape: Shape): { body: string; accentPart?: string; details?: string[] } {
  switch (shape) {
    case "baskets":
      return {
        body: "M10 74 Q8 52 26 50 L50 46 Q62 46 70 56 L100 62 Q112 66 112 74 Z",
        accentPart: "M8 74 L112 74 L112 82 Q60 86 8 82 Z",
        details: ["M36 50 L42 62", "M44 48 L50 60", "M30 66 L96 68"],
      };
    case "bottines":
      return {
        body: "M30 16 L58 16 L60 54 L98 62 Q110 66 110 76 L26 76 Q28 46 30 16 Z",
        accentPart: "M26 76 L110 76 L110 82 L26 82 Z",
        details: ["M30 22 L58 22"],
      };
    case "escarpins":
      return {
        body: "M14 74 L22 50 Q46 62 70 56 Q94 50 108 64 L106 74 L94 74 Q86 64 64 68 L26 74 Z",
        accentPart: "M22 74 L28 74 L26 86 L22 86 Z",
      };
    case "sandales":
      return {
        body: "M12 72 Q12 66 22 66 L100 68 Q110 69 110 74 L110 80 L12 80 Z",
        accentPart: "M12 80 L110 80 L110 84 L12 84 Z",
        details: ["M28 67 Q40 44 56 67", "M62 68 Q76 50 90 68", "M44 54 Q62 48 80 56", "M96 68 L104 58"],
      };
    case "mocassins":
      return {
        body: "M12 76 Q10 58 30 56 L72 54 Q100 54 110 70 L110 76 Z",
        accentPart: "M10 76 L110 76 L110 82 L10 82 Z",
        details: ["M60 60 Q78 56 96 62", "M70 64 L84 64"],
      };
    case "pochette":
      return {
        body: "M14 46 L106 46 L106 84 L14 84 Z",
        accentPart: "M14 46 L106 46 L60 70 Z",
        details: ["M58 66 L62 66"],
      };
    case "chapeau":
      return {
        body: "M8 80 Q60 66 112 80 Q60 90 8 80 Z M36 76 Q36 40 60 40 Q84 40 84 76 Z",
        accentPart: "M36 66 Q60 60 84 66 L84 74 Q60 68 36 74 Z",
      };
    case "casquette":
      return {
        body: "M22 74 Q22 40 58 40 Q90 40 90 70 L112 78 Q100 84 86 80 L22 80 Z",
        accentPart: "M54 40 Q58 36 62 40 Z",
      };
    case "lunettes":
      return {
        body: "M14 60 Q14 78 32 78 Q50 78 50 60 Z M70 60 Q70 78 88 78 Q106 78 106 60 Z",
        details: ["M50 62 Q60 56 70 62", "M14 60 L8 56", "M106 60 L112 56"],
      };
    case "collier":
      return {
        body: "M60 76 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0",
        details: ["M28 40 Q32 72 54 74", "M92 40 Q88 72 66 74"],
      };
    case "ceinture":
      return {
        body: "M6 64 L114 64 L114 76 L6 76 Z",
        accentPart: "M46 60 L66 60 L66 80 L46 80 Z",
        details: ["M52 66 L60 66 L60 74 L52 74 Z"],
      };
    default:
      return { body: "" };
  }
}

// Sacs accrochés par la anse (cadre 120 × 150).
function hookPaths(shape: Shape): { body: string; strap: string; details?: string[] } {
  if (shape === "tote") {
    return {
      body: "M24 70 L96 70 L100 146 L20 146 Z",
      strap: "M40 70 Q44 18 60 18 Q76 18 80 70",
      details: ["M24 84 L96 84"],
    };
  }
  return {
    body: "M30 74 L90 74 Q100 74 100 86 L102 132 Q102 140 94 140 L26 140 Q18 140 18 132 L20 86 Q20 74 30 74 Z",
    strap: "M42 74 Q44 18 60 18 Q76 18 78 74",
    details: ["M20 96 L100 96", "M56 96 L64 96 L64 106 L56 106 Z"],
  };
}

export function Garment({
  article,
  className,
}: {
  article: Pick<Article, "name" | "shape" | "color" | "accent" | "pattern">;
  className?: string;
}) {
  const rawId = useId();
  const id = `p${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const zone = zoneOf(article.shape);
  const color = article.color;
  const accent = article.accent ?? (isLight(color) ? shade(color, 0.35) : "#f4eee3");
  const pattern = article.pattern ?? "uni";
  const fill = pattern === "uni" ? color : `url(#${id})`;
  const line = shade(color, 0.38);
  const defs = pattern !== "uni" && <defs><PatternDef id={id} pattern={pattern} color={color} accent={accent} /></defs>;

  if (zone === "cintre") {
    const { body, details = [], dots = [] } = hangingPaths(article.shape);
    return (
      <svg viewBox="0 0 120 170" className={className} role="img" aria-label={article.name}>
        {defs}
        <Hanger />
        <path d={body} fill={fill} stroke={line} strokeWidth="1.6" strokeLinejoin="round" />
        {/* léger relief */}
        <path d={body} fill="url(#garment-shine)" opacity="0.5" />
        {details.map((d) => (
          <path key={d} d={d} fill="none" stroke={line} strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
        ))}
        {dots.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill={line} />
        ))}
      </svg>
    );
  }

  if (zone === "crochet") {
    const { body, strap, details = [] } = hookPaths(article.shape);
    return (
      <svg viewBox="0 0 120 150" className={className} role="img" aria-label={article.name}>
        {defs}
        <path d="M54 7.5 A6 6 0 0 1 66 7.5 C66 12 60 13 60 18" fill="none" stroke="#7d7d7d" strokeWidth="2.2" strokeLinecap="round" />
        <path d={strap} fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" />
        <path d={body} fill={fill} stroke={line} strokeWidth="1.6" strokeLinejoin="round" />
        <path d={body} fill="url(#garment-shine)" opacity="0.5" />
        {details.map((d) => (
          <path key={d} d={d} fill="none" stroke={line} strokeWidth="1.3" opacity="0.8" />
        ))}
      </svg>
    );
  }

  const { body, accentPart, details = [] } = shelfPaths(article.shape);
  return (
    <svg viewBox="0 0 120 90" className={className} role="img" aria-label={article.name}>
      {defs}
      <path d={body} fill={fill} stroke={line} strokeWidth="1.6" strokeLinejoin="round" fillRule="evenodd" />
      {accentPart && <path d={accentPart} fill={accent} stroke={line} strokeWidth="1.2" strokeLinejoin="round" />}
      {details.map((d) => (
        <path key={d} d={d} fill="none" stroke={line} strokeWidth="1.4" strokeLinecap="round" />
      ))}
    </svg>
  );
}

// Dégradé partagé qui donne du volume aux vêtements. À placer une fois par page.
export function GarmentDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="garment-shine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.18" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
      </defs>
    </svg>
  );
}
