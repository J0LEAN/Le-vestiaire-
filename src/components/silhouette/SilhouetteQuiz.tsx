"use client";

import Link from "next/link";
import { useState } from "react";

// « Je ne sais pas quelle est ma silhouette » : deux questions devant le miroir.
const shoulderChoices = [
  { slug: "epaules", label: "Mes épaules sont plus larges" },
  { slug: "pareil", label: "À peu près pareil" },
  { slug: "hanches", label: "Mes hanches sont plus larges" },
] as const;

const waistChoices = [
  { slug: "marquee", label: "Bien marquée" },
  { slug: "peu", label: "Peu marquée" },
  { slug: "ronde", label: "Plutôt arrondie" },
] as const;

type Shoulders = (typeof shoulderChoices)[number]["slug"];
type Waist = (typeof waistChoices)[number]["slug"];

function result(shoulders: Shoulders, waist: Waist): { slug: string; letter: string } {
  if (waist === "ronde") return { slug: "o", letter: "O" };
  if (shoulders === "hanches") return { slug: "a", letter: "A" };
  if (shoulders === "epaules") return { slug: "v", letter: "V" };
  return waist === "marquee" ? { slug: "x", letter: "X" } : { slug: "h", letter: "H" };
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        active
          ? "lv-btn rounded-full bg-ink px-4 py-2 text-sm font-bold text-cream"
          : "lv-btn rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-bold hover:text-rose"
      }
    >
      {children}
    </button>
  );
}

export function SilhouetteQuiz() {
  const [shoulders, setShoulders] = useState<Shoulders | null>(null);
  const [waist, setWaist] = useState<Waist | null>(null);
  const found = shoulders && waist ? result(shoulders, waist) : null;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="font-bold">1. Devant le miroir, compare tes épaules et tes hanches.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {shoulderChoices.map((c) => (
            <Choice key={c.slug} active={shoulders === c.slug} onClick={() => setShoulders(c.slug)}>
              {c.label}
            </Choice>
          ))}
        </div>
      </div>
      <div>
        <p className="font-bold">2. Et ta taille ?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {waistChoices.map((c) => (
            <Choice key={c.slug} active={waist === c.slug} onClick={() => setWaist(c.slug)}>
              {c.label}
            </Choice>
          ))}
        </div>
      </div>
      {found && (
        <Link
          href={`/silhouette/${found.slug}`}
          className="lv-btn self-start rounded-full bg-rose px-5 py-3 font-bold text-cream"
        >
          Ta silhouette ressemble à un {found.letter} : voir tes conseils →
        </Link>
      )}
    </div>
  );
}
