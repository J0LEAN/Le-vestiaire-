// Comptes de l'équipe de Petit cintre : un par style.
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
    name: "Petit cintre Chic",
    handle: "petitcintre.chic",
    style: "chic",
    bio: "Les tenues habillées qu'on a repérées : belles matières, coupes nettes, pour un mariage, un dîner ou un rendez-vous important.",
    color: "#a8446a",
  },
  {
    slug: "casual",
    name: "Petit cintre Casual",
    handle: "petitcintre.casual",
    style: "casual",
    bio: "Le confort qui a quand même de l'allure. Nos looks préférés pour le bureau, le week-end et tous les jours.",
    color: "#c07a52",
  },
  {
    slug: "boheme",
    name: "Petit cintre Bohème",
    handle: "petitcintre.boheme",
    style: "boheme",
    bio: "Robes fluides, imprimés, matières naturelles : on choisit les looks bohèmes qui se portent vraiment.",
    color: "#8a7a3c",
  },
  {
    slug: "streetwear",
    name: "Petit cintre Streetwear",
    handle: "petitcintre.street",
    style: "streetwear",
    bio: "Sweats, baggys, baskets et pièces fortes. La sélection streetwear de l'équipe, mise à jour avec les nouveautés.",
    color: "#5b4a8a",
  },
  {
    slug: "minimaliste",
    name: "Petit cintre Minimaliste",
    handle: "petitcintre.minimal",
    style: "minimaliste",
    bio: "Peu de pièces, bien choisies. Des couleurs calmes et des basiques qui vont avec tout.",
    color: "#2b1a24",
  },  {
    slug: "parisienne",
    name: "Petit cintre Parisienne",
    handle: "petitcintre.paris",
    style: "parisienne",
    bio: "Marinières, jeans droits, trenchs et ballerines : les tenues simples et soignées qu'on croise dans les rues de Paris.",
    color: "#3b4f7a",
  },
  {
    slug: "romantique",
    name: "Petit cintre Romantique",
    handle: "petitcintre.romantique",
    style: "romantique",
    bio: "Volants, dentelle, petites fleurs et couleurs tendres. Les looks doux qu'on a aimés, à porter tous les jours.",
    color: "#c46b86",
  },
  {
    slug: "glamour",
    name: "Petit cintre Glamour",
    handle: "petitcintre.glamour",
    style: "glamour",
    bio: "Paillettes, satin et robes du soir : notre sélection pour briller en soirée, aux fêtes et aux mariages.",
    color: "#9a6a2e",
  },
  {
    slug: "rock",
    name: "Petit cintre Rock",
    handle: "petitcintre.rock",
    style: "rock",
    bio: "Noir, cuir, dentelle sombre et grosses bottes. La sélection rock de l'équipe, avec de l'attitude.",
    color: "#3a3236",
  },
  {
    slug: "retro",
    name: "Petit cintre Rétro",
    handle: "petitcintre.retro",
    style: "retro",
    bio: "Jupes corolles, robes cintrées, pois et cerises : des tenues inspirées des années 50 à 70.",
    color: "#b5473a",
  },
  {
    slug: "y2k",
    name: "Petit cintre Y2K",
    handle: "petitcintre.y2k",
    style: "y2k",
    bio: "Dos-nu, mini-jupes, taille basse et couleurs pop : le meilleur des années 2000, version d'aujourd'hui.",
    color: "#8a5cc4",
  },
];

export const TEAM_PICKS = 9; // nombre de looks montrés sur chaque compte
