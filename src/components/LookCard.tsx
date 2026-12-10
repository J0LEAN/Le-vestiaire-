import Link from "next/link";
import { ArticleSwatch } from "@/components/ArticleSwatch";
import type { Event, Look, Style } from "@/lib/types";

export function LookCard({
  look,
  styles,
  events,
}: {
  look: Look;
  styles: Style[];
  events: Event[];
}) {
  const tags = [
    ...look.styles.map((s) => styles.find((x) => x.slug === s)?.name),
    ...look.events.map((e) => events.find((x) => x.slug === e)?.name),
  ].filter(Boolean);

  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/looks/${look.slug}`} className="block">
        <div className="grid grid-cols-2 gap-px bg-ink/5">
          {look.articles.slice(0, 4).map((article) => (
            <ArticleSwatch key={article.id} article={article} />
          ))}
        </div>
      </Link>
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl leading-tight">
              <Link href={`/looks/${look.slug}`}>{look.title}</Link>
            </h3>
            <p className="mt-1 text-sm text-ink/60">{look.articles.length} articles</p>
          </div>
          {/* Compteur provisoire : le bouton "j'aime" arrive avec les comptes. */}
          <span className="flex shrink-0 items-center gap-1 text-sm text-rose" aria-label={`${look.likes} j'aime`}>
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4.5 6.8 4.5c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.7 0 5.9 3.7 4.4 7.2C19.5 16.4 12 21 12 21z" />
            </svg>
            {look.likes}
          </span>
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag} className="rounded-full bg-sand px-2.5 py-0.5 text-xs">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
