"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createLookAction } from "@/app/actions/creations";
import {
  ItemFields,
  LookDetailsFields,
  detailsPayload,
  emptyDetails,
  itemPayload,
  newKey,
  type ItemDraft,
  type LookDetails,
} from "@/components/create/fields";
import { photoSrc, uploadPhoto } from "@/components/create/upload";

type Piece = ItemDraft & { photoId: string | null; uploading: boolean; error?: string };

// Méthode 2 : la personne ajoute une photo par article (comme les looks du site).
export function ArticlesLookEditor() {
  const router = useRouter();
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [details, setDetails] = useState<LookDetails>(emptyDetails);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const update = (key: string, patch: Partial<Piece>) =>
    setPieces((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  function addFiles(files: FileList | null) {
    for (const file of Array.from(files ?? []).slice(0, 12)) {
      const key = newKey();
      setPieces((list) => [...list, { key, name: "", category: "haut", url: "", price: "", photoId: null, uploading: true }]);
      uploadPhoto(file).then(
        (photo) => update(key, { photoId: photo.id, uploading: false }),
        (e: Error) => update(key, { uploading: false, error: e.message }),
      );
    }
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const ready = pieces.filter((p) => p.photoId);
    setPublishing(true);
    const result = await createLookAction({
      mode: "articles",
      photoId: null,
      ...detailsPayload(details),
      items: ready.map((p) => ({ ...itemPayload(p), photoId: p.photoId, outline: null })),
    }).catch(() => ({ error: "Le look n'a pas pu être enregistré. Réessaie." }));
    if ("error" in result) {
      setError(result.error);
      setPublishing(false);
      return;
    }
    router.push(`/communaute/${result.id}`);
  }

  const uploading = pieces.some((p) => p.uploading);
  const readyCount = pieces.filter((p) => p.photoId).length;

  return (
    <form onSubmit={publish} className="grid gap-10">
      <section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pieces.map((piece, i) => (
            <li key={piece.key} className="glass flex flex-col rounded-[2rem] p-2.5">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-mist">
                {piece.photoId && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoSrc(piece.photoId)} alt="" className="h-full w-full object-cover" />
                )}
                {piece.uploading && (
                  <p className="absolute inset-0 grid place-items-center text-sm font-bold text-ink-muted">Envoi…</p>
                )}
                {piece.error && (
                  <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm font-bold text-rose">
                    {piece.error}
                  </p>
                )}
                <span className="absolute left-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-ink text-xs font-extrabold text-white">
                  {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setPieces((list) => list.filter((p) => p.key !== piece.key))}
                  className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold shadow-sm hover:text-rose"
                >
                  Retirer
                </button>
              </div>
              <div className="p-1.5 pt-3">
                <ItemFields value={piece} onChange={(v) => update(piece.key, v)} />
              </div>
            </li>
          ))}
          <li>
            <label className="grid aspect-[3/4] h-full min-h-64 cursor-pointer place-items-center rounded-[2rem] border-2 border-dashed border-ink/15 bg-white/60 p-6 text-center transition hover:border-rose hover:bg-white">
              <span>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose text-3xl text-cream">+</span>
                <span className="mt-3 block font-bold">Ajouter des articles</span>
                <span className="mt-1 block text-sm text-ink-muted">Une photo par article. Tu peux en choisir plusieurs.</span>
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        </ul>
      </section>

      <section className="max-w-2xl">
        <h2 className="font-serif text-2xl font-semibold">Ton look</h2>
        <div className="mt-4">
          <LookDetailsFields value={details} onChange={setDetails} />
        </div>
        {error && <p className="mt-4 text-sm font-bold text-rose">{error}</p>}
        <button
          type="submit"
          disabled={uploading || publishing || readyCount === 0}
          className="lv-btn mt-6 w-full rounded-full bg-rose px-6 py-3.5 font-bold text-cream disabled:opacity-50"
        >
          {publishing ? "Publication…" : uploading ? "Envoi des photos…" : "Publier mon look"}
        </button>
      </section>
    </form>
  );
}
