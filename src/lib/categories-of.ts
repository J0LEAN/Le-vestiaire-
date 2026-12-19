import type { ArticleCategory, Shape } from "@/lib/types";

// Catégorie de chaque forme de vêtement (haut, bas, robe, veste…).
export const categoryOf: Record<Shape, ArticleCategory> = {
  tshirt: "haut", chemise: "haut", pull: "haut", sweat: "haut", debardeur: "haut",
  blazer: "veste", manteau: "veste", blouson: "veste",
  robe: "robe", "robe-longue": "robe", combinaison: "robe",
  jupe: "bas", pantalon: "bas", short: "bas",
  baskets: "chaussures", bottines: "chaussures", escarpins: "chaussures", sandales: "chaussures", mocassins: "chaussures",
  sac: "sac", tote: "sac", pochette: "sac",
  echarpe: "accessoire", chapeau: "accessoire", casquette: "accessoire", lunettes: "accessoire", collier: "accessoire", ceinture: "accessoire",
};
