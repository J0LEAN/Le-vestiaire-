import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { SilhouetteFigure } from "@/components/SilhouetteFigure";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getSilhouette, matchSilhouette, silhouettes, type Silhouette } from "@/lib/silhouettes";

// Les 5 pages sont préparées à l'avance ; seuls les looks dépendent de ?style= et ?voir=.
export const instant = false;

export function generateStaticParams() {
  return silhouettes.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/silhouette/[slug]">): Promise<Metadata> {
  const s = getSilhouette((await params).slug);
  return s
    ? { title: `Silhouette ${s.letter} : les looks qui te vont · Le vestiaire`, description: s.goal }
    : { title: "Silhouette · Le vestiaire" };
}

export default async function SilhouetteLooksPage({ params, searchParams }: PageProps<"/silhouette/[slug]">) {
  const silhouette = getSilhouette((await params).slug);
  if (!silhouette) notFound();

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/silhouette" className="lv-btn glass inline-block rounded-full px-4 py-2 text-sm font-bold">
        ← Toutes les silhouettes
      </Link>

      <div className="glass mt-6 grid items-center gap-6 rounded-[2.5rem] p-6 sm:grid-cols-[auto_1fr] sm:p-8">
        <SilhouetteFigure shape={silhouette.shape} className="mx-auto h-36 text-ink sm:h-52" />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Silhouette {silhouette.letter}</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{silhouette.name}</h1>
          <p className="mt-2 text-ink-muted">{silhouette.description}</p>
          <p className="mt-4 font-bold">{silhouette.goal}</p>
          <ul className="mt-3 space-y-2">
            {silhouette.tips.map((tip) => (
              <li key={tip} className="flex gap-2">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <nav aria-label="Autres silhouettes" className="mt-6 flex flex-wrap gap-2">
        {silhouettes.map((s) => (
          <Link
            key={s.slug}
            href={`/silhouette/${s.slug}`}
            aria-current={s.slug === silhouette.slug ? "page" : undefined}
            className={
              s.slug === silhouette.slug
                ? "rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-cream"
                : "lv-btn rounded-full border border-ink/10 bg-white px-4 py-1.5 text-sm font-bold hover:text-rose"
            }
          >
            {s.letter} · {s.name}
          </Link>
        ))}
      </nav>

      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement des looks…</p>}>
        <SuitingLooks silhouette={silhouette} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function SuitingLooks({
  silhouette,
  searchParams,
}: {
  silhouette: Silhouette;
  searchParams: PageProps<"/silhouette/[slug]">["searchParams"];
}) {
  const params = await searchParams;
  const [styles, events, allLooks] = await Promise.all([getStyles(), getEvents(), getLooks()]);
  const style = styles.find((s) => s.slug === firstValue(params.style))?.slug;

  // Les looks qui vont le mieux d'abord.
  const matches = allLooks
    .map((look) => ({ look, ...matchSilhouette(look, silhouette.slug) }))
    .filter((m): m is typeof m & { why: string } => Boolean(m.why))
    .sort((a, b) => b.score - a.score);
  const shownMatches = matches.filter((m) => !style || m.look.style === style);

  const PAGE = 24;
  const shown = Math.min(shownMatches.length, Math.max(PAGE, Number.parseInt(firstValue(params.voir) ?? "", 10) || PAGE));
  const base = `/silhouette/${silhouette.slug}`;
  const href = (s?: string, voir?: number) => {
    const q = new URLSearchParams();
    if (s) q.set("style", s);
    if (voir) q.set("voir", String(voir));
    const query = q.toString();
    return query ? `${base}?${query}` : base;
  };

  return (
    <section className="mt-10">
      <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        {matches.length} looks <em className="text-rose not-italic">qui te vont</em>
      </h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {[{ slug: undefined, name: "Tous les styles" }, ...styles].map((s) => {
          const count = s.slug ? matches.filter((m) => m.look.style === s.slug).length : matches.length;
          const current = style === s.slug;
          return (
            <li key={s.name}>
              <Link
                href={href(s.slug)}
                scroll={false}
                aria-current={current ? "page" : undefined}
                className={
                  current
                    ? "flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-cream"
                    : "lv-btn flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 py-1.5 text-sm font-bold"
                }
              >
                {s.name} <span className="text-xs opacity-60">{count}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shownMatches.slice(0, shown).map((m) => (
          <LookCard key={m.look.id} look={m.look} styles={styles} events={events} why={m.why} />
        ))}
      </div>
      {shownMatches.length > shown && (
        <div className="mt-8 text-center">
          <Link
            href={href(style, shown + PAGE)}
            scroll={false}
            className="lv-btn inline-block rounded-full bg-ink px-6 py-3 font-bold text-cream hover:bg-rose"
          >
            Voir plus de looks ({shownMatches.length - shown} autres)
          </Link>
        </div>
      )}
      <p className="mt-10 text-sm text-ink-muted">
        Ces conseils sont des repères, pas des règles : porte avant tout ce dans quoi tu te sens bien.
      </p>
    </section>
  );
}
