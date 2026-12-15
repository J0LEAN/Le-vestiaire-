"use client";

import { useState, useTransition } from "react";
import { deleteLookAction } from "@/app/actions/creations";

// Supprimer un de ses looks (avec une confirmation dans la carte, sans fenêtre du navigateur).
export function DeleteCreationButton({ id }: { id: string }) {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="self-start text-sm text-ink/50 underline-offset-4 hover:text-rose hover:underline">
        Supprimer
      </button>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-3 text-sm">
      <span className="font-bold">Supprimer ce look ?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => deleteLookAction(id))}
        className="rounded-full bg-rose px-3 py-1 font-bold text-cream disabled:opacity-50"
      >
        {pending ? "…" : "Oui, supprimer"}
      </button>
      <button type="button" onClick={() => setAsking(false)} className="text-ink/60 hover:text-ink">
        Annuler
      </button>
    </p>
  );
}
