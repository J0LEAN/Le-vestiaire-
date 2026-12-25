import "server-only";
import { randomBytes } from "node:crypto";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { getLooks } from "@/lib/looks";
import type { Look } from "@/lib/types";

// « L'avis des copines » : deux looks, un lien à envoyer, et chacune vote sans
// compte. On ne garde que deux totaux, rien sur les personnes qui votent.

export const VOTE_DAYS = 30; // un vote est effacé après ce délai
const ID = /^[A-Za-z0-9_-]{12}$/;

export type Vote = { id: string; looks: [Look, Look]; counts: [number, number] };

export async function createVote(first: string, second: string): Promise<string | null> {
  if (!isDatabaseConfigured || first === second) return null;
  const known = new Set((await getLooks()).map((look) => look.id));
  if (!known.has(first) || !known.has(second)) return null;
  const id = randomBytes(9).toString("base64url");
  await pool.query("delete from look_vote where created_at < now() - make_interval(days => $1)", [VOTE_DAYS]);
  await pool.query("insert into look_vote (id, look_a, look_b) values ($1, $2, $3)", [id, first, second]);
  return id;
}

export async function getVote(id: string): Promise<Vote | null> {
  if (!isDatabaseConfigured || !ID.test(id)) return null;
  const { rows } = await pool.query<{ look_a: string; look_b: string; votes_a: number; votes_b: number }>(
    `select look_a, look_b, votes_a, votes_b from look_vote
      where id = $1 and created_at > now() - make_interval(days => $2)`,
    [id, VOTE_DAYS],
  );
  if (!rows[0]) return null;
  const looks = await getLooks(undefined, { withWithdrawn: true });
  const first = looks.find((look) => look.id === rows[0].look_a);
  const second = looks.find((look) => look.id === rows[0].look_b);
  return first && second ? { id, looks: [first, second], counts: [rows[0].votes_a, rows[0].votes_b] } : null;
}

// Ajoute une voix (choice : 0 ou 1). Renvoie les nouveaux totaux.
export async function castVote(id: string, choice: 0 | 1): Promise<[number, number] | null> {
  if (!isDatabaseConfigured || !ID.test(id)) return null;
  const { rows } = await pool.query<{ votes_a: number; votes_b: number }>(
    `update look_vote set votes_a = votes_a + $2, votes_b = votes_b + $3
      where id = $1 and created_at > now() - make_interval(days => $4)
      returning votes_a, votes_b`,
    [id, choice === 0 ? 1 : 0, choice === 1 ? 1 : 0, VOTE_DAYS],
  );
  return rows[0] ? [rows[0].votes_a, rows[0].votes_b] : null;
}
