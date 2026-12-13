import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions/account";
import { getCurrentUser } from "@/lib/auth";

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

  return (
    <div className="flex items-center gap-3 text-sm">
      <Link
        href="/mes-tenues"
        className="lv-btn rounded-full bg-ink px-5 py-2.5 font-bold text-cream hover:bg-rose"
      >
        Mes tenues
      </Link>
      <span className="hidden font-bold text-ink-muted lg:inline">{user.name}</span>
      <form action={signOut}>
        <button type="submit" className="text-ink/60 underline-offset-4 hover:text-ink hover:underline">
          Déconnexion
        </button>
      </form>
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
