"use client";

import { useState } from "react";

// Panneau ouvert ou non : gardé ici pour qu'il reste ouvert pendant qu'on choisit
// plusieurs filtres (chaque choix recharge la liste).
let lastOpen = false;

// Sur téléphone, les filtres sont rangés derrière un bouton pour voir les tenues
// tout de suite. Sur ordinateur, ils sont toujours affichés.
export function FilterPanel({
  activeCount,
  resultCount,
  children,
}: {
  activeCount: number;
  resultCount: number;
  children: React.ReactNode;
}) {
  const [open, setOpenState] = useState(lastOpen);
  const setOpen = (value: boolean) => {
    lastOpen = value;
    setOpenState(value);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="filtres"
        className="lv-btn mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-3 font-bold sm:hidden"
      >
        {open ? "Fermer les filtres" : "Filtrer : style, occasion, budget…"}
        {activeCount > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-rose px-1.5 text-xs text-cream">{activeCount}</span>
        )}
      </button>
      <div id="filtres" className={`glass mt-3 rounded-[2rem] p-5 sm:mt-8 sm:block sm:p-6 ${open ? "" : "hidden"}`}>
        {children}
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            window.scrollTo({ top: 0 });
          }}
          className="lv-btn sticky bottom-3 mt-5 w-full rounded-full bg-rose px-5 py-3 font-bold text-cream sm:hidden"
        >
          {resultCount > 0 ? `Voir ${resultCount > 1 ? `les ${resultCount} looks` : "le look"}` : "Aucun look, change un filtre"}
        </button>
      </div>
    </>
  );
}
