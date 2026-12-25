"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { saveStyle } from "@/lib/user-style";

export async function saveStyleAction(query: string) {
  const user = await getCurrentUser();
  if (!user) return { needsSignIn: true as const };
  const saved = await saveStyle(user.id, query);
  if (!saved) return { error: "Réponses incomplètes." };
  revalidatePath("/compte");
  revalidatePath("/");
  return { ok: true as const };
}
