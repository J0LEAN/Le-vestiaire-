import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export function AuthPage({
  mode,
  title,
  intro,
}: {
  mode: "connexion" | "inscription";
  title: string;
  intro: string;
}) {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-center font-serif text-5xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-center text-ink-muted">{intro}</p>
      <div className="glass-strong mt-10 rounded-[2rem] p-6 sm:p-8">
        <Suspense>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
    </div>
  );
}
