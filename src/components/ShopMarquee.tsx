import { shops } from "@/lib/shops";

// Bandeau qui défile avec les boutiques où l'on trouve les pièces.
export function ShopMarquee() {
  const names = Object.values(shops).map((shop) => shop.name);
  const row = [...names, ...names];
  return (
    <div className="-rotate-1 border-y-2 border-ink bg-butter py-3" aria-label={`Boutiques : ${names.join(", ")}`}>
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
