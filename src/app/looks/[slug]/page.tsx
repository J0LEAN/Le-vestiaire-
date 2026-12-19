import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyAllButton } from "@/components/BuyAllButton";
import { Alternatives } from "@/components/Alternatives";
import { LookActions } from "@/components/LookActions";
import { LookCard, styleBackdrops, ticketNumber } from "@/components/LookCard";
import { sortForDisplay } from "@/components/LookPhotos";
import { ProductPhoto } from "@/components/ProductPhoto";
import { CATALOGUE_CHECKED_AT } from "@/data/products";
import { alternativesFor, smallBudgetTotal } from "@/lib/alternatives";
import { colorName, lookTotal, materialName } from "@/lib/filters";
import { articleUrl, shops } from "@/lib/shops";
import { getEvents, getLookBySlug, getLooks, getStyles } from "@/lib/looks";

// La page attend de connaître le look avant de s'afficher (et renvoie une
// vraie erreur 404 pour un look inconnu).
export const instant = false;

// Les looks d'exemple sont connus d'avance : leurs pages sont préparées à l'avance.
export async function generateStaticParams() {
  const looks = await getLooks();
  return looks.map((look) => ({ slug: look.slug }));
}

export async function generateMetadata({ params }: PageProps<"/looks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const look = await getLookBySlug(slug);
  if (!look) return { title: "Look introuvable · Le vestiaire" };
  return { title: `${look.title} · Le vestiaire`, description: look.description };
}

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export default async function LookPage({ params }: PageProps<"/looks/[slug]">) {
  const { slug } = await params;
  const [look, styles, events, allLooks] = await Promise.all([
    getLookBySlug(slug),
    getStyles(),
    getEvents(),
    getLooks(),
  ]);
  if (!look) notFound();

  const lookStyles = styles.filter((s) => look.styles.includes(s.slug));
  const lookEvents = events.filter((e) => look.events.includes(e.slug));
  const total = lookTotal(look);
  const smallBudget = smallBudgetTotal(look);
  const checkedAt = new Date(CATALOGUE_CHECKED_AT).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  // Looks qui partagent au moins un style ou un événement.
  const similar = allLooks
    .filter(
      (other) =>
        other.id !== look.id &&
        (other.styles.some((s) => look.styles.includes(s)) || other.events.some((e) => look.events.includes(e))),
    )
    .sort(
      (a, b) =>
        b.styles.filter((s) => look.styles.includes(s)).length - a.styles.filter((s) => look.styles.includes(s)).length,
    )
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/looks" className="lv-btn glass inline-block rounded-full px-4 py-2 text-sm font-bold">
        ← Retour au vestiaire
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* La tenue sur son portant */}
        <div
          className="glass self-start rounded-[2.5rem] p-3 lg:sticky lg:top-28"
        >
          <div
            className="grid grid-cols-2 gap-2 rounded-[2rem] p-2"
            style={{ backgroundColor: styleBackdrops[look.styles[0]] ?? "#fbf4f7" }}
          >
            {sortForDisplay(look.articles).map((article, i) => (
              <a
                key={article.id}
                href={articleUrl(article)}
                target="_blank"
                rel="sponsored noopener"
                className="group/photo relative aspect-[3/4] overflow-hidden rounded-[1.4rem]"
              >
                <ProductPhoto
                  article={article}
                  width={480}
                  priority={i < 3}
                  className="h-full w-full transition duration-500 group-hover/photo:scale-[1.03]"
                />
                <span className="absolute inset-x-2 bottom-2 truncate rounded-full bg-white/85 px-3 py-1 text-xs font-bold shadow-sm backdrop-blur">
                  {article.name}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div>
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">
            Tenue {ticketNumber(look)}
          </span>
          <h1 className="mt-4 font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.02em] sm:text-6xl">{look.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">{look.description}</p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {lookStyles.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/looks?style=${s.slug}`}
                  className="lv-btn block rounded-full bg-ink px-3.5 py-1.5 text-sm font-bold text-cream hover:bg-rose"
                >
                  {s.name}
                </Link>
              </li>
            ))}
            {lookEvents.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/looks?evenement=${e.slug}`}
                  className="lv-btn block rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-bold hover:bg-white"
                >
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <LookActions look={look} variant="large" />
          </div>

          <h2 className="mt-10 font-serif text-3xl font-semibold tracking-tight">
            Les pièces <em className="text-rose not-italic">du look</em>
          </h2>
          <ul className="mt-4 space-y-3">
            {sortForDisplay(look.articles).map((article) => {
              const shop = shops[article.shop];
              return (
                <li key={article.id} className="glass rounded-[1.5rem] p-3 transition hover:bg-white/80">
                  <div className="flex items-center gap-4">
                    <ProductPhoto article={article} width={160} className="h-20 w-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-snug">{article.name}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/60">
                        <span
                          className="rounded px-1.5 py-px text-[11px] font-bold uppercase tracking-wide text-white"
                          style={{ backgroundColor: shop.color }}
                        >
                          {shop.name}
                        </span>
                        {article.price !== undefined && (
                          <span className="font-semibold text-ink">{euro.format(article.price)}</span>
                        )}
                        {article.colorFamily && <span>· {colorName(article.colorFamily)}</span>}
                      </p>
                      {article.composition && (
                        <p className="mt-0.5 text-xs text-ink/50">
                          {materialName(article.material)} · {article.composition}
                        </p>
                      )}
                  </div>
                  <a
                    href={articleUrl(article)}
                    target="_blank"
                    rel="sponsored noopener"
                    className="lv-btn shrink-0 rounded-full bg-rose px-4 py-2 text-sm font-bold text-cream"
                  >
                    Voir <span className="hidden sm:inline">sur {shop.name}</span> ↗
                  </a>
                  </div>
                  <Alternatives alternatives={alternativesFor(article, look)} />
                </li>
              );
            })}
          </ul>
          {total > 0 && (
            <p className="mt-4 flex items-center justify-between rounded-full bg-ink px-6 py-3 font-bold text-cream">
              <span>Le look complet</span>
              <span className="font-serif font-semibold text-2xl">{euro.format(total)}</span>
            </p>
          )}
          {total > 0 && smallBudget.swapped > 0 && smallBudget.total < total && (
            <p className="mt-2 flex flex-wrap items-center justify-between gap-x-4 rounded-full border border-emerald-200 bg-emerald-50 px-6 py-2.5 text-sm font-bold text-emerald-900">
              <span>
                Version petit budget{" "}
                <span className="font-normal text-emerald-800/80">
                  ({smallBudget.swapped} pièce{smallBudget.swapped > 1 ? "s" : ""} remplacée{smallBudget.swapped > 1 ? "s" : ""} par une qui ressemble)
                </span>
              </span>
              <span>
                {euro.format(smallBudget.total)}{" "}
                <span className="font-normal">· {euro.format(total - smallBudget.total)} de moins</span>
              </span>
            </p>
          )}
          <div className="mt-3">
            <BuyAllButton
              items={look.articles.map((a) => ({ url: articleUrl(a), name: a.name }))}
              shopCount={new Set(look.articles.map((a) => a.shop)).size}
            />
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            Trop cher pour toi ?{" "}
            <Link href={`/budget?evenement=${look.events[0] ?? ""}&max=${Math.max(20, Math.floor(total / 10) * 10 - 10)}`} className="font-bold text-rose underline underline-offset-4">
              Trouve un look complet à ton budget
            </Link>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink/50">
            Prix relevés le {checkedAt} sur le site de la boutique : ils peuvent avoir changé depuis.
            Certains liens sont affiliés : si tu achètes après avoir cliqué, Le vestiaire peut toucher une
            petite commission, sans surcoût pour toi.
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Dans le <em className="text-rose not-italic">même esprit</em>
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((other) => (
              <LookCard key={other.id} look={other} styles={styles} events={events} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
