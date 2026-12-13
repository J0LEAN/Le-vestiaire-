import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookActions } from "@/components/LookActions";
import { LookCard, styleBackdrops, ticketNumber } from "@/components/LookCard";
import { LookPhotos } from "@/components/LookPhotos";
import { getEvents, getStyles } from "@/lib/looks";
import { getTrendingFallback, getTrendingLooks } from "@/lib/trending";
import type { Event, Look, Style } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tenues tendance · Le vestiaire",
  description: "Le classement des looks les plus aimés de la semaine.",
};

export default async function TendancesPage() {
  const [styles, events, fallback] = await Promise.all([getStyles(), getEvents(), getTrendingFallback(10)]);
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="inline-block rounded-full border border-white/90 bg-white/60 px-4 py-1.5 text-sm font-bold backdrop-blur">
        Le classement de la semaine
      </p>
      <h1 className="mt-4 font-serif text-5xl font-normal tracking-tight sm:text-7xl">
        Tenues <em className="font-medium text-rose">tendance</em>
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-muted">
        Les looks qui reçoivent le plus de « j&apos;aime » en ce moment. Ton cœur compte : aime un look pour le faire
        monter.
      </p>
      <Suspense fallback={<Ranking looks={fallback} styles={styles} events={events} />}>
        <LiveRanking styles={styles} events={events} />
      </Suspense>
    </div>
  );
}

async function LiveRanking({ styles, events }: { styles: Style[]; events: Event[] }) {
  const looks = await getTrendingLooks(10);
  return <Ranking looks={looks} styles={styles} events={events} />;
}

function Ranking({ looks, styles, events }: { looks: (Look & { weekLikes?: number })[]; styles: Style[]; events: Event[] }) {
  const [first, ...rest] = looks;
  if (!first) return null;
  return (
    <>
      {/* Le n° 1, en grand */}
      <section
        className="lv-card glass group mt-10 grid items-center gap-6 overflow-hidden rounded-[2.5rem] p-4 sm:p-6 lg:grid-cols-[1.1fr_1fr]"
        style={{ backgroundColor: styleBackdrops[first.styles[0]] }}
      >
        <LookPhotos articles={first.articles} priority />
        <div>
          <span className="inline-block -rotate-3 rounded-full bg-rose px-4 py-1 font-serif font-medium text-xl text-cream">
            N° 1 de la semaine
          </span>
          <p className="mt-4 text-sm font-bold text-ink-muted">Tenue {ticketNumber(first)}</p>
          <h2 className="mt-1 font-serif text-5xl font-normal leading-none tracking-tight">{first.title}</h2>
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
          <LookCard key={look.id} look={look} styles={styles} events={events} rank={i + 2} />
        ))}
      </div>
    </>
  );
}
