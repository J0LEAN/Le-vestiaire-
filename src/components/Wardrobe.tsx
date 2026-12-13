import type { CSSProperties } from "react";
import { Garment, zoneOf } from "@/components/Garment";
import type { Article } from "@/lib/types";

// Un look présenté comme un petit vestiaire : les vêtements pendent sur le
// portant, les sacs à un crochet, chaussures et accessoires sont sur l'étagère.

type Size = "card" | "large";

// Largeur d'un vêtement selon le nombre de pièces sur le portant (en % du vestiaire).
const hangWidth = [0, 52, 42, 34, 29, 25, 22];
const sizes: Record<Size, { scale: number; shelf: number; height: string }> = {
  card: { scale: 1, shelf: 25, height: "min-h-[15rem] sm:min-h-[19rem]" },
  large: { scale: 1, shelf: 20, height: "min-h-[17rem] sm:min-h-[25rem]" },
};

export function Wardrobe({
  articles,
  size = "card",
  animateIn = false,
  sway = false,
}: {
  articles: Article[];
  size?: Size;
  animateIn?: boolean;
  sway?: boolean; // balancement permanent (accueil)
}) {
  const s = sizes[size];
  const onRail = articles.filter((a) => zoneOf(a.shape) !== "etagere");
  const onShelf = articles.filter((a) => zoneOf(a.shape) === "etagere");
  const hang = hangWidth[Math.min(onRail.length, 6)] * s.scale;

  return (
    <div className={`relative flex flex-col ${s.height}`}>
      {/* Le portant et ses deux supports */}
      <div className="rail absolute inset-x-3 top-3 z-0 h-2.5 rounded-full" />
      <div className="absolute left-2 top-1 h-6 w-1.5 rounded-full bg-[#7d7d7d]" />
      <div className="absolute right-2 top-1 h-6 w-1.5 rounded-full bg-[#7d7d7d]" />

      <div className="relative z-10 flex flex-1 items-start justify-center pt-2.5">
        {onRail.map((article, i) => {
          const isBag = zoneOf(article.shape) === "crochet";
          const style: CSSProperties = {
            animationDelay: animateIn ? `${i * 110}ms` : `${i * 70}ms`,
            zIndex: onRail.length - i,
          };
          return (
            <div
              key={article.id}
              className={`-mx-[1.5%] shrink-0 ${animateIn ? "slide-on-rail" : ""}`}
              style={{ ...style, width: `${isBag ? hang * 0.75 : hang}%` }}
            >
              <div
                className={sway ? "sway" : "hanger"}
                style={sway ? { animationDelay: `${-i * 1.3}s`, animationDuration: `${4.5 + (i % 3) * 0.7}s` } : { animationDelay: `${i * 90}ms` }}
              >
                <Garment article={article} className="h-auto w-full drop-shadow-[0_6px_6px_rgba(60,35,15,0.18)]" />
              </div>
            </div>
          );
        })}
      </div>

      {onShelf.length > 0 && (
        <div className="relative z-20">
          <div className="flex items-end justify-center gap-1 px-4">
            {onShelf.map((article) => (
              <div key={article.id} className="shrink-0" style={{ width: `${s.shelf}%` }}>
                <Garment article={article} className="h-auto w-full drop-shadow-[0_3px_2px_rgba(60,35,15,0.25)]" />
              </div>
            ))}
          </div>
          <div className="shelf mx-2 h-3 rounded-sm" />
        </div>
      )}
    </div>
  );
}
