import { ProductPhoto } from "@/components/ProductPhoto";
import type { Alternative } from "@/lib/alternatives";
import { colorName } from "@/lib/filters";
import { articleUrl, shops } from "@/lib/shops";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

// Petite liste repliable sous chaque pièce d'un look : 2 ou 3 pièces qui
// ressemblent, à un autre prix (les moins chères en premier).
export function Alternatives({ alternatives }: { alternatives: Alternative[] }) {
  if (alternatives.length === 0) return null;
  const cheaper = alternatives.filter((a) => a.difference < 0);
  const label =
    cheaper.length > 0
      ? `${cheaper.length === 1 ? "1 pièce qui ressemble, moins chère" : `${cheaper.length} pièces qui ressemblent, moins chères`} (dès ${euro.format(cheaper[0].product.price)})`
      : `${alternatives.length === 1 ? "1 pièce qui ressemble" : `${alternatives.length} pièces qui ressemblent`}, à un autre prix`;

  return (
    <details className="group/alt mt-2 rounded-[1.2rem] border border-ink/10 bg-white/50">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2 text-sm font-bold text-rose [&::-webkit-details-marker]:hidden">
        <span aria-hidden className="transition group-open/alt:rotate-90">›</span>
        {label}
      </summary>
      <ul className="grid gap-2 px-3 pb-3 sm:grid-cols-3">
        {alternatives.map(({ product, article, difference }) => {
          const shop = shops[product.shop];
          return (
            <li key={product.id}>
              <a
                href={articleUrl(article)}
                target="_blank"
                rel="sponsored noopener"
                className="flex h-full gap-3 rounded-xl bg-white/80 p-2 transition hover:bg-white sm:flex-col sm:gap-2"
              >
                <ProductPhoto article={article} width={240} className="h-20 w-16 shrink-0 rounded-lg sm:aspect-[3/4] sm:h-auto sm:w-full" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-xs font-bold leading-snug">{product.name}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink/60">
                    <span
                      className="rounded px-1 py-px text-[10px] font-bold uppercase tracking-wide text-white"
                      style={{ backgroundColor: shop.color }}
                    >
                      {shop.name}
                    </span>
                    <span className="font-semibold text-ink">{euro.format(product.price)}</span>
                    <span
                      className={`rounded-full px-1.5 py-px text-[10px] font-bold ${
                        difference < 0 ? "bg-emerald-100 text-emerald-800" : "bg-ink/5 text-ink/60"
                      }`}
                    >
                      {difference < 0 ? "−" : "+"}
                      {euro.format(Math.abs(difference))}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11px] text-ink/50">{colorName(product.colorFamily)}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
