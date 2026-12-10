import type { Article, ArticleCategory, Look, Pattern, Shape, ShopId } from "@/lib/types";

// Looks d'exemple, inventés pour montrer le site. Les articles sont des pièces
// typiques de chaque boutique ; le lien ouvre une recherche de l'article dans
// la boutique (prix indicatifs). Les vrais articles remplaceront cette liste.

type Piece = [
  name: string,
  shape: Shape,
  shop: ShopId,
  price: number,
  color: string,
  pattern?: Pattern,
  accent?: string,
];

const categoryOf: Record<Shape, ArticleCategory> = {
  tshirt: "haut", chemise: "haut", pull: "haut", sweat: "haut", debardeur: "haut",
  blazer: "veste", manteau: "veste", blouson: "veste",
  robe: "robe", "robe-longue": "robe", combinaison: "robe",
  jupe: "bas", pantalon: "bas", short: "bas",
  baskets: "chaussures", bottines: "chaussures", escarpins: "chaussures", sandales: "chaussures", mocassins: "chaussures",
  sac: "sac", tote: "sac", pochette: "sac",
  echarpe: "accessoire", chapeau: "accessoire", casquette: "accessoire", lunettes: "accessoire", collier: "accessoire", ceinture: "accessoire",
};

function look(
  id: number,
  slug: string,
  title: string,
  description: string,
  styles: string[],
  events: string[],
  buzz: number,
  createdAt: string,
  pieces: Piece[],
): Look {
  const articles: Article[] = pieces.map(([name, shape, shop, price, color, pattern, accent], i) => ({
    id: `${id}-${i + 1}`,
    name,
    category: categoryOf[shape],
    shape,
    shop,
    price,
    color,
    pattern,
    accent,
  }));
  return {
    id: String(id),
    slug,
    title,
    description,
    styles,
    events,
    articles,
    buzz,
    likes: Math.round(buzz * 1.7),
    createdAt,
  };
}

