import type { Event, Style } from "@/lib/types";

// Styles et occasions du site. Le 21 décembre 2026, Emilie a demandé beaucoup plus de
// styles : Parisienne, Romantique, Glamour, Rock, Rétro et Y2K ont rejoint les 5 premiers.
export const styles: Style[] = [
  { slug: "chic", name: "Chic" },
  { slug: "casual", name: "Casual" },
  { slug: "boheme", name: "Bohème" },
  { slug: "streetwear", name: "Streetwear" },
  { slug: "minimaliste", name: "Minimaliste" },
  { slug: "parisienne", name: "Parisienne" },
  { slug: "romantique", name: "Romantique" },
  { slug: "glamour", name: "Glamour" },
  { slug: "rock", name: "Rock" },
  { slug: "retro", name: "Rétro" },
  { slug: "y2k", name: "Y2K" },
];

export const events: Event[] = [
  { slug: "quotidien", name: "Quotidien" },
  { slug: "mariage", name: "Mariage" },
  { slug: "soiree", name: "Soirée" },
  { slug: "travail", name: "Travail" },
  { slug: "week-end", name: "Week-end" },
  { slug: "vacances", name: "Vacances" },
];
