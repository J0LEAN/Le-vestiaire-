import { ProductPhoto } from "@/components/ProductPhoto";
import type { Article, ArticleCategory } from "@/lib/types";

// Ordre d'affichage : la pièce principale d'abord (robe, veste, haut…).
const order: ArticleCategory[] = ["robe", "veste", "haut", "bas", "chaussures", "sac", "accessoire"];

export function sortForDisplay(articles: Article[]) {
  return [...articles].sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
}

// Mosaïque de photos d'un look : une grande photo et deux petites.
export function LookPhotos({ articles, priority = false }: { articles: Article[]; priority?: boolean }) {
  const sorted = sortForDisplay(articles);
  const [main, ...rest] = sorted;
  const side = rest.slice(0, 2);
  const more = rest.length - side.length;

  return (
    <div className="grid aspect-[4/3.6] grid-cols-[1.6fr_1fr] gap-2">
      {main && <ProductPhoto article={main} width={480} priority={priority} className="h-full w-full rounded-[1.1rem]" />}
      <div className="grid grid-rows-2 gap-2">
        {side.map((article, i) => (
          <div key={article.id} className="relative overflow-hidden rounded-[1.1rem]">
            <ProductPhoto article={article} width={300} className="h-full w-full" />
            {i === side.length - 1 && more > 0 && (
              <span className="absolute bottom-1.5 right-1.5 rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-extrabold text-ink backdrop-blur">
                +{more}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
