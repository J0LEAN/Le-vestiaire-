import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { LookFilters } from "@/components/LookFilters";
import { getEvents, getLooks, getStyles } from "@/lib/looks";

export const metadata: Metadata = {
  title: "Les looks · Le vestiaire",
  description: "Tous les looks, à filtrer par style et par événement.",
};

// Le titre s'affiche tout de suite ; les filtres et les looks dépendent de
// l'adresse (?style=…&evenement=…) et arrivent juste après.
export default function LooksPage({ searchParams }: PageProps<"/looks">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="font-hand text-2xl text-rose">Tous les portants</p>
      <h1 className="font-serif text-5xl font-extrabold tracking-tight sm:text-6xl">Les looks</h1>
      <p className="mt-3 max-w-xl text-lg text-ink/70">
        Choisis un style, une occasion, ou les deux, pour trouver la tenue qu&apos;il te faut.
      </p>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement des looks…</p>}>
        <FilteredLooks searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function FilteredLooks({ searchParams }: { searchParams: PageProps<"/looks">["searchParams"] }) {
  const params = await searchParams;
  const [styles, events] = await Promise.all([getStyles(), getEvents()]);

  // Un filtre inconnu dans l'adresse est simplement ignoré.
  const styleParam = firstValue(params.style);
  const eventParam = firstValue(params.evenement);
  const style = styles.find((s) => s.slug === styleParam);
  const event = events.find((e) => e.slug === eventParam);

  const looks = await getLooks({ style: style?.slug, event: event?.slug });
  const hasFilter = Boolean(style || event);

  return (
    <>
      <div className="mt-8 rounded-[1.5rem] border-2 border-ink bg-white p-5">
        <LookFilters styles={styles} events={events} activeStyle={style?.slug} activeEvent={event?.slug} />
      </div>

      <div className="mt-8 flex items-baseline justify-between gap-4">
        <p className="text-sm text-ink/60">
          {looks.length} {looks.length > 1 ? "looks" : "look"}
          {style && <> · {style.name}</>}
          {event && <> · {event.name}</>}
        </p>
        {hasFilter && (
          <Link href="/looks" scroll={false} className="text-sm underline underline-offset-4">
            Effacer les filtres
          </Link>
        )}
      </div>

      {looks.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((look) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-ink/20 px-6 py-16 text-center">
          <p className="font-serif text-2xl font-bold">Aucun look pour cette combinaison… pour l&apos;instant.</p>
          <p className="mt-2 text-ink/60">Essaie un autre style ou une autre occasion.</p>
          <Link
            href="/looks"
            scroll={false}
            className="mt-6 inline-block rounded-full bg-ink px-5 py-2 text-sm text-cream transition hover:bg-rose"
          >
            Voir tous les looks
          </Link>
        </div>
      )}
    </>
  );
}
