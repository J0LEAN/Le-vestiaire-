"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { importGuestPicksAction } from "@/app/actions/guest";
import { readGuestPicks, writeGuestPicks } from "@/lib/guest";

// Affiché seulement quand une personne est connectée : ce qu'elle avait aimé et
// enregistré avant d'avoir un compte y est ajouté, une seule fois.
export function GuestSync() {
  const router = useRouter();
  useEffect(() => {
    const picks = readGuestPicks();
    if (picks.liked.length === 0 && picks.saved.length === 0) return;
    writeGuestPicks({ liked: [], saved: [] });
    importGuestPicksAction(picks)
      .then((result) => {
        if (result.ok) router.refresh();
        else writeGuestPicks(picks);
      })
      .catch(() => writeGuestPicks(picks)); // on réessaiera à la prochaine page
  }, [router]);
  return null;
}
