import Link from "next/link";
import type { Event, Style } from "@/lib/types";

// Construit l'adresse /looks en gardant l'autre filtre déjà choisi.
function looksHref(style?: string, event?: string) {
  const params = new URLSearchParams();
  if (style) params.set("style", style);
  if (event) params.set("evenement", event);
  const query = params.toString();
  return query ? `/looks?${query}` : "/looks";
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "page" : undefined}
        className={
          active
            ? "block rounded-full border-2 border-ink bg-ink px-4 py-1.5 text-sm font-medium text-cream"
            : "block rounded-full border-2 border-ink/15 bg-white px-4 py-1.5 text-sm font-medium transition hover:border-ink hover:bg-butter"
        }
      >
        {children}
      </Link>
    </li>
  );
}

// Deux rangées de filtres : par style et par événement. Chaque choix est un
// simple lien, donc l'adresse de la page reflète toujours les filtres actifs.
export function LookFilters({
  styles,
  events,
  activeStyle,
  activeEvent,
}: {
  styles: Style[];
  events: Event[];
  activeStyle?: string;
  activeEvent?: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="w-28 shrink-0 text-sm font-medium text-ink/60">Style</p>
        <ul className="flex flex-wrap gap-2">
          <Chip href={looksHref(undefined, activeEvent)} active={!activeStyle}>
            Tous
          </Chip>
          {styles.map((style) => (
            <Chip
              key={style.slug}
              href={looksHref(activeStyle === style.slug ? undefined : style.slug, activeEvent)}
              active={activeStyle === style.slug}
            >
              {style.name}
            </Chip>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <p className="w-28 shrink-0 text-sm font-medium text-ink/60">Événement</p>
        <ul className="flex flex-wrap gap-2">
          <Chip href={looksHref(activeStyle, undefined)} active={!activeEvent}>
            Tous
          </Chip>
          {events.map((event) => (
            <Chip
              key={event.slug}
              href={looksHref(activeStyle, activeEvent === event.slug ? undefined : event.slug)}
              active={activeEvent === event.slug}
            >
              {event.name}
            </Chip>
          ))}
        </ul>
      </div>
    </div>
  );
}
