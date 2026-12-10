import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Garment } from "@/components/Garment";
import { LookActions } from "@/components/LookActions";
import { LookCard, styleBackdrops, ticketNumber } from "@/components/LookCard";
import { Wardrobe } from "@/components/Wardrobe";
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

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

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
  const total = look.articles.reduce((sum, a) => sum + (a.price ?? 0), 0);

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
          className="group self-start rounded-[2rem] px-4 pt-6 lg:sticky lg:top-24"
          style={{ backgroundColor: styleBackdrops[look.styles[0]] ?? "#ece4d6" }}
        >
          <Wardrobe articles={look.articles} size="large" animateIn />
          <p className="pb-3 pt-2 text-center font-hand text-xl text-ink/60">Fais bouger les cintres…</p>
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
            {look.articles.map((article) => {
              const shop = shops[article.shop];
              return (
                <li
                  key={article.id}
                  className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-ink/10 transition hover:ring-ink/30"
                >
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-sand/70 p-1">
                    <Garment article={article} className="max-h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">{article.name}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-sm text-ink/60">
                      <span
                        className="rounded px-1.5 py-px text-[11px] font-bold uppercase tracking-wide text-white"
                        style={{ backgroundColor: shop.color }}
                      >
                        {shop.name}
                      </span>
                      {article.price !== undefined && <span>env. {euro.format(article.price)}</span>}
                    </p>
                  </div>
                  <a
                    href={articleUrl(article)}
                    target="_blank"
                    rel="noopener noreferrer"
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
              <span className="font-serif text-2xl font-bold">env. {euro.format(total)}</span>
            </p>
          )}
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
