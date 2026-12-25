import Link from "next/link";
import { Suspense } from "react";
import { LookCard, styleBackdrops } from "@/components/LookCard";
import { LookCover } from "@/components/LookCover";
import { ShopMarquee, topShops } from "@/components/ShopMarquee";
import { lookTotal } from "@/lib/filters";
import { getCurrentUser } from "@/lib/auth";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { lookReasonText } from "@/components/PourToi";
import { getTaste } from "@/lib/pour-toi";
import { hasTaste, recommendLooks } from "@/lib/recommend";
import { getSelection, getTrending, type Trending } from "@/lib/trending";
import type { Event, Style } from "@/lib/types";
import { getSavedStyle } from "@/lib/user-style";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export default async function Home() {
  const [looks, styles, events] = await Promise.all([getLooks(), getStyles(), getEvents()]);
  const latest = looks.slice(0, 6);
  // Les tenues tout en haut de l'accueil (juste après les nouveautés) : une seule
  // en grand sur ordinateur, plusieurs à faire glisser sur téléphone.
  const featured = looks.slice(6, 12);
  const mainShops = topShops(looks, 3);

  return (
    <div className="overflow-x-clip">
      {/* ——— Accueil : sur téléphone, les tenues sont visibles dès le premier écran ——— */}
      <section className="mx-auto grid max-w-6xl gap-x-10 px-5 pb-12 pt-6 sm:pt-10 lg:grid-cols-[1.2fr_1fr] lg:grid-rows-[auto_1fr] lg:pt-16">
        <div>
          <p className="lv-up hidden text-sm font-semibold uppercase tracking-[0.14em] text-rose sm:block">
            Le vestiaire des tenues complètes
          </p>
          <h1 className="lv-up s1 font-serif text-[clamp(2.1rem,9.5vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.03em] sm:mt-6 lg:text-[clamp(2.8rem,7vw,5.2rem)]">
            Tu ne sais pas quoi porter ? <em className="text-rose not-italic">Copie la tenue.</em>
          </h1>
          <p className="lv-up s2 mt-6 hidden max-w-xl text-lg leading-relaxed text-ink-muted sm:block">
            Des tenues complètes, de la tête aux pieds, avec de vraies pièces à acheter chez {mainShops.join(", ")} et
            d&apos;autres boutiques. Choisis ton style, ton occasion ou ton budget, et garde tes tenues préférées.
          </p>
          <div className="lv-up s3 mt-4 flex flex-wrap gap-3 sm:mt-8">
            <Link href="/looks" className="lv-btn rounded-full bg-rose px-6 py-3 font-bold text-cream sm:px-7 sm:py-3.5">
              Voir les looks
            </Link>
            <Link href="/trouve-ton-style" className="lv-btn glass rounded-full px-5 py-3 font-bold sm:px-6 sm:py-3.5">
              Trouve ton style
            </Link>
          </div>
        </div>

        <ul className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-4 [scrollbar-width:none] lg:row-span-2 lg:mx-auto lg:self-start lg:mt-0 lg:w-full lg:max-w-md lg:overflow-visible lg:p-0 lg:pt-2">
          {featured.map((look, i) => (
            <li key={look.id} className={`w-[62vw] max-w-72 shrink-0 snap-start lg:w-full lg:max-w-none ${i > 0 ? "lg:hidden" : ""}`}>
              <Link
                href={`/looks/${look.slug}`}
                className="lv-card glass block h-full rounded-[1.75rem] p-2 lg:rounded-[2.5rem] lg:p-3"
              >
                <div className="rounded-[1.4rem] bg-mist lg:rounded-[2rem] lg:p-2">
                  <LookCover look={look} priority={i === 0} onError="mosaic" />
                </div>
                <p className="flex items-start justify-between gap-2 px-2 pb-1 pt-2.5 lg:items-center lg:gap-3 lg:px-3 lg:pt-3">
                  <span className="line-clamp-2 font-serif text-lg leading-tight lg:text-2xl">{look.title}</span>
                  <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-sm font-bold text-cream lg:px-3">
                    ≈ {euro.format(lookTotal(look))}
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 lg:mt-10">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Tu cherches quoi aujourd&apos;hui ?</h2>
          <ToolCard
            href="/tenue-du-jour"
            title="Quoi mettre ce matin"
            text="Une tenue par jour, selon le temps qu'il fait et tes vêtements."
          />
          <Suspense fallback={<ToolCard {...styleCard} />}>
            <MyStyleCard />
          </Suspense>
          <ToolCard
            href="/garde-robe"
            title="Des tenues avec mes vêtements"
            text="Ajoute ce que tu as déjà : on te propose quoi mettre, sans rien acheter."
          />
          <ToolCard
            href="/assortir"
            title="Quoi porter avec une pièce que j'ai déjà"
            text="Choisis-la ou prends-la en photo : on te montre ce qui va avec."
          />
          <ToolCard href="/budget" title="Une tenue complète à mon prix" text="Donne ton budget, on compose la tenue entière." />
          <ToolCard
            href="/silhouette"
            title="Ce qui met ma silhouette en valeur"
            text="Choisis ta silhouette : on te montre les looks qui te vont."
          />
          <p className="mt-5 text-sm font-bold text-ink-muted">
            {looks.length} looks · {styles.length} styles · {events.length} occasions
          </p>
        </div>
      </section>

      <ShopMarquee looks={looks} />

      {/* ——— Pour toi (membre connecté qui a déjà aimé ou enregistré des looks) ——— */}
      <Suspense fallback={null}>
        <ForYou styles={styles} events={events} />
      </Suspense>

      {/* ——— Tendances ——— */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <Suspense fallback={<Podium ranked={false} looks={await getSelection(3)} styles={styles} events={events} />}>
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
  return <Podium {...await getTrending(3)} styles={styles} events={events} />;
}

function Podium({ ranked, looks, styles, events }: Trending & { styles: Style[]; events: Event[] }) {
  return (
    <>
      <SectionTitle
        kicker={ranked ? "Les plus aimées cette semaine" : "Notre sélection"}
        title={ranked ? "Tenues tendance" : "Nos coups de cœur"}
        href="/tendances"
        link={ranked ? "Tout le classement" : "Toute la sélection"}
      />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {looks.map((look, i) => (
          <LookCard key={look.id} look={look} styles={styles} events={events} rank={ranked ? i + 1 : undefined} />
        ))}
      </div>
    </>
  );
}

// Une réponse à « Tu cherches quoi aujourd'hui ? » : elle mène à un outil du site.
function ToolCard({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link
      href={href}
      className="lv-btn mt-3 flex max-w-xl items-center justify-between gap-4 rounded-[1.5rem] border border-ink/10 bg-white px-5 py-3.5 hover:border-rose"
    >
      <span>
        <span className="block font-bold">{title}</span>
        <span className="block text-sm text-ink-muted">{text}</span>
      </span>
      <span aria-hidden="true" className="shrink-0 font-bold text-rose">
        →
      </span>
    </Link>
  );
}

const styleCard = {
  href: "/trouve-ton-style",
  title: "Le style qui me va",
  text: "Quelques questions simples, et on te propose des tenues faites pour toi.",
};

// Un membre qui a gardé son résultat du questionnaire retrouve directement ses tenues.
async function MyStyleCard() {
  const user = await getCurrentUser();
  const saved = user ? await getSavedStyle(user.id) : null;
  if (!saved) return <ToolCard {...styleCard} />;
  return (
    <ToolCard href={saved.href} title={`Mon style : ${saved.title}`} text="Retrouve les tenues choisies pour toi selon tes réponses." />
  );
}
