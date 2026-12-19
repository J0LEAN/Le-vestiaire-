import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CreationCard } from "@/components/CreationCard";
import { LookCard } from "@/components/LookCard";
import { TeamBadge, TeamProfileChip } from "@/components/TeamProfile";
import { getCreations, getFirstCreations } from "@/lib/creations";
import { getTeamProfiles } from "@/lib/equipe";
import { getEvents, getStyles } from "@/lib/looks";

export const metadata: Metadata = { title: "Les looks de la communauté · Le vestiaire" };

// Nombre de « premiers looks » mis en avant en haut de la page.
const FIRST_LOOKS = 3;

export default async function CommunautePage() {
  const [team, styles, events] = await Promise.all([getTeamProfiles(), getStyles(), getEvents()]);
  // Un look de chaque compte de l'équipe (le plus populaire), pour donner des idées.
  const teamPicks = team.flatMap(({ profile, picks }) => (picks[0] ? [{ profile, look: picks[0] }] : [])).slice(0, 3);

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
        <MemberLooks />
      </Suspense>

      {/* Les comptes de l'équipe, toujours présentés comme tels */}
      <section className="mt-16">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-3xl font-semibold tracking-tight">Les comptes de l&apos;équipe</h2>
          <TeamBadge />
        </div>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Un compte par style, tenu par l&apos;équipe du Vestiaire : on y range nos looks préférés trouvés dans les
          boutiques.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {team.map(({ profile, picks }) => (
            <TeamProfileChip key={profile.slug} profile={profile} count={picks.length} />
          ))}
        </div>
        {teamPicks.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {teamPicks.map(({ profile, look }) => (
              <div key={look.id}>
                <p className="mb-2 text-sm font-bold text-ink-muted">
                  Choisi par{" "}
                  <Link href={`/equipe/${profile.slug}`} className="text-rose hover:underline">
                    {profile.name}
                  </Link>
                </p>
                <LookCard look={look} styles={styles} events={events} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

async function MemberLooks() {
  const [first, all] = await Promise.all([getFirstCreations(FIRST_LOOKS), getCreations()]);
  if (all.length === 0) {
    return (
      <div className="glass mt-10 rounded-[2rem] p-8 text-center">
        <p className="font-serif text-2xl font-semibold">Aucun look de membre pour l&apos;instant.</p>
        <p className="mt-2 text-ink-muted">
          Partage le tien : les premiers looks publiés resteront en haut de cette page.
        </p>
        <Link href="/creer" className="lv-btn mt-5 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
          ＋ Publier le premier look
        </Link>
      </div>
    );
  }

  const firstIds = new Set(first.map((c) => c.id));
  const latest = all.filter((c) => !firstIds.has(c.id));
  return (
    <>
      <section className="mt-10">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">Les premiers looks partagés</h2>
        <p className="mt-2 text-ink-muted">Merci aux membres qui ont publié les tout premiers looks du vestiaire.</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {first.map((creation, i) => (
            <CreationCard
              key={creation.id}
              creation={creation}
              ribbon={i === 0 ? "1er look partagé" : `${i + 1}e look partagé`}
            />
          ))}
        </div>
      </section>
      {latest.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-3xl font-semibold tracking-tight">Les derniers looks</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((creation) => (
              <CreationCard key={creation.id} creation={creation} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
