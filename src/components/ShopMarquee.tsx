import { shops } from "@/lib/shops";
import type { Look } from "@/lib/types";

// Bandeau discret qui défile avec les boutiques où l'on trouve vraiment les pièces
// des looks, des plus présentes aux moins présentes.
export function ShopMarquee({ looks }: { looks: Look[] }) {
  const names = topShops(looks, 16);
  const row = [...names, ...names];
  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="overflow-hidden border-y border-ink/10 py-3 text-ink-muted" aria-label={`Boutiques : ${names.join(", ")}`}>
        <ul className="marquee flex w-max gap-8 pr-8 text-sm font-semibold" aria-hidden="true">
          {[...row, ...row].map((name, i) => (
            <li key={i} className="flex items-center gap-8 whitespace-nowrap">
              {name}
              <span className="text-ink/25">·</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Les boutiques présentes dans le plus grand nombre de looks.
export function topShops(looks: Look[], limit: number): string[] {
  const counts = new Map<string, number>();
  for (const look of looks) {
    for (const name of new Set(look.articles.map((a) => shops[a.shop].name))) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name]) => name);
}
