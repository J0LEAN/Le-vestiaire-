import { teamProfiles, TEAM_PICKS, type TeamProfile } from "@/data/equipe";
import { getLooks } from "@/lib/looks";
import type { Look } from "@/lib/types";

export type { TeamProfile };

// La sélection d'un compte de l'équipe : les looks en une photo de son style,
// les plus populaires d'abord. Calculée à chaque fois : si un look est retiré du
// catalogue (pièce plus vendue), il disparaît aussi de la sélection.
export async function getTeamPicks(profile: TeamProfile, limit = TEAM_PICKS): Promise<Look[]> {
  const looks = await getLooks({ style: profile.style });
  return looks
    .filter((look) => look.photo)
    .sort((a, b) => b.buzz - a.buzz || b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export function getTeamProfile(slug: string): TeamProfile | undefined {
  return teamProfiles.find((p) => p.slug === slug);
}

export async function getTeamProfiles(): Promise<{ profile: TeamProfile; picks: Look[] }[]> {
  return Promise.all(teamProfiles.map(async (profile) => ({ profile, picks: await getTeamPicks(profile) })));
}
