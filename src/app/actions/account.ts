"use server";

import { APIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { safeNext } from "@/lib/safe-next";

export type FormState = { error?: string; email?: string; name?: string };

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "E-mail ou mot de passe incorrect.",
  INVALID_EMAIL: "Cette adresse e-mail n'est pas valide.",
  PASSWORD_TOO_SHORT: "Le mot de passe doit faire au moins 8 caractères.",
  USER_ALREADY_EXISTS: "Un compte existe déjà avec cet e-mail.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Un compte existe déjà avec cet e-mail.",
  INVALID_PASSWORD: "Ton mot de passe actuel n'est pas le bon.",
  PASSWORD_TOO_LONG: "Ce mot de passe est trop long.",
};

function errorMessage(error: unknown): string {
  if (error instanceof APIError) {
    const code = String((error.body as { code?: string } | undefined)?.code ?? "");
    if (messages[code]) return messages[code];
    if (error.status === "TOO_MANY_REQUESTS") return "Trop d'essais. Réessaie dans une minute.";
  }
  console.error(error);
  return "Un problème est survenu. Réessaie dans un instant.";
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!isDatabaseConfigured) return { error: "La base de données n'est pas encore branchée.", email };
  if (!email || !password) return { error: "Remplis ton e-mail et ton mot de passe.", email };

  try {
    await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
  } catch (error) {
    return { error: errorMessage(error), email };
  }
  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!isDatabaseConfigured) return { error: "La base de données n'est pas encore branchée.", email, name };
  if (!name || !email || !password) return { error: "Remplis tous les champs.", email, name };

  try {
    await auth.api.signUpEmail({ body: { name, email, password }, headers: await headers() });
  } catch (error) {
    return { error: errorMessage(error), email, name };
  }
  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  revalidatePath("/", "layout");
  redirect("/");
}

export type AccountFormState = { error?: string; ok?: string };

// Page « Mon compte » : changer son prénom ou pseudo.
export async function updateName(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Écris un prénom ou un pseudo." };
  if (name.length > 60) return { error: "60 caractères maximum." };
  try {
    await auth.api.updateUser({ body: { name }, headers: await headers() });
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/", "layout");
  return { ok: "C'est enregistré." };
}

// Page « Mon compte » : changer son mot de passe.
export async function changePassword(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  if (!currentPassword || !newPassword) return { error: "Remplis les deux mots de passe." };
  if (newPassword.length < 8) return { error: messages.PASSWORD_TOO_SHORT };
  try {
    await auth.api.changePassword({
      body: { currentPassword, newPassword, revokeOtherSessions: false },
      headers: await headers(),
    });
  } catch (error) {
    return { error: errorMessage(error) };
  }
  return { ok: "Mot de passe changé." };
}
