"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { CreationError, createCreation, deleteCreation } from "@/lib/creations";

export async function createLookAction(input: unknown): Promise<{ id: string } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Connecte-toi pour publier un look." };
  try {
    const id = await createCreation(user.id, input);
    return { id };
  } catch (error) {
    return { error: error instanceof CreationError ? error.message : "Le look n'a pas pu être enregistré." };
  }
}

export async function deleteLookAction(id: string) {
  const user = await getCurrentUser();
  if (!user) return;
  await deleteCreation(user.id, id);
  revalidatePath("/mes-tenues");
}
