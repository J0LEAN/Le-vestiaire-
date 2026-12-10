import Link from "next/link";
import { LookCard } from "@/components/LookCard";
import { getEvents, getLooks, getStyles } from "@/lib/looks";

export default async function Home() {
  const [looks, styles, events] = await Promise.all([getLooks(), getStyles(), getEvents()]);

  return (
    <div className="mx-auto max-w-6xl px-5">
      <section className="py-16 text-center sm:py-24">
        <p className="text-sm uppercase tracking-[0.25em] text-rose">Inspirations mode</p>
        <h1 className="mx-auto mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
          Trouve la tenue parfaite, pièce par pièce.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-ink/70">
          Des looks complets à parcourir par style ou par occasion. Aime ceux qui te plaisent et
          enregistre tes tenues préférées.
        </p>
        <Link
          href="/looks"
          className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-cream transition hover:bg-rose"
        >
          Découvrir les looks
        </Link>
      </section>

      <section id="styles" className="scroll-mt-24 py-6">
        <h2 className="font-serif text-2xl">Par style</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {styles.map((style) => (
            <li key={style.slug}>
              <Link
                href={`/looks?style=${style.slug}`}
                className="block rounded-full border border-ink/20 bg-white px-4 py-2 text-sm transition hover:border-ink"
              >
                {style.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="evenements" className="scroll-mt-24 py-6">
        <h2 className="font-serif text-2xl">Par événement</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {events.map((event) => (
            <li key={event.slug}>
              <Link
                href={`/looks?evenement=${event.slug}`}
                className="block rounded-full bg-sand px-4 py-2 text-sm transition hover:bg-ink hover:text-cream"
              >
                {event.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="py-10">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-3xl">Les looks du moment</h2>
          <Link href="/looks" className="text-sm underline underline-offset-4">
            Tout voir
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((look) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} />
          ))}
        </div>
      </section>
    </div>
  );
}
