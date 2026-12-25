"use client";

import { useSyncExternalStore } from "react";
import { MAX_ITEMS, type WardrobeItem } from "@/lib/wardrobe";

// Garde-robe d'une personne sans compte : elle reste dans son navigateur, photos
// comprises, et rejoint son compte quand elle se connecte (GuestSync).

const KEY = "vestiaire:garde-robe";
const EMPTY: WardrobeItem[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let items: WardrobeItem[] = EMPTY;

export function readGuestWardrobe(): WardrobeItem[] {
  let stored: string | null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {
    return items;
  }
  if (stored === raw) return items;
  raw = stored;
  try {
    const data = JSON.parse(stored ?? "[]");
    items = Array.isArray(data) ? data.filter((i) => i?.id && i.kind && i.color).slice(0, MAX_ITEMS) : EMPTY;
  } catch {
    items = EMPTY;
  }
  return items;
}

// Renvoie false si le navigateur n'a pas pu garder le changement (mémoire pleine ou bloquée).
export function writeGuestWardrobe(next: WardrobeItem[]): boolean {
  if (next.length > MAX_ITEMS) return false;
  try {
    const text = JSON.stringify(next);
    if (next.length) localStorage.setItem(KEY, text);
    else localStorage.removeItem(KEY);
    raw = next.length ? text : null;
  } catch {
    return false;
  }
  items = next;
  listeners.forEach((listener) => listener());
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useGuestWardrobe(): WardrobeItem[] {
  return useSyncExternalStore(subscribe, readGuestWardrobe, () => EMPTY);
}
