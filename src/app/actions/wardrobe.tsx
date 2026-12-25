"use server";

import type { ReactNode } from "react";
import { LookCard } from "@/components/LookCard";
import { getCurrentUser } from "@/lib/auth";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { looksWith, MAX_ITEMS, type WardrobeItem, type WardrobePiece } from "@/lib/wardrobe";
import { addToWardrobe, isPiece, removeFromWardrobe } from "@/lib/wardrobe-store";

export async function addWardrobeAction(items: WardrobeItem[]): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  return { ok: await addToWardrobe(user.id, items) };
}

export async function removeWardrobeAction(id: string): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user || typeof id !== "string") return { ok: false };
  await removeFromWardrobe(user.id, id);
  return { ok: true };
}

export type WardrobeLookCard = { id: string; card: ReactNode; owned: string[]; missing: string[]; price: number };

// Les looks du site à faire avec ces vêtements. Seuls le type et la couleur sont
// envoyés, jamais les photos ; rien n'est gardé.
export async function wardrobeLooksAction(input: WardrobePiece[]): Promise<WardrobeLookCard[]> {
  const pieces = Array.isArray(input) ? input.slice(0, MAX_ITEMS).filter(isPiece) : [];
  if (pieces.length === 0) return [];
  const [looks, styles, events] = await Promise.all([getLooks(), getStyles(), getEvents()]);
  const shortName = (name: string) => name.replace(/^[^–]+– /, "");
  return looksWith(looks, pieces).map(({ look, owned, missing, price }) => ({
    id: look.id,
    card: <LookCard look={look} styles={styles} events={events} />,
    owned: owned.map((a) => shortName(a.name)),
    missing: missing.map((a) => shortName(a.name)),
    price,
  }));
}
