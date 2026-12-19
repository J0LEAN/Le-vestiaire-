import type { Event, Style } from "@/lib/types";

// HYPOTHÈSE : premières listes de styles et d'événements, à ajuster par Emilie.
export const styles: Style[] = [
  { slug: "chic", name: "Chic" },
  { slug: "casual", name: "Casual" },
  { slug: "boheme", name: "Bohème" },
  { slug: "streetwear", name: "Streetwear" },
  { slug: "minimaliste", name: "Minimaliste" },
];

export const events: Event[] = [
  { slug: "quotidien", name: "Quotidien" },
  { slug: "mariage", name: "Mariage" },
  { slug: "soiree", name: "Soirée" },
  { slug: "travail", name: "Travail" },
  { slug: "week-end", name: "Week-end" },
  { slug: "vacances", name: "Vacances" },
];
