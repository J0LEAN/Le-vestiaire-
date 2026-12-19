import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BudgetLookCard } from "@/components/BudgetLookCard";
import { budgetPresets, findBudgetLooks, MAX_BUDGET, MIN_BUDGET, parseBudget } from "@/lib/budget";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import type { Event, Style } from "@/lib/types";

export const metadata: Metadata = {
  title: "Un look complet pour ton budget · Le vestiaire",
  description: "Choisis ton occasion et ton budget : Le vestiaire te propose des tenues complètes, avec le total et tous les liens pour acheter.",
};

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export default function BudgetPage({ searchParams }: PageProps<"/budget">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Ton budget, ta tenue</p>
      <h1 className="mt-4 font-serif text-5xl font-semibold tracking-tight sm:text-7xl">
        Un look complet <em className="text-rose not-italic">à ton prix</em>
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-muted">
        Dis-nous pour quelle occasion et combien tu veux dépenser au maximum : on te propose des tenues complètes,
        de la tête aux pieds, avec le total et tous les liens pour acheter.
      </p>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <BudgetResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function budgetHref(params: { evenement?: string; style?: string; max?: number }) {
  const q = new URLSearchParams();
  if (params.evenement) q.set("evenement", params.evenement);
  if (params.style) q.set("style", params.style);
  if (params.max) q.set("max", String(params.max));
  const s = q.toString();
  return s ? `/budget?${s}` : "/budget";
}

async function BudgetResults({ searchParams }: { searchParams: PageProps<"/budget">["searchParams"] }) {
  const params = await searchParams;
  const [styles, events, looks] = await Promise.all([getStyles(), getEvents(), getLooks()]);

  const event = events.find((e) => e.slug === firstValue(params.evenement));
  const style = styles.find((s) => s.slug === firstValue(params.style));
  const max = parseBudget(firstValue(params.max));

  return (
    <>
      <BudgetForm events={events} styles={styles} event={event} style={style} max={max} />
      {max ? (
        <Results looks={looks} event={event} style={style} max={max} />
      ) : (
        <Examples />
      )}
    </>
  );
}

function BudgetForm({
  events,
  styles,
  event,
  style,
  max,
}: {
  events: Event[];
  styles: Style[];
  event?: Event;
  style?: Style;
  max?: number;
}) {
  const chip =
    "cursor-pointer rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-bold transition has-checked:border-ink has-checked:bg-ink has-checked:text-cream has-focus-visible:ring-2 has-focus-visible:ring-rose";
  return (
    <form action="/budget" className="glass mt-8 space-y-6 rounded-[2rem] p-5 sm:p-6">
      <fieldset>
        <legend className="text-sm font-bold text-ink-muted">1. Pour quelle occasion ?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <label className={chip}>
            <input type="radio" name="evenement" value="" defaultChecked={!event} className="sr-only" />
            Peu importe
          </label>
          {events.map((e) => (
            <label key={e.slug} className={chip}>
              <input type="radio" name="evenement" value={e.slug} defaultChecked={event?.slug === e.slug} className="sr-only" />
              {e.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-ink-muted">2. Quel style ? (facultatif)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <label className={chip}>
            <input type="radio" name="style" value="" defaultChecked={!style} className="sr-only" />
            Tous les styles
          </label>
          {styles.map((s) => (
            <label key={s.slug} className={chip}>
              <input type="radio" name="style" value={s.slug} defaultChecked={style?.slug === s.slug} className="sr-only" />
              {s.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="max" className="text-sm font-bold text-ink-muted">
          3. Ton budget maximum pour toute la tenue
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border border-ink/15 bg-white pl-4 pr-3 focus-within:ring-2 focus-within:ring-rose">
            <input
              id="max"
              name="max"
              type="number"
              inputMode="numeric"
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={1}
              required
              defaultValue={max ?? 80}
              className="w-20 bg-transparent py-2.5 text-lg font-bold outline-none"
            />
            <span className="text-lg font-bold text-ink-muted">€</span>
          </div>
          <button type="submit" className="lv-btn rounded-full bg-rose px-6 py-3 text-sm font-bold text-cream">
            Composer mon look
          </button>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink-muted">Budgets rapides :</span>
          {budgetPresets.map((preset) => (
            <Link
              key={preset}
              href={budgetHref({ evenement: event?.slug, style: style?.slug, max: preset })}
              scroll={false}
              aria-current={max === preset ? "true" : undefined}
              className={
                max === preset
                  ? "rounded-full bg-ink px-3 py-1 font-bold text-cream"
                  : "rounded-full bg-white/70 px-3 py-1 font-bold hover:text-rose"
              }
            >
              {preset} €
            </Link>
          ))}
        </p>
      </div>
    </form>
  );
}

async function Results({
  looks,
  event,
  style,
  max,
}: {
  looks: Awaited<ReturnType<typeof getLooks>>;
  event?: Event;
  style?: Style;
  max: number;
}) {
  const { ready, adapted } = findBudgetLooks(looks, { event: event?.slug, style: style?.slug, max });
  const what = [event && `look ${event.name.toLowerCase()}`, style && style.name.toLowerCase()].filter(Boolean).join(" ") || "look";
  const count = ready.length + adapted.length;

  return (
    <section className="mt-10" aria-live="polite">
      <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        {count > 0 ? (
          <>
            {count} {count > 1 ? "tenues" : "tenue"} pour un {what} à <em className="text-rose not-italic">moins de {euro.format(max)}</em>
          </>
        ) : (
          <>Pas encore de {what} à moins de {euro.format(max)}</>
        )}
      </h2>

      {count === 0 && (
        <div className="glass mt-4 rounded-[2rem] px-6 py-12 text-center">
          <p className="text-ink-muted">
            Essaie un budget un peu plus grand, une autre occasion, ou retire le style.
          </p>
          <Link
            href={budgetHref({ evenement: event?.slug, max: Math.max(max + 50, 100) })}
            scroll={false}
            className="lv-btn mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose"
          >
            Voir avec {euro.format(Math.max(max + 50, 100))}
          </Link>
        </div>
      )}

      {ready.length > 0 && (
        <>
          <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em] text-ink-muted">Prêtes à acheter</h3>
          <div className="mt-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ready.slice(0, 9).map((item) => (
              <BudgetLookCard key={item.look.id} item={item} max={max} />
            ))}
          </div>
        </>
      )}

      {adapted.length > 0 && (
        <>
          <h3 className="mt-10 text-sm font-bold uppercase tracking-[0.12em] text-ink-muted">
            Des looks du vestiaire, en version petit prix
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">
            Le look d&apos;origine dépasse ton budget : on a remplacé ses pièces les plus chères par des pièces du même
            type et de la même couleur (ou d&apos;une couleur neutre), moins chères.
          </p>
          <div className="mt-3 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {adapted.slice(0, 6).map((item) => (
              <BudgetLookCard key={item.look.id} item={item} max={max} />
            ))}
          </div>
        </>
      )}

      {count > 0 && (
        <p className="mt-8 text-xs leading-relaxed text-ink/50">
          Prix relevés sur le site des boutiques : ils peuvent avoir changé depuis. Le bouton « Tout acheter » ouvre
          chaque article dans un nouvel onglet ; si ton navigateur en bloque, clique sur les pièces une par une.
          Certains liens sont affiliés : si tu achètes après avoir cliqué, Le vestiaire peut toucher une petite
          commission, sans surcoût pour toi.
        </p>
      )}
    </section>
  );
}

function Examples() {
  const examples = [
    { label: "Un look mariage à moins de 80 €", evenement: "mariage", max: 80 },
    { label: "Une tenue de soirée à moins de 80 €", evenement: "soiree", max: 80 },
    { label: "Au travail pour moins de 80 €", evenement: "travail", max: 80 },
    { label: "Un week-end à moins de 50 €", evenement: "week-end", max: 50 },
  ];
  return (
    <section className="mt-10">
      <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-ink-muted">Des idées pour commencer</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {examples.map((ex) => (
          <li key={ex.label}>
            <Link
              href={budgetHref(ex)}
              className="lv-card glass flex items-center justify-between rounded-[1.5rem] px-5 py-4 font-bold hover:text-rose"
            >
              {ex.label} <span aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
