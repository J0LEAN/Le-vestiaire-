import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { getSavedLookIds } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { getEvents, getLooks, getStyles } from "@/lib/looks";

export const metadata: Metadata = { title: "Mes tenues · Le vestiaire" };

export default function MesTenuesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-serif text-4xl">Mes tenues</h1>
      <p className="mt-2 text-ink/70">Les looks que tu as enregistrés.</p>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <SavedLooks />
      </Suspense>
    </div>
  );
}

async function SavedLooks() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion?next=/mes-tenues");

  const [ids, looks, styles, events] = await Promise.all([
    getSavedLookIds(user.id),
    getLooks(),
    getStyles(),
    getEvents(),
  ]);
  const saved = ids
    .map((id) => looks.find((look) => look.id === id))
    .filter((look) => look !== undefined);

  if (saved.length === 0) {
    return (
      <div className="mt-10 rounded-2xl bg-sand p-8 text-center">
        <p>Tu n&apos;as pas encore enregistré de tenue.</p>
        <p className="mt-1 text-sm text-ink/70">
          Clique sur le petit marque-page d&apos;un look pour le garder ici.
        </p>
        <Link
          href="/looks"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-cream transition hover:bg-rose"
        >
          Découvrir les looks
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {saved.map((look) => (
        <LookCard key={look.id} look={look} styles={styles} events={events} />
      ))}
    </div>
  );
}
