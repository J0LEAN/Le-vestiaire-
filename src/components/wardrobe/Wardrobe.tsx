"use client";

import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { removeWardrobeAction, wardrobeLooksAction, type WardrobeLookCard } from "@/app/actions/wardrobe";
import { PiecePicker } from "@/components/match/PiecePicker";
import { PieceImage, pieceLabel } from "@/components/wardrobe/PieceImage";
import { savePiece, type NewPiece } from "@/components/wardrobe/save-piece";
import { readGuestWardrobe, useGuestWardrobe, writeGuestWardrobe } from "@/lib/guest-wardrobe";
import { outfitsFrom, type WardrobeItem } from "@/lib/wardrobe";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// La page « Ma garde-robe ». accountItems : les vêtements du compte, ou null sans compte.
// example : ce qu'on montre quand elle est vide.
export function Wardrobe({ accountItems, example }: { accountItems: WardrobeItem[] | null; example: React.ReactNode }) {
  const signedIn = accountItems !== null;
  const guestItems = useGuestWardrobe();
  // Changements faits depuis l'ouverture de la page (compte seulement).
  const [added, setAdded] = useState<WardrobeItem[]>([]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string>();

  const known = new Set(accountItems?.map((item) => item.id));
  const items = accountItems
    ? [...added.filter((item) => !known.has(item.id)), ...accountItems].filter((item) => !removed.includes(item.id))
    : guestItems;

  async function add(piece: NewPiece): Promise<boolean> {
    setAdding(true); // le formulaire reste ouvert après la toute première pièce
    const item = await savePiece(piece, signedIn);
    if (item && signedIn) setAdded((list) => [item, ...list]);
    return item !== null;
  }

  async function remove(id: string) {
    setError(undefined);
    if (!signedIn) {
      writeGuestWardrobe(readGuestWardrobe().filter((item) => item.id !== id));
      return;
    }
    setRemoved((list) => [...list, id]);
    const ok = await removeWardrobeAction(id).then((r) => r.ok, () => false);
    if (!ok) {
      setRemoved((list) => list.filter((other) => other !== id));
      setError("Ce vêtement n'a pas pu être retiré. Réessaie.");
    }
  }

  const empty = items.length === 0;
  return (
    <>
      {!signedIn && !empty && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-rose/30 bg-blush/60 px-5 py-3.5">
          <p className="text-sm">
            <span className="block font-bold">Ta garde-robe est gardée sur cet appareil seulement.</span>
            <span className="text-ink-muted">Crée un compte gratuit pour ne pas la perdre.</span>
          </p>
          <Link href="/inscription?next=/garde-robe" className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream">
            Créer un compte
          </Link>
        </div>
      )}

      {empty ? (
        <p className="mt-6 rounded-[1.5rem] bg-sand px-5 py-4">
          <span className="font-bold">Commence par trois pièces que tu portes souvent :</span> un haut, un bas et des chaussures. On te
          propose tout de suite des tenues avec.
        </p>
      ) : (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold tracking-tight">
              {items.length} {items.length > 1 ? "vêtements" : "vêtement"}
            </h2>
            <button
              type="button"
              onClick={() => setAdding(!adding)}
              aria-expanded={adding}
              className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream"
            >
              {adding ? "Fermer" : "＋ Ajouter un vêtement"}
            </button>
          </div>
          {error && <p role="alert" className="mt-3 text-sm font-bold text-rose">{error}</p>}
        </section>
      )}

      {(empty || adding) && (
        <div className="mt-6">
          <PiecePicker initialKind={null} initialColor={null} signedIn={signedIn} onAdd={add} />
        </div>
      )}

      {empty && example}

      {!empty && (
        <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => (
            <li key={item.id} className="glass relative flex flex-col rounded-[1.5rem] p-2">
              <PieceImage item={item} />
              <button
                type="button"
                onClick={() => remove(item.id)}
                aria-label={`Retirer : ${pieceLabel(item)}`}
                className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-full bg-white text-lg shadow-sm hover:text-rose"
              >
                ×
              </button>
              <p className="mt-2 px-1 text-xs font-bold leading-snug">{pieceLabel(item)}</p>
              <Link
                href={`/assortir?piece=${item.kind}&couleur=${item.color}#resultats`}
                className="mt-auto px-1 pb-1 pt-1.5 text-xs font-bold text-rose underline underline-offset-4"
              >
                Que mettre avec ?
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!empty && <OwnOutfits items={items} />}
      {!empty && <SiteLooks items={items} />}
    </>
  );
}

// Des tenues composées seulement avec ses vêtements.
function OwnOutfits({ items }: { items: WardrobeItem[] }) {
  const outfits = outfitsFrom(items);
  return (
    <section className="mt-14">
      <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        Avec <span className="text-rose">tes vêtements</span>
      </h2>
      {outfits.length === 0 ? (
        <p className="mt-3 text-ink-muted">Ajoute au moins un haut et un bas, ou une robe, pour voir des tenues sans rien acheter.</p>
      ) : (
        <>
          <p className="mt-2 text-ink-muted">Des tenues à porter sans rien acheter, choisies pour l&apos;accord des couleurs.</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {outfits.map((outfit) => (
              <li key={outfit.map((item) => item.id).join()} className="glass rounded-[1.75rem] p-3">
                <div className="grid grid-cols-3 gap-2">
                  {outfit.map((item) => (
                    <PieceImage key={item.id} item={item} />
                  ))}
                </div>
                <p className="mt-3 px-1 text-sm text-ink-muted">{outfit.map(pieceLabel).join(", ")}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

// Les looks du site dont on a déjà une partie.
function SiteLooks({ items }: { items: WardrobeItem[] }) {
  const [result, setResult] = useState<{ key: string; looks: WardrobeLookCard[] | null }>();
  // Seuls le type et la couleur comptent : deux fois la même pièce ne change rien.
  const key = [...new Set(items.map((item) => `${item.kind}:${item.color}`))].sort().join(",");

  useEffect(() => {
    let current = true;
    const pieces = key.split(",").map((text) => {
      const [kind, color] = text.split(":");
      return { kind, color } as Pick<WardrobeItem, "kind" | "color">;
    });
    wardrobeLooksAction(pieces).then(
      // En transition : la page reste affichée pendant que les cartes arrivent.
      (looks) =>
        startTransition(() => {
          if (current) setResult({ key, looks });
        }),
      () => current && setResult({ key, looks: null }),
    );
    return () => {
      current = false;
    };
  }, [key]);

  const looks = result?.looks;
  return (
    <section className="mt-14">
      <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
        Des looks à <span className="text-rose">compléter</span>
      </h2>
      <p className="mt-2 max-w-2xl text-ink-muted">Tu as déjà une partie de ces tenues. On te dit ce qu&apos;il manque.</p>
      {!result && <p className="mt-6 text-ink/50">Chargement…</p>}
      {result && !looks && <p className="mt-6">Les looks n&apos;ont pas pu être chargés. Recharge la page pour réessayer.</p>}
      {looks?.length === 0 && <p className="mt-6">Aucun look ne correspond encore. Ajoute d&apos;autres vêtements pour en voir.</p>}
      <div className={`mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${result && result.key !== key ? "opacity-60" : ""}`}>
        {looks?.map(({ id, card, owned, missing, price }) => (
          <div key={id} className="flex min-w-0 flex-col gap-2">
            {card}
            <p className="px-3 text-sm">
              <span className="font-bold">Proche de ce que tu as :</span> {owned.join(", ")}
            </p>
            <p className="px-3 text-sm text-ink-muted">
              {missing.length === 0 ? (
                "Il ne te manque rien !"
              ) : (
                <>
                  <span className="font-bold text-ink">Il te manque (≈ {euro.format(price)}) :</span> {missing.join(", ")}
                </>
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
