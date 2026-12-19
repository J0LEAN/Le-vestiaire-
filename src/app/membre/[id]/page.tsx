import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CreationCard } from "@/components/CreationCard";
import { ProfileHeader } from "@/components/ProfileHeader";
import { getCurrentUser } from "@/lib/auth";
import { getCreationsByUser } from "@/lib/creations";
import { getPublicProfile } from "@/lib/profiles";

// Profil public d'un membre : couverture, photo, bio, réseaux et ses looks.

export async function generateMetadata({ params }: PageProps<"/membre/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = await getPublicProfile(id);
  return {
    title: `${profile?.name ?? "Membre introuvable"} · Le vestiaire`,
    description: profile?.bio || undefined,
  };
}

export default function MembrePage({ params }: PageProps<"/membre/[id]">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Suspense fallback={<p className="text-ink/50">Chargement…</p>}>
        <Membre params={params} />
      </Suspense>
    </div>
  );
}

async function Membre({ params }: { params: PageProps<"/membre/[id]">["params"] }) {
  const { id } = await params;
  const [profile, creations, me] = await Promise.all([getPublicProfile(id), getCreationsByUser(id), getCurrentUser()]);
  if (!profile) notFound();
  const isMe = me?.id === profile.id;

  return (
    <>
      <ProfileHeader profile={profile}>
        {isMe && (
          <Link href="/compte#profil" className="lv-btn rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose">
            Modifier mon profil
          </Link>
        )}
      </ProfileHeader>

      <section className="mt-14">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          {isMe ? "Mes looks" : `Les looks de ${profile.name}`}
          <span className="ml-3 text-2xl text-ink-muted">{creations.length}</span>
        </h2>
        {creations.length === 0 ? (
          <div className="mt-6 rounded-[1.5rem] bg-white p-8 text-center shadow-sm">
            <p>{isMe ? "Tu n'as pas encore publié de look." : "Pas encore de look publié."}</p>
            {isMe && (
              <Link href="/creer" className="lv-btn mt-5 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
                ＋ Créer un look
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {creations.map((c) => (
              <CreationCard key={c.id} creation={c} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
