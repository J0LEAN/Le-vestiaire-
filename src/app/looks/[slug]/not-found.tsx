import Link from "next/link";

export default function LookNotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-serif text-4xl">Ce look n&apos;existe pas</h1>
      <p className="mt-3 text-ink/70">Il a peut-être été retiré, ou l&apos;adresse est mal écrite.</p>
      <Link
        href="/looks"
        className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-cream transition hover:bg-rose"
      >
        Voir tous les looks
      </Link>
    </div>
  );
}
