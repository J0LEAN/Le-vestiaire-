import Link from "next/link";
import { Logo } from "@/components/Logo";
import { UserMenu } from "@/components/UserMenu";

const links = [
  { href: "/looks", label: "Looks" },
  { href: "/budget", label: "Mon budget" },
  { href: "/assortir", label: "Assortir" },
  { href: "/tendances", label: "Tendances" },
  { href: "/communaute", label: "Communauté" },
  { href: "/#styles", label: "Styles" },
];
const mobileLinks = [
  links[0],
  { href: "/budget", label: "Budget" },
  links[2],
  links[4],
  { href: "/creer", label: "Créer" },
];

// En-tête « pilule de verre » qui flotte au-dessus de la page.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="glass-strong mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2">
        <Link href="/" className="pt-1 text-[1.75rem] leading-none" aria-label="Le vestiaire, accueil">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 text-[15px] font-bold md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-full px-4 py-2 transition-colors hover:bg-white/75">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/creer"
            className="lv-btn hidden rounded-full border border-ink/10 bg-white px-4 py-2.5 text-sm font-bold hover:text-rose md:inline-block"
          >
            ＋ Créer un look
          </Link>
          <UserMenu />
        </div>
      </div>
      <nav className="glass mx-auto mt-2 flex max-w-6xl justify-center gap-0.5 rounded-full p-1 text-[13px] font-bold whitespace-nowrap min-[400px]:text-sm md:hidden">
        {mobileLinks.map((link) => (
          <Link key={link.href} href={link.href} className="rounded-full px-2 py-1.5 hover:bg-white/75 min-[400px]:px-2.5">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
