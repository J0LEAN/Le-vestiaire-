import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreationCard } from "@/components/CreationCard";
import { DeleteCreationButton } from "@/components/create/DeleteCreationButton";
import { GuestLooks } from "@/components/guest/GuestLooks";
import { LookCard } from "@/components/LookCard";
import { getSavedLookIds } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { isCreationId } from "@/lib/creation-types";
import { getCreation, getCreationsByUser } from "@/lib/creations";
import { getEvents, getLooks, getStyles } from "@/lib/looks";

export const metadata: Metadata = { title: "Mes tenues · Petit cintre" };

export default function MesTenuesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
        Mon <em className="text-rose not-italic">portant</em>
      </h1>
      <p className="mt-3 text-lg text-ink-muted">Les looks que tu as enregistrés.</p>
      <Link href="/vote/nouveau" className="mt-3 inline-block font-bold text-rose underline underline-offset-4">
        Tu hésites entre deux ? Demande l&apos;avis de tes copines
      </Link>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <SavedLooks />
      </Suspense>
      <Suspense>
        <MyCreations />
      </Suspense>
    </div>
  );
}

async function SavedLooks() {
  const user = await getCurrentUser();
  if (!user) return <GuestLooks />;

  const [ids, looks, styles, events] = await Promise.all([
    getSavedLookIds(user.id),
    getLooks(undefined, { withWithdrawn: true }),
    getStyles(),
    getEvents(),
  ]);
  const saved = ids
    .map((id) => looks.find((look) => look.id === id))
    .filter((look) => look !== undefined);
  const savedCreations = (await Promise.all(ids.filter(isCreationId).map((id) => getCreation(id)))).filter(
    (c) => c !== null,
  );

  if (saved.length === 0 && savedCreations.length === 0) {
    return (
      <div className="glass mt-10 rounded-[2rem] p-8 text-center">
        <p>Tu n&apos;as pas encore enregistré de tenue.</p>
        <p className="mt-1 text-sm text-ink/70">
          Clique sur le petit marque-page d&apos;un look pour le garder ici.
        </p>
        <Link
          href="/looks"
          className="lv-btn mt-6 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream"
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
      {savedCreations.map((creation) => (
        <CreationCard key={creation.id} creation={creation} />
      ))}
    </div>
  );
}

async function MyCreations() {
  const user = await getCurrentUser();
  if (!user) return null;
  const creations = await getCreationsByUser(user.id);
  return (
    <section id="creations" className="mt-16 scroll-mt-28">
      <h2 className="font-serif text-4xl font-semibold tracking-tight">
        Mes <span className="text-rose">créations</span>
      </h2>
      <p className="mt-2 text-ink-muted">Les looks que tu as publiés.</p>
      <CreationList creations={creations} />
    </section>
  );
}

function CreationList({ creations }: { creations: Awaited<ReturnType<typeof getCreationsByUser>> }) {
  if (creations.length === 0) {
    return (
      <div className="glass mt-6 rounded-[2rem] p-8 text-center">
        <p>Tu n&apos;as pas encore publié de look.</p>
        <Link href="/creer" className="lv-btn mt-5 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
          Créer mon look
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {creations.map((creation) => (
        <CreationCard key={creation.id} creation={creation} footer={<DeleteCreationButton id={creation.id} />} />
      ))}
    </div>
  );
}
