import type { Metadata } from "next";
import { Suspense } from "react";
import { NewPasswordForm } from "@/components/PasswordResetForms";

export const metadata: Metadata = { title: "Nouveau mot de passe · Petit cintre", robots: { index: false } };

export default function NouveauMotDePassePage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-center font-serif text-5xl font-semibold tracking-tight">Nouveau mot de passe</h1>
      <p className="mt-3 text-center text-ink-muted">Choisis ton nouveau mot de passe, puis connecte-toi avec.</p>
      <div className="glass-strong mt-10 rounded-[2rem] p-6 sm:p-8">
        <Suspense>
          <NewPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
