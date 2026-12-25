import Link from "next/link";

export default function VoteNotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-16 text-center">
      <h1 className="font-serif text-4xl font-semibold tracking-tight">Ce vote n&apos;existe plus</h1>
      <p className="mt-3 text-ink-muted">Le lien est incomplet, ou le vote a plus de 30 jours.</p>
      <Link href="/vote/nouveau" className="lv-btn mt-6 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream">
        Créer un vote
      </Link>
    </div>
  );
}
