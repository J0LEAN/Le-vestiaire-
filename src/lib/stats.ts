import "server-only";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { shops } from "@/lib/shops";
import { sections, statNames, visitKinds, type StatName } from "@/lib/stats-names";

// Statistiques anonymes : seulement des totaux par jour. Pas de cookie, pas
// d'adresse IP, pas d'identifiant : on ne peut pas savoir qui a fait quoi.

const shopHosts = new Set(
  Object.values(shops).map((shop) => new URL(shop.search("")).hostname.replace(/^www\./, "")),
);

// Le détail vient du navigateur : tout ce qui n'est pas prévu devient « autre ».
function cleanDetail(name: StatName, detail: unknown): string {
  const value = typeof detail === "string" ? detail : "";
  if (name === "visite") return visitKinds.includes(value) ? value : "autre";
  if (name === "page") return sections.includes(value) ? value : "autre";
  if (name === "boutique") return shopHosts.has(value) ? value : "autre";
  return "";
}

export async function countStat(name: unknown, detail: unknown) {
  if (!isDatabaseConfigured || !statNames.includes(name as StatName)) return;
  await pool.query(
    `insert into site_stat (day, name, detail, n)
     values ((now() at time zone 'Europe/Paris')::date, $1, $2, 1)
     on conflict (day, name, detail) do update set n = site_stat.n + 1`,
    [name, cleanDetail(name as StatName, detail)],
  );
}

// Totaux des derniers jours : { visite: { nouvelle: 12, … }, … }.
export async function getStats(days: number): Promise<Partial<Record<StatName, Record<string, number>>>> {
  const { rows } = await pool.query<{ name: StatName; detail: string; n: string }>(
    `select name, detail, sum(n) as n from site_stat
      where day > (now() at time zone 'Europe/Paris')::date - $1::int
      group by name, detail order by sum(n) desc`,
    [days],
  );
  const stats: Partial<Record<StatName, Record<string, number>>> = {};
  for (const row of rows) (stats[row.name] ??= {})[row.detail] = Number(row.n);
  return stats;
}

// Qui peut voir la page /statistiques : les e-mails de STATS_EMAILS, séparés par des virgules.
export function canSeeStats(email: string): boolean {
  const allowed = (process.env.STATS_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(email.toLowerCase());
}
