import Link from "next/link";
import { ArticleSwatch } from "@/components/ArticleSwatch";
import { LookActions } from "@/components/LookActions";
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
          <LookActions look={look} />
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
