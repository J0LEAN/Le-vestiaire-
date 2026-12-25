import type { Metadata } from "next";
import Link from "next/link";
import { PhotoLookEditor } from "@/components/create/PhotoLookEditor";
import { CreateGate } from "@/components/create/CreateGate";

export const metadata: Metadata = { title: "Créer un look · Petit cintre" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/creer" className="lv-btn glass inline-block rounded-full px-4 py-2 text-sm font-bold">
        ← Changer de méthode
      </Link>
      <h1 className="mt-6 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Ta tenue portée</h1>
      <p className="mt-2 mb-8 text-lg text-ink-muted">Une photo en pied de ta tenue : on repère les vêtements, tu ajoutes les liens.</p>
      <CreateGate next="/creer/photo">
        <PhotoLookEditor />
      </CreateGate>
    </div>
  );
}
