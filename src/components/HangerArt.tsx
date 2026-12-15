import { useId } from "react";

// Cintre en bois clair, son crochet passe par-dessus la barre du portant.
// Cadre 200 × 84 : le haut du crochet est à y ≈ 6, la barre se pose à y ≈ 26.
export function HangerArt({ className }: { className?: string }) {
  const wood = useId();
  return (
    <svg viewBox="0 0 200 84" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={wood} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ecd6bd" />
          <stop offset="1" stopColor="#cfa37c" />
        </linearGradient>
      </defs>
      {/* crochet en métal */}
      <path d="M100 46V22a11 11 0 1 1 20-6.5" stroke="#6e5d66" strokeWidth="3" strokeLinecap="round" />
      {/* corps en bois, épaules arrondies */}
      <path
        d="M100 40C76 40 40 54 14 66q-10 5-5 10 3 3 10 1C44 68 74 52 100 52s56 16 81 25q7 2 10-1 5-5-5-10C160 54 124 40 100 40Z"
        fill={`url(#${wood})`}
        stroke="#a87b57"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* reflet */}
      <path d="M18 69C44 57 78 43.5 100 43.5S156 57 182 69" stroke="#f8ebdc" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
      {/* vis */}
      <circle cx="100" cy="46" r="2.6" fill="#8a7b82" />
    </svg>
  );
}
