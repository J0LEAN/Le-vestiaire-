import Link from "next/link";
import { Suspense } from "react";
import { LookCard, styleBackdrops } from "@/components/LookCard";
import { LookPhotos } from "@/components/LookPhotos";
import { ShopMarquee } from "@/components/ShopMarquee";
import { budgetFilters } from "@/lib/filters";
import { Wardrobe } from "@/components/Wardrobe";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getTrendingFallback, getTrendingLooks } from "@/lib/trending";
import type { Event, Look, Style } from "@/lib/types";

// Les pièces accrochées sur le grand portant de l'accueil.
const heroPieces = ["10-1", "21-1", "11-1", "2-1", "7-5", "1-4", "3-2", "11-3"];
// (les chaussures et le chapeau vont sur l'étagère)

export default async function Home() {
  const [looks, styles, events] = await Promise.all([getLooks(), getStyles(), getEvents()]);
  const allArticles = looks.flatMap((look) => look.articles);
  const hero = heroPieces.map((id) => allArticles.find((a) => a.id === id)).filter((a) => a !== undefined);
  const latest = looks.slice(0, 6);

  return (
    <div className="overflow-x-clip">
      {/* ——— Accueil ——— */}
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-10 pt-10 lg:grid-cols-[1fr_1.1fr] lg:pt-16">
        <div>
          <p className="font-hand text-3xl text-rose">Bienvenue au</p>
          <h1 className="font-serif text-[clamp(3.5rem,11vw,7.5rem)] font-extrabold leading-[0.85] tracking-[-0.04em]">
            Le vestiaire
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
            Des tenues complètes faites de vraies pièces à acheter en un clic (Mango, Levi&apos;s, adidas, Vagabond…
            via ASOS). Filtre par style, occasion, budget, couleur ou matière, aime ce qui te plaît et garde tes
            tenues préférées.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/looks"
              className="rounded-full bg-ink px-6 py-3 font-medium text-cream transition hover:-translate-y-0.5 hover:bg-rose"
            >
              Ouvrir le vestiaire
            </Link>
            <Link
              href="/tendances"
              className="rounded-full border-2 border-ink px-6 py-3 font-medium transition hover:-translate-y-0.5 hover:bg-butter"
            >
              Les tendances 🔥
            </Link>
          </div>
          <p className="mt-6 text-sm text-ink/55">
            {looks.length} looks · {styles.length} styles · {events.length} occasions
          </p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Chercher par budget">
            {budgetFilters.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/looks?budget=${b.slug}`}
                  className="block rounded-full border border-ink/20 bg-white px-3 py-1 text-sm transition hover:border-ink hover:bg-butter"
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-[2.5rem] bg-sand px-4 pt-6 shadow-[inset_0_-30px_60px_-40px_rgba(60,35,15,0.35)]">
          <Wardrobe articles={hero} size="large" animateIn sway />
          <span className="ticket absolute -right-2 -top-4 z-30 rotate-6 bg-butter px-4 py-2 font-hand text-2xl shadow-md sm:-right-5">
            Ticket N° 001
          </span>
        </div>
      </section>

      <ShopMarquee />

      {/* ——— Tendances ——— */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <SectionTitle kicker="Ça s'arrache cette semaine" title="Tenues tendance" href="/tendances" link="Tout le classement" />
        <Suspense fallback={<Podium looks={await getTrendingFallback(3)} styles={styles} events={events} />}>
          <TrendingPodium styles={styles} events={events} />
        </Suspense>
      </section>

      {/* ——— Par style ——— */}
      <section id="styles" className="scroll-mt-24 bg-ink py-16 text-cream">
        <div className="mx-auto max-w-6xl px-5">
          <SectionTitle kicker="Choisis ton portant" title="Par style" dark />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {styles.map((style, i) => {
              const ofStyle = looks.filter((look) => look.styles.includes(style.slug));
              const sample = ofStyle[i % ofStyle.length];
              return (
                <Link
                  key={style.slug}
                  href={`/looks?style=${style.slug}`}
                  className="group relative overflow-hidden rounded-[1.5rem] px-2 pb-4 pt-2 text-ink transition hover:-translate-y-1"
                  style={{ backgroundColor: styleBackdrops[style.slug] }}
                >
                  <div className="pointer-events-none">
                    <LookPhotos articles={sample.articles} />
                  </div>
                  <div className="px-3">
                    <p className="font-serif text-2xl font-bold">{style.name}</p>
                    <p className="text-sm text-ink/60">{ofStyle.length} looks →</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ——— Par événement ——— */}
      <section id="evenements" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16">
        <SectionTitle kicker="Pour quelle occasion ?" title="Par événement" />
        <ul className="mt-8 flex flex-wrap gap-4">
          {events.map((event, i) => (
            <li key={event.slug}>
              <Link
                href={`/looks?evenement=${event.slug}`}
                className="ticket block bg-white px-7 py-4 shadow-sm ring-1 ring-ink/10 transition hover:-translate-y-1 hover:rotate-0 hover:bg-butter"
                style={{ rotate: `${[-2, 1.5, -1, 2, -1.5][i % 5]}deg` }}
              >
                <span className="block font-hand text-lg text-rose">
                  {looks.filter((l) => l.events.includes(event.slug)).length} looks
                </span>
                <span className="font-serif text-2xl font-bold">{event.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ——— Nouveautés ——— */}
      <section className="mx-auto max-w-6xl px-5 pb-10">
        <SectionTitle kicker="Fraîchement accrochés" title="Les derniers looks" href="/looks" link={`Voir les ${looks.length} looks`} />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((look) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionTitle({
  kicker,
  title,
  href,
  link,
  dark = false,
}: {
  kicker: string;
  title: string;
  href?: string;
  link?: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className={`font-hand text-2xl ${dark ? "text-butter" : "text-rose"}`}>{kicker}</p>
        <h2 className="font-serif text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h2>
      </div>
      {href && link && (
        <Link href={href} className="font-medium underline decoration-2 underline-offset-4 hover:text-rose">
          {link}
        </Link>
      )}
    </div>
  );
}

async function TrendingPodium({ styles, events }: { styles: Style[]; events: Event[] }) {
  const looks = await getTrendingLooks(3);
  return <Podium looks={looks} styles={styles} events={events} />;
}

function Podium({ looks, styles, events }: { looks: Look[]; styles: Style[]; events: Event[] }) {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {looks.map((look, i) => (
        <LookCard key={look.id} look={look} styles={styles} events={events} rank={i + 1} />
      ))}
    </div>
  );
}
