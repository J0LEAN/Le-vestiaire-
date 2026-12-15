import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Créer un look · Le vestiaire" };

const methods = [
  {
    href: "/creer/photo",
    title: "Une photo de ta tenue portée",
    text: "Mets une photo de toi (ou de ta tenue) en entier. Le site repère le haut, le bas, les chaussures, le sac… Au survol, chaque vêtement s'entoure en bleu avec son lien pour l'acheter.",
    badge: "Détection automatique",
  },
  {
    href: "/creer/articles",
    title: "Une photo par article",
    text: "Ajoute séparément la photo de chaque pièce (capture de la boutique, photo à plat…) avec son lien. Ton look s'affiche comme ceux du vestiaire.",
    badge: "Comme les looks du site",
  },
];

export default function CreerPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
        Crée ton <span className="text-rose">look</span>
      </h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-muted">
        Partage ta tenue avec la communauté. Choisis comment tu veux la montrer.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {methods.map((m, i) => (
          <Link key={m.href} href={m.href} className="lv-card glass group flex flex-col rounded-[2rem] p-7 transition hover:bg-white/80">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-ink font-serif text-xl font-semibold text-cream group-hover:bg-rose">
              {i + 1}
            </span>
            <span className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-rose">{m.badge}</span>
            <h2 className="mt-1 font-serif text-2xl font-semibold">{m.title}</h2>
            <p className="mt-2 flex-1 text-ink-muted">{m.text}</p>
            <span className="mt-6 font-bold text-rose">Commencer →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
