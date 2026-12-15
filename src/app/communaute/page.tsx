import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreationCard } from "@/components/CreationCard";
import { getCreations } from "@/lib/creations";

export const metadata: Metadata = { title: "Les looks de la communauté · Le vestiaire" };

export default function CommunautePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
            La <span className="text-rose">communauté</span>
          </h1>
          <p className="mt-3 text-lg text-ink-muted">Les looks créés et portés par les membres du vestiaire.</p>
        </div>
        <Link href="/creer" className="lv-btn rounded-full bg-rose px-6 py-3 font-bold text-cream">
          ＋ Créer mon look
        </Link>
      </div>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <CreationList />
      </Suspense>
    </div>
  );
}

async function CreationList() {
  const creations = await getCreations();
  if (creations.length === 0) {
    return (
      <div className="glass mt-10 rounded-[2rem] p-8 text-center">
        <p>Aucun look pour l&apos;instant.</p>
        <p className="mt-1 text-sm text-ink/70">Sois la première personne à partager le sien !</p>
      </div>
    );
  }
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {creations.map((creation) => (
        <CreationCard key={creation.id} creation={creation} />
      ))}
    </div>
  );
}
