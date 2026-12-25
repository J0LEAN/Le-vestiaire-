"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { importGuestPicksAction } from "@/app/actions/guest";
import { addWardrobeAction } from "@/app/actions/wardrobe";
import { readGuestWardrobe, writeGuestWardrobe } from "@/lib/guest-wardrobe";
import { readGuestPicks, writeGuestPicks } from "@/lib/guest";

// Par petits paquets, car les photos pèsent. Un vêtement n'est retiré du navigateur
// qu'une fois bien enregistré dans le compte.
async function moveWardrobe(): Promise<boolean> {
  let moved = false;
  for (;;) {
    const batch = readGuestWardrobe().slice(-10);
    if (batch.length === 0 || !(await addWardrobeAction(batch)).ok) return moved;
    const ids = new Set(batch.map((item) => item.id));
    if (!writeGuestWardrobe(readGuestWardrobe().filter((item) => !ids.has(item.id)))) return moved;
    moved = true;
  }
}

// Affiché seulement quand une personne est connectée : ce qu'elle avait aimé et
// enregistré avant d'avoir un compte y est ajouté, une seule fois.
export function GuestSync() {
  const router = useRouter();
  useEffect(() => {
    moveWardrobe().then(
      (moved) => moved && router.refresh(),
      () => {}, // on réessaiera à la prochaine page
    );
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
