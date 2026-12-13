import { products } from "@/data/products";

// Bandeau discret qui défile avec les marques des pièces du catalogue (le nom de
// la marque est la partie avant « – » dans le nom de l'article).
export function ShopMarquee() {
  const names = [...new Set(Object.values(products).map((p) => p.name.split(" – ")[0]))].slice(0, 16);
  const row = [...names, ...names];
  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="overflow-hidden border-y border-ink/10 py-3 text-ink-muted" aria-label={`Marques : ${names.join(", ")}`}>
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
