import Link from "next/link";
import { LookActions } from "@/components/LookActions";
import { LookCover } from "@/components/LookCover";
import { lookTotal } from "@/lib/filters";
import type { Event, Look, Style } from "@/lib/types";

// Fond des photos : un rose très pâle, nuancé selon le style.
export const styleBackdrops: Record<string, string> = {
  chic: "#fbf0f4",
  casual: "#fbf4f7",
  boheme: "#fcf3ef",
  streetwear: "#f6f2fa",
  minimaliste: "#faf6f7",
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
  why,
  reason,
}: {
  look: Look;
  styles: Style[];
  events: Event[];
  rank?: number; // position dans les tendances
  why?: string; // « pourquoi ça marche » pour la silhouette choisie
  reason?: string; // pourquoi on le recommande (page « Pour toi »)
}) {
  const tags = [
    styles.find((x) => x.slug === look.style)?.name,
    ...look.events.map((e) => events.find((x) => x.slug === e)?.name),
  ].filter(Boolean);
  const total = lookTotal(look);

  return (
    <article data-look-card className="lv-card glass group relative flex min-w-0 flex-col rounded-[2rem] p-2.5">
      <Link
        href={`/looks/${look.slug}`}
        className="relative block overflow-hidden rounded-[1.5rem] p-2"
        style={{ backgroundColor: styleBackdrops[look.style] ?? "#fbf4f7" }}
        aria-label={look.title}
      >
        <LookCover look={look} />
      </Link>

      <div className="flex flex-1 flex-col gap-2 px-2.5 pb-2 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[13px] font-bold text-ink-muted">
              {rank !== undefined && (
                <span className="grid h-7 min-w-7 place-items-center rounded-full bg-rose px-1.5 text-xs font-extrabold text-cream">
                  #{rank}
                </span>
              )}
              <span className="truncate">{tags.join(" · ")}</span>
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold leading-[1.1] tracking-tight">
              <Link href={`/looks/${look.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-rose">
                {look.title}
              </Link>
            </h3>
          </div>
          <div className="relative z-10">
            <LookActions look={look} />
          </div>
        </div>
        {reason && (
          <p className="flex items-start gap-1.5 rounded-2xl bg-blush/60 px-3 py-2 text-sm font-bold leading-snug text-rose">
            <span aria-hidden="true">♥</span>
            <span>{reason}</span>
          </p>
        )}
        {/* Pour une silhouette choisie, sa raison remplace la phrase générale. */}
        {why ? (
          <p className="rounded-2xl bg-blush/45 px-3 py-2 text-sm leading-snug">
            <span className="font-bold text-rose">Pourquoi ça te va : </span>
            {why}
          </p>
        ) : (
          <p className="line-clamp-2 text-sm leading-snug text-ink-muted">
            <span className="font-bold text-rose">Pourquoi ça marche : </span>
            {look.why}
          </p>
        )}
        <p className="mt-auto flex items-center justify-between pt-1 text-sm font-bold">
          <span>{look.articles.length} pièces</span>
          <span className="rounded-full bg-ink px-3 py-1 text-cream">≈ {euro.format(total)}</span>
        </p>
      </div>
    </article>
  );
}
