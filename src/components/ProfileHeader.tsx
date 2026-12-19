import { SocialIcon } from "@/components/SocialIcon";
import { creationPhoto as photoUrl } from "@/lib/creation-view";
import type { PublicProfile } from "@/lib/profiles";
import { socialLabel, socialNetworks } from "@/lib/social";

// avatarUrl / coverUrl : images fixes (profils de l'équipe), prioritaires sur les photos envoyées.
export type HeaderProfile = PublicProfile & { avatarUrl?: string; coverUrl?: string };

// Haut du profil d'un membre : photo de couverture, photo de profil, nom, bio
// et liens vers ses réseaux. Sert sur « Mon compte » et sur la page publique.
export function ProfileHeader({
  profile,
  title,
  children,
}: {
  profile: HeaderProfile;
  title?: string; // grand titre (« Mon compte ») ; sinon le nom du membre
  children?: React.ReactNode; // boutons sous la bio
}) {
  const since = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(profile.createdAt);
  const links = socialNetworks.flatMap((n) => {
    const href = profile.links[n.key];
    return href ? [{ ...n, href }] : [];
  });

  return (
    <header className="overflow-hidden rounded-[2rem] bg-white shadow-sm">
      <div className="relative h-40 bg-gradient-to-br from-blush via-butter to-sand sm:h-64">
        {(profile.coverUrl || profile.coverId) && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.coverUrl || photoUrl(profile.coverId!)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
      </div>
      <div className="px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="relative -mt-12 flex items-end gap-4 sm:-mt-16">
          <Avatar profile={profile} className="h-24 w-24 text-4xl ring-4 ring-white sm:h-32 sm:w-32 sm:text-5xl" />
        </div>
        <div className="mt-4">
          {title ? (
            <>
              <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
              <p className="mt-1 text-ink-muted sm:text-lg">
                <span className="font-bold text-ink">{profile.name}</span> · membre depuis {since}
              </p>
            </>
          ) : (
            <>
              <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">{profile.name}</h1>
              <p className="mt-1 text-ink-muted">Membre depuis {since}</p>
            </>
          )}
          {profile.bio && <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed">{profile.bio}</p>}
          {links.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {links.map((l) => (
                <li key={l.key}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer nofollow ugc"
                    className="lv-btn inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3.5 py-1.5 text-sm font-bold hover:text-rose"
                    title={l.name}
                  >
                    <SocialIcon network={l.key} />
                    <span className="max-w-48 truncate">{socialLabel(l.key, l.href)}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </header>
  );
}

export function Avatar({
  profile,
  className = "h-10 w-10 text-lg",
}: {
  profile: { name: string; avatarId: string | null; avatarUrl?: string };
  className?: string;
}) {
  const src = profile.avatarUrl || (profile.avatarId ? photoUrl(profile.avatarId) : null);
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="" className={`shrink-0 rounded-full bg-mist object-cover ${className}`} />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full bg-rose font-serif font-semibold text-cream ${className}`}
    >
      {profile.name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
