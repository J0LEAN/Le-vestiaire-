"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sectionOf } from "@/lib/stats-names";
import { track, trackShopClick, trackVisit } from "@/lib/track";

// Compte les visites, les pages vues et les clics vers les boutiques, sans cookie.
export function Stats() {
  const pathname = usePathname();

  useEffect(() => {
    trackVisit();
    track("page", sectionOf(pathname));
  }, [pathname]);

  useEffect(() => {
    // Tous les liens d'achat portent rel="sponsored".
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[rel~="sponsored"]') : null;
      if (link) trackShopClick(link.href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
