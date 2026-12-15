import Link from "next/link";
import { UserMenu } from "@/components/UserMenu";

const links = [
  { href: "/looks", label: "Looks" },
  { href: "/tendances", label: "Tendances" },
  { href: "/#styles", label: "Styles" },
  { href: "/#evenements", label: "Événements" },
];

// En-tête « pilule de verre » qui flotte au-dessus de la page.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="glass-strong mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2">
        <Link href="/" className="group flex items-center gap-2.5 font-serif text-2xl font-semibold tracking-tight">
          {/* petit cintre */}
          <svg viewBox="0 0 34 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-8 transition-transform duration-500 group-hover:rotate-12" aria-hidden="true">
            <path d="M17 12V6.5a3.4 3.4 0 1 1 6.2-1.9" />
            <path d="M17 11c-5 0-10 4-13.6 8.6-.8 1 .2 2 1.2 1.4C8 18.6 12.5 15 17 15s9 3.6 12.4 6c1 .6 2-.4 1.2-1.4C27 15 22 11 17 11Z" />
          </svg>
          Le vestiaire
        </Link>
        <nav className="hidden items-center gap-1 text-[15px] font-bold md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-4 py-2 transition-colors hover:bg-white/75">
              {link.label}
            </Link>
          ))}
        </nav>
        <UserMenu />
      </div>
      <nav className="glass mx-auto mt-2 flex max-w-6xl justify-center gap-1 rounded-full p-1 text-sm font-bold md:hidden">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="rounded-full px-3 py-1.5 hover:bg-white/75">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
