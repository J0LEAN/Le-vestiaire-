// Ce que le site compte, et rien d'autre (voir src/lib/stats.ts).
export const statNames = [
  "visite", // début de visite ; détail : nouvelle, revenue-7j, revenue-plus-tard
  "page", // page vue ; détail : la rubrique (looks, budget…)
  "enregistrement", // visite avec au moins une tenue enregistrée
  "clic-boutique", // visite avec au moins un clic vers une boutique
  "boutique", // clic vers une boutique ; détail : l'adresse de la boutique
] as const;
export type StatName = (typeof statNames)[number];

export const visitKinds = ["nouvelle", "revenue-7j", "revenue-plus-tard"];
export const sections = [
  "accueil", "looks", "look", "budget", "assortir", "tendances", "trouve-ton-style", "silhouette",
  "communaute", "creer", "garde-robe", "tenue-du-jour", "vote", "mes-tenues", "compte", "connexion", "inscription",
];

// "/looks/top-noir" → "look". Aucune adresse précise n'est gardée.
export function sectionOf(pathname: string): string {
  const [first, second] = pathname.split("/").filter(Boolean);
  if (!first) return "accueil";
  if (first === "looks" && second) return "look";
  return sections.includes(first) ? first : "autre";
}
