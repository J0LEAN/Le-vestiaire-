import "server-only";
import { getLikeStats } from "@/lib/activity";
import { getLooks } from "@/lib/looks";
import type { Look } from "@/lib/types";

// Les tenues tendance : les "j'aime" de la semaine comptent le plus, puis
// les "j'aime" de toujours, puis la popularité de départ (buzz) qui sert
// à classer les looks tant qu'il y a peu de votes.
export async function getTrendingLooks(limit = 10): Promise<(Look & { weekLikes: number })[]> {
  const [looks, stats] = await Promise.all([getLooks(), getLikeStats()]);
  return looks
    .map((look) => {
      const weekLikes = stats.week[look.id] ?? 0;
      const score = look.buzz + 8 * weekLikes + 2 * (stats.total[look.id] ?? 0);
      return { ...look, weekLikes, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// Sans base de données (ou en attendant qu'elle réponde) : la popularité de départ.
export async function getTrendingFallback(limit = 10): Promise<Look[]> {
  const looks = await getLooks();
  return [...looks].sort((a, b) => b.buzz - a.buzz).slice(0, limit);
}
