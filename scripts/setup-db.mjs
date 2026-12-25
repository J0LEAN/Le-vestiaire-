// Prépare la base de données (crée les tables qui manquent).
// - npm run db:setup : à la main, avec DATABASE_URL dans .env.local ;
// - avant chaque `npm run build` (donc à chaque déploiement Vercel), avec
//   --if-configured : ne fait rien s'il n'y a pas de base, et n'arrête pas le build.
import pg from "pg";
import { setupDatabase } from "../src/lib/schema.mjs";

const optional = process.argv.includes("--if-configured");

const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!databaseUrl) {
  if (optional) process.exit(0);
  console.error("DATABASE_URL manque : ajoute-la dans .env.local.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 15_000, query_timeout: 60_000 });
try {
  await setupDatabase(pool);
  console.log("Base de données prête.");
} catch (error) {
  console.error("Préparation de la base de données impossible :", error);
  if (!optional) process.exitCode = 1;
} finally {
  await pool.end();
}
