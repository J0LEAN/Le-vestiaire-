import Link from "next/link";
import { LookActions } from "@/components/LookActions";
import { LookPhotos } from "@/components/LookPhotos";
import { lookTotal } from "@/lib/filters";
import type { Event, Look, Style } from "@/lib/types";

// Fond du vestiaire : une couleur par style, pour que la grille respire.
export const styleBackdrops: Record<string, string> = {
  chic: "#ecd9cf",
  casual: "#dfe6dc",
  boheme: "#f0dfc0",
  streetwear: "#d9dde3",
  minimaliste: "#e9e4da",
};

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function ticketNumber(look: Look) {
  return `N° ${look.id.padStart(3, "0")}`;
}

export function LookCard({
  look,
  styles,
  events,
  rank,
}: {
  look: Look;
  styles: Style[];
  events: Event[];
  rank?: number; // position dans les tendances
}) {
  const tags = [
    ...look.styles.map((s) => styles.find((x) => x.slug === s)?.name),
    ...look.events.map((e) => events.find((x) => x.slug === e)?.name),
  ].filter(Boolean);
  const total = lookTotal(look);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_1px_0_rgba(0,0,0,0.04)] ring-1 ring-ink/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(60,35,15,0.45)]">
      <Link
        href={`/looks/${look.slug}`}
        className="relative block p-2"
        style={{ backgroundColor: styleBackdrops[look.styles[0]] ?? "#ece4d6" }}
        aria-label={look.title}
      >
        <LookPhotos articles={look.articles} />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {rank !== undefined && (
              <span className="mr-2 inline-grid h-9 w-9 -rotate-6 place-items-center rounded-full bg-rose align-middle font-serif text-base font-extrabold text-cream">
                #{rank}
              </span>
            )}
            <span className="ticket inline-block bg-butter px-3 py-0.5 font-hand text-lg leading-tight text-ink">
              {ticketNumber(look)}
            </span>
            <h3 className="mt-1.5 font-serif text-xl font-semibold leading-tight tracking-tight">
              <Link href={`/looks/${look.slug}`} className="after:absolute after:inset-0 after:content-['']">
                {look.title}
              </Link>
            </h3>
            <p className="mt-0.5 text-sm text-ink/55">
              {look.articles.length} pièces · {euro.format(total)}
            </p>
          </div>
          <div className="relative z-10">
            <LookActions look={look} />
          </div>
        </div>
        <ul className="mt-auto flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag} className="rounded-full border border-ink/15 px-2.5 py-0.5 text-xs">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
