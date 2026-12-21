import { Logo } from "@/components/Logo";
import Link from "next/link";
import { products } from "@/data/products";
import { shops } from "@/lib/shops";

// Boutiques réellement présentes dans le catalogue, et marques vendues par leur intermédiaire.
const catalogueShops = [...new Set(Object.values(products).map((p) => shops[p.shop].name))].join(" · ");

export function SiteFooter() {
  return (
    <footer className="mx-3 mb-3 mt-24 rounded-[2rem] bg-ink text-cream sm:mx-5 sm:mb-5 sm:rounded-[2.5rem]">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="pt-2 text-4xl leading-none">
            <Logo hangerClassName="text-halo-rose" />
          </p>
          <p className="mt-2 max-w-xs text-cream/70">Des looks à composer, aimer et garder. Laisse ton manteau, prends ton ticket.</p>
        </div>
        <div>
          <p className="font-hand text-xl text-halo-rose">Explorer</p>
          <ul className="mt-2 space-y-1 text-sm text-cream/80">
            <li><Link href="/looks" className="hover:text-halo-rose">Tous les looks</Link></li>
            <li><Link href="/tenue-du-jour" className="hover:text-halo-rose">Ta tenue du jour</Link></li>
            <li><Link href="/trouve-ton-style" className="hover:text-halo-rose">Trouve ton style</Link></li>
            <li><Link href="/assortir" className="hover:text-halo-rose">Assortir une pièce</Link></li>
            <li><Link href="/tendances" className="hover:text-halo-rose">Tendances</Link></li>
            <li><Link href="/mes-tenues" className="hover:text-halo-rose">Mes tenues</Link></li>
            <li><Link href="/vote/nouveau" className="hover:text-halo-rose">L&apos;avis des copines</Link></li>
            <li><Link href="/communaute" className="hover:text-halo-rose">Communauté</Link></li>
            <li><Link href="/creer" className="hover:text-halo-rose">Créer un look</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-hand text-xl text-halo-rose">Les boutiques</p>
          <p className="mt-2 text-sm text-cream/80">{catalogueShops}</p>
        </div>
      </div>
      <p className="border-t border-cream/15 px-5 py-4 text-center text-xs text-cream/50">
        Chaque pièce renvoie vers la page de l&apos;article sur le site de la boutique ; prix relevés à la
        date indiquée sur chaque look. Le vestiaire peut percevoir une commission sur les achats faits
        via ces liens (liens affiliés), sans surcoût pour toi.{" "}
        <Link href="/confidentialite" className="underline underline-offset-4 hover:text-halo-rose">
          Confidentialité
        </Link>{" "}
        ·{" "}
        <Link href="/mentions-legales" className="underline underline-offset-4 hover:text-halo-rose">
          Mentions légales
        </Link>
      </p>
    </footer>
  );
}
