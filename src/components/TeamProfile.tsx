import Link from "next/link";
import type { TeamProfile } from "@/data/equipe";

// Avatar d'un compte de l'équipe : le cintre du logo, blanc, sur un rond de couleur.
export function TeamAvatar({ profile, size = 56 }: { profile: TeamProfile; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full ring-4 ring-white"
      style={{ width: size, height: size, backgroundColor: profile.color }}
      aria-hidden="true"
    >
      <svg viewBox="-16 -25 32 27" style={{ width: size * 0.5 }} className="text-cream">
        <path d="M-14 0 0-10 14 0Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
        <path d="M0-10v-2c0-2.2 4.4-2.8 4.4-6.2a4.4 4.4 0 0 0-8.8 0" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
    </span>
  );
}

// Badge qui montre que le compte est tenu par le site, pas par un membre.
export function TeamBadge() {
  return (
    <span className="inline-flex items-center rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-cream">
      Équipe Le vestiaire
    </span>
  );
}

// Petite carte de compte (page Communauté).
export function TeamProfileChip({ profile, count }: { profile: TeamProfile; count: number }) {
  return (
    <Link
      href={`/equipe/${profile.slug}`}
      className="lv-card glass flex items-center gap-3 rounded-[1.5rem] p-3 pr-4 hover:text-rose"
    >
      <TeamAvatar profile={profile} size={48} />
      <span className="min-w-0">
        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Le vestiaire</span>
        <span className="block truncate font-serif text-lg font-semibold leading-tight">{profile.name.replace(/^Le vestiaire /, "")}</span>
        <span className="mt-0.5 block text-xs font-bold text-ink-muted">
          Équipe · {count} look{count > 1 ? "s" : ""}
        </span>
      </span>
    </Link>
  );
}
