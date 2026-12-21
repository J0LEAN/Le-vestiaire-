"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { createVoteAction, lookThumbsAction } from "@/app/actions/votes";
import { CoverPhoto } from "@/components/CoverPhoto";
import { useGuestPicks } from "@/lib/guest";
import { voteStorageKey, type LookThumb } from "@/lib/look-thumb";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// Choix des deux tenues à départager. mine : tenues du compte (null sans compte) ;
// ideas : d'autres looks proposés.
export function VotePicker({ first, mine, ideas }: { first: LookThumb | null; mine: LookThumb[] | null; ideas: LookThumb[] }) {
  const router = useRouter();
  const guest = useGuestPicks();
  const guestKey = mine ? "" : [...new Set([...guest.saved, ...guest.liked])].slice(0, 30).join(",");
  const [guestLooks, setGuestLooks] = useState<LookThumb[]>([]);
  const [chosen, setChosen] = useState<string[]>(first ? [first.id] : []);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!guestKey) return;
    let current = true;
    lookThumbsAction(guestKey.split(",")).then(
      (looks) => current && setGuestLooks(looks),
      () => {}, // les autres idées restent proposées
    );
    return () => {
      current = false;
    };
  }, [guestKey]);

  const own = (mine ?? guestLooks).filter((look) => look.id !== first?.id);
  const others = ideas.filter((look) => look.id !== first?.id && !own.some((o) => o.id === look.id));

  // Un troisième choix remplace le deuxième.
  const toggle = (id: string) =>
    setChosen((list) => (list.includes(id) ? list.filter((other) => other !== id) : [...list.slice(0, 1), id]));

  function create() {
    setFailed(false);
    start(async () => {
      try {
        const { id } = await createVoteAction(chosen[0], chosen[1]);
        if (!id) return setFailed(true);
        try {
          localStorage.setItem(voteStorageKey(id), "createur");
        } catch {
          // stockage bloqué : la page du vote s'ouvrira comme pour les copines
        }
        router.push(`/vote/${id}`);
      } catch {
        setFailed(true);
      }
    });
  }

  const group = (title: string, looks: LookThumb[]) =>
    looks.length > 0 && (
      <section className="mt-8">
        <h2 className="font-serif text-2xl font-semibold tracking-tight">{title}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {looks.map((look) => {
            const position = chosen.indexOf(look.id);
            return (
              <li key={look.id} data-look-card className="min-w-0">
                <button
                  type="button"
                  aria-pressed={position >= 0}
                  onClick={() => toggle(look.id)}
                  className={`relative block h-full w-full rounded-[1.5rem] bg-white p-2 text-left ${position >= 0 ? "ring-3 ring-rose" : "border border-ink/10"}`}
                >
                  <span className="block aspect-[3/4] overflow-hidden rounded-[1.1rem] bg-mist">
                    <CoverPhoto src={look.src} proxySrc={look.proxySrc} alt="" className="h-full w-full object-cover object-top" />
                  </span>
                  {position >= 0 && (
                    <span className="absolute right-3.5 top-3.5 grid h-8 w-8 place-items-center rounded-full bg-rose font-bold text-cream">
                      {position + 1}
                    </span>
                  )}
                  <span className="mt-2 line-clamp-2 px-1 text-sm font-bold leading-snug">{look.title}</span>
                  <span className="px-1 pb-1 text-sm text-ink-muted">≈ {euro.format(look.total)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );

  return (
    <>
      {first && group("Ta première tenue", [first])}
      {group("Tes tenues", own)}
      {group(own.length ? "D'autres idées" : first ? "Choisis la deuxième" : "Choisis-en deux", others)}
      <div className="sticky bottom-3 z-30 mt-8 rounded-[1.75rem] bg-ink p-3 text-cream shadow-[0_14px_30px_rgb(43_26_36/0.3)]">
        <button
          type="button"
          onClick={create}
          disabled={chosen.length < 2 || pending}
          className="lv-btn w-full rounded-full bg-rose px-6 py-3.5 font-bold disabled:opacity-60"
        >
          {pending ? "Un instant…" : chosen.length < 2 ? `Choisis ${chosen.length === 1 ? "encore une tenue" : "deux tenues"}` : "Créer le vote"}
        </button>
        {failed && <p role="alert" className="mt-2 text-center text-sm">Le vote n&apos;a pas pu être créé. Réessaie.</p>}
      </div>
    </>
  );
}
