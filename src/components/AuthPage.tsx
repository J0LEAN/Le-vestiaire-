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
      <h1 className="text-center font-serif text-4xl">{title}</h1>
      <p className="mt-3 text-center text-ink/70">{intro}</p>
      <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-8">
        <Suspense>
          <AuthForm mode={mode} />
        </Suspense>
      </div>
    </div>
  );
}
