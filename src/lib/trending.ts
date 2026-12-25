import "server-only";
import { getLikeStats } from "@/lib/activity";
import { getLooks } from "@/lib/looks";
import type { Look } from "@/lib/types";

// Il faut au moins ce nombre de looks aimés dans la semaine pour parler de classement.
const MIN_RANKED = 3;

export type Trending = {
  ranked: boolean; // vrai classement par « j'aime », ou simple sélection ?
  looks: (Look & { weekLikes?: number })[];
};

// Les tenues tendance : uniquement les looks aimés cette semaine, du plus aimé au
// moins aimé. Tant qu'il y en a trop peu, on montre notre sélection (buzz) et les
// pages le disent : jamais de classement inventé.
export async function getTrending(limit = 10): Promise<Trending> {
  const [looks, stats] = await Promise.all([getLooks(), getLikeStats()]);
  const liked = looks
    .map((look) => ({ ...look, weekLikes: stats.week[look.id] ?? 0 }))
    .filter((look) => look.weekLikes > 0)
    .sort((a, b) => b.weekLikes - a.weekLikes || (stats.total[b.id] ?? 0) - (stats.total[a.id] ?? 0));
  if (liked.length >= MIN_RANKED) return { ranked: true, looks: liked.slice(0, limit) };
  return { ranked: false, looks: await getSelection(limit) };
}

// Notre sélection : les looks mis en avant par Petit cintre.
export async function getSelection(limit = 10): Promise<Look[]> {
  const looks = await getLooks();
  return [...looks].sort((a, b) => b.buzz - a.buzz).slice(0, limit);
}
