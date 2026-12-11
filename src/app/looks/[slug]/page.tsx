import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LookActions } from "@/components/LookActions";
import { LookCard, styleBackdrops, ticketNumber } from "@/components/LookCard";
import { sortForDisplay } from "@/components/LookPhotos";
import { ProductPhoto } from "@/components/ProductPhoto";
import { CATALOGUE_CHECKED_AT } from "@/data/products";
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
      <Link href="/looks" className="text-sm font-medium text-ink/60 hover:text-ink">
        ← Retour au vestiaire
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* La tenue sur son portant */}
        <div
          className="self-start rounded-[2rem] px-3 pt-3 lg:sticky lg:top-24"
          style={{ backgroundColor: styleBackdrops[look.styles[0]] ?? "#ece4d6" }}
        >
          <div className="grid grid-cols-2 gap-2 pb-4">
            {sortForDisplay(look.articles).map((article, i) => (
              <a
                key={article.id}
                href={articleUrl(article)}
                target="_blank"
                rel="sponsored noopener"
                className="group/photo relative aspect-[3/4] overflow-hidden rounded-2xl"
              >
                <ProductPhoto
                  article={article}
                  width={480}
                  priority={i < 3}
                  className="h-full w-full transition duration-500 group-hover/photo:scale-[1.03]"
                />
                <span className="absolute inset-x-2 bottom-2 truncate rounded-full bg-white/90 px-3 py-1 text-xs font-medium shadow-sm">
                  {article.name}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div>
          <span className="ticket inline-block bg-butter px-4 py-1 font-hand text-2xl">{ticketNumber(look)}</span>
          <h1 className="mt-3 font-serif text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">{look.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink/75">{look.description}</p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {lookStyles.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/looks?style=${s.slug}`}
                  className="block rounded-full border-2 border-ink px-3 py-1 text-sm font-medium transition hover:bg-ink hover:text-cream"
                >
                  {s.name}
                </Link>
              </li>
            ))}
            {lookEvents.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/looks?evenement=${e.slug}`}
                  className="block rounded-full bg-sand px-3 py-1 text-sm font-medium transition hover:bg-butter"
                >
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <LookActions look={look} variant="large" />
          </div>

          <h2 className="mt-10 font-serif text-3xl font-extrabold tracking-tight">Les pièces du look</h2>
          <ul className="mt-4 space-y-3">
            {sortForDisplay(look.articles).map((article) => {
              const shop = shops[article.shop];
              return (
                <li
                  key={article.id}
                  className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-ink/10 transition hover:ring-ink/30"
                >
                  <ProductPhoto article={article} width={160} className="h-20 w-16 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">{article.name}</p>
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
                    className="shrink-0 rounded-full border-2 border-ink px-3 py-1.5 text-sm font-medium transition hover:bg-ink hover:text-cream"
                  >
                    Voir <span className="hidden sm:inline">sur {shop.name}</span> ↗
                  </a>
                </li>
              );
            })}
          </ul>
          {total > 0 && (
            <p className="mt-4 flex items-center justify-between rounded-2xl bg-ink px-5 py-3 text-cream">
              <span>Le look complet</span>
              <span className="font-serif text-2xl font-bold">{euro.format(total)}</span>
            </p>
          )}
          <p className="mt-3 text-xs leading-relaxed text-ink/50">
            Prix relevés le {checkedAt} sur le site de la boutique : ils peuvent avoir changé depuis.
            Certains liens sont affiliés : si tu achètes après avoir cliqué, Le vestiaire peut toucher une
            petite commission, sans surcoût pour toi.
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <p className="font-hand text-2xl text-rose">Sur le même portant</p>
          <h2 className="font-serif text-4xl font-extrabold tracking-tight">Dans le même esprit</h2>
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
