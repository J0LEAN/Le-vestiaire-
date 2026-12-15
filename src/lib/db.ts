import "server-only";
import { Pool } from "pg";

// Connexion à la base de données Postgres (adresse dans DATABASE_URL).
// En développement, on garde une seule connexion entre deux rechargements.
const globalForDb = globalThis as unknown as { pool?: Pool };

// Vercel + Neon remplit DATABASE_URL (et POSTGRES_URL selon les réglages).
export const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const isDatabaseConfigured = Boolean(databaseUrl);

export const pool = globalForDb.pool ?? new Pool({ connectionString: databaseUrl, max: 5 });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;
