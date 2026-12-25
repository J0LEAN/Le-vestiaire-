"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition } from "react";
import { castVoteAction } from "@/app/actions/votes";
import { CoverPhoto } from "@/components/CoverPhoto";
import { ShareButton } from "@/components/ShareButton";
import { voteStorageKey, type LookThumb } from "@/lib/look-thumb";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const key = voteStorageKey;
const noSubscription = () => () => {};

// Le vote : on touche une tenue, puis on voit le résultat. Le navigateur retient
// seulement qu'on a déjà voté ici (ou qu'on a créé ce vote).
export function VoteBoard({ id, looks, counts }: { id: string; looks: LookThumb[]; counts: [number, number] }) {
  const router = useRouter();
  const [fresh, setFresh] = useState<[number, number]>();
  const [mine, setMine] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  const stored = useSyncExternalStore(
    noSubscription,
    () => {
      try {
        return localStorage.getItem(key(id));
      } catch {
        return null;
      }
    },
    () => null,
  );

  const answer = mine ?? stored;
  const current = fresh && fresh[0] + fresh[1] > counts[0] + counts[1] ? fresh : counts;
  const total = current[0] + current[1];

  function remember(value: string) {
    setMine(value);
    try {
      localStorage.setItem(key(id), value);
    } catch {
      // stockage bloqué : le choix reste affiché le temps de la visite
    }
  }

  function vote(choice: 0 | 1) {
    setFailed(false);
    start(async () => {
      try {
        const result = await castVoteAction(id, choice);
        if (!result.counts) return setFailed(true);
        setFresh(result.counts);
        remember(String(choice));
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <>
      {answer === "createur" && (
        <div className="mt-6 rounded-[1.75rem] bg-blush/60 p-5">
          <p className="font-bold">Ton vote est prêt. Envoie le lien à tes copines !</p>
          <p className="mt-1 text-sm text-ink-muted">Elles votent sans compte. Garde ce lien pour revenir voir le résultat.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ShareButton
              path={`/vote/${id}`}
              text="J'hésite entre deux tenues. Laquelle je mets ?"
              label="Envoyer à mes copines"
              className="lv-btn rounded-full bg-rose px-6 py-3 font-bold text-cream"
            />
            <button type="button" onClick={() => start(() => router.refresh())} disabled={pending} className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-3 font-bold">
              Actualiser le résultat
            </button>
          </div>
        </div>
      )}

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-6">
        {looks.map((look, i) => {
          const share = total ? Math.round((100 * current[i]) / total) : 0;
          return (
            <li key={look.id} className={`flex min-w-0 flex-col rounded-[1.75rem] bg-white p-2 sm:p-3 ${answer === String(i) ? "ring-3 ring-rose" : "border border-ink/10"}`}>
              <div className="aspect-[3/4] overflow-hidden rounded-[1.3rem] bg-mist">
                <CoverPhoto
                  src={look.src}
                  proxySrc={look.proxySrc}
                  alt={look.title}
                  priority
                  fallback={<span className="grid h-full place-items-center p-4 text-center text-sm">Photo indisponible</span>}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <p className="mt-2.5 px-1 font-serif text-lg font-semibold leading-tight sm:text-2xl">{look.title}</p>
              <p className="mb-3 mt-1 px-1 text-sm text-ink-muted">≈ {euro.format(look.total)}</p>
              <div className="mt-auto">
                {answer === null ? (
                  <button
                    type="button"
                    onClick={() => vote(i as 0 | 1)}
                    disabled={pending}
                    aria-label={`Voter pour ${look.title}`}
                    className="lv-btn w-full rounded-full bg-rose px-3 py-3 font-bold text-cream disabled:opacity-60"
                  >
                    Celle-ci !
                  </button>
                ) : (
                  <div className="px-1 pb-1">
                    <div className="h-2.5 overflow-hidden rounded-full bg-mist">
                      <div className="h-full rounded-full bg-rose transition-all" style={{ width: `${share}%` }} />
                    </div>
                    <p className="mt-1.5 font-bold">
                      {share} % <span className="text-sm font-medium text-ink-muted">· {current[i]} voix</span>
                    </p>
                    <Link href={`/looks/${look.slug}`} className="mt-1 inline-block text-sm font-bold text-rose underline underline-offset-4">
                      Voir les pièces
                    </Link>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {failed && <p role="alert" className="mt-4 font-bold text-rose">Ton vote n&apos;a pas pu être compté. Réessaie.</p>}

      {(answer === "0" || answer === "1") && (
        <div className="mt-6 rounded-[1.75rem] bg-sand p-5">
          <p className="font-bold">Merci, c&apos;est voté !</p>
          <p className="mt-1 text-ink-muted">Et toi, tu mets quoi aujourd&apos;hui ?</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/tenue-du-jour" className="lv-btn rounded-full bg-rose px-6 py-3 font-bold text-cream">
              Voir ma tenue du jour
            </Link>
            <Link href="/vote/nouveau" className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-3 font-bold">
              Créer mon vote
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
