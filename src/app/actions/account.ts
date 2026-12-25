"use server";

import { APIError } from "better-auth/api";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { isEmailConfigured } from "@/lib/email";
import { ProfileError, saveProfileText, setProfilePhoto } from "@/lib/profiles";
import { socialNetworks } from "@/lib/social";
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
  INVALID_TOKEN: "Ce lien ne marche plus (il a déjà servi ou il a plus d'une heure). Demande un nouveau lien.",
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

// Page « Mon compte » : prénom ou pseudo, bio et liens vers ses réseaux.
export async function updateProfile(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Connecte-toi d'abord." };
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Écris un prénom ou un pseudo." };
  if (name.length > 60) return { error: "Ton prénom ou pseudo fait plus de 60 caractères." };
  const links = Object.fromEntries(socialNetworks.map((n) => [n.key, String(formData.get(`link-${n.key}`) ?? "")]));
  try {
    await saveProfileText(user.id, String(formData.get("bio") ?? ""), links);
    if (name !== user.name) await auth.api.updateUser({ body: { name }, headers: await headers() });
  } catch (error) {
    if (error instanceof ProfileError) return { error: error.message };
    return { error: errorMessage(error) };
  }
  revalidatePath("/", "layout");
  return { ok: "Ton profil est à jour." };
}

// Page « Mon compte » : photo de profil ou de couverture (null = l'enlever).
export async function updateProfilePhoto(kind: "avatar" | "cover", photoId: string | null): Promise<{ error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Connecte-toi d'abord." };
  if (kind !== "avatar" && kind !== "cover") return { error: "Photo inconnue." };
  try {
    await setProfilePhoto(user.id, kind, typeof photoId === "string" ? photoId : null);
  } catch (error) {
    if (error instanceof ProfileError) return { error: error.message };
    console.error(error);
    return { error: "La photo n'a pas pu être enregistrée." };
  }
  revalidatePath("/", "layout");
  return {};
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

// Page « Mon compte » : effacer son compte et tout ce qu'il contient.
export async function deleteAccount(_prev: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const password = String(formData.get("password") ?? "");
  if (!password) return { error: "Écris ton mot de passe pour confirmer." };
  try {
    await auth.api.deleteUser({ body: { password }, headers: await headers() });
  } catch (error) {
    if (error instanceof APIError && (error.body as { code?: string } | undefined)?.code === "INVALID_PASSWORD")
      return { error: "Ce mot de passe n'est pas le bon." };
    return { error: errorMessage(error) };
  }
  revalidatePath("/", "layout");
  redirect("/connexion?compte=supprime");
}

export type ResetFormState = { error?: string; sent?: boolean; email?: string };

// « Mot de passe oublié » : envoie un lien par e-mail. On répond la même chose
// que le compte existe ou non, pour ne pas révéler qui est inscrit.
export async function requestPasswordReset(_prev: ResetFormState, formData: FormData): Promise<ResetFormState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!isDatabaseConfigured) return { error: "La base de données n'est pas encore branchée.", email };
  if (!isEmailConfigured && process.env.NODE_ENV === "production") {
    return { error: "L'envoi d'e-mails n'est pas encore branché sur le site. Réessaie plus tard.", email };
  }
  if (!email) return { error: "Écris ton adresse e-mail.", email };
  try {
    await auth.api.requestPasswordReset({ body: { email }, headers: await headers() });
  } catch (error) {
    return { error: errorMessage(error), email };
  }
  return { sent: true, email };
}

// Lien reçu par e-mail : choisir un nouveau mot de passe.
export async function resetPassword(_prev: ResetFormState, formData: FormData): Promise<ResetFormState> {
  const token = String(formData.get("token") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (!token) return { error: messages.INVALID_TOKEN };
  if (newPassword.length < 8) return { error: messages.PASSWORD_TOO_SHORT };
  if (newPassword !== confirm) return { error: "Les deux mots de passe ne sont pas pareils." };
  try {
    await auth.api.resetPassword({ body: { token, newPassword }, headers: await headers() });
  } catch (error) {
    return { error: errorMessage(error) };
  }
  revalidatePath("/", "layout");
  redirect("/connexion?mot-de-passe=change");
}
