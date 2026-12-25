import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/app/actions/account";
import { PasswordForm } from "@/components/AccountForms";
import { DeleteAccountForm } from "@/components/DeleteAccountForm";
import { ProfileForm, ProfilePhotoPicker } from "@/components/ProfileForm";
import { Avatar, ProfileHeader } from "@/components/ProfileHeader";
import { CreationCard } from "@/components/CreationCard";
import { LookCard } from "@/components/LookCard";
import { getLikedLookIds, getSavedLookIds } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { isCreationId } from "@/lib/creation-types";
import { getCreation, getCreationsByUser } from "@/lib/creations";
import { creationPhoto } from "@/lib/creation-view";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { getProfile } from "@/lib/profiles";
import { getSavedStyle } from "@/lib/user-style";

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

  const [liked, saved, creations, myStyle] = await Promise.all([
    getLikedLookIds(user.id),
    getSavedLookIds(user.id),
    getCreationsByUser(user.id),
    getSavedStyle(user.id),
  ]);
  const profile = { id: user.id, name: user.name, createdAt: user.createdAt, ...(await getProfile(user.id)) };

  const stats = [
    { n: saved.length, label: saved.length > 1 ? "tenues enregistrées" : "tenue enregistrée", href: "/mes-tenues" },
    { n: liked.length, label: liked.length > 1 ? "looks aimés" : "look aimé", href: "#aimes" },
    { n: creations.length, label: creations.length > 1 ? "looks créés" : "look créé", href: "/mes-tenues#creations" },
  ];

  return (
    <>
      <ProfileHeader profile={profile} title="Mon compte">
        <Link href={`/membre/${user.id}`} className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose">
          Voir mon profil public
        </Link>
        <a href="#profil" className="lv-btn rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose">
          Personnaliser mon profil
        </a>
      </ProfileHeader>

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
        <Link href="/pour-toi" className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream">
          ♥ Pour toi
        </Link>
        <Link href="/creer" className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose">
          ＋ Créer un look
        </Link>
      </div>

      {/* Résultat du questionnaire « Trouve ton style » */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] bg-blush/60 p-5 sm:p-6">
        {myStyle ? (
          <>
            <p>
              <span className="block text-sm font-bold uppercase tracking-[0.12em] text-rose">Mon style</span>
              <span className="font-serif text-3xl font-semibold">{myStyle.title}</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={myStyle.href} className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream">
                Voir mes tenues conseillées
              </Link>
              <Link href="/trouve-ton-style" className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-bold hover:text-rose">
                Refaire le questionnaire
              </Link>
            </div>
          </>
        ) : (
          <>
            <p>
              <span className="block font-bold">Tu ne connais pas encore ton style ?</span>
              <span className="text-sm text-ink-muted">Quelques questions, et on te propose des tenues faites pour toi.</span>
            </p>
            <Link href="/trouve-ton-style" className="lv-btn rounded-full bg-rose px-5 py-2.5 text-sm font-bold text-cream">
              Trouve ton style
            </Link>
          </>
        )}
      </div>

      <section id="aimes" className="mt-16 scroll-mt-28">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          Les looks que <span className="text-rose">j&apos;aime</span>
        </h2>
        <Suspense fallback={<p className="mt-6 text-ink/50">Chargement…</p>}>
          <LikedLooks ids={liked} />
        </Suspense>
      </section>

      <section id="profil" className="mt-16 scroll-mt-28">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          Personnaliser <span className="text-rose">mon profil</span>
        </h2>
        <p className="mt-2 text-ink-muted">Ce que les autres membres voient quand ils cliquent sur ton nom.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-[2fr_3fr]">
          <div className="flex flex-col gap-6 rounded-[1.5rem] bg-white p-6 shadow-sm sm:p-8">
            <div>
              <h3 className="font-serif text-2xl font-semibold">Photo de profil</h3>
              <div className="mt-4 flex items-center gap-4">
                <Avatar profile={profile} className="h-20 w-20 text-3xl" />
                <ProfilePhotoPicker kind="avatar" hasPhoto={Boolean(profile.avatarId)} />
              </div>
            </div>
            <div>
              <h3 className="font-serif text-2xl font-semibold">Photo de couverture</h3>
              <p className="mt-1 text-sm text-ink-muted">Une grande photo en haut de ton profil (en largeur, c&apos;est mieux).</p>
              <div className="mt-4 h-24 overflow-hidden rounded-xl bg-gradient-to-br from-blush via-butter to-sand">
                {profile.coverId && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={creationPhoto(profile.coverId)} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="mt-3">
                <ProfilePhotoPicker kind="cover" hasPhoto={Boolean(profile.coverId)} />
              </div>
            </div>
          </div>
          <div className="rounded-[1.5rem] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="mb-5 font-serif text-2xl font-semibold">Mes infos et mes réseaux</h3>
            <ProfileForm name={user.name} bio={profile.bio} links={profile.links} />
          </div>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">Mon compte</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-[1.5rem] bg-white p-6 shadow-sm sm:p-8">
            <h3 className="font-serif text-2xl font-semibold">Mon e-mail</h3>
            <p className="mt-3 font-bold">{user.email}</p>
            <p className="mt-1 text-sm text-ink-muted">Il reste privé : il ne s&apos;affiche pas sur ton profil.</p>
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
        <div className="mt-4">
          <DeleteAccountForm />
        </div>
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
