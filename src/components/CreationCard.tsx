import Link from "next/link";
import { LookActions } from "@/components/LookActions";
import { events, styles } from "@/data/categories";
import type { Creation } from "@/lib/creation-types";
import { creationPhoto, creationTotal, euro } from "@/lib/creation-view";

// Carte d'un look créé par un membre (listes « Communauté » et « Mes tenues »).
export function CreationCard({ creation, footer }: { creation: Creation; footer?: React.ReactNode }) {
  const tags = [
    styles.find((s) => s.slug === creation.style)?.name,
    events.find((e) => e.slug === creation.event)?.name,
  ].filter(Boolean);
  const total = creationTotal(creation);
  const photos = creation.items.flatMap((i) => (i.photoId ? [i.photoId] : [])).slice(0, 4);

  return (
    <article className="lv-card glass group relative flex flex-col rounded-[2rem] p-2.5">
      <Link href={`/communaute/${creation.id}`} className="block overflow-hidden rounded-[1.5rem] bg-mist" aria-label={creation.title}>
        {creation.photoId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={creationPhoto(creation.photoId)} alt="" className="aspect-[3/4] w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
        ) : (
          <div className="grid aspect-[3/4] grid-cols-2 gap-1.5 p-1.5">
            {photos.map((id) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={id} src={creationPhoto(id)} alt="" className={`h-full w-full rounded-[1rem] object-cover ${photos.length === 1 ? "col-span-2 row-span-2" : photos.length === 3 && id === photos[0] ? "row-span-2" : ""}`} />
            ))}
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-2.5 pb-2 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-ink-muted">
              {[`par ${creation.author}`, ...tags].join(" · ")}
            </p>
            <h3 className="mt-0.5 font-serif text-xl font-semibold leading-tight">
              <Link href={`/communaute/${creation.id}`} className="hover:text-rose">
                {creation.title}
              </Link>
            </h3>
          </div>
          <LookActions look={{ id: creation.id, likes: 0 }} />
        </div>
        <p className="text-sm text-ink-muted">
          {creation.items.length} article{creation.items.length > 1 ? "s" : ""}
          {total > 0 && <> · {euro.format(total)}</>}
        </p>
        {footer}
      </div>
    </article>
  );
}
