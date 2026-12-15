"use client";

import { useActionState } from "react";
import { changePassword, updateName, type AccountFormState } from "@/app/actions/account";

const inputClass =
  "w-full rounded-xl border border-ink/10 bg-white px-4 py-2.5 outline-none transition focus:border-rose";

function Message({ state }: { state: AccountFormState }) {
  if (state.error)
    return (
      <p role="alert" className="rounded-xl bg-rose/10 px-4 py-2.5 text-sm text-rose">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p role="status" className="rounded-xl bg-ink/5 px-4 py-2.5 text-sm">
        {state.ok}
      </p>
    );
  return null;
}

// Changer son prénom ou pseudo.
export function NameForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(updateName, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Prénom ou pseudo
        <input name="name" required maxLength={60} autoComplete="nickname" defaultValue={name} className={`${inputClass} font-normal`} />
      </label>
      <Message state={state} />
      <button
        type="submit"
        disabled={pending}
        className="lv-btn self-start rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose disabled:opacity-60"
      >
        {pending ? "Un instant…" : "Enregistrer"}
      </button>
    </form>
  );
}

// Changer son mot de passe.
export function PasswordForm() {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(changePassword, {});
  return (
    <form action={action} className="flex flex-col gap-3" key={state.ok ?? "form"}>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Mot de passe actuel
        <input name="currentPassword" type="password" required autoComplete="current-password" className={`${inputClass} font-normal`} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Nouveau mot de passe
        <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={`${inputClass} font-normal`} />
        <span className="text-xs font-normal text-ink/50">Au moins 8 caractères.</span>
      </label>
      <Message state={state} />
      <button
        type="submit"
        disabled={pending}
        className="lv-btn self-start rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose disabled:opacity-60"
      >
        {pending ? "Un instant…" : "Changer le mot de passe"}
      </button>
    </form>
  );
}