export const looks: Look[] = [
  // ——— Chic ———
  look(1, "invitee-champetre", "Invitée champêtre", "Une robe fleurie légère pour un mariage à la campagne, avec juste ce qu'il faut de doré.", ["chic", "boheme"], ["mariage"], 82, "2026-12-01", [
    ["Robe midi fleurie à bretelles", "robe", "asos", 52, "#f2c4b8", "fleurs", "#c94f3d"],
    ["Sandales à talons fins dorées", "sandales", "zara", 46, "#d6a85c"],
    ["Pochette en raphia", "pochette", "amazon", 24, "#e6d3a3", "cotele", "#c9a96b"],
    ["Chapeau de paille", "chapeau", "kiabi", 15, "#e9d39a", undefined, "#1c1a17"],
  ]),
  look(2, "lundi-au-bureau", "Lundi au bureau", "Blazer camel et pantalon noir : sobre, confortable, et prête à attaquer la semaine.", ["chic", "minimaliste"], ["travail"], 74, "2026-12-03", [
    ["Blazer droit camel", "blazer", "zara", 69, "#c19a6b"],
    ["Chemise blanche en popeline", "chemise", "hm", 25, "#f4f1ea"],
    ["Pantalon droit noir", "pantalon", "kiabi", 22, "#2b2b2b"],
    ["Mocassins en cuir noir", "mocassins", "laredoute", 59, "#3a2a20", undefined, "#1c1a17"],
    ["Sac à main structuré", "sac", "asos", 38, "#6b3e2b"],
  ]),
  look(3, "soiree-velours", "Soirée velours", "Une robe en velours bordeaux, des escarpins et une pochette dorée pour briller sans en faire trop.", ["chic"], ["soiree"], 91, "2026-12-05", [
    ["Robe courte en velours bordeaux", "robe", "asos", 45, "#6e1f2c", "cotele"],
    ["Escarpins noirs vernis", "escarpins", "zara", 49, "#1c1a17", undefined, "#1c1a17"],
    ["Pochette dorée", "pochette", "amazon", 21, "#d4af37", undefined, "#b8912a"],
    ["Collier doré fin", "collier", "hm", 13, "#d4af37"],
  ]),
  look(4, "gala-en-noir-et-or", "Gala en noir et or", "La robe longue noire qui ne se démode jamais, réveillée par des bijoux dorés.", ["chic", "minimaliste"], ["soiree", "mariage"], 68, "2026-11-20", [
    ["Robe longue noire fendue", "robe-longue", "asos", 64, "#1c1a17"],
    ["Escarpins dorés", "escarpins", "laredoute", 55, "#d4af37", undefined, "#8c6d1f"],
    ["Pochette en satin noir", "pochette", "zara", 30, "#2b2b2b", undefined, "#d4af37"],
    ["Collier plastron doré", "collier", "amazon", 17, "#d4af37"],
  ]),
  look(5, "tailleur-pastel", "Tailleur pastel", "Un tailleur rose poudré pour une réunion importante ou un déjeuner chic.", ["chic"], ["travail"], 57, "2026-11-28", [
    ["Blazer rose poudré", "blazer", "hm", 45, "#e9b9b5"],
    ["Pantalon tailleur rose poudré", "pantalon", "hm", 32, "#e9b9b5"],
    ["Top en satin crème", "debardeur", "zara", 26, "#f1e6d2"],
    ["Escarpins nude", "escarpins", "kiabi", 25, "#e3c3a8", undefined, "#c9a184"],
    ["Sac seau beige", "sac", "laredoute", 45, "#d9c2a0"],
  ]),
  look(6, "ceremonie-en-bleu", "Cérémonie en bleu", "Une robe longue bleu nuit à pois pour une cérémonie, avec des sandales argentées.", ["chic", "boheme"], ["mariage"], 63, "2026-11-15", [
    ["Robe longue bleu nuit à pois", "robe-longue", "laredoute", 69, "#22305a", "pois", "#f4eee3"],
    ["Sandales argentées", "sandales", "asos", 34, "#c0c4cc"],
    ["Pochette perlée", "pochette", "amazon", 23, "#efe7da", "pois", "#d8cbb5"],
    ["Ceinture fine dorée", "ceinture", "zara", 18, "#2b2b2b", undefined, "#d4af37"],
  ]),
  look(7, "trench-et-carreaux", "Trench et carreaux", "Le trench beige, un pull fin et une jupe à carreaux : l'élégance parisienne de l'automne.", ["chic"], ["travail", "week-end"], 70, "2026-10-30", [
    ["Trench beige ceinturé", "manteau", "kiabi", 50, "#cbb08a"],
    ["Pull fin col rond noir", "pull", "hm", 20, "#2b2b2b"],
    ["Jupe midi à carreaux", "jupe", "laredoute", 39, "#8a6a4f", "carreaux", "#2b2b2b"],
    ["Bottines à talon noires", "bottines", "zara", 59, "#1c1a17", undefined, "#1c1a17"],
    ["Sac à main cognac", "sac", "vinted", 25, "#8b4a2b"],
  ]),
  look(8, "brunch-en-satin", "Brunch en satin", "Une jupe satinée vert sauge avec un pull douillet : chic, mais on peut s'asseoir en terrasse.", ["chic", "casual"], ["week-end"], 52, "2026-11-08", [
    ["Pull en maille crème", "pull", "kiabi", 18, "#efe3cc", "cotele"],
    ["Jupe midi satinée vert sauge", "jupe", "asos", 30, "#9bb39b"],
    ["Mocassins à chaîne", "mocassins", "zara", 46, "#1c1a17", undefined, "#d4af37"],
    ["Sac baguette noir", "sac", "hm", 20, "#1c1a17"],
  ]),
  look(9, "diner-aux-chandelles", "Dîner aux chandelles", "Une combinaison noire au tombé parfait et des boucles dorées : simple, efficace.", ["chic", "minimaliste"], ["soiree"], 60, "2026-11-25", [
    ["Combinaison noire dos nu", "combinaison", "asos", 49, "#1c1a17"],
    ["Sandales à brides noires", "sandales", "kiabi", 20, "#1c1a17"],
    ["Pochette rouge", "pochette", "zara", 30, "#b3262e", undefined, "#7a1a20"],
    ["Collier goutte doré", "collier", "amazon", 12, "#d4af37"],
  ]),
  look(10, "manteau-rouge", "Le manteau rouge", "Un manteau long rouge pour éclairer un look tout noir les jours gris.", ["chic"], ["travail", "soiree"], 77, "2026-12-07", [
    ["Manteau long rouge", "manteau", "laredoute", 99, "#b3262e"],
    ["Pull col roulé noir", "pull", "kiabi", 15, "#1c1a17"],
    ["Pantalon large noir", "pantalon", "zara", 36, "#2b2b2b"],
    ["Bottines noires", "bottines", "vinted", 28, "#1c1a17", undefined, "#1c1a17"],
  ]),

  // ——— Casual ———
  look(11, "dimanche-en-ville", "Dimanche en ville", "Jean, marinière et baskets blanches : la tenue qui va partout le week-end.", ["casual"], ["week-end"], 66, "2026-12-02", [
    ["Marinière en coton", "tshirt", "kiabi", 12, "#f4eee3", "rayures", "#22305a"],
    ["Jean droit brut", "pantalon", "asos", 38, "#3d5a80", "denim"],
    ["Baskets blanches en cuir", "baskets", "decathlon", 35, "#f4f1ea", undefined, "#f4f1ea"],
    ["Tote bag en toile", "tote", "amazon", 12, "#e6d3a3"],
  ]),
  look(12, "cafe-en-terrasse", "Café en terrasse", "Une chemise en jean ouverte sur un débardeur blanc, et une jupe longue pour la touche douce.", ["casual", "boheme"], ["week-end", "vacances"], 48, "2026-11-12", [
    ["Chemise en jean légère", "chemise", "hm", 25, "#6f8fb5", "denim"],
    ["Débardeur blanc côtelé", "debardeur", "kiabi", 6, "#f4f1ea", "cotele"],
    ["Jupe longue beige", "jupe", "zara", 30, "#d9c2a0"],
    ["Baskets en toile", "baskets", "amazon", 30, "#f4f1ea", undefined, "#c94f3d"],
  ]),
  look(13, "balade-d-automne", "Balade d'automne", "Gros pull, jean et bottines : la tenue cocon pour marcher dans les feuilles.", ["casual"], ["week-end"], 55, "2026-10-25", [
    ["Pull grosse maille moutarde", "pull", "kiabi", 22, "#d7a33a", "cotele"],
    ["Jean mom bleu clair", "pantalon", "asos", 34, "#8fb0d3", "denim"],
    ["Bottines camel", "bottines", "laredoute", 55, "#a8713f", undefined, "#5a3a20"],
    ["Écharpe à carreaux", "echarpe", "amazon", 14, "#b3262e", "carreaux", "#22305a"],
  ]),
  look(14, "courses-du-samedi", "Courses du samedi", "Sweat gris, jean noir et casquette : confortable et quand même stylée au marché.", ["casual", "streetwear"], ["week-end"], 40, "2026-11-02", [
    ["Sweat gris chiné", "sweat", "decathlon", 15, "#a5a5a5"],
    ["Jean slim noir", "pantalon", "kiabi", 18, "#2b2b2b", "denim"],
    ["Baskets blanches", "baskets", "amazon", 40, "#f4f1ea", undefined, "#f4f1ea"],
    ["Casquette beige", "casquette", "decathlon", 8, "#d9c2a0"],
    ["Tote bag rayé", "tote", "hm", 10, "#f4eee3", "rayures", "#c94f3d"],
  ]),
  look(15, "pique-nique", "Pique-nique au parc", "Une robe chemise à carreaux vichy et des sandales plates pour s'allonger dans l'herbe.", ["casual", "boheme"], ["week-end", "vacances"], 59, "2026-11-18", [
    ["Robe vichy rouge", "robe", "kiabi", 20, "#f4eee3", "carreaux", "#c94f3d"],
    ["Sandales plates en cuir", "sandales", "laredoute", 35, "#a8713f"],
    ["Panier en osier", "sac", "amazon", 25, "#c9a96b", "cotele", "#a5834a"],
    ["Lunettes de soleil rondes", "lunettes", "asos", 12, "#2b2b2b"],
  ]),
  look(16, "afterwork-detendu", "Afterwork détendu", "Blazer oversize sur un t-shirt : on passe du bureau au verre en terrasse sans se changer.", ["casual", "chic"], ["travail", "soiree"], 62, "2026-11-30", [
    ["Blazer oversize gris", "blazer", "asos", 55, "#8a8a8a", "carreaux", "#6b6b6b"],
    ["T-shirt blanc basique", "tshirt", "hm", 8, "#f4f1ea"],
    ["Jean droit bleu", "pantalon", "zara", 30, "#4f6f99", "denim"],
    ["Mocassins marron", "mocassins", "kiabi", 25, "#5a3a20", undefined, "#2b1a10"],
  ]),
  look(17, "jour-de-pluie", "Jour de pluie", "Ciré jaune, jean et bottines : on ose la couleur quand il fait gris.", ["casual"], ["week-end", "travail"], 45, "2026-11-05", [
    ["Ciré jaune", "blouson", "decathlon", 25, "#f3c64d"],
    ["Pull marine", "pull", "kiabi", 15, "#22305a"],
    ["Jean droit", "pantalon", "hm", 25, "#3d5a80", "denim"],
    ["Bottines de pluie noires", "bottines", "amazon", 30, "#1c1a17", undefined, "#1c1a17"],
  ]),
  look(18, "teletravail-chic", "Télétravail chic", "Un pull doux et un pantalon souple : on est bien chez soi, et présentable en visio.", ["casual", "minimaliste"], ["travail"], 38, "2026-11-22", [
    ["Pull col V en maille beige", "pull", "laredoute", 35, "#d9c2a0", "cotele"],
    ["Pantalon fluide marine", "pantalon", "kiabi", 18, "#22305a"],
    ["Mocassins confort", "mocassins", "amazon", 30, "#8b4a2b", undefined, "#5a3a20"],
    ["Collier perle", "collier", "vinted", 8, "#efe7da"],
  ]),
  look(19, "road-trip", "Road trip", "Short en jean, t-shirt à rayures et casquette : prête pour les kilomètres et les pauses glace.", ["casual"], ["vacances"], 50, "2026-11-10", [
    ["T-shirt à rayures rouges", "tshirt", "kiabi", 7, "#f4eee3", "rayures", "#c94f3d"],
    ["Short en jean", "short", "asos", 22, "#6f8fb5", "denim"],
    ["Baskets en toile blanche", "baskets", "decathlon", 20, "#f4f1ea", undefined, "#2b2b2b"],
    ["Casquette rouge", "casquette", "amazon", 10, "#c94f3d"],
    ["Lunettes de soleil", "lunettes", "hm", 10, "#1c1a17"],
  ]),
  look(20, "vinted-vintage", "Trouvailles vintage", "Une veste en jean vintage et une robe à fleurs dénichées en seconde main.", ["casual", "boheme"], ["week-end"], 64, "2026-12-06", [
    ["Veste en jean vintage", "blouson", "vinted", 18, "#5d7fa8", "denim"],
    ["Robe fleurie courte", "robe", "vinted", 12, "#f3c64d", "fleurs", "#c94f3d"],
    ["Bottines santiags", "bottines", "vinted", 30, "#8b4a2b", undefined, "#5a3a20"],
    ["Sac bandoulière en cuir", "sac", "vinted", 15, "#6b3e2b"],
  ]),

  // ——— Bohème ———
  look(21, "festival-d-ete", "Festival d'été", "Robe longue à fleurs, chapeau et bottines : la tenue parfaite pour danser dans l'herbe.", ["boheme"], ["vacances", "week-end"], 85, "2026-12-04", [
    ["Robe longue fleurie", "robe-longue", "asos", 42, "#c94f3d", "fleurs", "#f3c64d"],
    ["Bottines en daim", "bottines", "laredoute", 49, "#b98b5e", undefined, "#7a5536"],
    ["Chapeau en feutre", "chapeau", "amazon", 20, "#a8713f", undefined, "#2b2b2b"],
    ["Collier sautoir", "collier", "hm", 9, "#d4af37"],
  ]),
  look(22, "escapade-au-soleil", "Escapade au soleil", "Lin, raphia et sandales : la valise idéale pour un week-end au bord de la mer.", ["boheme", "casual"], ["vacances"], 79, "2026-12-08", [
    ["Chemise en lin blanc", "chemise", "kiabi", 20, "#f4f1ea", "cotele"],
    ["Short en lin beige", "short", "hm", 18, "#d9c2a0"],
    ["Sandales tressées", "sandales", "zara", 36, "#a8713f"],
    ["Panier en paille", "tote", "amazon", 22, "#e6d3a3", "cotele", "#c9a96b"],
    ["Lunettes œil de chat", "lunettes", "asos", 12, "#6e1f2c"],
  ]),
  look(23, "marche-provencal", "Marché provençal", "Une jupe longue imprimée et un débardeur : on remplit son panier de tomates.", ["boheme"], ["vacances", "week-end"], 46, "2026-11-14", [
    ["Débardeur blanc", "debardeur", "kiabi", 5, "#f4f1ea"],
    ["Jupe longue imprimée", "jupe", "laredoute", 35, "#d7a33a", "fleurs", "#2e4a3b"],
    ["Sandales en cuir", "sandales", "decathlon", 15, "#8b4a2b"],
    ["Panier en osier", "sac", "vinted", 10, "#c9a96b", "cotele", "#a5834a"],
    ["Chapeau de paille", "chapeau", "kiabi", 15, "#e9d39a", undefined, "#c94f3d"],
  ]),
  look(24, "mariage-boheme", "Mariage bohème", "Une robe longue terracotta et des sandales dorées pour une fête au coucher du soleil.", ["boheme", "chic"], ["mariage"], 72, "2026-11-26", [
    ["Robe longue terracotta", "robe-longue", "asos", 55, "#c06a45"],
    ["Sandales dorées plates", "sandales", "zara", 30, "#d4af37"],
    ["Pochette en macramé", "pochette", "amazon", 19, "#efe3cc", "cotele", "#d8c4a0"],
    ["Collier coquillages", "collier", "vinted", 7, "#efe7da"],
  ]),
  look(25, "poncho-et-franges", "Poncho et franges", "Une écharpe XXL portée en poncho, un jean évasé et des bottines.", ["boheme"], ["week-end"], 35, "2026-10-28", [
    ["Écharpe XXL à franges", "echarpe", "kiabi", 15, "#c06a45", "carreaux", "#f3c64d"],
    ["Pull crème", "pull", "hm", 20, "#efe3cc", "cotele"],
    ["Jean évasé", "pantalon", "asos", 38, "#5d7fa8", "denim"],
    ["Bottines camel à franges", "bottines", "laredoute", 59, "#a8713f", undefined, "#5a3a20"],
  ]),
  look(26, "blouse-brodee", "Blouse brodée", "Une blouse blanche brodée et une jupe en jean : un look qui sent les vacances.", ["boheme", "casual"], ["vacances", "week-end"], 42, "2026-11-04", [
    ["Blouse blanche brodée", "chemise", "laredoute", 30, "#f4f1ea", "pois", "#e6d3a3"],
    ["Jupe en jean boutonnée", "jupe", "kiabi", 18, "#6f8fb5", "denim"],
    ["Sandales compensées", "sandales", "asos", 32, "#a8713f"],
    ["Sac en crochet", "sac", "vinted", 12, "#efe3cc", "cotele", "#d8c4a0"],
  ]),
  look(27, "coucher-de-soleil", "Coucher de soleil", "Une combinaison fluide orange et des créoles : parfaite pour l'apéro face à la mer.", ["boheme"], ["vacances", "soiree"], 58, "2026-11-19", [
    ["Combinaison fluide orange", "combinaison", "zara", 40, "#e0782d"],
    ["Sandales à lanières", "sandales", "kiabi", 15, "#8b4a2b"],
    ["Sac en raphia", "sac", "amazon", 20, "#e6d3a3", "cotele", "#c9a96b"],
    ["Lunettes rondes dorées", "lunettes", "hm", 10, "#8a6a1f"],
  ]),
  look(28, "foret-et-velours", "Forêt et velours", "Une robe vert forêt à fleurs et un gilet doux : la bohème version hiver.", ["boheme"], ["week-end", "travail"], 33, "2026-11-01", [
    ["Robe à fleurs vert forêt", "robe", "asos", 40, "#2e4a3b", "fleurs", "#e9b9b5"],
    ["Gilet en maille moutarde", "pull", "kiabi", 18, "#d7a33a", "cotele"],
    ["Bottines marron", "bottines", "decathlon", 40, "#5a3a20", undefined, "#2b1a10"],
    ["Écharpe rouille", "echarpe", "hm", 13, "#b8562e"],
  ]),
  look(29, "brocante", "Dimanche à la brocante", "Une robe longue à carreaux chinée et un panier : on part chiner à notre tour.", ["boheme", "casual"], ["week-end"], 29, "2026-10-22", [
    ["Robe longue à carreaux", "robe-longue", "vinted", 15, "#d9c2a0", "carreaux", "#8a6a4f"],
    ["Mocassins vintage", "mocassins", "vinted", 15, "#6b3e2b", undefined, "#3a2a20"],
    ["Panier en osier", "tote", "amazon", 20, "#c9a96b", "cotele", "#a5834a"],
    ["Chapeau en feutre", "chapeau", "vinted", 10, "#2e4a3b", undefined, "#c06a45"],
  ]),
  look(30, "guinguette", "Soir de guinguette", "Une jupe à pois qui tourne quand on danse, un top noué et des sandales.", ["boheme", "chic"], ["soiree", "vacances"], 54, "2026-11-23", [
    ["Top noué blanc", "debardeur", "asos", 18, "#f4f1ea"],
    ["Jupe midi à pois", "jupe", "laredoute", 32, "#1c1a17", "pois", "#f4eee3"],
    ["Sandales rouges", "sandales", "zara", 30, "#b3262e"],
    ["Ceinture tressée", "ceinture", "kiabi", 8, "#a8713f", undefined, "#d4af37"],
  ]),

  // ——— Streetwear ———
  look(31, "tout-en-noir", "Tout en noir", "Sweat oversize, cargo et baskets : le noir intégral, version confortable.", ["streetwear", "minimaliste"], ["week-end", "soiree"], 75, "2026-12-09", [
    ["Sweat à capuche noir oversize", "sweat", "asos", 35, "#1c1a17"],
    ["Pantalon cargo noir", "pantalon", "zara", 36, "#2b2b2b"],
    ["Baskets montantes noires", "baskets", "amazon", 60, "#1c1a17", undefined, "#f4f1ea"],
    ["Sac banane noir", "sac", "decathlon", 10, "#2b2b2b"],
  ]),
  look(32, "doudoune-et-jogging", "Doudoune et jogging", "La doudoune courte brillante sur un jogging : chaud, pratique et dans l'air du temps.", ["streetwear"], ["week-end"], 61, "2026-11-27", [
    ["Doudoune courte argentée", "blouson", "asos", 60, "#c0c4cc"],
    ["Sweat gris", "sweat", "kiabi", 15, "#a5a5a5"],
    ["Jogging noir", "pantalon", "decathlon", 15, "#1c1a17"],
    ["Baskets blanches épaisses", "baskets", "zara", 46, "#f4f1ea", undefined, "#e6e6e6"],
    ["Casquette noire", "casquette", "amazon", 10, "#1c1a17"],
  ]),
  look(33, "varsity", "Esprit campus", "La veste universitaire, un t-shirt blanc et un jean large : l'Amérique version Lille.", ["streetwear", "casual"], ["week-end"], 56, "2026-11-16", [
    ["Veste universitaire verte", "blouson", "hm", 40, "#2e4a3b", undefined, "#f4eee3"],
    ["T-shirt blanc oversize", "tshirt", "kiabi", 8, "#f4f1ea"],
    ["Jean baggy", "pantalon", "asos", 40, "#6f8fb5", "denim"],
    ["Baskets rétro", "baskets", "vinted", 30, "#f4f1ea", undefined, "#2e4a3b"],
  ]),
  look(34, "sport-chic", "Sport chic", "Une brassière, un jogging large et une veste de survêtement vintage, pour aller de la salle au café.", ["streetwear"], ["week-end"], 44, "2026-11-09", [
    ["Veste de survêtement rétro", "blouson", "vinted", 20, "#22305a", "rayures", "#f4eee3"],
    ["Débardeur de sport", "debardeur", "decathlon", 8, "#f4f1ea"],
    ["Jogging large gris", "pantalon", "decathlon", 18, "#a5a5a5"],
    ["Baskets de running", "baskets", "decathlon", 45, "#f3c64d", undefined, "#f4f1ea"],
  ]),
  look(35, "denim-total", "Denim total", "Veste en jean sur jean large : on ose le total look, avec des baskets blanches.", ["streetwear", "casual"], ["week-end"], 49, "2026-11-13", [
    ["Veste en jean oversize", "blouson", "zara", 40, "#4f6f99", "denim"],
    ["T-shirt imprimé", "tshirt", "hm", 13, "#f4eee3", "pois", "#c94f3d"],
    ["Jean large", "pantalon", "kiabi", 22, "#6f8fb5", "denim"],
    ["Baskets blanches", "baskets", "amazon", 35, "#f4f1ea", undefined, "#f4f1ea"],
  ]),
  look(36, "concert-rap", "Soir de concert", "Un hoodie coloré, un cargo kaki et des baskets montantes pour sauter toute la soirée.", ["streetwear"], ["soiree"], 53, "2026-11-21", [
    ["Hoodie violet", "sweat", "asos", 32, "#6b4c9a"],
    ["Pantalon cargo kaki", "pantalon", "kiabi", 22, "#6b6b3d"],
    ["Baskets montantes blanches", "baskets", "zara", 50, "#f4f1ea", undefined, "#6b4c9a"],
    ["Sac banane kaki", "sac", "amazon", 12, "#6b6b3d"],
    ["Casquette violette", "casquette", "hm", 10, "#6b4c9a"],
  ]),
  look(37, "skate-park", "Skate park", "Chemise à carreaux ouverte, short large et chaussettes hautes : l'esprit skate.", ["streetwear", "casual"], ["vacances", "week-end"], 37, "2026-11-03", [
    ["Chemise à carreaux rouge", "chemise", "kiabi", 15, "#b3262e", "carreaux", "#1c1a17"],
    ["T-shirt noir", "tshirt", "decathlon", 6, "#1c1a17"],
    ["Short large beige", "short", "hm", 20, "#d9c2a0"],
    ["Baskets en toile noire", "baskets", "vinted", 15, "#1c1a17", undefined, "#f4f1ea"],
  ]),
  look(38, "parka-et-bonnet", "Parka et bottines", "Une parka kaki sur un look tout simple : prête pour l'hiver en ville.", ["streetwear", "casual"], ["travail", "week-end"], 41, "2026-10-29", [
    ["Parka kaki", "manteau", "laredoute", 79, "#6b6b3d"],
    ["Sweat beige", "sweat", "kiabi", 15, "#d9c2a0"],
    ["Jean noir", "pantalon", "asos", 34, "#2b2b2b", "denim"],
    ["Bottines à lacets", "bottines", "decathlon", 45, "#3a2a20", undefined, "#1c1a17"],
  ]),
  look(39, "sneakers-et-jupe", "Jupe et sneakers", "Une jupe plissée et des baskets épaisses : le mélange qui marche à tous les coups.", ["streetwear", "chic"], ["week-end", "travail"], 58, "2026-11-29", [
    ["Sweat court gris", "sweat", "hm", 20, "#a5a5a5"],
    ["Jupe plissée métallisée", "jupe", "asos", 35, "#c0c4cc"],
    ["Baskets épaisses blanches", "baskets", "amazon", 50, "#f4f1ea", undefined, "#e6e6e6"],
    ["Sac baguette argenté", "sac", "zara", 26, "#c0c4cc"],
  ]),
  look(40, "leopard-street", "Léopard urbain", "Un blouson imprimé léopard sur un ensemble noir : on se remarque.", ["streetwear"], ["soiree", "week-end"], 66, "2026-12-01", [
    ["Blouson imprimé léopard", "blouson", "asos", 45, "#d7a33a", "leopard", "#2b1a10"],
    ["T-shirt noir", "tshirt", "kiabi", 5, "#1c1a17"],
    ["Pantalon cargo noir", "pantalon", "hm", 30, "#2b2b2b"],
    ["Baskets noires", "baskets", "amazon", 40, "#1c1a17", undefined, "#f4f1ea"],
    ["Lunettes noires", "lunettes", "zara", 16, "#1c1a17"],
  ]),

  // ——— Minimaliste ———
  look(41, "blanc-casse", "Blanc cassé", "Des tons crème du col aux chevilles : doux, lumineux, élégant.", ["minimaliste"], ["travail", "week-end"], 64, "2026-12-03", [
    ["Pull crème", "pull", "zara", 30, "#efe3cc"],
    ["Pantalon large crème", "pantalon", "hm", 30, "#efe7da"],
    ["Mocassins beiges", "mocassins", "laredoute", 50, "#d9c2a0", undefined, "#a5834a"],
    ["Sac seau crème", "sac", "asos", 30, "#efe3cc"],
  ]),
  look(42, "chemise-oversize", "La chemise oversize", "Une grande chemise rayée et un jean droit : rien de plus, tout est là.", ["minimaliste", "casual"], ["travail", "week-end"], 51, "2026-11-17", [
    ["Chemise oversize rayée bleue", "chemise", "hm", 25, "#f4f1ea", "rayures", "#8fb0d3"],
    ["Jean droit brut", "pantalon", "kiabi", 22, "#22305a", "denim"],
    ["Baskets blanches", "baskets", "decathlon", 35, "#f4f1ea", undefined, "#f4f1ea"],
    ["Ceinture en cuir noir", "ceinture", "amazon", 12, "#1c1a17", undefined, "#c0c4cc"],
  ]),
  look(43, "gris-chine", "Camaïeu de gris", "Un manteau gris, un pull gris clair, un pantalon anthracite : la douceur des nuances.", ["minimaliste", "chic"], ["travail"], 47, "2026-11-11", [
    ["Manteau long gris", "manteau", "zara", 80, "#8a8a8a"],
    ["Pull gris clair", "pull", "kiabi", 15, "#c8c8c8", "cotele"],
    ["Pantalon anthracite", "pantalon", "laredoute", 35, "#4a4a4a"],
    ["Bottines noires", "bottines", "asos", 45, "#1c1a17", undefined, "#1c1a17"],
  ]),
  look(44, "robe-pull", "La robe pull", "Une robe en maille camel et des bottines : une seule pièce, et c'est réglé.", ["minimaliste", "chic"], ["travail", "week-end"], 55, "2026-11-24", [
    ["Robe pull camel", "robe", "kiabi", 25, "#c19a6b", "cotele"],
    ["Bottines marron", "bottines", "zara", 50, "#5a3a20", undefined, "#2b1a10"],
    ["Sac à main noir", "sac", "hm", 25, "#1c1a17"],
    ["Ceinture fine", "ceinture", "amazon", 9, "#5a3a20", undefined, "#d4af37"],
  ]),
  look(45, "noir-et-blanc", "Noir et blanc", "T-shirt blanc, jupe noire et sandales : le contraste parfait de l'été.", ["minimaliste"], ["vacances", "travail"], 39, "2026-11-07", [
    ["T-shirt blanc épais", "tshirt", "asos", 12, "#f4f1ea"],
    ["Jupe midi noire", "jupe", "zara", 26, "#1c1a17"],
    ["Sandales noires", "sandales", "kiabi", 15, "#1c1a17"],
    ["Tote bag noir", "tote", "amazon", 12, "#1c1a17"],
  ]),
  look(46, "ensemble-lin", "Ensemble en lin", "Une chemise et un pantalon en lin sable : la tenue qui ne froisse que juste ce qu'il faut.", ["minimaliste", "boheme"], ["vacances", "travail"], 50, "2026-11-06", [
    ["Chemise en lin sable", "chemise", "laredoute", 35, "#d9c2a0", "cotele"],
    ["Pantalon en lin sable", "pantalon", "laredoute", 35, "#d9c2a0", "cotele"],
    ["Sandales en cuir", "sandales", "zara", 36, "#a8713f"],
    ["Lunettes écaille", "lunettes", "asos", 12, "#8b4a2b"],
  ]),
  look(47, "col-roule-noir", "Le col roulé", "Un col roulé noir, un pantalon de tailleur et des mocassins : la tenue d'architecte.", ["minimaliste", "chic"], ["travail", "soiree"], 44, "2026-10-31", [
    ["Pull col roulé noir", "pull", "hm", 18, "#1c1a17"],
    ["Pantalon de tailleur gris", "pantalon", "zara", 36, "#6b6b6b"],
    ["Mocassins noirs", "mocassins", "kiabi", 25, "#1c1a17", undefined, "#c0c4cc"],
    ["Sac cabas noir", "tote", "asos", 30, "#1c1a17"],
  ]),
  look(48, "marine-et-beige", "Marine et beige", "Un blazer marine sur un ensemble beige : le duo intemporel.", ["minimaliste", "chic"], ["travail"], 46, "2026-11-15", [
    ["Blazer marine", "blazer", "kiabi", 35, "#22305a"],
    ["Pull fin beige", "pull", "hm", 18, "#d9c2a0"],
    ["Pantalon beige", "pantalon", "zara", 30, "#d9c2a0"],
    ["Baskets blanches en cuir", "baskets", "laredoute", 60, "#f4f1ea", undefined, "#22305a"],
  ]),
  look(49, "slip-dress", "La robe nuisette", "Une robe satinée sur un t-shirt blanc : minimaliste le jour, chic le soir.", ["minimaliste"], ["soiree", "week-end"], 57, "2026-11-28", [
    ["Robe nuisette satinée champagne", "robe-longue", "asos", 35, "#e3cfa8"],
    ["T-shirt blanc ajusté", "tshirt", "hm", 8, "#f4f1ea"],
    ["Baskets blanches", "baskets", "amazon", 35, "#f4f1ea", undefined, "#f4f1ea"],
    ["Collier fin argenté", "collier", "zara", 13, "#c0c4cc"],
  ]),
  look(50, "capsule-voyage", "Valise capsule", "Quatre pièces qui vont toutes ensemble : la valise de week-end qui ferme du premier coup.", ["minimaliste", "casual"], ["vacances"], 48, "2026-11-20", [
    ["T-shirt marine", "tshirt", "decathlon", 7, "#22305a"],
    ["Pantalon fluide beige", "pantalon", "kiabi", 18, "#d9c2a0"],
    ["Gilet long gris", "pull", "laredoute", 35, "#a5a5a5", "cotele"],
    ["Baskets de marche blanches", "baskets", "decathlon", 30, "#f4f1ea", undefined, "#22305a"],
    ["Sac à dos noir", "tote", "decathlon", 15, "#1c1a17"],
  ]),
];
