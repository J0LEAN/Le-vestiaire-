import Link from "next/link";
import { UserMenu } from "@/components/UserMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="group flex items-center gap-2 font-serif text-2xl font-extrabold tracking-tight">
          {/* petit cintre */}
          <svg viewBox="0 0 48 30" className="h-6 w-9 transition-transform duration-500 group-hover:rotate-12" aria-hidden="true">
            <path d="M24 13 V9 C24 7 28 6.5 28 3.8 A4 4 0 0 0 20 3.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M24 13 L4 25 Q2 27 5 27 L43 27 Q46 27 44 25 Z" fill="var(--color-rose)" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          </svg>
          Le vestiaire
        </Link>
        <nav className="hidden gap-6 text-sm font-medium md:flex">
          <Link href="/looks" className="hover:text-rose">Looks</Link>
          <Link href="/tendances" className="hover:text-rose">Tendances</Link>
          <Link href="/#styles" className="hover:text-rose">Styles</Link>
          <Link href="/#evenements" className="hover:text-rose">Événements</Link>
        </nav>
        <UserMenu />
      </div>
      <nav className="flex justify-center gap-5 border-t border-ink/10 py-2 text-sm font-medium md:hidden">
        <Link href="/looks">Looks</Link>
        <Link href="/tendances">Tendances</Link>
        <Link href="/#styles">Styles</Link>
        <Link href="/#evenements">Événements</Link>
      </nav>
    </header>
  );
}
