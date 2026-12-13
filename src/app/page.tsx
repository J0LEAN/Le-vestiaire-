import Link from "next/link";
import { Suspense } from "react";
import { LookCard, styleBackdrops } from "@/components/LookCard";
import { LookPhotos } from "@/components/LookPhotos";
import { ShopMarquee } from "@/components/ShopMarquee";
import { budgetFilters, lookTotal } from "@/lib/filters";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getTrendingFallback, getTrendingLooks } from "@/lib/trending";
import type { Event, Look, Style } from "@/lib/types";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export default async function Home() {
  const [looks, styles, events] = await Promise.all([getLooks(), getStyles(), getEvents()]);
  const latest = looks.slice(0, 6);
  // La tenue accrochée sur le portant de l'accueil (juste après les nouveautés).
  const featured = looks[6] ?? looks[0];

  return (
    <div className="overflow-x-clip">
      {/* ——— Accueil ——— */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-10 lg:grid-cols-[1.2fr_1fr] lg:pt-16">
        <div>
          <p className="lv-up inline-block rounded-full border border-white/90 bg-white/60 px-4 py-1.5 text-sm font-bold backdrop-blur">
            Le vestiaire des tenues complètes
          </p>
          <h1 className="lv-up s1 mt-6 font-serif text-[clamp(2.8rem,7vw,5.2rem)] font-normal leading-[0.98] tracking-[-0.03em]">
            Tu ne sais pas quoi porter ? <em className="font-medium text-rose">Copie la tenue.</em>
          </h1>
          <p className="lv-up s2 mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
            Des tenues complètes faites de vraies pièces à acheter en un clic (Mango, Levi&apos;s, adidas, Vagabond…
            via ASOS). Filtre par style, occasion, budget, couleur ou matière, aime ce qui te plaît et garde tes
            tenues préférées.
          </p>
          <div className="lv-up s3 mt-8 flex flex-wrap gap-3">
            <Link
              href="/looks"
              className="lv-btn lv-shine rounded-full bg-rose px-7 py-3.5 font-extrabold text-cream shadow-[0_10px_24px_rgb(209_31_90/0.35)]"
            >
              Voir les looks
            </Link>
            <Link href="/tendances" className="lv-btn glass rounded-full px-6 py-3.5 font-bold">
              Les tendances
            </Link>
            <Link
              href="/#styles"
              className="lv-btn rounded-full border-2 border-dashed border-rose px-6 py-3 font-bold text-rose hover:bg-white/60"
            >
              Par style
            </Link>
          </div>
          <p className="mt-7 text-sm font-bold text-ink-muted">
            {looks.length} looks · {styles.length} styles · {events.length} occasions
          </p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Chercher par budget">
            {budgetFilters.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/looks?budget=${b.slug}`}
                  className="lv-btn block rounded-full border border-white/90 bg-white/55 px-3.5 py-1.5 text-sm font-bold backdrop-blur hover:bg-white"
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md pt-2">
          {/* La barre du portant et le cintre */}
          <div className="rail mx-2 h-3 rounded-full" />
          <svg viewBox="0 0 120 40" className="sway relative z-10 mx-auto -mt-1 block h-12 w-36 text-ink" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M60 16v-5c0-3 6-3.6 6-7.6A6 6 0 0 0 54 3" />
            <path d="M60 16 6 36h108L60 16Z" />
          </svg>
          {featured && (
            <Link href={`/looks/${featured.slug}`} className="lv-card glass relative -mt-3 block rounded-[2.5rem] p-3">
              <div className="rounded-[2rem] bg-mist p-2">
                <LookPhotos articles={featured.articles} priority />
              </div>
              <p className="flex items-center justify-between gap-3 px-3 pb-1 pt-3">
                <span className="font-serif text-2xl leading-tight">{featured.title}</span>
                <span className="shrink-0 rounded-full bg-ink px-3 py-1 text-sm font-bold text-cream">
                  ≈ {euro.format(lookTotal(featured))}
                </span>
              </p>
            </Link>
          )}
          <CopyBadge />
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
      <section id="styles" className="mx-3 scroll-mt-28 rounded-[2.5rem] bg-ink py-16 text-cream sm:mx-5">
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
                  className="lv-card group relative overflow-hidden rounded-[1.75rem] px-2 pb-4 pt-2 text-ink"
                  style={{ backgroundColor: styleBackdrops[style.slug] }}
                >
                  <div className="pointer-events-none">
                    <LookPhotos articles={sample.articles} />
                  </div>
                  <div className="px-3">
                    <p className="mt-1 font-serif font-medium text-2xl">{style.name}</p>
                    <p className="text-sm font-bold text-ink-muted">{ofStyle.length} looks →</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ——— Par événement ——— */}
      <section id="evenements" className="mx-auto max-w-6xl scroll-mt-28 px-5 py-16">
        <SectionTitle kicker="Pour quelle occasion ?" title="Par événement" />
        <ul className="mt-8 flex flex-wrap gap-4">
          {events.map((event, i) => (
            <li key={event.slug}>
              <Link
                href={`/looks?evenement=${event.slug}`}
                className="lv-card glass block rounded-[1.75rem] px-7 py-4"
                style={{ rotate: `${[-1.5, 1, -0.8, 1.5, -1][i % 5]}deg` }}
              >
                <span className="block font-hand text-lg text-rose">
                  {looks.filter((l) => l.events.includes(event.slug)).length} looks
                </span>
                <span className="font-serif font-medium text-2xl">{event.name}</span>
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
        <p
          className={`inline-block rounded-full px-3.5 py-1 text-sm font-bold ${
            dark ? "bg-white/10 text-blush" : "border border-white/90 bg-white/60 text-ink backdrop-blur"
          }`}
        >
          {kicker}
        </p>
        <h2 className="mt-3 font-serif text-4xl font-normal tracking-tight sm:text-5xl">{title}</h2>
      </div>
      {href && link && (
        <Link href={href} className="lv-btn glass rounded-full px-4 py-2 text-sm font-bold hover:text-rose">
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

// Macaron rond « Copie-la en 1 clic » qui tourne doucement au coin du portant.
function CopyBadge() {
  return (
    <div className="absolute -right-1 top-16 z-30 grid h-28 w-28 place-items-center rounded-full bg-rose text-cream shadow-[0_10px_24px_rgb(209_31_90/0.4)] sm:-right-5" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="lv-spin absolute inset-0 h-full w-full">
        <defs>
          <path id="badge-circle" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
        </defs>
        <text fill="currentColor" fontSize="11" fontWeight="800" letterSpacing="2.4">
          <textPath href="#badge-circle">COPIE-LA ✦ EN 1 CLIC ✦</textPath>
        </text>
      </svg>
      <svg viewBox="0 0 34 26" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-8">
        <path d="M17 9.5V7.5c0-1.4 2.6-1.8 2.6-3.6A2.6 2.6 0 0 0 14.4 3.6" />
        <path d="M17 9.5 3 21.5c-.8.7-.3 1.5.6 1.5h26.8c.9 0 1.4-.8.6-1.5L17 9.5Z" />
      </svg>
    </div>
  );
}
