import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { cache } from "react";
import { headers } from "next/headers";
import { isDatabaseConfigured, pool } from "@/lib/db";

// Comptes : inscription et connexion par e-mail + mot de passe (Better Auth).
// Les mots de passe sont chiffrés, les sessions sont gardées dans la base.
export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  plugins: [nextCookies()],
});

export type CurrentUser = { id: string; name: string };

// La personne connectée, ou null. Lue une seule fois par page.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isDatabaseConfigured) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return { id: session.user.id, name: session.user.name };
});
