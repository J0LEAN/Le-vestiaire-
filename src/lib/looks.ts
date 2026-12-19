import { events, styles } from "@/data/categories";
import { looks } from "@/data/looks";
import { matchesFilter, type LookFilter } from "@/lib/filters";
import type { Event, Look, Style } from "@/lib/types";

// Point d'accès unique aux données. Aujourd'hui les looks viennent de
// src/data ; plus tard ces fonctions liront la base de données sans que
// les pages aient à changer.

export async function getLooks(filter?: LookFilter): Promise<Look[]> {
  return looks
    .filter((look) => !filter || matchesFilter(look, filter))
    .sort(
      // Les looks en une seule photo d'abord, puis les plus récents.
      (a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)) || b.createdAt.localeCompare(a.createdAt),
    );
}

export async function getLookBySlug(slug: string): Promise<Look | undefined> {
  return looks.find((look) => look.slug === slug);
}

export async function getStyles(): Promise<Style[]> {
  return styles;
}

export async function getEvents(): Promise<Event[]> {
  return events;
}
