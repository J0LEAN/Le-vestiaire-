"use server";

import { toThumb, type LookThumb } from "@/lib/look-thumb";
import { getLooks } from "@/lib/looks";
import { castVote, createVote } from "@/lib/votes";

export async function createVoteAction(first: string, second: string): Promise<{ id: string | null }> {
  if (typeof first !== "string" || typeof second !== "string") return { id: null };
  return { id: await createVote(first, second) };
}

export async function castVoteAction(id: string, choice: number): Promise<{ counts: [number, number] | null }> {
  if (typeof id !== "string" || (choice !== 0 && choice !== 1)) return { counts: null };
  return { counts: await castVote(id, choice) };
}

// Les looks gardés dans le navigateur (sans compte), pour choisir entre eux.
export async function lookThumbsAction(ids: string[]): Promise<LookThumb[]> {
  if (!Array.isArray(ids)) return [];
  const wanted = ids.slice(0, 30);
  const looks = await getLooks();
  return wanted.flatMap((id) => {
    const look = looks.find((other) => other.id === id);
    const thumb = look && toThumb(look, 400);
    return thumb ? [thumb] : [];
  });
}
