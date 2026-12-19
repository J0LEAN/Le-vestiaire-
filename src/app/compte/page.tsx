import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/app/actions/account";
import { NameForm, PasswordForm } from "@/components/AccountForms";
import { CreationCard } from "@/components/CreationCard";
import { LookCard } from "@/components/LookCard";
import { getLikedLookIds, getSavedLookIds } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { isCreationId } from "@/lib/creation-types";
import { getCreation, getCreationsByUser } from "@/lib/creations";
import { getEvents, getLooks, getStyles } from "@/lib/looks";

export const metadata: Metadata = { title: "Mon compte · Le vestiaire" };

export default function ComptePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Suspense fallback={<p className="text-ink/50">Chargement…</p>}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion?next=/compte");

  const [liked, saved, creations] = await Promise.all([
    getLikedLookIds(user.id),
    getSavedLookIds(user.id),
    getCreationsByUser(user.id),
  ]);
  const since = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(user.createdAt);

  const stats = [
    { n: saved.length, label: saved.length > 1 ? "tenues enregistrées" : "tenue enregistrée", href: "/mes-tenues" },
    { n: liked.length, label: liked.length > 1 ? "looks aimés" : "look aimé", href: "#aimes" },
    { n: creations.length, label: creations.length > 1 ? "looks créés" : "look créé", href: "/mes-tenues#creations" },
  ];

  return (
    <>
      <div className="flex items-center gap-4 sm:gap-5">
        <div
          aria-hidden="true"
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-rose font-serif text-2xl sm:h-20 sm:w-20 sm:text-4xl font-semibold text-cream"
        >
          {user.name.trim().charAt(0).toUpperCase() || "?"}
        </div>
        <div>
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-6xl">Mon compte</h1>
          <p className="mt-1 text-ink-muted sm:text-lg">
            {user.name} · membre depuis {since}
          </p>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="lv-btn rounded-[1.5rem] bg-white p-4 text-sm shadow-sm transition hover:text-rose sm:p-6 sm:text-base"
          >
            <span className="block font-serif text-4xl font-semibold">{s.n}</span>
            <span className="text-ink-muted">{s.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/mes-tenues" className="lv-btn rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose">
          Mes tenues
        </Link>
        <Link href="/creer" className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose">
          ＋ Créer un look
        </Link>
      </div>

      <section id="aimes" className="mt-16 scroll-mt-28">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          Les looks que <span className="text-rose">j&apos;aime</span>
        </h2>
        <Suspense fallback={<p className="mt-6 text-ink/50">Chargement…</p>}>
          <LikedLooks ids={liked} />
        </Suspense>
      </section>

      <section className="mt-16">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">Mes informations</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.5rem] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="font-serif text-2xl font-semibold">Mon profil</h3>
            <p className="mt-1 mb-5 text-sm text-ink-muted">
              E-mail : <span className="font-bold text-ink">{user.email}</span>
            </p>
            <NameForm name={user.name} />
          </div>
          <div className="rounded-[1.5rem] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="mb-5 font-serif text-2xl font-semibold">Mot de passe</h3>
            <PasswordForm />
          </div>
        </div>
        <form action={signOut} className="mt-8">
          <button
            type="submit"
            className="lv-btn rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose"
          >
            Me déconnecter
          </button>
        </form>
      </section>
    </>
  );
}

async function LikedLooks({ ids }: { ids: string[] }) {
  if (ids.length === 0) {
    return (
      <div className="mt-6 rounded-[1.5rem] bg-white p-8 text-center shadow-sm">
        <p>Tu n&apos;as pas encore aimé de look.</p>
        <p className="mt-1 text-sm text-ink/70">Clique sur le petit cœur d&apos;un look pour le retrouver ici.</p>
        <Link href="/looks" className="lv-btn mt-5 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
          Découvrir les looks
        </Link>
      </div>
    );
  }
  const [looks, styles, events] = await Promise.all([getLooks(undefined, { withWithdrawn: true }), getStyles(), getEvents()]);
  const likedLooks = ids.map((id) => looks.find((l) => l.id === id)).filter((l) => l !== undefined);
  const likedCreations = (await Promise.all(ids.filter(isCreationId).map((id) => getCreation(id)))).filter(
    (c) => c !== null,
  );
  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {likedLooks.map((look) => (
        <LookCard key={look.id} look={look} styles={styles} events={events} />
      ))}
      {likedCreations.map((creation) => (
        <CreationCard key={creation.id} creation={creation} />
      ))}
    </div>
  );
}
