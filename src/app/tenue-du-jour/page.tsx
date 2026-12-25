import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { DayOutfit } from "@/components/wardrobe/DayOutfit";
import { LookCard } from "@/components/LookCard";
import { getCurrentUser } from "@/lib/auth";
import { parisDay, siteDayLook, weathers } from "@/lib/day-outfit";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getSavedStyle } from "@/lib/user-style";
import { getWardrobe } from "@/lib/wardrobe-store";

export const metadata: Metadata = {
  title: "Ta tenue du jour · Petit cintre",
  description: "Une idée de tenue chaque jour, selon le temps qu'il fait et les vêtements que tu as déjà.",
};

const MAX_IDEAS = 200;

export default function TenueDuJourPage({ searchParams }: PageProps<"/tenue-du-jour">) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
        Ta tenue <em className="text-rose not-italic">du jour</em>
      </h1>
      <Suspense fallback={<p className="mt-6 text-ink/50">Chargement…</p>}>
        <Today searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Today({ searchParams }: { searchParams: PageProps<"/tenue-du-jour">["searchParams"] }) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const [items, savedStyle, looks, styles, events] = await Promise.all([
    user ? getWardrobe(user.id) : null,
    user ? getSavedStyle(user.id) : null,
    getLooks(),
    getStyles(),
    getEvents(),
  ]);
  await connection(); // la date est celle de la visite, jamais celle de la préparation du site
  const day = parisDay(new Date());
  const weather = weathers.find((w) => w.slug === params.temps) ?? weathers.find((w) => w.slug === day.weather)!;
  const idea = Math.min(MAX_IDEAS, Math.max(0, Number.parseInt(String(params.idee ?? ""), 10) || 0));
  const index = day.number + idea;
  const look = siteDayLook(looks, { weather: weather.slug, weekend: day.weekend, style: savedStyle?.style, index });
  const styleName = styles.find((s) => s.slug === savedStyle?.style)?.name;

  return (
    <>
      <p className="mt-2 text-lg text-ink-muted first-letter:uppercase">{day.label}</p>

      <nav aria-label="Quel temps fait-il ?" className="mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="mr-1 font-bold">Il fait :</span>
        {weathers.map((w) => (
          <Link
            key={w.slug}
            href={`/tenue-du-jour?temps=${w.slug}`}
            scroll={false}
            aria-current={w === weather ? "true" : undefined}
            className={`rounded-full px-3 py-2 text-sm font-bold sm:px-4 ${w === weather ? "bg-ink text-cream" : "border border-ink/10 bg-white hover:border-ink/30"}`}
          >
            {w.name}
          </Link>
        ))}
      </nav>
      <p className="mt-3 text-sm text-ink-muted">{weather.tip}</p>

      <DayOutfit
        accountItems={items}
        weather={weather.slug}
        index={index}
        nextIdeaHref={`/tenue-du-jour?temps=${weather.slug}&idee=${idea >= MAX_IDEAS ? 0 : idea + 1}`}
        siteLook={look ? <LookCard look={look} styles={styles} events={events} /> : null}
      />

      <p className="mt-10 text-sm text-ink-muted">
        {savedStyle && styleName ? (
          <>
            Les looks proposés suivent ton style : <span className="font-bold text-ink">{styleName}</span>.{" "}
            <Link href="/trouve-ton-style" className="font-bold text-rose underline underline-offset-4">
              Le changer
            </Link>
          </>
        ) : (
          <>
            Pour des looks à ton goût,{" "}
            <Link href="/trouve-ton-style" className="font-bold text-rose underline underline-offset-4">
              trouve ton style
            </Link>{" "}
            et garde-le dans ton compte.
          </>
        )}
      </p>
    </>
  );
}
