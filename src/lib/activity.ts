import "server-only";
import { cacheLife } from "next/cache";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, pool } from "@/lib/db";

// "J'aime" et tenues enregistrées, liés au compte.

export type LookActivity = {
  userId: string | null; // null = personne de connecté
  likeCounts: Map<string, number>;
  liked: Set<string>;
  saved: Set<string>;
};

// Tout ce qu'il faut pour afficher les cœurs et boutons d'une page,
// en une seule lecture de la base par page.
export const getLookActivity = cache(async (): Promise<LookActivity | null> => {
  if (!isDatabaseConfigured) return null;
  const user = await getCurrentUser();

  const [counts, liked, saved] = await Promise.all([
    pool.query<{ look_id: string; n: string }>(
      "select look_id, count(*) as n from look_like group by look_id",
    ),
    user
      ? pool.query<{ look_id: string }>("select look_id from look_like where user_id = $1", [user.id])
      : null,
    user
      ? pool.query<{ look_id: string }>("select look_id from saved_look where user_id = $1", [user.id])
      : null,
  ]);

  return {
    userId: user?.id ?? null,
    likeCounts: new Map(counts.rows.map((r) => [r.look_id, Number(r.n)])),
    liked: new Set(liked?.rows.map((r) => r.look_id)),
    saved: new Set(saved?.rows.map((r) => r.look_id)),
  };
});

// Ajoute ou retire un "j'aime". Renvoie le nouvel état.
export async function toggleLike(userId: string, lookId: string) {
  const removed = await pool.query(
    "delete from look_like where user_id = $1 and look_id = $2",
    [userId, lookId],
  );
  if (removed.rowCount === 0) {
    await pool.query(
      "insert into look_like (user_id, look_id) values ($1, $2) on conflict do nothing",
      [userId, lookId],
    );
  }
  const { rows } = await pool.query<{ n: string }>(
    "select count(*) as n from look_like where look_id = $1",
    [lookId],
  );
  return { liked: removed.rowCount === 0, count: Number(rows[0].n) };
}

// Enregistre ou retire une tenue. Renvoie le nouvel état.
export async function toggleSave(userId: string, lookId: string) {
  const removed = await pool.query(
    "delete from saved_look where user_id = $1 and look_id = $2",
    [userId, lookId],
  );
  if (removed.rowCount === 0) {
    await pool.query(
      "insert into saved_look (user_id, look_id) values ($1, $2) on conflict do nothing",
      [userId, lookId],
    );
  }
  return { saved: removed.rowCount === 0 };
}

// Ajoute d'un coup des "j'aime" et des tenues (gardés avant d'avoir un compte).
// Les listes vont du plus récent au plus ancien : l'ordre est conservé.
export async function addPicks(userId: string, picks: { liked: string[]; saved: string[] }) {
  for (const [table, ids] of [["look_like", picks.liked], ["saved_look", picks.saved]] as const) {
    if (ids.length === 0) continue;
    await pool.query(
      `insert into ${table} (user_id, look_id, created_at)
       select $1, id, now() - n * interval '1 millisecond'
         from unnest($2::text[]) with ordinality as t(id, n)
       on conflict do nothing`,
      [userId, ids],
    );
  }
}

// Les tenues enregistrées d'une personne, la plus récente d'abord.
export async function getSavedLookIds(userId: string): Promise<string[]> {
  const { rows } = await pool.query<{ look_id: string }>(
    "select look_id from saved_look where user_id = $1 order by created_at desc",
    [userId],
  );
  return rows.map((r) => r.look_id);
}

// Nombre de "j'aime" par look : sur les 7 derniers jours et au total.
// Pas lié à la personne connectée, donc gardé en cache quelques minutes.
export async function getLikeStats(): Promise<{ week: Record<string, number>; total: Record<string, number> }> {
  "use cache";
  cacheLife("minutes");
  if (!isDatabaseConfigured) return { week: {}, total: {} };
  const { rows } = await pool.query<{ look_id: string; week: string; total: string }>(
    `select look_id,
            count(*) filter (where created_at > now() - interval '7 days') as week,
            count(*) as total
       from look_like group by look_id`,
  );
  return {
    week: Object.fromEntries(rows.map((r) => [r.look_id, Number(r.week)])),
    total: Object.fromEntries(rows.map((r) => [r.look_id, Number(r.total)])),
  };
}

// Les looks qu'une personne aime, le plus récent d'abord.
export async function getLikedLookIds(userId: string): Promise<string[]> {
  const { rows } = await pool.query<{ look_id: string }>(
    "select look_id from look_like where user_id = $1 order by created_at desc",
    [userId],
  );
  return rows.map((r) => r.look_id);
}
