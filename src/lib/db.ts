import "server-only";
import { Pool } from "pg";

// Connexion à la base de données Postgres (adresse dans DATABASE_URL).
// En développement, on garde une seule connexion entre deux rechargements.
const globalForDb = globalThis as unknown as { pool?: Pool };

export const isDatabaseConfigured = Boolean(process.env.DATABASE_URL);

export const pool =
  globalForDb.pool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });

if (process.env.NODE_ENV !== "production") globalForDb.pool = pool;
