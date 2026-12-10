import Link from "next/link";
import { shops } from "@/lib/shops";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-serif text-3xl font-extrabold tracking-tight">Le vestiaire</p>
          <p className="mt-2 max-w-xs text-cream/70">Des looks à composer, aimer et garder. Laisse ton manteau, prends ton ticket.</p>
        </div>
        <div>
          <p className="font-hand text-xl text-butter">Explorer</p>
          <ul className="mt-2 space-y-1 text-sm text-cream/80">
            <li><Link href="/looks" className="hover:text-butter">Tous les looks</Link></li>
            <li><Link href="/tendances" className="hover:text-butter">Tendances</Link></li>
            <li><Link href="/mes-tenues" className="hover:text-butter">Mes tenues</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-hand text-xl text-butter">Les boutiques</p>
          <p className="mt-2 text-sm text-cream/80">{Object.values(shops).map((s) => s.name).join(" · ")}</p>
        </div>
      </div>
      <p className="border-t border-cream/15 px-5 py-4 text-center text-xs text-cream/50">
        Prix indicatifs. Les liens ouvrent une recherche de l&apos;article sur le site de la boutique.
      </p>
    </footer>
  );
}
