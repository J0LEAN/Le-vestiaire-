"use server";

import { toggleLike, toggleSave } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { isCreationId } from "@/lib/creation-types";
import { creationExists } from "@/lib/creations";
import { getLooks } from "@/lib/looks";

async function checkLook(lookId: string) {
  if (isCreationId(lookId)) return creationExists(lookId);
  const looks = await getLooks(undefined, { withWithdrawn: true });
  return looks.some((look) => look.id === lookId);
}

export async function toggleLikeAction(lookId: string) {
  const user = await getCurrentUser();
  if (!user) return { needsSignIn: true as const };
  if (!(await checkLook(lookId))) throw new Error("Look introuvable");
  const result = await toggleLike(user.id, lookId);
  return result;
}

export async function toggleSaveAction(lookId: string) {
  const user = await getCurrentUser();
  if (!user) return { needsSignIn: true as const };
  if (!(await checkLook(lookId))) throw new Error("Look introuvable");
  const result = await toggleSave(user.id, lookId);
  return result;
}
