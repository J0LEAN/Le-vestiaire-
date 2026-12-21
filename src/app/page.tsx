import Link from "next/link";
import { Suspense } from "react";
import { LookCard, styleBackdrops } from "@/components/LookCard";
import { LookCover } from "@/components/LookCover";
import { ShopMarquee } from "@/components/ShopMarquee";
import { budgetFilters, lookTotal } from "@/lib/filters";
import { getCurrentUser } from "@/lib/auth";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getTaste } from "@/lib/pour-toi";
import { hasTaste, recommendLooks } from "@/lib/recommend";
import { lookReasonText } from "@/components/PourToi";
import { getTrendingFallback, getTrendingLooks } from "@/lib/trending";
import type { Event, Look, Style } from "@/lib/types";
import { getSavedStyle } from "@/lib/user-style";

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
          <p className="lv-up text-sm font-semibold uppercase tracking-[0.14em] text-rose">
            Le vestiaire des tenues complètes
          </p>
          <h1 className="lv-up s1 mt-6 font-serif text-[clamp(2.8rem,7vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.03em]">
            Tu ne sais pas quoi porter ? <em className="text-rose not-italic">Copie la tenue.</em>
          </h1>
          <p className="lv-up s2 mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
            Des tenues complètes faites de vraies pièces à acheter en un clic (Mango, Levi&apos;s, adidas, Vagabond…
            via ASOS). Filtre par style, occasion, budget, couleur ou matière, aime ce qui te plaît et garde tes
            tenues préférées.
          </p>
          <div className="lv-up s3 mt-8 flex flex-wrap gap-3">
            <Link
              href="/looks"
              className="lv-btn rounded-full bg-rose px-7 py-3.5 font-bold text-cream"
            >
              Voir les looks
            </Link>
            <Link href="/tendances" className="lv-btn glass rounded-full px-6 py-3.5 font-bold">
              Les tendances
            </Link>
            <Link
              href="/#styles"
              className="rounded-full px-4 py-3.5 font-bold text-rose underline-offset-4 hover:underline"
            >
              Par style →
            </Link>
          </div>
          <Suspense fallback={<QuizCard />}>
            <MyStyleCard />
          </Suspense>
          <Link
            href="/assortir"
            className="lv-btn mt-3 flex max-w-xl items-center justify-between gap-4 rounded-[1.5rem] border border-ink/10 bg-white px-5 py-3.5 hover:border-rose"
          >
            <span>
              <span className="block font-bold">Tu as déjà une pièce et tu ne sais pas avec quoi la porter ?</span>
              <span className="block text-sm text-ink-muted">Choisis-la ou prends-la en photo : on te montre ce qui va avec.</span>
            </span>
            <span className="shrink-0 font-bold text-rose">Assortir →</span>
          </Link>
          <Link
            href="/silhouette"
            className="lv-btn mt-3 flex max-w-xl items-center justify-between gap-4 rounded-[1.5rem] border border-ink/10 bg-white px-5 py-3.5 hover:border-rose"
          >
            <span>
              <span className="block font-bold">Tu veux savoir ce qui met ta silhouette en valeur ?</span>
              <span className="block text-sm text-ink-muted">Choisis ta silhouette : on te montre les looks qui te vont, et pourquoi.</span>
            </span>
            <span className="shrink-0 font-bold text-rose">Silhouette →</span>
          </Link>
          <p className="mt-7 text-sm font-bold text-ink-muted">
            {looks.length} looks · {styles.length} styles · {events.length} occasions
          </p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Chercher par budget">
            {budgetFilters.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/looks?budget=${b.slug}`}
                  className="lv-btn block rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-bold hover:border-ink/30"
                >
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md pt-2">
          {featured && (
            <Link href={`/looks/${featured.slug}`} className="lv-card glass relative block rounded-[2.5rem] p-3">
              <div className="rounded-[2rem] bg-mist p-2">
                <LookCover look={featured} priority onError="mosaic" />
              </div>
              <p className="flex items-center justify-between gap-3 px-3 pb-1 pt-3">
                <span className="font-serif text-2xl leading-tight">{featured.title}</span>
                <span className="shrink-0 rounded-full bg-ink px-3 py-1 text-sm font-bold text-cream">
                  ≈ {euro.format(lookTotal(featured))}
                </span>
              </p>
            </Link>
          )}
        </div>
      </section>

      <ShopMarquee />

      {/* ——— Pour toi (membre connecté qui a déjà aimé ou enregistré des looks) ——— */}
      <Suspense fallback={null}>
        <ForYou styles={styles} events={events} />
      </Suspense>

      {/* ——— Tendances ——— */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <SectionTitle kicker="Ça s'arrache cette semaine" title="Tenues tendance" href="/tendances" link="Tout le classement" />
        <Suspense fallback={<Podium looks={await getTrendingFallback(3)} styles={styles} events={events} />}>
          <TrendingPodium styles={styles} events={events} />
        </Suspense>
      </section>

      {/* ——— Par style ——— */}
      <section id="styles" className="mx-3 scroll-mt-28 rounded-[2.5rem] bg-sand py-16 sm:mx-5">
        <div className="mx-auto max-w-6xl px-5">
          <SectionTitle kicker="Choisis ton portant" title="Par style" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {styles.map((style, i) => {
              const ofStyle = looks.filter((look) => look.style === style.slug);
              const withPhoto = ofStyle.filter((look) => look.photo);
              const sample = withPhoto.length ? withPhoto[i % withPhoto.length] : ofStyle[i % ofStyle.length];
              return (
                <Link
                  key={style.slug}
                  href={`/looks?style=${style.slug}`}
                  className="lv-card group relative overflow-hidden rounded-[1.75rem] px-2 pb-4 pt-2 text-ink"
                  style={{ backgroundColor: styleBackdrops[style.slug] }}
                >
                  <div className="pointer-events-none">
                    <LookCover look={sample} width={400} onError="mosaic" />
                  </div>
                  <div className="px-3">
                    <p className="mt-1 font-serif font-semibold text-2xl">{style.name}</p>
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
          {events.map((event) => (
            <li key={event.slug}>
              <Link
                href={`/looks?evenement=${event.slug}`}
                className="lv-card glass block rounded-[1.75rem] px-7 py-4"
              >
                <span className="block font-hand text-lg text-rose">
                  {looks.filter((l) => l.events.includes(event.slug)).length} looks
                </span>
                <span className="font-serif font-semibold text-2xl">{event.name}</span>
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
          className={`text-sm font-semibold uppercase tracking-[0.14em] ${
            dark ? "text-blush" : "text-rose"
          }`}
        >
          {kicker}
        </p>
        <h2 className="mt-2 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h2>
      </div>
      {href && link && (
        <Link href={href} className="lv-btn glass rounded-full px-4 py-2 text-sm font-bold hover:text-rose">
          {link}
        </Link>
      )}
    </div>
  );
}

async function ForYou({ styles, events }: { styles: Style[]; events: Event[] }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const allLooks = await getLooks(undefined, { withWithdrawn: true });
  const taste = await getTaste(user.id, allLooks);
  if (!hasTaste(taste)) return null;
  const picks = recommendLooks(taste, allLooks, 3);
  return (
    <section className="mx-auto max-w-6xl px-5 pt-16">
      <SectionTitle kicker="Choisi d'après tes goûts" title="Pour toi" href="/pour-toi" link="Tout voir pour moi" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map(({ look, reason }) => (
          <LookCard key={look.id} look={look} styles={styles} events={events} reason={lookReasonText(reason, styles)} />
        ))}
      </div>
    </section>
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

// Carte « Trouve ton style » de l'accueil. Pour un membre qui a gardé son
// résultat, elle affiche son style et mène à ses tenues conseillées.
function QuizCard({ title, text, action, href = "/trouve-ton-style" }: { title?: string; text?: string; action?: string; href?: string }) {
  return (
    <Link
      href={href}
      className="lv-btn mt-6 flex max-w-xl items-center justify-between gap-4 rounded-[1.5rem] border border-rose/30 bg-blush/60 px-5 py-3.5 hover:border-rose"
    >
      <span>
        <span className="block font-bold">{title ?? "Tu ne sais pas quel style te va ?"}</span>
        <span className="block text-sm text-ink-muted">{text ?? "Quelques questions simples, et on te propose des tenues faites pour toi."}</span>
      </span>
      <span className="shrink-0 font-bold text-rose">{action ?? "Trouve ton style →"}</span>
    </Link>
  );
}

async function MyStyleCard() {
  const user = await getCurrentUser();
  const saved = user ? await getSavedStyle(user.id) : null;
  if (!saved) return <QuizCard />;
  return (
    <QuizCard
      href={saved.href}
      title={`Ton style : ${saved.title}`}
      text="Retrouve les tenues choisies pour toi selon tes réponses."
      action="Mes tenues →"
    />
  );
}
