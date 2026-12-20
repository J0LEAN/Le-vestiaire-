import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { lookReasonText, ProductPicks } from "@/components/PourToi";
import { getCurrentUser } from "@/lib/auth";
import { colorFilters } from "@/lib/filters";
import { getEvents, getLiveCatalogue, getLooks, getStyles } from "@/lib/looks";
import { getTaste } from "@/lib/pour-toi";
import { favouriteColors, favouriteStyles, hasTaste, recommendLooks, recommendProducts, tasteProfile } from "@/lib/recommend";

export const metadata: Metadata = { title: "Pour toi · Le vestiaire" };

export default function PourToiPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Choisi d&apos;après tes goûts</p>
      <h1 className="mt-2 font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
        Pour <em className="text-rose not-italic">toi</em>
      </h1>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <Recommendations />
      </Suspense>
    </div>
  );
}

async function Recommendations() {
  const user = await getCurrentUser();
  const [styles, events, catalogue] = await Promise.all([getStyles(), getEvents(), getLiveCatalogue()]);

  if (!user) {
    return (
      <div className="glass mt-8 rounded-[2rem] p-8 text-center">
        <p className="text-lg">Connecte-toi pour avoir des looks et des pièces choisis selon ce que tu aimes.</p>
        <p className="mt-1 text-sm text-ink-muted">
          Chaque cœur et chaque tenue enregistrée nous aide à mieux te connaître.
        </p>
        <Link href="/connexion?next=/pour-toi" className="lv-btn mt-6 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
          Se connecter
        </Link>
      </div>
    );
  }

  // Avec les looks retirés : une tenue enregistrée dont une pièce n'est plus
  // vendue dit quand même ce que la personne aime (elle n'est jamais proposée).
  const allLooks = await getLooks(undefined, { withWithdrawn: true });
  const taste = await getTaste(user.id, allLooks);
  const recommended = recommendLooks(taste, allLooks, 12);
  const pieces = recommendProducts(taste, allLooks, catalogue, 12);

  if (!hasTaste(taste)) {
    return (
      <>
        <div className="mt-8 rounded-[2rem] bg-blush/60 p-6 sm:p-8">
          <p className="text-lg font-bold">On ne connaît pas encore tes goûts.</p>
          <p className="mt-1 text-ink-muted">
            Mets un cœur aux looks qui te plaisent, enregistre tes tenues préférées ou fais le questionnaire : cette page
            se remplit de looks et de pièces choisis pour toi. En attendant, voici les tenues les plus aimées.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/trouve-ton-style" className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream">
              Trouve ton style
            </Link>
            <Link href="/looks" className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose">
              Parcourir les looks
            </Link>
          </div>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recommended.slice(0, 6).map(({ look }) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} />
          ))}
        </div>
      </>
    );
  }

  const profile = tasteProfile(taste, allLooks);
  const favStyles = favouriteStyles(profile).map((s) => styles.find((x) => x.slug === s)?.name ?? s);
  const favColors = favouriteColors(profile).map((c) => colorFilters.find((x) => x.slug === c)!);
  const sources = [
    taste.liked.length ? `${taste.liked.length} ${taste.liked.length > 1 ? "looks aimés" : "look aimé"}` : "",
    taste.saved.length ? `${taste.saved.length} ${taste.saved.length > 1 ? "tenues enregistrées" : "tenue enregistrée"}` : "",
    taste.style ? "ton style du questionnaire" : "",
  ].filter(Boolean);

  return (
    <>
      <p className="mt-3 max-w-2xl text-lg text-ink-muted">
        Choisis d&apos;après {sources.length > 1 ? `${sources.slice(0, -1).join(", ")} et ${sources.at(-1)}` : sources[0]}.
        Plus tu aimes et enregistres, plus c&apos;est juste.
      </p>
      {(favStyles.length > 0 || favColors.length > 0) && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="text-ink-muted">Tu aimes :</span>
          {favStyles.map((name) => (
            <span key={name} className="rounded-full bg-ink px-3 py-1 text-cream">
              {name}
            </span>
          ))}
          {favColors.map((c) => (
            <span key={c.slug} className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-ink/10" style={{ background: c.swatch }} />
              {c.name}
            </span>
          ))}
        </div>
      )}

      <section className="mt-12">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          Des looks <span className="text-rose">pour toi</span>
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recommended.map(({ look, reason }) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} reason={lookReasonText(reason, styles)} />
          ))}
        </div>
      </section>

      {pieces.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-4xl font-semibold tracking-tight">
            Des pièces <span className="text-rose">pour toi</span>
          </h2>
          <p className="mt-2 text-ink-muted">À acheter seules, pour compléter ton vestiaire.</p>
          <ProductPicks picks={pieces} />
        </section>
      )}
    </>
  );
}
