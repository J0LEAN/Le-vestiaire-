import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleSwatch } from "@/components/ArticleSwatch";
import { LookCard } from "@/components/LookCard";
import { getEvents, getLookBySlug, getLooks, getStyles } from "@/lib/looks";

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
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/looks" className="text-sm text-ink/60 hover:text-ink">
        ← Tous les looks
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* La tenue en un coup d'œil */}
        <div className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl bg-ink/5 ring-1 ring-ink/5">
          {look.articles.map((article) => (
            <ArticleSwatch key={article.id} article={article} />
          ))}
        </div>

        <div>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{look.title}</h1>
          <p className="mt-4 text-lg text-ink/70">{look.description}</p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {lookStyles.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/looks?style=${s.slug}`}
                  className="block rounded-full border border-ink/15 bg-white px-3 py-1 text-sm transition hover:border-ink"
                >
                  {s.name}
                </Link>
              </li>
            ))}
            {lookEvents.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/looks?evenement=${e.slug}`}
                  className="block rounded-full bg-sand px-3 py-1 text-sm transition hover:bg-ink hover:text-cream"
                >
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {/* Boutons provisoires : ils deviendront actifs avec les comptes. */}
            <button
              type="button"
              disabled
              title="Bientôt disponible"
              className="flex items-center gap-2 rounded-full border border-rose px-4 py-2 text-sm text-rose disabled:cursor-not-allowed"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.7 0 5.9 3.7 4.4 7.2C19.5 16.4 12 21 12 21z" />
              </svg>
              J&apos;aime · {look.likes}
            </button>
            <button
              type="button"
              disabled
              title="Bientôt disponible"
              className="rounded-full bg-ink px-4 py-2 text-sm text-cream disabled:cursor-not-allowed disabled:opacity-80"
            >
              Enregistrer la tenue
            </button>
          </div>

          <h2 className="mt-10 font-serif text-2xl">Les pièces du look</h2>
          <ul className="mt-4 divide-y divide-ink/10 rounded-2xl bg-white ring-1 ring-ink/5">
            {look.articles.map((article) => (
              <li key={article.id} className="flex items-center gap-4 p-3">
                <div className="w-16 shrink-0 overflow-hidden rounded-lg">
                  <ArticleSwatch article={article} compact />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{article.name}</p>
                  {article.brand && <p className="text-sm text-ink/60">{article.brand}</p>}
                  {article.price !== undefined && <p className="text-sm text-ink/60">{euro.format(article.price)}</p>}
                </div>
                {article.shopUrl ? (
                  <a
                    href={article.shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-full border border-ink px-3 py-1.5 text-sm transition hover:bg-ink hover:text-cream"
                  >
                    Voir l&apos;article
                  </a>
                ) : (
                  <span className="shrink-0 text-xs text-ink/40">Lien à venir</span>
                )}
              </li>
            ))}
          </ul>
          {total > 0 && (
            <p className="mt-3 text-right text-sm text-ink/60">
              Total du look : <span className="font-medium text-ink">{euro.format(total)}</span>
            </p>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-3xl">Dans le même esprit</h2>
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
