import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CreationPhotoView, PieceList } from "@/components/CreationPhotoView";
import { NewMemberBadge } from "@/components/CreationCard";
import { LookActions } from "@/components/LookActions";
import { events, styles } from "@/data/categories";
import { getCreation } from "@/lib/creations";
import { creationPhoto, creationTotal, euro, hotspotItems } from "@/lib/creation-view";

export async function generateMetadata({ params }: PageProps<"/communaute/[id]">): Promise<Metadata> {
  const { id } = await params;
  const creation = await getCreation(id);
  return { title: `${creation?.title ?? "Look introuvable"} · Le vestiaire` };
}

export default function CreationPage({ params }: PageProps<"/communaute/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/communaute" className="lv-btn glass inline-block rounded-full px-4 py-2 text-sm font-bold">
        ← Looks de la communauté
      </Link>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <Creation params={params} />
      </Suspense>
    </div>
  );
}

async function Creation({ params }: { params: PageProps<"/communaute/[id]">["params"] }) {
  const { id } = await params;
  const creation = await getCreation(id);
  if (!creation) notFound();

  const items = hotspotItems(creation);
  const total = creationTotal(creation);
  const style = styles.find((s) => s.slug === creation.style);
  const event = events.find((e) => e.slug === creation.event);
  const date = new Date(creation.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  const header = (
    <div className="mb-10">
      <p className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">
          Look de{" "}
          <Link href={`/membre/${creation.authorId}`} className="underline-offset-4 hover:underline">
            {creation.author}
          </Link>{" "}
          · {date}
        </span>
        {creation.authorIsNew && <NewMemberBadge />}
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1] tracking-[-0.02em] sm:text-5xl">{creation.title}</h1>
      {creation.description && <p className="mt-4 text-lg leading-relaxed text-ink-muted">{creation.description}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {style && (
          <Link href={`/looks?style=${style.slug}`} className="lv-btn rounded-full bg-ink px-3.5 py-1.5 text-sm font-bold text-cream hover:bg-rose">
            {style.name}
          </Link>
        )}
        {event && (
          <Link href={`/looks?evenement=${event.slug}`} className="lv-btn rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-bold">
            {event.name}
          </Link>
        )}
        <LookActions look={{ id: creation.id, likes: 0 }} variant="large" />
      </div>
    </div>
  );

  const footer = (
    <>
      {total > 0 && (
        <p className="mt-6 flex items-center justify-between rounded-full bg-ink px-6 py-3 font-bold text-cream">
          <span>Le look complet</span>
          <span className="font-serif text-2xl font-semibold">{euro.format(total)}</span>
        </p>
      )}
      <p className="mt-3 text-xs leading-relaxed text-ink/50">
        Look et liens ajoutés par{" "}
        <Link href={`/membre/${creation.authorId}`} className="font-bold hover:text-rose">
          {creation.author}
        </Link>
        . Certains liens peuvent être affiliés : si tu achètes après avoir
        cliqué, Le vestiaire peut toucher une petite commission, sans surcoût pour toi.
      </p>
    </>
  );

  if (creation.mode === "photo" && creation.photoId) {
    return (
      <div className="mt-6">
        <CreationPhotoView
          photo={creationPhoto(creation.photoId)}
          title={creation.title}
          items={items}
          intro={header}
          outro={footer}
        />
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="glass self-start rounded-[2.5rem] p-3 lg:sticky lg:top-28">
          <div className="grid grid-cols-2 gap-2 rounded-[2rem] bg-mist p-2">
            {items.map((item, i) => (
              <a
                key={i}
                href={item.href}
                target="_blank"
                rel="ugc sponsored noopener nofollow"
                className="group/photo relative aspect-[3/4] overflow-hidden rounded-[1.4rem]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.photo ?? ""} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover/photo:scale-[1.03]" />
                <span className="absolute inset-x-2 bottom-2 truncate rounded-full bg-white/85 px-3 py-1 text-xs font-bold shadow-sm backdrop-blur">
                  {item.name}
                </span>
              </a>
            ))}
          </div>
        </div>
        <div>
          {header}
          <PieceList items={items} />
          {footer}
        </div>
      </div>
    </>
  );
}
