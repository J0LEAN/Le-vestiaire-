import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-ink/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link href="/" className="font-serif text-2xl tracking-tight">
          Le vestiaire
        </Link>
        <nav className="hidden gap-6 text-sm sm:flex">
          <Link href="/looks" className="hover:text-rose">Looks</Link>
          <Link href="/#styles" className="hover:text-rose">Styles</Link>
          <Link href="/#evenements" className="hover:text-rose">Événements</Link>
        </nav>
        {/* Bouton provisoire : la connexion arrive avec les comptes. */}
        <Link
          href="/connexion"
          className="rounded-full border border-ink px-4 py-1.5 text-sm transition hover:bg-ink hover:text-cream"
        >
          Se connecter
        </Link>
      </div>
    </header>
  );
}
