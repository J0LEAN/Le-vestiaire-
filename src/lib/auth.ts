import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { createHash } from "node:crypto";
import { cache } from "react";
import { headers } from "next/headers";
import { databaseUrl, isDatabaseConfigured, pool } from "@/lib/db";

// Comptes : inscription et connexion par e-mail + mot de passe (Better Auth).
// Les mots de passe sont chiffrés, les sessions sont gardées dans la base.
//
// Pour que la base suffise à tout faire marcher sur Vercel :
// - sans BETTER_AUTH_SECRET, la clé secrète est tirée de l'adresse de la base
//   (elle-même secrète) : elle reste la même d'un déploiement à l'autre ;
// - les adresses du site données par Vercel (production, branche, déploiement)
//   sont acceptées pour se connecter.
const secret =
  process.env.BETTER_AUTH_SECRET ||
  (databaseUrl
    ? createHash("sha256").update(`le-vestiaire:${databaseUrl}`).digest("base64url")
    : undefined);

const vercelOrigins = [
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_URL,
]
  .filter(Boolean)
  .map((host) => `https://${host}`);

export const auth = betterAuth({
  database: pool,
  secret,
  trustedOrigins: vercelOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  plugins: [nextCookies()],
});

export type CurrentUser = { id: string; name: string; email: string; createdAt: Date };

// La personne connectée, ou null. Lue une seule fois par page.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isDatabaseConfigured) return null;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    createdAt: new Date(session.user.createdAt),
  };
});
