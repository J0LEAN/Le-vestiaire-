"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { requestPasswordReset, resetPassword, type ResetFormState } from "@/app/actions/account";

const inputClass =
  "w-full rounded-xl border border-white bg-white/80 px-4 py-2.5 outline-none transition focus:border-rose";
const buttonClass = "lv-btn mt-2 rounded-full bg-rose px-6 py-3 font-bold text-cream disabled:opacity-60";

function ErrorMessage({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-xl bg-rose/10 px-4 py-2.5 text-sm text-rose">
      {error}
    </p>
  );
}

// Étape 1 : donner son e-mail pour recevoir un lien.
export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ResetFormState, FormData>(requestPasswordReset, {});

  if (state.sent) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="font-serif text-2xl">Regarde tes e-mails</p>
        <p className="text-sm text-ink-muted">
          Si un compte existe avec <strong className="text-ink">{state.email}</strong>, tu vas recevoir un lien
          pour choisir un nouveau mot de passe. Il marche pendant 1 heure. Pense à regarder dans les spams.
        </p>
        <Link href="/connexion" className="text-sm underline underline-offset-4">
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm">
        E-mail de ton compte
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className={inputClass} />
      </label>
      <ErrorMessage error={state.error} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Un instant…" : "Recevoir le lien"}
      </button>
      <p className="text-center text-sm text-ink/70">
        Ça te revient ?{" "}
        <Link href="/connexion" className="text-ink underline underline-offset-4">
          Se connecter
        </Link>
      </p>
    </form>
  );
}

// Étape 2 : depuis le lien de l'e-mail, choisir le nouveau mot de passe.
export function NewPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [state, action, pending] = useActionState<ResetFormState, FormData>(resetPassword, {});

  if (!token) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-sm text-ink-muted">Ce lien est incomplet. Demande un nouveau lien par e-mail.</p>
        <Link href="/mot-de-passe-oublie" className={buttonClass}>
          Recevoir un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <label className="flex flex-col gap-1.5 text-sm">
        Nouveau mot de passe
        <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
        <span className="text-xs text-ink/50">Au moins 8 caractères.</span>
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        Encore une fois
        <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
      </label>
      <ErrorMessage error={state.error} />
      {state.error && (
        <Link href="/mot-de-passe-oublie" className="text-center text-sm underline underline-offset-4">
          Recevoir un nouveau lien
        </Link>
      )}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Un instant…" : "Changer mon mot de passe"}
      </button>
    </form>
  );
}
