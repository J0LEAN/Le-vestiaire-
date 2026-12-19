import Link from "next/link";
import { budgetFilters, colorFilters, materialFilters, type LookFilter } from "@/lib/filters";
import { silhouettes } from "@/lib/silhouettes";
import type { Event, Style } from "@/lib/types";

// Nom de chaque filtre dans l'adresse de la page (/looks?style=chic&couleur=noir…).
const paramNames: Record<keyof LookFilter, string> = {
  style: "style",
  event: "evenement",
  color: "couleur",
  material: "matiere",
  budget: "budget",
  silhouette: "silhouette",
  sort: "tri",
};

// Construit l'adresse /looks en gardant les autres filtres déjà choisis.
// Recliquer sur un filtre actif l'enlève.
export function looksHref(active: LookFilter, key?: keyof LookFilter, value?: string) {
  const next: LookFilter = { ...active };
  if (key) next[key] = active[key] === value ? undefined : value;
  const params = new URLSearchParams();
  for (const k of Object.keys(paramNames) as (keyof LookFilter)[]) {
    const v = next[k];
    if (v) params.set(paramNames[k], v);
  }
  const query = params.toString();
  return query ? `/looks?${query}` : "/looks";
}

function Chip({
  href,
  active,
  children,
  label,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
  label?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "page" : undefined}
        aria-label={label}
        className={
          active
            ? "lv-btn flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-sm font-bold text-cream shadow-[0_6px_14px_rgb(38_18_31/0.25)]"
            : "lv-btn flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-4 py-1.5 text-sm font-bold hover:bg-white"
        }
      >
        {children}
      </Link>
    </li>
  );
}

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <p className="w-28 shrink-0 pt-1.5 text-sm font-bold text-ink-muted">{title}</p>
      <ul className="flex flex-wrap gap-2">{children}</ul>
    </div>
  );
}

// Les filtres de la page des looks. Chaque choix est un simple lien, donc
// l'adresse de la page reflète toujours les filtres actifs (et se partage).
export function LookFilters({
  styles,
  events,
  active,
  counts,
}: {
  styles: Style[];
  events: Event[];
  active: LookFilter;
  counts?: Partial<Record<keyof LookFilter, Record<string, number>>>; // nombre de looks par choix
}) {
  const n = (key: keyof LookFilter, slug: string) => {
    const c = counts?.[key]?.[slug];
    return c === undefined ? null : <span className="text-xs opacity-60">{c}</span>;
  };
  const hidden = (key: keyof LookFilter, slug: string) => counts?.[key]?.[slug] === 0 && active[key] !== slug;

  return (
    <div className="flex flex-col gap-4">
      <Row title="Style">
        {styles.map((style) => (
          <Chip key={style.slug} href={looksHref(active, "style", style.slug)} active={active.style === style.slug}>
            {style.name} {n("style", style.slug)}
          </Chip>
        ))}
      </Row>
      <Row title="Événement">
        {events.map((event) => (
          <Chip key={event.slug} href={looksHref(active, "event", event.slug)} active={active.event === event.slug}>
            {event.name} {n("event", event.slug)}
          </Chip>
        ))}
      </Row>
      <Row title="Budget">
        {budgetFilters.map((b) =>
          hidden("budget", b.slug) ? null : (
            <Chip key={b.slug} href={looksHref(active, "budget", b.slug)} active={active.budget === b.slug}>
              {b.name} {n("budget", b.slug)}
            </Chip>
          ),
        )}
      </Row>
      <Row title="Silhouette">
        {silhouettes.map((s) => (
          <Chip
            key={s.slug}
            href={looksHref(active, "silhouette", s.slug)}
            active={active.silhouette === s.slug}
            label={`Silhouette ${s.letter}, ${s.name}`}
          >
            {s.letter} · {s.name} {n("silhouette", s.slug)}
          </Chip>
        ))}
        <li>
          <Link href="/silhouette" className="block px-2 py-1.5 text-sm font-bold text-rose underline underline-offset-4">
            Laquelle suis-je ?
          </Link>
        </li>
      </Row>
      <details className="group/more" open>
        <summary className="cursor-pointer list-none text-sm font-bold text-rose hover:text-ink [&::-webkit-details-marker]:hidden">
          <span className="group-open/more:hidden">+ Afficher couleur et matière</span>
          <span className="hidden group-open/more:inline">− Masquer couleur et matière</span>
        </summary>
        <div className="mt-4 flex flex-col gap-4">
          <Row title="Couleur">
            {colorFilters.map((c) =>
              hidden("color", c.slug) ? null : (
                <Chip key={c.slug} href={looksHref(active, "color", c.slug)} active={active.color === c.slug}>
                  <span
                    aria-hidden
                    className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-ink/25"
                    style={{ background: c.swatch }}
                  />
                  {c.name} {n("color", c.slug)}
                </Chip>
              ),
            )}
          </Row>
          <Row title="Matière">
            {materialFilters.map((m) =>
              hidden("material", m.slug) ? null : (
                <Chip key={m.slug} href={looksHref(active, "material", m.slug)} active={active.material === m.slug}>
                  {m.name} {n("material", m.slug)}
                </Chip>
              ),
            )}
          </Row>
        </div>
      </details>
    </div>
  );
}
