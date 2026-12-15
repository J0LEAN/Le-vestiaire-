import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";

// Il faut un compte pour publier un look.
export function CreateGate({ next, children }: { next: string; children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="text-ink/50">Chargement…</p>}>
      <Gate next={next}>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ next, children }: { next: string; children: React.ReactNode }) {
  if (!isDatabaseConfigured) {
    return (
      <p className="glass rounded-[2rem] p-8 text-center">
        La création de looks arrive bientôt : les comptes ne sont pas encore branchés sur ce site.
      </p>
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="glass mx-auto max-w-xl rounded-[2rem] p-8 text-center">
        <p className="text-lg font-bold">Connecte-toi pour publier ton look</p>
        <p className="mt-2 text-sm text-ink-muted">C&apos;est gratuit, et tes looks restent liés à ton compte.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/connexion?next=${encodeURIComponent(next)}`} className="lv-btn rounded-full bg-rose px-6 py-3 font-bold text-cream">
            Se connecter
          </Link>
          <Link href={`/inscription?next=${encodeURIComponent(next)}`} className="lv-btn rounded-full border border-ink/10 bg-white px-6 py-3 font-bold">
            Créer un compte
          </Link>
        </div>
      </div>
    );
  }
  return children;
}
