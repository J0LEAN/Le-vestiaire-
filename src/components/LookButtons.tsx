"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition } from "react";
import { toggleLikeAction, toggleSaveAction } from "@/app/actions/looks";
import { showGuestNotice } from "@/components/guest/GuestNotice";
import { BookmarkIcon, HeartIcon } from "@/components/icons";
import { toggleGuestPick, useGuestPicks } from "@/lib/guest";
import { trackOncePerDay } from "@/lib/track";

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

// Sans compte, les choix sont gardés dans le navigateur (src/lib/guest.ts).
// Cette page de connexion ne sert que si la session a expiré entre-temps.
function useGoToSignIn() {
  const router = useRouter();
  const pathname = usePathname();
  return () => router.push(`/connexion?next=${encodeURIComponent(pathname)}`);
}

export type ButtonVariant = "icon" | "large";

// Petites particules qui jaillissent du cœur quand on aime.
function Burst() {
  const dirs = [
    [0, -26], [22, -14], [24, 10], [0, 24], [-24, 10], [-22, -14],
  ];
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
      {dirs.map(([dx, dy], i) => (
        <span
          key={i}
          className="burst absolute h-1.5 w-1.5 rounded-full"
          style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, background: i % 2 ? "#ff9bc4" : "#d11f5a" } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

export function LikeButton({
  lookId,
  userId,
  initialLiked,
  initialCount,
  variant = "icon",
}: {
  lookId: string;
  userId: string | null;
  initialLiked: boolean;
  initialCount: number;
  variant?: ButtonVariant;
}) {
  const [pops, setPops] = useState(0); // relance l'animation à chaque "j'aime"
  const key = `${userId}:${lookId}`;
  const override = useOverride(key);
  const guestLiked = useGuestPicks().liked.includes(lookId);
  const liked = userId ? (override?.liked ?? initialLiked) : guestLiked;
  const count = userId ? (override?.count ?? initialCount) : initialCount + (guestLiked ? 1 : 0);
  const [pending, startTransition] = useTransition();
  const goToSignIn = useGoToSignIn();

  function onClick() {
    if (!userId) {
      if (toggleGuestPick("liked", lookId)) {
        setPops((n) => n + 1);
        showGuestNotice();
      }
      return;
    }
    const before = { liked, count };
    // On affiche le changement tout de suite, puis on le confirme.
    setOverride(key, { liked: !liked, count: count + (liked ? -1 : 1) });
    if (!liked) setPops((n) => n + 1);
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
      className={
        variant === "large"
          ? `relative flex items-center gap-2 rounded-full border-2 px-5 py-2.5 font-bold transition ${liked ? "border-rose bg-rose text-cream" : "border-rose text-rose hover:bg-rose/10"}`
          : "relative flex items-center gap-1 rounded-full px-2 py-1 text-sm text-rose transition hover:bg-rose/10"
      }
    >
      <span key={pops} className={`relative ${pops ? "heart-pop" : ""}`}>
        <HeartIcon filled={liked} className={variant === "large" ? "h-5 w-5" : "h-4 w-4"} />
        {pops > 0 && <Burst />}
      </span>
      <span>{variant === "large" ? `J'aime · ${count}` : count}</span>
    </button>
  );
}

export function SaveButton({
  lookId,
  userId,
  initialSaved,
  variant = "icon",
}: {
  lookId: string;
  userId: string | null;
  initialSaved: boolean;
  variant?: ButtonVariant;
}) {
  const key = `${userId}:${lookId}`;
  const override = useOverride(key);
  const guestSaved = useGuestPicks().saved.includes(lookId);
  const saved = userId ? (override?.saved ?? initialSaved) : guestSaved;
  const [pending, startTransition] = useTransition();
  const goToSignIn = useGoToSignIn();

  function onClick() {
    if (!saved) trackOncePerDay("enregistrement");
    if (!userId) {
      if (toggleGuestPick("saved", lookId)) showGuestNotice();
      return;
    }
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
      className={
        variant === "large"
          ? `flex items-center gap-2 rounded-full border-2 border-ink px-5 py-2.5 font-bold transition ${saved ? "bg-ink text-cream" : "bg-white/60 hover:bg-white"}`
          : "rounded-full p-1.5 text-ink transition hover:bg-ink/10"
      }
    >
      <BookmarkIcon filled={saved} className={variant === "large" ? "h-5 w-5" : "h-4 w-4"} />
      {variant === "large" && <span>{saved ? "Dans mes tenues" : "Enregistrer la tenue"}</span>}
    </button>
  );
}
