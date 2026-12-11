import { products } from "@/data/products";

// Bandeau qui défile avec les marques des pièces du catalogue (le nom de la
// marque est la partie avant « – » dans le nom de l'article).
export function ShopMarquee() {
  const names = [...new Set(Object.values(products).map((p) => p.name.split(" – ")[0]))].slice(0, 16);
  const row = [...names, ...names];
  return (
    <div className="-rotate-1 border-y-2 border-ink bg-butter py-3" aria-label={`Marques : ${names.join(", ")}`}>
      <div className="flex overflow-hidden">
        <ul className="marquee flex shrink-0 gap-10 pr-10 font-serif text-2xl font-extrabold uppercase tracking-tight" aria-hidden="true">
          {[...row, ...row].map((name, i) => (
            <li key={i} className="flex items-center gap-10 whitespace-nowrap">
              {name}
              <span className="text-rose">✺</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
