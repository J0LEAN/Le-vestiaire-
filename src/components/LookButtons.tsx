"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSyncExternalStore, useTransition } from "react";
import { toggleLikeAction, toggleSaveAction } from "@/app/actions/looks";
import { BookmarkIcon, HeartIcon } from "@/components/icons";

// Le site garde les pages déjà visitées en mémoire. Pour qu'un "j'aime" ou
// une tenue enregistrée apparaisse partout tout de suite, on retient ici
// les derniers changements faits par la personne, pour chaque look.
type Override = { liked?: boolean; count?: number; saved?: boolean };
const overrides = new Map<string, Override>();
const listeners = new Set<() => void>();
let version = 0;

function setOverride(key: string, change: Override) {
  overrides.set(key, { ...overrides.get(key), ...change });
  version++;
  listeners.forEach((listener) => listener());
}

function useOverride(key: string): Override | undefined {
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => version,
    () => 0,
  );
  return overrides.get(key);
}

// Sans compte, un clic envoie vers la page de connexion,
// puis on revient sur la page d'origine.
function useGoToSignIn() {
  const router = useRouter();
  const pathname = usePathname();
  return () => router.push(`/connexion?next=${encodeURIComponent(pathname)}`);
}

export function LikeButton({
  lookId,
  userId,
  initialLiked,
  initialCount,
}: {
  lookId: string;
  userId: string | null;
  initialLiked: boolean;
  initialCount: number;
}) {
  const key = `${userId}:${lookId}`;
  const override = useOverride(key);
  const liked = override?.liked ?? initialLiked;
  const count = override?.count ?? initialCount;
  const [pending, startTransition] = useTransition();
  const goToSignIn = useGoToSignIn();

  function onClick() {
    if (!userId) return goToSignIn();
    const before = { liked, count };
    // On affiche le changement tout de suite, puis on le confirme.
    setOverride(key, { liked: !liked, count: count + (liked ? -1 : 1) });
    startTransition(async () => {
      try {
        const result = await toggleLikeAction(lookId);
        if ("needsSignIn" in result) {
          setOverride(key, before);
          goToSignIn();
        } else {
          setOverride(key, result);
        }
      } catch {
        setOverride(key, before);
      }
    });
  }

  const label = liked ? "Je n'aime plus" : "J'aime";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={liked}
      aria-label={label}
      title={label}
      className="flex items-center gap-1 rounded-full px-2 py-1 text-sm text-rose transition hover:bg-rose/10"
    >
      <HeartIcon filled={liked} />
      <span>{count}</span>
    </button>
  );
}

export function SaveButton({
  lookId,
  userId,
  initialSaved,
}: {
  lookId: string;
  userId: string | null;
  initialSaved: boolean;
}) {
  const key = `${userId}:${lookId}`;
  const saved = useOverride(key)?.saved ?? initialSaved;
  const [pending, startTransition] = useTransition();
  const goToSignIn = useGoToSignIn();

  function onClick() {
    if (!userId) return goToSignIn();
    const before = saved;
    setOverride(key, { saved: !saved });
    startTransition(async () => {
      try {
        const result = await toggleSaveAction(lookId);
        if ("needsSignIn" in result) {
          setOverride(key, { saved: before });
          goToSignIn();
        } else {
          setOverride(key, result);
        }
      } catch {
        setOverride(key, { saved: before });
      }
    });
  }

  const label = saved ? "Retirer de mes tenues" : "Enregistrer la tenue";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className="rounded-full p-1.5 text-ink transition hover:bg-ink/10"
    >
      <BookmarkIcon filled={saved} />
    </button>
  );
}
