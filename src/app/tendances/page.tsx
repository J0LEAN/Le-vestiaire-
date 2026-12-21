import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookActions } from "@/components/LookActions";
import { LookCard, styleBackdrops, ticketNumber } from "@/components/LookCard";
import { LookCover } from "@/components/LookCover";
import { getEvents, getStyles } from "@/lib/looks";
import { getSelection, getTrending, type Trending } from "@/lib/trending";
import type { Event, Style } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tenues du moment · Petit cintre",
  description: "Les looks du moment : les plus aimés de la semaine, ou notre sélection.",
};

export default async function TendancesPage() {
  const [styles, events, fallback] = await Promise.all([getStyles(), getEvents(), getSelection(10)]);
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">
        En ce moment
      </p>
      <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight sm:text-7xl">
        Tenues <em className="text-rose not-italic">du moment</em>
      </h1>
      <Suspense fallback={<Ranking ranked={false} looks={fallback} styles={styles} events={events} />}>
        <LiveRanking styles={styles} events={events} />
      </Suspense>
    </div>
  );
}

async function LiveRanking({ styles, events }: { styles: Style[]; events: Event[] }) {
  const trending = await getTrending(10);
  return <Ranking {...trending} styles={styles} events={events} />;
}

function Ranking({ ranked, looks, styles, events }: Trending & { styles: Style[]; events: Event[] }) {
  const [first, ...rest] = looks;
  if (!first) return null;
  return (
    <>
      <p className="mt-4 max-w-xl text-lg text-ink-muted">
        {ranked
          ? "Les looks qui ont reçu le plus de « j’aime » ces 7 derniers jours. Ton cœur compte : aime un look pour le faire monter."
          : "Notre sélection du moment. Dès qu’il y aura assez de « j’aime » dans la semaine, ce sont eux qui feront le classement."}
      </p>

      {/* Le premier, en grand */}
      <section
        className="lv-card glass group mt-10 grid items-center gap-6 overflow-hidden rounded-[2.5rem] p-4 sm:p-6 lg:grid-cols-[1.1fr_1fr]"
        style={{ backgroundColor: styleBackdrops[first.style] }}
      >
        <LookCover look={first} priority onError="mosaic" />
        <div>
          <span className="inline-block rounded-full bg-rose px-4 py-1 font-serif font-semibold text-xl text-cream">
            {ranked ? "N° 1 de la semaine" : "Notre coup de cœur"}
          </span>
          <p className="mt-4 text-sm font-bold text-ink-muted">Tenue {ticketNumber(first)}</p>
          <h2 className="mt-1 font-serif text-5xl font-semibold leading-none tracking-tight">{first.title}</h2>
          <p className="mt-3 text-lg text-ink-muted">{first.description}</p>
          {first.weekLikes ? (
            <p className="mt-2 text-sm font-medium text-rose">+{first.weekLikes} j&apos;aime cette semaine</p>
          ) : null}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LookActions look={first} variant="large" />
            <Link
              href={`/looks/${first.slug}`}
              className="lv-btn rounded-full bg-rose px-5 py-2.5 font-bold text-cream"
            >
              Voir les pièces →
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((look, i) => (
          <LookCard key={look.id} look={look} styles={styles} events={events} rank={ranked ? i + 2 : undefined} />
        ))}
      </div>
    </>
  );
}
