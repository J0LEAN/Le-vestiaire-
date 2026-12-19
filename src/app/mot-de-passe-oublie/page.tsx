import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/PasswordResetForms";

export const metadata: Metadata = { title: "Mot de passe oublié · Le vestiaire" };

export default function MotDePasseOubliePage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-center font-serif text-5xl font-semibold tracking-tight">Mot de passe oublié</h1>
      <p className="mt-3 text-center text-ink-muted">
        Pas de souci. Donne ton e-mail, on t&apos;envoie un lien pour en choisir un nouveau.
      </p>
      <div className="glass-strong mt-10 rounded-[2rem] p-6 sm:p-8">
        <ForgotPasswordForm />
      </div>
    </div>
  );
}
