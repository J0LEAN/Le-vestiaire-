import "server-only";
import { Pool } from "pg";

// Connexion à la base de données Postgres (adresse dans DATABASE_URL).
// En développement, on garde une seule connexion entre deux rechargements.
const globalForDb = globalThis as unknown as { pool?: Pool };

// Vercel + Neon remplit DATABASE_URL (et POSTGRES_URL selon les réglages).
export const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const isDatabaseConfigured = Boolean(databaseUrl);

// Délais maximum : si la base ne répond pas, la page affiche une erreur ou
// le catalogue sans vérification au lieu de rester bloquée en chargement.
// Les connexions inutilisées sont fermées vite, avant que Vercel ne mette le
// serveur en pause (une connexion « endormie » peut ne plus jamais répondre).
export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: databaseUrl,
    max: 5,
    connectionTimeoutMillis: 8_000,
    idleTimeoutMillis: 5_000,
    query_timeout: 15_000,
    keepAlive: true,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;
