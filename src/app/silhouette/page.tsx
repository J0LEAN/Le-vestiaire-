import type { Metadata } from "next";
import Link from "next/link";
import { SilhouetteFigure } from "@/components/SilhouetteFigure";
import { SilhouetteQuiz } from "@/components/silhouette/SilhouetteQuiz";
import { silhouettes } from "@/lib/silhouettes";

export const metadata: Metadata = {
  title: "Conseils selon ta silhouette · Le vestiaire",
  description: "Choisis la silhouette qui te ressemble : on te montre les coupes et les looks qui la mettent en valeur, avec la raison.",
};

export default function SilhouettePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Conseils silhouette</p>
      <h1 className="mt-3 font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
        Les looks qui <em className="text-rose not-italic">te mettent en valeur</em>
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">
        Il n&apos;y a pas de bonne ou de mauvaise silhouette. Choisis celle qui te ressemble le plus : on te montre
        les coupes qui la subliment, et pour chaque look, pourquoi il te va.
      </p>

      <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {silhouettes.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/silhouette/${s.slug}`}
              className="lv-card glass group flex h-full flex-col items-center rounded-[2rem] px-4 pb-5 pt-6 text-center"
            >
              <SilhouetteFigure shape={s.shape} className="h-40 text-ink transition-colors group-hover:text-rose" />
              <span className="mt-3 font-serif text-3xl font-semibold text-rose">{s.letter}</span>
              <span className="font-bold">{s.name}</span>
              <span className="mt-1 text-sm text-ink-muted">{s.description}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="glass mt-10 rounded-[2rem] p-6 sm:p-8">
        <h2 className="font-serif text-3xl font-semibold tracking-tight">Tu ne sais pas ?</h2>
        <p className="mt-1 text-ink-muted">Deux petites questions, et on te dit laquelle te ressemble le plus.</p>
        <div className="mt-5">
          <SilhouetteQuiz />
        </div>
      </div>
    </div>
  );
}
