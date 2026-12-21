"use client";

import { statNames, type StatName } from "@/lib/stats-names";

// Envoi des statistiques anonymes (voir src/lib/stats.ts et /confidentialite).
// Le navigateur retient seulement la date de la dernière visite et le refus éventuel.
const REFUSED = "vestiaire:sans-stats";
const LAST_VISIT = "vestiaire:derniere-visite";
const DAY = 86_400_000;

export function statsRefused(): boolean {
  try {
    if (localStorage.getItem(REFUSED)) return true;
  } catch {
    // stockage bloqué
  }
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

export function setStatsRefused(refused: boolean) {
  try {
    if (refused) {
      localStorage.setItem(REFUSED, "1");
      for (const key of [LAST_VISIT, ...statNames.map((name) => `vestiaire:compte:${name}`)]) localStorage.removeItem(key);
    } else localStorage.removeItem(REFUSED);
  } catch {
    // stockage bloqué
  }
}

export function track(name: StatName, detail = "") {
  if (statsRefused()) return;
  const body = JSON.stringify({ name, detail });
  if (!navigator.sendBeacon?.("/api/stats", body)) {
    fetch("/api/stats", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

// Compte au plus une fois par jour et par navigateur : une visite = une journée.
export function trackOncePerDay(name: StatName, detail = "") {
  if (statsRefused()) return;
  try {
    const key = `vestiaire:compte:${name}`;
    const today = new Date().toDateString();
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
  } catch {
    return; // impossible de savoir si c'est déjà compté
  }
  track(name, detail);
}

export function trackVisit() {
  if (statsRefused()) return;
  try {
    const now = Date.now();
    const last = Number(localStorage.getItem(LAST_VISIT));
    if (last && new Date(last).toDateString() === new Date(now).toDateString()) return;
    localStorage.setItem(LAST_VISIT, String(now));
    track("visite", !last ? "nouvelle" : now - last <= 7 * DAY ? "revenue-7j" : "revenue-plus-tard");
  } catch {
    // stockage bloqué : visite non comptée
  }
}

export function trackShopClick(url: string) {
  if (!URL.canParse(url)) return;
  // Lien affilié Awin : la vraie boutique est dans le paramètre « ued ».
  const target = new URL(url).searchParams.get("ued") ?? url;
  trackOncePerDay("clic-boutique");
  track("boutique", URL.canParse(target) ? new URL(target).hostname.replace(/^www\./, "") : "");
}
