"use client";

import { useState } from "react";
import { trackShopClick } from "@/lib/track";

type Item = { url: string; name: string };

// « Tout acheter » : ouvre la page de chaque article dans un nouvel onglet.
// Beaucoup de navigateurs n'autorisent qu'un seul onglet par clic : dans ce
// cas on le dit clairement, et la liste des pièces juste à côté reste là pour
// les ouvrir une par une.
export function BuyAllButton({ items, shopCount }: { items: Item[]; shopCount: number }) {
  const [blocked, setBlocked] = useState(0);

  function openAll() {
    let missed = 0;
    for (const item of items) {
      const tab = window.open(item.url, "_blank");
      if (tab) {
        tab.opener = null;
        trackShopClick(item.url);
      } else missed++;
    }
    setBlocked(missed);
  }

  if (items.length === 0) return null;
  return (
    <div>
      <button
        type="button"
        onClick={openAll}
        className="lv-btn w-full rounded-full bg-rose px-5 py-3 text-sm font-bold text-cream"
      >
        Tout acheter · {items.length} {items.length > 1 ? "articles" : "article"}
        {shopCount > 1 && <span className="font-semibold opacity-80"> sur {shopCount} boutiques</span>} ↗
      </button>
      {blocked > 0 && (
        <p role="status" className="mt-2 text-xs leading-relaxed text-ink-muted">
          Ton navigateur a bloqué {blocked} {blocked > 1 ? "onglets" : "onglet"}. Autorise les fenêtres pop-up pour
          Le vestiaire, ou ouvre les pièces une par une dans la liste.
        </p>
      )}
    </div>
  );
}
