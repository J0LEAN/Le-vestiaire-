"use client";

import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { guestCardsAction } from "@/app/actions/guest";
import { useGuestPicks } from "@/lib/guest";

// « Mes tenues » sans compte : les looks gardés dans ce navigateur. Leurs cartes
// sont fabriquées par le serveur, comme partout ailleurs sur le site.
export function GuestLooks() {
  const { saved } = useGuestPicks();
  const [cards, setCards] = useState<Record<string, React.ReactNode>>({});
  const [failed, setFailed] = useState(false);
  const missing = saved.filter((id) => !(id in cards)).join(",");

  useEffect(() => {
    if (!missing) return;
    let current = true;
    const wanted = missing.split(",");
    guestCardsAction(wanted)
      .then((found) => {
        // Un look introuvable est noté vide, pour ne pas le redemander sans fin.
        // En transition : la page reste affichée pendant que les cartes arrivent.
        startTransition(() => {
          if (current) setCards((before) => ({ ...before, ...Object.fromEntries(wanted.map((id) => [id, null])), ...found }));
        });
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [missing]);

  if (saved.length === 0) {
    return (
      <div className="glass mt-10 rounded-[2rem] p-8 text-center">
        <p>Tu n&apos;as pas encore enregistré de tenue.</p>
        <p className="mt-1 text-sm text-ink/70">
          Touche le petit marque-page d&apos;un look pour le garder ici. Pas besoin de compte.
        </p>
        <Link href="/looks" className="lv-btn mt-6 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
          Découvrir les looks
        </Link>
        <p className="mt-5 text-sm text-ink-muted">
          Déjà un compte ?{" "}
          <Link href="/connexion?next=/mes-tenues" className="font-bold text-rose underline underline-offset-4">
            Se connecter
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] border border-rose/30 bg-blush/60 px-5 py-3.5">
        <p className="text-sm">
          <span className="block font-bold">Ces tenues sont gardées sur cet appareil seulement.</span>
          <span className="text-ink-muted">Crée un compte gratuit pour ne pas les perdre.</span>
        </p>
        <Link
          href="/inscription?next=/mes-tenues"
          className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream"
        >
          Créer un compte
        </Link>
      </div>
      {failed && <p className="mt-6">Tes tenues n&apos;ont pas pu être chargées. Recharge la page pour réessayer.</p>}
      {missing && !failed && <p className="mt-6 text-ink/50">Chargement…</p>}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {saved.map((id) => (cards[id] ? <div key={id} className="min-w-0">{cards[id]}</div> : null))}
      </div>
    </>
  );
}
