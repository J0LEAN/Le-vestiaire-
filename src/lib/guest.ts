"use client";

import { useSyncExternalStore } from "react";

// « J'aime » et tenues enregistrées d'une personne sans compte. Ils restent dans
// son navigateur (rien n'est envoyé au site), puis rejoignent son compte dès
// qu'elle se connecte : voir src/components/guest/GuestSync.tsx.

export type GuestPicks = { liked: string[]; saved: string[] }; // le plus récent d'abord

// « vestiaire: » vient de l'ancien nom du site. Ne pas le changer, ici ni ailleurs :
// les personnes sans compte perdraient ce qu'elles ont gardé dans leur navigateur.
const KEY = "vestiaire:invite";
const MAX = 300;
const EMPTY: GuestPicks = { liked: [], saved: [] };

const listeners = new Set<() => void>();
let raw: string | null = null;
let picks: GuestPicks = EMPTY;

const ids = (value: unknown) =>
  Array.isArray(value) ? value.filter((x): x is string => typeof x === "string").slice(0, MAX) : [];

// Renvoie le même objet tant que rien n'a changé (demandé par useSyncExternalStore).
export function readGuestPicks(): GuestPicks {
  let stored: string | null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    return picks; // stockage bloqué : on garde les choix en mémoire, le temps de la visite
  }
  if (stored === raw) return picks;
  raw = stored;
  try {
    const data = JSON.parse(stored ?? "{}");
    picks = { liked: ids(data?.liked), saved: ids(data?.saved) };
  } catch {
    picks = EMPTY;
  }
  return picks;
}

export function writeGuestPicks(next: GuestPicks) {
  picks = { liked: next.liked.slice(0, MAX), saved: next.saved.slice(0, MAX) };
  try {
    if (picks.liked.length || picks.saved.length) {
      raw = JSON.stringify(picks);
      localStorage.setItem(KEY, raw);
    } else {
      raw = null;
      localStorage.removeItem(KEY);
    }
  } catch {
    // stockage bloqué ou plein : les choix restent en mémoire
  }
  listeners.forEach((listener) => listener());
}

// Ajoute ou retire un look. Renvoie true s'il vient d'être ajouté.
export function toggleGuestPick(kind: keyof GuestPicks, lookId: string): boolean {
  const current = readGuestPicks();
  const added = !current[kind].includes(lookId);
  const list = added ? [lookId, ...current[kind]] : current[kind].filter((id) => id !== lookId);
  writeGuestPicks({ ...current, [kind]: list });
  return added;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener); // changement fait dans un autre onglet
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useGuestPicks(): GuestPicks {
  return useSyncExternalStore(subscribe, readGuestPicks, () => EMPTY);
}
