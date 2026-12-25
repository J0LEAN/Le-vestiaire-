import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { createHash } from "node:crypto";
import { cache } from "react";
import { headers } from "next/headers";
import { databaseUrl, isDatabaseConfigured, pool } from "@/lib/db";
import { resetPasswordEmail, sendEmail, siteUrl } from "@/lib/email";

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
    ? // « le-vestiaire » est l'ancien nom du site : le garder, sinon tout le monde serait déconnecté.
      createHash("sha256").update(`le-vestiaire:${databaseUrl}`).digest("base64url")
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
    // « Mot de passe oublié » : un e-mail avec un lien vers /nouveau-mot-de-passe,
    // valable 1 heure. Après le changement, toutes les connexions sont fermées.
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      const link = `${siteUrl()}/nouveau-mot-de-passe?token=${encodeURIComponent(token)}`;
      try {
        await sendEmail({ to: user.email, ...resetPasswordEmail(user.name, link) });
      } catch (error) {
        // On ne dit pas au visiteur si l'envoi a raté (ni si le compte existe).
        console.error(error);
      }
    },
  },
  user: {
    deleteUser: {
      enabled: true,
      // La base efface d'elle-même tout ce qui est rattaché au compte (« on delete cascade »),
      // sauf les « j'aime » des autres sur ses looks, qui ne pointeraient plus vers rien.
      beforeDelete: async (user) => {
        for (const table of ["look_like", "saved_look"]) {
          await pool.query(`delete from ${table} where look_id in (select id from user_look where user_id = $1)`, [user.id]);
        }
      },
    },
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
