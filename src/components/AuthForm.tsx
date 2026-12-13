"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { signIn, signUp, type FormState } from "@/app/actions/account";

const inputClass =
  "w-full rounded-xl border border-white bg-white/80 px-4 py-2.5 outline-none transition focus:border-rose";

// Formulaire de connexion ou d'inscription.
export function AuthForm({ mode }: { mode: "connexion" | "inscription" }) {
  const next = useSearchParams().get("next") ?? "/";
  const [state, action, pending] = useActionState<FormState, FormData>(
    mode === "connexion" ? signIn : signUp,
    {},
  );
  const otherHref = `/${mode === "connexion" ? "inscription" : "connexion"}${
    next !== "/" ? `?next=${encodeURIComponent(next)}` : ""
  }`;

  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      {mode === "inscription" && (
        <label className="flex flex-col gap-1.5 text-sm">
          Prénom ou pseudo
          <input name="name" required autoComplete="nickname" defaultValue={state.name} className={inputClass} />
        </label>
      )}
      <label className="flex flex-col gap-1.5 text-sm">
        E-mail
        <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        Mot de passe
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "connexion" ? "current-password" : "new-password"}
          className={inputClass}
        />
        {mode === "inscription" && <span className="text-xs text-ink/50">Au moins 8 caractères.</span>}
      </label>

      {state.error && (
        <p role="alert" className="rounded-xl bg-rose/10 px-4 py-2.5 text-sm text-rose">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="lv-btn mt-2 rounded-full bg-rose px-6 py-3 font-bold text-cream shadow-[0_10px_24px_rgb(209_31_90/0.3)] disabled:opacity-60"
      >
        {pending ? "Un instant…" : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
      </button>

      <p className="text-center text-sm text-ink/70">
        {mode === "connexion" ? "Pas encore de compte ? " : "Déjà un compte ? "}
        <Link href={otherHref} className="text-ink underline underline-offset-4">
          {mode === "connexion" ? "Créer un compte" : "Se connecter"}
        </Link>
      </p>
    </form>
  );
}
