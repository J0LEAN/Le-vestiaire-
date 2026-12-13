// Prépare la base de données : tables des comptes (Better Auth),
// des "j'aime" et des tenues enregistrées. On peut le relancer sans risque.
// Utilisation : npm run db:setup  (avec DATABASE_URL dans .env.local)
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL manque : ajoute-la dans .env.local.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Mêmes réglages que src/lib/auth.ts pour les tables des comptes.
const { runMigrations } = await getMigrations(
  betterAuth({ database: pool, emailAndPassword: { enabled: true } }).options,
);
await runMigrations();

await pool.query(`
  create table if not exists look_like (
    user_id text not null references "user"(id) on delete cascade,
    look_id text not null,
    created_at timestamptz not null default now(),
    primary key (user_id, look_id)
  );
  create index if not exists look_like_look_id on look_like (look_id);

  create table if not exists saved_look (
    user_id text not null references "user"(id) on delete cascade,
    look_id text not null,
    created_at timestamptz not null default now(),
    primary key (user_id, look_id)
  );
`);

await pool.end();
console.log("Base de données prête.");
