// Comptes de l'équipe du Vestiaire : un par style.
// Ce sont des comptes du SITE, pas des membres : ils portent toujours le badge
// « Équipe » et leur page dit clairement que l'équipe les tient. Leurs looks sont
// une sélection des looks du catalogue (photos des boutiques), choisis par style.
// On n'invente ni personne, ni « j'aime », ni abonnés.

export type TeamProfile = {
  slug: string; // adresse : /equipe/<slug>
  name: string; // nom affiché
  handle: string; // pseudo court
  style: string; // style dont le compte choisit les looks
  bio: string;
  // Couleur du rond de l'avatar (le cintre du logo dessus).
  color: string;
  // Liens vers d'autres réseaux (aucun pour l'instant), même forme que les
  // profils des membres : { instagram: "https://…", tiktok: "https://…" }.
  links?: Partial<Record<"instagram" | "tiktok" | "pinterest" | "youtube" | "site", string>>;
};

export const teamProfiles: TeamProfile[] = [
  {
    slug: "chic",
    name: "Le vestiaire Chic",
    handle: "vestiaire.chic",
    style: "chic",
    bio: "Les tenues habillées qu'on a repérées : belles matières, coupes nettes, pour un mariage, un dîner ou un rendez-vous important.",
    color: "#a8446a",
  },
  {
    slug: "casual",
    name: "Le vestiaire Casual",
    handle: "vestiaire.casual",
    style: "casual",
    bio: "Le confort qui a quand même de l'allure. Nos looks préférés pour le bureau, le week-end et tous les jours.",
    color: "#c07a52",
  },
  {
    slug: "boheme",
    name: "Le vestiaire Bohème",
    handle: "vestiaire.boheme",
    style: "boheme",
    bio: "Robes fluides, imprimés, matières naturelles : on choisit les looks bohèmes qui se portent vraiment.",
    color: "#8a7a3c",
  },
  {
    slug: "streetwear",
    name: "Le vestiaire Streetwear",
    handle: "vestiaire.street",
    style: "streetwear",
    bio: "Sweats, baggys, baskets et pièces fortes. La sélection streetwear de l'équipe, mise à jour avec les nouveautés.",
    color: "#5b4a8a",
  },
  {
    slug: "minimaliste",
    name: "Le vestiaire Minimaliste",
    handle: "vestiaire.minimal",
    style: "minimaliste",
    bio: "Peu de pièces, bien choisies. Des couleurs calmes et des basiques qui vont avec tout.",
    color: "#2b1a24",
  },
];

export const TEAM_PICKS = 9; // nombre de looks montrés sur chaque compte
