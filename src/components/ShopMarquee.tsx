import { products } from "@/data/products";

// Bandeau prune qui défile avec les marques des pièces du catalogue (le nom de
// la marque est la partie avant « – » dans le nom de l'article).
export function ShopMarquee() {
  const names = [...new Set(Object.values(products).map((p) => p.name.split(" – ")[0]))].slice(0, 16);
  const row = [...names, ...names];
  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="overflow-hidden rounded-full bg-ink py-2.5 text-cream shadow-[0_12px_30px_rgb(38_18_31/0.25)]" aria-label={`Marques : ${names.join(", ")}`}>
        <ul className="marquee flex w-max gap-6 pr-6 text-sm font-bold" aria-hidden="true">
          {[...row, ...row].map((name, i) => (
            <li key={i} className="flex items-center gap-6 whitespace-nowrap">
              {name}
              <span className="text-halo-rose">✦</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
