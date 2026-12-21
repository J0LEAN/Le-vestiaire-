"use client";

import Link from "next/link";
import { PieceImage, pieceLabel } from "@/components/wardrobe/PieceImage";
import { ownDayOutfit, type Weather } from "@/lib/day-outfit";
import { useGuestWardrobe } from "@/lib/guest-wardrobe";
import type { WardrobeItem } from "@/lib/wardrobe";

// La proposition du jour : d'abord avec ses vêtements si la garde-robe le permet,
// puis un look du site. accountItems : la garde-robe du compte, ou null sans compte.
export function DayOutfit({
  accountItems,
  weather,
  index,
  nextIdeaHref,
  siteLook,
}: {
  accountItems: WardrobeItem[] | null;
  weather: Weather;
  index: number;
  nextIdeaHref: string;
  siteLook: React.ReactNode;
}) {
  const guestItems = useGuestWardrobe();
  const items = accountItems ?? guestItems;
  const own = ownDayOutfit(items, weather, index);

  return (
    <>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
        <section>
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Avec tes vêtements</h2>
          {own ? (
            <div className="glass mt-4 rounded-[2rem] p-4">
              <ul className="grid grid-cols-2 gap-3">
                {own.outfit.map((item) => (
                  <li key={item.id}>
                    <PieceImage item={item} />
                    <p className="mt-1.5 text-xs font-bold leading-snug">{pieceLabel(item)}</p>
                  </li>
                ))}
              </ul>
              {own.total < 4 && (
                <p className="mt-4 text-sm text-ink-muted">
                  {own.total === 1 ? "C'est la seule tenue possible" : `Il y a ${own.total} tenues possibles`} avec ce temps.{" "}
                  <Link href="/garde-robe" className="font-bold text-rose underline underline-offset-4">
                    Ajoute des vêtements
                  </Link>{" "}
                  pour varier.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-[2rem] bg-sand p-6">
              <p className="font-bold">
                {items.length === 0 ? "Et si la tenue venait de ton placard ?" : "Pas encore de tenue pour ce temps."}
              </p>
              <p className="mt-1 text-ink-muted">
                {items.length === 0
                  ? "Ajoute un haut, un bas et des chaussures : chaque jour, on te propose une tenue avec."
                  : "Ajoute un haut et un bas qui vont ensemble, ou une robe, pour en voir une ici."}
              </p>
              <Link href="/garde-robe" className="lv-btn mt-4 inline-block rounded-full bg-rose px-5 py-2.5 font-bold text-cream">
                {items.length === 0 ? "Remplir ma garde-robe" : "Ajouter des vêtements"}
              </Link>
            </div>
          )}
        </section>

        {siteLook && (
          <section className={own ? "" : "order-first md:order-none"}>
            <h2 className="font-serif text-2xl font-semibold tracking-tight">{own ? "Ou pour t'inspirer" : "Le look du jour"}</h2>
            <div className="mt-4">{siteLook}</div>
          </section>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href={nextIdeaHref} scroll={false} rel="nofollow" className="lv-btn rounded-full bg-ink px-6 py-3 font-bold text-cream hover:bg-rose">
          Une autre idée
        </Link>
        <p className="text-sm text-ink-muted">Une nouvelle tenue t&apos;attend demain matin.</p>
      </div>
    </>
  );
}
