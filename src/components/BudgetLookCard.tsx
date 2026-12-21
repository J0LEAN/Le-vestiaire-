import Link from "next/link";
import { BuyAllButton } from "@/components/BuyAllButton";
import { styleBackdrops } from "@/components/LookCard";
import { LookCover } from "@/components/LookCover";
import { LookPhotos, sortForDisplay } from "@/components/LookPhotos";
import { ProductPhoto } from "@/components/ProductPhoto";
import type { BudgetLook } from "@/lib/budget";
import { articleUrl, shops } from "@/lib/shops";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

// Une tenue complète dans le budget : photos, pièces avec leur prix, total,
// et un bouton pour tout acheter.
export function BudgetLookCard({ item, max }: { item: BudgetLook; max: number }) {
  const { look, total, original, replaced, removed } = item;
  const articles = sortForDisplay(look.articles);
  // La photo portée reste vraie tant que ses propres pièces n'ont pas été changées.
  const photoKept = original.articles.every((a) => a.proposed || look.articles.includes(a));
  const isAdapted = replaced.size > 0 || removed.length > 0;
  const savedFrom = original.articles.reduce((sum, a) => sum + (a.price ?? 0), 0);
  const shopCount = new Set(articles.map((a) => a.shop)).size;
  const left = Math.round((max - total) * 100) / 100;

  return (
    <article data-look-card className="glass flex min-w-0 flex-col rounded-[2rem] p-2.5">
      <Link
        href={`/looks/${original.slug}`}
        className="relative block overflow-hidden rounded-[1.5rem] p-2"
        style={{ backgroundColor: styleBackdrops[look.style] ?? "#fbf4f7" }}
        aria-label={`Voir le look d'origine : ${original.title}`}
      >
        {!photoKept ? <LookPhotos articles={articles} /> : <LookCover look={original} />}
      </Link>

      <div className="flex flex-1 flex-col gap-3 px-2.5 pb-2 pt-3.5">
        <div>
          <p className="text-[13px] font-bold text-ink-muted">
            {!isAdapted
              ? "Prêt à porter tel quel"
              : replaced.size > 0
                ? `Version petit prix · ${replaced.size} ${replaced.size > 1 ? "pièces remplacées" : "pièce remplacée"}`
                : "Version petit prix"}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-semibold leading-tight tracking-tight">
            <Link href={`/looks/${original.slug}`} className="hover:text-rose">
              {look.title}
            </Link>
          </h3>
        </div>

        <ul className="space-y-1.5">
          {articles.map((article) => (
            <li key={article.id}>
              <a
                href={articleUrl(article)}
                target="_blank"
                rel="sponsored noopener"
                className="flex items-center gap-3 rounded-2xl p-1.5 transition hover:bg-white/80"
              >
                <ProductPhoto article={article} width={120} className="h-12 w-10 shrink-0 rounded-lg" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold leading-snug">{article.name}</span>
                  <span className="block text-xs text-ink-muted">
                    {shops[article.shop].name}
                    {article.proposed && " · pour compléter"}
                    {replaced.has(article.id) && <span className="font-bold text-rose"> · moins chère</span>}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold">
                  {article.price !== undefined ? euro.format(article.price) : "—"}
                </span>
              </a>
            </li>
          ))}
        </ul>
        {removed.length > 0 && (
          <p className="px-1.5 text-xs text-ink-muted">Sans l&apos;accessoire du look d&apos;origine : {removed.join(", ")}</p>
        )}

        <div className="mt-auto space-y-3">
          <p className="flex items-baseline justify-between rounded-full bg-ink px-5 py-2.5 font-bold text-cream">
            <span className="text-sm">Le look complet</span>
            <span className="font-serif text-xl font-semibold">{euro.format(total)}</span>
          </p>
          <p className="text-center text-xs text-ink-muted">
            {left > 0 ? `Il te reste ${euro.format(left)} sur ton budget` : "Pile ton budget"}
            {isAdapted && ` · au lieu de ${euro.format(savedFrom)} pour le look d'origine`}
          </p>
          <BuyAllButton items={articles.filter((a) => !a.unavailable).map((a) => ({ url: articleUrl(a), name: a.name }))} shopCount={shopCount} />
        </div>
      </div>
    </article>
  );
}
