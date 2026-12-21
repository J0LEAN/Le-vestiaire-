import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LookCard } from "@/components/LookCard";
import { TeamAvatar, TeamBadge } from "@/components/TeamProfile";
import { teamProfiles } from "@/data/equipe";
import { getTeamPicks, getTeamProfile } from "@/lib/equipe";
import { getEvents, getStyles } from "@/lib/looks";

// Les boutons « j'aime » dépendent de la personne : la page attend la réponse complète.
export const instant = false;

export function generateStaticParams() {
  return teamProfiles.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/equipe/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const profile = getTeamProfile(slug);
  return {
    title: `${profile?.name ?? "Compte introuvable"} · Petit cintre`,
    description: profile?.bio,
  };
}

export default async function TeamProfilePage({ params }: PageProps<"/equipe/[slug]">) {
  const { slug } = await params;
  const profile = getTeamProfile(slug);
  if (!profile) notFound();
  const [picks, styles, events] = await Promise.all([getTeamPicks(profile), getStyles(), getEvents()]);
  const cover = picks[0]?.photo?.url;
  const style = styles.find((s) => s.slug === profile.style);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/communaute" className="lv-btn glass inline-block rounded-full px-4 py-2 text-sm font-bold">
        ← Communauté
      </Link>

      <section className="glass mt-6 overflow-hidden rounded-[2.5rem]">
        {/* Couverture : la photo du look préféré du compte */}
        <div className="relative h-40 sm:h-56" style={{ backgroundColor: profile.color }}>
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full object-cover object-[50%_25%] opacity-90" />
          )}
        </div>
        <div className="px-6 pb-7 sm:px-8">
          <div className="relative z-10 -mt-12 sm:-mt-14">
            <TeamAvatar profile={profile} size={96} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-4xl font-semibold tracking-tight">{profile.name}</h1>
            <TeamBadge />
          </div>
          <p className="mt-1 text-sm font-bold text-ink-muted">@{profile.handle}</p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed">{profile.bio}</p>
          <p className="mt-4 max-w-2xl rounded-2xl bg-blush/40 px-4 py-3 text-sm leading-relaxed text-ink-muted">
            Ce compte est tenu par l&apos;équipe du site, ce n&apos;est pas un membre. Les looks sont des photos des
            boutiques, que nous avons choisies pour toi.
          </p>
          {style && (
            <Link
              href={`/looks?style=${style.slug}`}
              className="lv-btn mt-5 inline-block rounded-full bg-rose px-5 py-2.5 font-bold text-cream"
            >
              Tous les looks {style.name} →
            </Link>
          )}
        </div>
      </section>

      <h2 className="mt-12 font-serif text-3xl font-semibold tracking-tight">Ses looks choisis</h2>
      {picks.length === 0 ? (
        <p className="mt-4 text-ink-muted">Pas encore de look dans cette sélection.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {picks.map((look) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} />
          ))}
        </div>
      )}
    </div>
  );
}
