"use server";

import type { ReactNode } from "react";
import { CreationCard } from "@/components/CreationCard";
import { LookCard } from "@/components/LookCard";
import { addPicks } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { isCreationId } from "@/lib/creation-types";
import { creationExists, getCreation } from "@/lib/creations";
import { isDatabaseConfigured } from "@/lib/db";
import { getEvents, getLooks, getStyles } from "@/lib/looks";

const MAX_LOOKS = 300;
const MAX_CREATIONS = 30; // chacune demande une lecture de la base

// Ces listes viennent du navigateur : on ne garde que des identifiants plausibles.
function cleanIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const ids = value.filter((id): id is string => typeof id === "string" && id.length <= 64);
  return [...new Set(ids)].slice(0, MAX_LOOKS);
}

// Les cartes des looks enregistrés sans compte (page « Mes tenues »).
export async function guestCardsAction(input: string[]): Promise<Record<string, ReactNode>> {
  const ids = cleanIds(input);
  const [looks, styles, events] = await Promise.all([
    getLooks(undefined, { withWithdrawn: true }),
    getStyles(),
    getEvents(),
  ]);
  const cards: Record<string, ReactNode> = {};
  for (const look of looks) {
    if (ids.includes(look.id)) cards[look.id] = <LookCard look={look} styles={styles} events={events} />;
  }
  if (isDatabaseConfigured) {
    const creations = await Promise.all(ids.filter(isCreationId).slice(0, MAX_CREATIONS).map((id) => getCreation(id)));
    for (const creation of creations) {
      if (creation) cards[creation.id] = <CreationCard creation={creation} />;
    }
  }
  return cards;
}

// Ajoute au compte ce qui avait été aimé et enregistré avant la connexion.
export async function importGuestPicksAction(input: { liked: string[]; saved: string[] }): Promise<{ ok: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false };
  const liked = cleanIds(input?.liked);
  const saved = cleanIds(input?.saved);

  const looks = await getLooks(undefined, { withWithdrawn: true });
  const known = new Set(looks.map((look) => look.id));
  const creations = [...new Set([...liked, ...saved])].filter(isCreationId).slice(0, MAX_CREATIONS);
  await Promise.all(creations.map(async (id) => (await creationExists(id)) && known.add(id)));

  await addPicks(user.id, {
    liked: liked.filter((id) => known.has(id)),
    saved: saved.filter((id) => known.has(id)),
  });
  return { ok: true };
}
