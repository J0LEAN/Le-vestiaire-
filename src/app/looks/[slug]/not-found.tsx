import Link from "next/link";

export default function LookNotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <span className="inline-block -rotate-3 rounded-full bg-ink px-6 py-2 font-hand text-3xl text-cream">N° ???</span>
      <h1 className="mt-6 font-serif text-5xl font-normal tracking-tight">Ticket perdu</h1>
      <p className="mt-3 text-ink/70">Ce look n&apos;est plus au vestiaire : il a peut-être été retiré, ou l&apos;adresse est mal écrite.</p>
      <Link
        href="/looks"
        className="lv-btn mt-8 inline-block rounded-full bg-rose px-6 py-3 font-bold text-cream"
      >
        Voir tous les looks
      </Link>
    </div>
  );
}
