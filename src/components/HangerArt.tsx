// Cintre en fil fin couleur encre, accroché sur la barre du portant.
// Cadre 200 × 70 : la barre passe dans le crochet, son centre est à y = 14.
export function HangerArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 70"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* crochet : passe par-dessus la barre */}
      <path d="M100 32V14a9 9 0 0 1 18 0v7" />
      {/* corps du cintre */}
      <path d="M100 32 18 60q-6 3 0 4h164q6-1 0-4Z" />
    </svg>
  );
}
