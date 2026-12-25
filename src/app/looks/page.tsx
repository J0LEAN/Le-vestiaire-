import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { FilterPanel } from "@/components/FilterPanel";
import { LookFilters, looksHref } from "@/components/LookFilters";
import {
  budgetFilters,
  colorFilters,
  colorName,
  materialFilters,
  materialName,
  matchesFilter,
  sortLooks,
  sortOptions,
  type LookFilter,
} from "@/lib/filters";
import { getLikeStats } from "@/lib/activity";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getSilhouette, silhouettes } from "@/lib/silhouettes";

export const metadata: Metadata = {
  title: "Les looks · Petit cintre",
  description: "Tous les looks, à filtrer par style, événement, budget, couleur et matière.",
};

// Le titre s'affiche tout de suite ; les filtres et les looks dépendent de
// l'adresse (?style=…&evenement=…) et arrivent juste après.
export default function LooksPage({ searchParams }: PageProps<"/looks">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-7xl">
        Tous les <em className="text-rose not-italic">looks</em>
      </h1>
      <p className="mt-4 hidden max-w-xl text-lg text-ink-muted sm:block">
        Style, occasion, budget, couleur, matière : combine les filtres pour trouver la tenue qu&apos;il te faut. Chaque pièce mène à un vrai article en boutique.
      </p>
      <p className="mt-3 hidden text-sm text-ink-muted sm:block">
        Un budget précis ?{" "}
        <Link href="/budget" className="font-bold text-rose underline underline-offset-4">
          Compose un look complet à ton prix
        </Link>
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
  const [styles, events, allLooks] = await Promise.all([getStyles(), getEvents(), getLooks()]);

  // Un filtre inconnu dans l'adresse est simplement ignoré.
  const pick = <T extends { slug: string }>(list: T[], value: string | undefined) =>
    list.find((item) => item.slug === value)?.slug;
  const active: LookFilter = {
    style: pick(styles, firstValue(params.style)),
    event: pick(events, firstValue(params.evenement)),
    color: pick(colorFilters, firstValue(params.couleur)),
    material: pick(materialFilters, firstValue(params.matiere)),
    budget: pick(budgetFilters, firstValue(params.budget)),
    silhouette: pick(silhouettes, firstValue(params.silhouette)),
    sort: pick(sortOptions, firstValue(params.tri)),
  };

  const looks = sortLooks(
    allLooks.filter((look) => matchesFilter(look, active)),
    active.sort,
    active.sort === "populaires" ? (await getLikeStats()).total : undefined,
  );
  const { sort, ...filters } = active;
  // On montre les looks par paquets de 24 : la page reste légère et rapide,
  // le bouton « Voir plus » en ajoute 24 de plus.
  const PAGE = 24;
  const shown = Math.min(looks.length, Math.max(PAGE, Number.parseInt(firstValue(params.voir) ?? "", 10) || PAGE));
  const baseHref = looksHref(active);
  const moreHref = `${baseHref}${baseHref.includes("?") ? "&" : "?"}voir=${shown + PAGE}`;
  const hasFilter = Object.values(filters).some(Boolean);

  // Combien de looks on obtiendrait en ajoutant chaque choix aux filtres actuels.
  const countFor = (key: keyof LookFilter, slugs: string[]) =>
    Object.fromEntries(
      slugs.map((slug) => [slug, allLooks.filter((look) => matchesFilter(look, { ...active, [key]: slug })).length]),
    );
  const counts = {
    style: countFor("style", styles.map((s) => s.slug)),
    event: countFor("event", events.map((e) => e.slug)),
    color: countFor("color", colorFilters.map((c) => c.slug)),
    material: countFor("material", materialFilters.map((m) => m.slug)),
    budget: countFor("budget", budgetFilters.map((b) => b.slug)),
    silhouette: countFor("silhouette", silhouettes.map((s) => s.slug)),
  };

  const labels = [
    styles.find((s) => s.slug === active.style)?.name,
    events.find((e) => e.slug === active.event)?.name,
    budgetFilters.find((b) => b.slug === active.budget)?.name,
    colorName(active.color),
    materialName(active.material),
    active.silhouette && `Silhouette ${getSilhouette(active.silhouette)?.letter}`,
  ].filter(Boolean);

  return (
    <>
      <FilterPanel activeCount={labels.length} resultCount={looks.length}>
        <LookFilters styles={styles} events={events} active={active} counts={counts} />
      </FilterPanel>

      <div className="mt-4 flex flex-wrap items-baseline sm:mt-8 justify-between gap-x-4 gap-y-2">
        <p className="text-sm font-bold text-ink-muted">
          {looks.length} {looks.length > 1 ? "looks" : "look"}
          {labels.map((label) => (
            <span key={label}> · {label}</span>
          ))}
        </p>
        <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm">
          <span className="font-bold text-ink-muted">Trier :</span>
          {sortOptions.map((option) => {
            const current = (sort ?? "recents") === option.slug;
            return (
              <Link
                key={option.slug}
                href={looksHref({ ...active, sort: option.slug === "recents" ? undefined : option.slug })}
                scroll={false}
                aria-current={current ? "true" : undefined}
                className={current ? "rounded-full bg-ink px-3 py-1 font-bold text-cream" : "rounded-full px-3 py-1 font-bold text-ink-muted hover:bg-white/70 hover:text-ink"}
              >
                {option.name}
              </Link>
            );
          })}
          {hasFilter && (
            <Link href="/looks" scroll={false} className="underline underline-offset-4">
              Effacer les filtres
            </Link>
          )}
        </div>
      </div>

      {looks.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {looks.slice(0, shown).map((look) => (
            <LookCard
              key={look.id}
              look={look}
              styles={styles}
              events={events}
            />
          ))}
        </div>
      ) : null}
      {looks.length > shown && (
        <div className="mt-8 text-center">
          <Link
            href={moreHref}
            scroll={false}
            className="lv-btn inline-block rounded-full bg-ink px-6 py-3 font-bold text-cream hover:bg-rose"
          >
            Voir plus de looks ({looks.length - shown} autres)
          </Link>
        </div>
      )}
      {looks.length === 0 && (
        <div className="glass mt-4 rounded-[2rem] px-6 py-16 text-center">
          <p className="font-serif font-semibold text-2xl">Aucun look pour cette combinaison… pour l&apos;instant.</p>
          <p className="mt-2 text-ink/60">Essaie un autre style ou une autre occasion.</p>
          <Link
            href="/looks"
            scroll={false}
            className="lv-btn mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose"
          >
            Voir tous les looks
          </Link>
        </div>
      )}
    </>
  );
}
