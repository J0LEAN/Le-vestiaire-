"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveStyleAction } from "@/app/actions/style";

export function SaveStyleButton({
  query,
  signedIn,
  alreadySaved,
  style,
}: {
  query: string;
  signedIn: boolean;
  alreadySaved: boolean;
  style: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(alreadySaved);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const next = `/trouve-ton-style?${query}`;

  if (!signedIn) {
    return (
      <Link
        href={`/connexion?next=${encodeURIComponent(next)}`}
        className="lv-btn rounded-full bg-ink px-4 py-2 text-sm font-bold text-cream hover:bg-rose"
      >
        Me connecter pour garder mon résultat
      </Link>
    );
  }
  if (saved) {
    return (
      <span className="rounded-full bg-blush px-4 py-2 text-sm font-bold">
        ✓ Gardé dans <Link href="/compte" className="text-rose underline underline-offset-4">Mon compte</Link>
      </span>
    );
  }
  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            try {
              const r = await saveStyleAction(query);
              if ("ok" in r) setSaved(true);
              else if ("needsSignIn" in r) router.push(`/connexion?next=${encodeURIComponent(next)}`);
              else setError(r.error);
            } catch {
              setError("Ça n'a pas marché, réessaie.");
            }
          })
        }
        className="lv-btn rounded-full bg-rose px-4 py-2 text-sm font-bold text-cream disabled:opacity-60"
      >
        {pending ? "Un instant…" : `Garder « ${style} » dans mon compte`}
      </button>
      {error && <span className="text-sm text-rose">{error}</span>}
    </>
  );
}
