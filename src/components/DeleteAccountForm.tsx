"use client";

import { useActionState, useState } from "react";
import { deleteAccount, type AccountFormState } from "@/app/actions/account";
import { inputClass, Message } from "@/components/AccountForms";

// Supprimer son compte : on dit ce qui disparaît, puis on demande le mot de passe.
export function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<AccountFormState, FormData>(deleteAccount, {});
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lv-btn rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose"
      >
        Supprimer mon compte
      </button>
    );
  return (
    <form action={action} className="flex w-full max-w-lg flex-col gap-4 rounded-[1.5rem] bg-white p-6 shadow-sm sm:p-8">
      <h3 className="font-serif text-2xl font-semibold">Supprimer mon compte ?</h3>
      <p>
        Tes tenues enregistrées, tes « j&apos;aime », ta garde-robe, ton profil, tes looks publiés et toutes tes photos
        seront effacés tout de suite. On ne pourra pas les retrouver.
      </p>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Ton mot de passe, pour confirmer
        <input name="password" type="password" required autoComplete="current-password" className={`${inputClass} font-normal`} />
      </label>
      <Message state={state} />
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream disabled:opacity-60">
          {pending ? "Un instant…" : "Supprimer définitivement"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="lv-btn rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-bold">
          Garder mon compte
        </button>
      </div>
    </form>
  );
}
