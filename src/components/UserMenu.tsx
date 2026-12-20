import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { creationPhoto } from "@/lib/creation-view";
import { getProfile } from "@/lib/profiles";

// Partie droite de l'en-tête : "Se connecter", ou le compte de la personne.
export function UserMenu() {
  return (
    <Suspense fallback={<SignInLink />}>
      <UserMenuInner />
    </Suspense>
  );
}

async function UserMenuInner() {
  const user = await getCurrentUser();
  if (!user) return <SignInLink />;
  const profile = await getProfile(user.id);

  return (
    <div className="flex items-center gap-2 text-sm">
      <Link
        href="/pour-toi"
        className="hidden whitespace-nowrap rounded-full px-3 py-2 font-bold text-rose transition-colors hover:bg-white/75 2xl:inline-block"
      >
        Pour toi
      </Link>
      <Link
        href="/mes-tenues"
        className="hidden rounded-full px-3 py-2 font-bold transition-colors hover:bg-white/75 lg:inline-block"
      >
        Mes tenues
      </Link>
      <Link
        href="/compte"
        className="lv-btn flex items-center gap-2 rounded-full bg-ink py-1.5 pl-1.5 pr-4 font-bold text-cream hover:bg-rose"
      >
        {profile.avatarId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={creationPhoto(profile.avatarId)} alt="" className="h-7 w-7 rounded-full bg-cream object-cover" />
        ) : (
          <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-cream text-xs text-ink">
            {user.name.trim().charAt(0).toUpperCase() || "?"}
          </span>
        )}
        Mon compte
      </Link>
    </div>
  );
}

function SignInLink() {
  return (
    <Link
      href="/connexion"
      className="lv-btn rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose"
    >
      Se connecter
    </Link>
  );
}
