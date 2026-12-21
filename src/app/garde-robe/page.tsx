import type { Metadata } from "next";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { Wardrobe } from "@/components/wardrobe/Wardrobe";
import { getCurrentUser } from "@/lib/auth";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { looksWith, type WardrobePiece } from "@/lib/wardrobe";
import { getWardrobe } from "@/lib/wardrobe-store";

export const metadata: Metadata = {
  title: "Ma garde-robe · Le vestiaire",
  description: "Ajoute les vêtements que tu as déjà : on te propose des tenues avec, sans rien acheter ou presque.",
};

export default function GardeRobePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
        Ma <em className="text-rose not-italic">garde-robe</em>
      </h1>
      <p className="mt-3 max-w-xl text-lg text-ink-muted">
        Ajoute les vêtements que tu as déjà : on te propose des tenues avec.
      </p>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <MyWardrobe />
      </Suspense>
    </div>
  );
}

async function MyWardrobe() {
  const user = await getCurrentUser();
  return <Wardrobe accountItems={user ? await getWardrobe(user.id) : null} example={<Example />} />;
}

const basics: WardrobePiece[] = [
  { kind: "tshirt", color: "noir" },
  { kind: "jean", color: "bleu" },
];

// Montré tant que la garde-robe est vide.
// À garder : wardrobeLooksAction renvoie des <LookCard>, et Next.js ne sait les
// afficher ici que si la page elle-même en utilise une.
async function Example() {
  const [looks, styles, events] = await Promise.all([getLooks(), getStyles(), getEvents()]);
  return (
    <section className="mt-14">
      <h2 className="font-serif text-3xl font-semibold tracking-tight">Par exemple, avec un top noir et un jean</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {looksWith(looks, basics, 3).map(({ look }) => (
          <LookCard key={look.id} look={look} styles={styles} events={events} />
        ))}
      </div>
    </section>
  );
}
