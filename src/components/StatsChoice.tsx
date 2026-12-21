"use client";

import { useState, useSyncExternalStore } from "react";
import { setStatsRefused, statsRefused } from "@/lib/track";

const noSubscription = () => () => {};

// Refuser (ou accepter de nouveau) d'être compté dans les statistiques anonymes.
export function StatsChoice() {
  const [, refresh] = useState(0);
  const refused = useSyncExternalStore(noSubscription, statsRefused, () => false);
  return (
    <button
      type="button"
      onClick={() => {
        setStatsRefused(!refused);
        refresh((n) => n + 1);
      }}
      className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-bold hover:border-rose"
    >
      {refused ? "Statistiques refusées. Les accepter de nouveau" : "Ne pas me compter dans les statistiques"}
    </button>
  );
}
