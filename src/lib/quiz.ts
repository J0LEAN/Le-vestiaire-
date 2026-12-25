import { budgetFilters, lookTotal } from "@/lib/filters";
import { outfitArticles } from "@/lib/outfit";
import type { ColorFamily, Look, Pattern, Shape } from "@/lib/types";

// Questionnaire « Trouve ton style » : des questions simples, puis un style
// et des looks choisis pour la personne. Tout est calculé ici, sans compte
// ni base de données : les réponses voyagent dans l'adresse de la page.

export type StyleSlug =
  | "chic"
  | "casual"
  | "boheme"
  | "streetwear"
  | "minimaliste"
  | "parisienne"
  | "romantique"
  | "glamour"
  | "rock"
  | "retro"
  | "y2k";

export type QuizOption = {
  slug: string;
  label: string;
  hint?: string;
  points?: Partial<Record<StyleSlug, number>>; // ce que la réponse ajoute à chaque style
  colors?: ColorFamily[]; // couleurs à mettre en avant dans les looks proposés
  swatches?: string[]; // pastilles de couleur affichées sur le bouton
  photoStyle?: StyleSlug; // photo d'un look de ce style sur le bouton
  exclusive?: boolean; // « Aucune », « Peu importe » : décoche les autres réponses
  shapes?: Shape[]; // pièces (pantalon, jupe…) ou chaussures que la réponse désigne
  patterns?: Pattern[]; // motifs que la réponse désigne
};

export type QuizQuestion = {
  key: "tenue" | "couleurs" | "eviter" | "pieces" | "motifs" | "chaussures" | "priorite" | "evenement" | "budget";
  title: string;
  help: string;
  multiple?: boolean; // plusieurs réponses possibles (bouton « Valider »)
  fallback?: string; // réponse prise quand elle manque (anciens liens de résultat)
  options: QuizOption[];
};

export const quizQuestions: QuizQuestion[] = [
  {
    key: "tenue",
    title: "Laquelle de ces tenues te ressemble le plus ?",
    help: "Écoute ton premier coup de cœur, même si tu n'as rien de pareil dans ton armoire.",
    options: [
      { slug: "jean-pull", label: "Simple et confortable", hint: "jean, pull doux, baskets", points: { casual: 3 }, photoStyle: "casual" },
      { slug: "robe-fluide", label: "Libre et romantique", hint: "fluide, naturel, bohème", points: { boheme: 3 }, photoStyle: "boheme" },
      { slug: "blazer", label: "Soignée et élégante", hint: "blazer, joli haut, petits talons", points: { chic: 3 }, photoStyle: "chic" },
      { slug: "simple", label: "Épurée, sans chichis", hint: "peu de couleurs, belles coupes", points: { minimaliste: 3 }, photoStyle: "minimaliste" },
      { slug: "sweat", label: "Décontractée et urbaine", hint: "sweat large, cargo, baskets", points: { streetwear: 3 }, photoStyle: "streetwear" },
      { slug: "mariniere", label: "Parisienne naturelle", hint: "marinière, jean droit, ballerines", points: { parisienne: 3 }, photoStyle: "parisienne" },
      { slug: "volants", label: "Douce et féminine", hint: "volants, dentelle, petites fleurs", points: { romantique: 3 }, photoStyle: "romantique" },
      { slug: "paillettes", label: "Faite pour briller", hint: "paillettes, satin, robe du soir", points: { glamour: 3 }, photoStyle: "glamour" },
      { slug: "cuir", label: "Rock et affirmée", hint: "noir, cuir, grosses bottes", points: { rock: 3 }, photoStyle: "rock" },
      { slug: "pin-up", label: "Inspirée d'une autre époque", hint: "pin-up, jupe corolle, imprimés rétro", points: { retro: 3 }, photoStyle: "retro" },
      { slug: "annees-2000", label: "Fun, années 2000", hint: "taille basse, mini-jupe, dos-nu", points: { y2k: 3 }, photoStyle: "y2k" },
    ],
  },
  {
    key: "couleurs",
    title: "Les couleurs que tu aimes porter",
    help: "Choisis-en autant que tu veux, puis valide.",
    multiple: true,
    options: [
      { slug: "neutres", label: "Noir, blanc, gris", points: { minimaliste: 2, chic: 1, rock: 1 }, colors: ["noir", "blanc", "gris"], swatches: ["#1f1a1c", "#ffffff", "#9b9699"] },
      { slug: "naturels", label: "Beige, camel, marron", points: { boheme: 2, minimaliste: 1, parisienne: 1 }, colors: ["beige", "marron"], swatches: ["#e3d3bc", "#b98a5e", "#6b4a33"] },
      { slug: "jean", label: "Bleu, bleu jean", points: { casual: 2, parisienne: 1 }, colors: ["bleu"], swatches: ["#2f4468", "#4d6b94", "#9db3d1"] },
      { slug: "douces", label: "Rose, lilas, tons poudrés", points: { chic: 1, boheme: 1, romantique: 2, y2k: 1 }, colors: ["rose", "violet"], swatches: ["#ecc4d0", "#d9a3b5", "#cdbfe0"] },
      { slug: "rouges", label: "Rouge, bordeaux", points: { chic: 1, streetwear: 1, retro: 1, glamour: 1 }, colors: ["rouge"], swatches: ["#c8343b", "#8c2333", "#5e1a26"] },
      { slug: "verts", label: "Vert, kaki", points: { boheme: 1, casual: 1 }, colors: ["vert"], swatches: ["#a9c3a0", "#3f8a5a", "#6b6b3a"] },
      { slug: "vives", label: "Jaune, couleurs pop", points: { streetwear: 2, casual: 1, y2k: 1, retro: 1 }, colors: ["jaune", "dore"], swatches: ["#f3dc7a", "#e9c23d", "#e8873a"] },
    ],
  },
  {
    key: "eviter",
    title: "Et les couleurs que tu ne portes jamais ?",
    help: "On évitera les tenues qui en ont. Choisis-en autant que tu veux, puis valide.",
    multiple: true,
    fallback: "aucune",
    options: [
      { slug: "aucune", label: "Aucune, j'aime tout", exclusive: true },
      { slug: "noir", label: "Noir", colors: ["noir"], swatches: ["#1f1a1c"] },
      { slug: "blanc", label: "Blanc", colors: ["blanc"], swatches: ["#ffffff"] },
      { slug: "gris", label: "Gris", colors: ["gris"], swatches: ["#9b9699"] },
      { slug: "beige", label: "Beige, marron", colors: ["beige", "marron"], swatches: ["#e3d3bc", "#6b4a33"] },
      { slug: "bleu", label: "Bleu", colors: ["bleu"], swatches: ["#4d6b94"] },
      { slug: "rose", label: "Rose, violet", colors: ["rose", "violet"], swatches: ["#ecc4d0", "#cdbfe0"] },
      { slug: "rouge", label: "Rouge", colors: ["rouge"], swatches: ["#c8343b"] },
      { slug: "vert", label: "Vert", colors: ["vert"], swatches: ["#3f8a5a"] },
      { slug: "jaune", label: "Jaune, doré", colors: ["jaune", "dore"], swatches: ["#e9c23d"] },
    ],
  },
  {
    key: "pieces",
    title: "En bas, tu préfères porter…",
    help: "Choisis tout ce que tu aimes, puis valide.",
    multiple: true,
    fallback: "tout",
    options: [
      { slug: "pantalon", label: "Un pantalon ou un jean", shapes: ["pantalon"], points: { casual: 1, minimaliste: 1, streetwear: 1, rock: 1 } },
      { slug: "jupe", label: "Une jupe", shapes: ["jupe"], points: { chic: 1, boheme: 1, retro: 1, y2k: 1 } },
      { slug: "robe", label: "Une robe ou une combinaison", shapes: ["robe", "robe-longue", "combinaison"], points: { boheme: 2, chic: 1, romantique: 1, glamour: 1, retro: 1 } },
      { slug: "short", label: "Un short", shapes: ["short"], points: { casual: 1, streetwear: 1, y2k: 1 } },
      { slug: "tout", label: "Un peu de tout", exclusive: true },
    ],
  },
  {
    key: "motifs",
    title: "Les motifs que tu aimes",
    help: "Choisis-en autant que tu veux, puis valide.",
    multiple: true,
    fallback: "tous",
    options: [
      { slug: "uni", label: "Uni, sans motif", patterns: ["uni"], points: { minimaliste: 2, chic: 1 } },
      { slug: "rayures", label: "Rayures", patterns: ["rayures"], points: { casual: 1, parisienne: 2 } },
      { slug: "fleurs", label: "Fleurs", patterns: ["fleurs"], points: { boheme: 2, romantique: 2 } },
      { slug: "pois", label: "Pois", patterns: ["pois"], points: { chic: 1, boheme: 1, retro: 2 } },
      { slug: "carreaux", label: "Carreaux", patterns: ["carreaux"], points: { casual: 1, streetwear: 1 } },
      { slug: "leopard", label: "Léopard", patterns: ["leopard"], points: { streetwear: 1, chic: 1, rock: 1, y2k: 1 } },
      { slug: "tous", label: "J'aime tout", exclusive: true },
    ],
  },
  {
    key: "chaussures",
    title: "Côté chaussures, tu es plutôt…",
    help: "Celles dans lesquelles tu te sens bien.",
    fallback: "peu-importe",
    options: [
      { slug: "talons", label: "Talons", hint: "escarpins, bottines à talons", shapes: ["escarpins"], points: { chic: 2, glamour: 2, retro: 1 } },
      { slug: "plates", label: "Chaussures plates", hint: "mocassins, ballerines, sandales", shapes: ["mocassins", "sandales"], points: { minimaliste: 1, boheme: 1, parisienne: 2 } },
      { slug: "baskets", label: "Baskets", hint: "tous les jours, partout", shapes: ["baskets"], points: { casual: 1, streetwear: 2, y2k: 1 } },
      { slug: "bottes", label: "Bottes et bottines", shapes: ["bottines"], points: { boheme: 1, casual: 1, rock: 2 } },
      { slug: "peu-importe", label: "Ça dépend des jours", exclusive: true },
    ],
  },
  {
    key: "priorite",
    title: "Quand tu t'habilles, le plus important c'est…",
    help: "Il n'y a pas de mauvaise réponse.",
    options: [
      { slug: "confort", label: "Être à l'aise toute la journée", points: { casual: 2, streetwear: 1 } },
      { slug: "allure", label: "Être élégante", points: { chic: 2, parisienne: 1, glamour: 1 } },
      { slug: "simplicite", label: "Ne pas avoir à réfléchir", points: { minimaliste: 2, casual: 1 } },
      { slug: "original", label: "Avoir un look qui sort du lot", points: { boheme: 1, streetwear: 2, rock: 1, retro: 1, y2k: 1 } },
      { slug: "feminite", label: "Me sentir féminine", points: { boheme: 2, chic: 1, romantique: 2, glamour: 1 } },
    ],
  },
  {
    key: "evenement",
    title: "Tu cherches une tenue pour…",
    help: "Une ou plusieurs occasions, puis valide.",
    multiple: true,
    options: [
      { slug: "quotidien", label: "Tous les jours" },
      { slug: "travail", label: "Le travail" },
      { slug: "week-end", label: "Le week-end" },
      { slug: "soiree", label: "Une soirée" },
      { slug: "mariage", label: "Un mariage" },
      { slug: "vacances", label: "Les vacances" },
    ],
  },
  {
    key: "budget",
    title: "Ton budget pour une tenue complète",
    help: "Toutes les pièces du look ensemble, de la tête aux pieds.",
    options: [
      { slug: "moins-100", label: "Moins de 100 €" },
      { slug: "100-150", label: "100 à 150 €" },
      { slug: "150-250", label: "150 à 250 €" },
      { slug: "peu-importe", label: "Peu importe" },
    ],
  },
];

export type QuizAnswers = Record<QuizQuestion["key"], string>;

// Lit les réponses dans l'adresse. Renvoie undefined s'il en manque une.
export function readAnswers(params: Record<string, string | string[] | undefined>): QuizAnswers | undefined {
  const answers: Partial<QuizAnswers> = {};
  for (const q of quizQuestions) {
    const raw = params[q.key];
    const value = (Array.isArray(raw) ? raw[0] : raw) || q.fallback;
    if (!value) return undefined;
    // Plusieurs réponses : séparées par des virgules, ex. couleurs=neutres,douces
    const picked = (q.multiple ? value.split(",") : [value]).filter((v) => q.options.some((o) => o.slug === v));
    if (picked.length === 0) return undefined;
    // « Aucune », « J'aime tout »… avec d'autres réponses : on garde les autres.
    const kept = picked.length > 1 ? picked.filter((v) => !q.options.find((o) => o.slug === v)?.exclusive) : picked;
    answers[q.key] = [...new Set(kept)].join(",");
  }
  return answers as QuizAnswers;
}

export function answersQuery(answers: QuizAnswers) {
  return new URLSearchParams(answers).toString();
}

// Les réponses choisies à une question (plusieurs pour les couleurs).
export function picked(answers: QuizAnswers, key: QuizQuestion["key"]) {
  return answers[key].split(",").map((slug) => option(key, slug));
}

function option(key: QuizQuestion["key"], slug: string) {
  return quizQuestions.find((q) => q.key === key)!.options.find((o) => o.slug === slug)!;
}

// Ce que chaque style veut dire, en mots simples, pour la page de résultat.
export const styleProfiles: Record<StyleSlug, { title: string; text: string; pieces: string[]; tip: string }> = {
  chic: {
    title: "Chic",
    text: "Tu aimes les tenues soignées qui donnent de l'allure sans en faire trop.",
    pieces: ["Un blazer bien coupé", "Un pantalon droit ou une jupe midi", "Une chemise ou un top en satin", "Des escarpins ou des mocassins"],
    tip: "Une seule pièce brillante ou colorée par tenue : le reste reste sobre, et tout de suite ça fait élégant.",
  },
  casual: {
    title: "Casual",
    text: "Tu veux être bien dans tes vêtements et jolie quand même, du matin au soir.",
    pieces: ["Un jean droit", "Un pull doux ou un t-shirt blanc", "Une veste en jean ou un trench", "Des baskets blanches"],
    tip: "Rentre juste le devant de ton haut dans ton jean : la silhouette paraît plus nette, sans effort.",
  },
  boheme: {
    title: "Bohème",
    text: "Tu aimes les matières qui bougent, les tons naturels et les détails romantiques.",
    pieces: ["Une robe ou une jupe longue fluide", "Une blouse légère", "Une ceinture ou un sac en cuir camel", "Des sandales ou des bottines"],
    tip: "Marque la taille avec une ceinture fine sur une robe ample : tu gardes le côté léger et ta silhouette ressort.",
  },
  streetwear: {
    title: "Streetwear",
    text: "Tu aimes le confort des vêtements larges et les tenues qui ont du caractère.",
    pieces: ["Un sweat ou un hoodie large", "Un cargo ou un jogging", "Des baskets qui se voient", "Une casquette ou un sac banane"],
    tip: "Large en haut, plus près du corps en bas (ou l'inverse) : un seul volume ample à la fois, et la tenue reste équilibrée.",
  },
  minimaliste: {
    title: "Minimaliste",
    text: "Tu préfères peu de pièces, très simples, qui vont toutes ensemble.",
    pieces: ["Un pull fin en maille", "Un pantalon large ou droit", "Un manteau long sans motif", "Des mocassins ou des baskets épurées"],
    tip: "Garde 2 ou 3 couleurs pour toute ta garde-robe : tout se marie, et tu t'habilles en deux minutes.",
  },
  parisienne: {
    title: "Parisienne",
    text: "Tu aimes les basiques bien choisis, portés avec un petit détail qui fait la différence.",
    pieces: ["Une marinière ou une chemise rayée", "Un jean droit brut", "Un trench ou un blazer", "Des ballerines ou des mocassins"],
    tip: "Une seule touche de rouge (rouge à lèvres, sac, chaussures) sur une tenue bleu, blanc, beige : c'est tout l'esprit parisien.",
  },
  romantique: {
    title: "Romantique",
    text: "Tu aimes la douceur : les volants, la dentelle, les petites fleurs et les couleurs tendres.",
    pieces: ["Une blouse à volants ou à col brodé", "Une robe ou une jupe à petites fleurs", "Un cardigan court", "Des ballerines ou des sandales fines"],
    tip: "Un seul détail romantique fort par tenue (col, volant ou dentelle) : le reste plus simple, et ça reste moderne.",
  },
  glamour: {
    title: "Glamour",
    text: "Tu aimes briller : les belles matières, les paillettes et les tenues qu'on remarque en entrant.",
    pieces: ["Une robe en satin ou à paillettes", "Un top brillant", "Un pantalon fluide habillé", "Des talons fins ou des sandales du soir"],
    tip: "Une seule pièce qui brille par tenue : un top à paillettes avec un pantalon noir tout simple fait plus d'effet que tout en brillant.",
  },
  rock: {
    title: "Rock",
    text: "Tu aimes le noir, le cuir et les tenues qui ont de l'attitude.",
    pieces: ["Une veste ou une jupe en similicuir", "Un t-shirt ou un top noir", "Un jean noir ou une robe sombre", "Des bottines ou des boots"],
    tip: "Mélange une pièce douce (dentelle, robe fluide) avec une pièce dure (cuir, bottes) : c'est ce contraste qui fait le rock.",
  },
  retro: {
    title: "Rétro",
    text: "Tu aimes les tenues inspirées d'une autre époque : années 50, 70, pin-up et imprimés d'hier.",
    pieces: ["Une jupe corolle ou une robe cintrée", "Un petit cardigan ou un top à col", "Un imprimé vintage (pois, cerises, fleurs)", "Des chaussures à bride ou des petits talons"],
    tip: "Marque la taille : une jupe ample avec un haut rentré dedans, c'est la silhouette rétro qui flatte tout le monde.",
  },
  y2k: {
    title: "Y2K",
    text: "Tu aimes le style années 2000 : fun, coloré, un peu sexy et jamais sérieux.",
    pieces: ["Un top dos-nu ou un petit haut ajusté", "Une mini-jupe ou un jean taille basse", "Des couleurs vives ou un imprimé fort", "Des baskets ou des bottes"],
    tip: "Un haut court et ajusté avec un bas ample (ou l'inverse) : on montre un peu de peau à la taille, c'est la signature Y2K.",
  },
};

export type QuizResult = {
  style: StyleSlug;
  second?: StyleSlug; // un deuxième style proche, quand il compte presque autant
  colors: ColorFamily[];
  looks: Look[]; // looks proposés, du plus adapté au moins adapté
  secondLooks: Look[];
  relaxed: ("evenement" | "budget")[]; // critères qu'on a dû assouplir faute de looks
};

const ORDER: StyleSlug[] = ["casual", "chic", "minimaliste", "boheme", "streetwear", "parisienne", "romantique", "glamour", "rock", "retro", "y2k"];

export function scoreStyles(answers: QuizAnswers): { slug: StyleSlug; score: number }[] {
  const scores = Object.fromEntries(ORDER.map((s) => [s, 0])) as Record<StyleSlug, number>;
  for (const key of ["tenue", "couleurs", "pieces", "motifs", "chaussures", "priorite"] as const) {
    const options = picked(answers, key);
    for (const o of options) {
      // Avec plusieurs réponses, la question compte autant qu'avec une seule.
      for (const [style, pts] of Object.entries(o.points ?? {})) scores[style as StyleSlug] += pts / options.length;
    }
  }
  // À égalité, la tenue choisie à la première question l'emporte.
  const first = option("tenue", answers.tenue).photoStyle;
  return ORDER.map((slug) => ({ slug, score: scores[slug] + (slug === first ? 0.5 : 0) })).sort((a, b) => b.score - a.score);
}

function inBudget(look: Look, budget: string) {
  const range = budgetFilters.find((b) => b.slug === budget);
  if (!range) return true;
  const total = lookTotal(look);
  return total >= range.min && total < range.max;
}

function forEvent(look: Look, events: string[]) {
  // Ancien lien « tous-les-jours » : c'est maintenant l'occasion Quotidien.
  return events.some((e) => look.events.includes(e === "tous-les-jours" ? "quotidien" : e));
}

// Ce que la personne aime ou évite, tiré de ses réponses.
function preferences(answers: QuizAnswers) {
  const list = (key: QuizQuestion["key"]) => picked(answers, key).filter((o) => !o.exclusive);
  return {
    events: answers.evenement.split(","),
    colors: [...new Set(list("couleurs").flatMap((o) => o.colors ?? []))],
    avoid: new Set(list("eviter").flatMap((o) => o.colors ?? [])),
    bottoms: new Set(list("pieces").flatMap((o) => o.shapes ?? [])),
    patterns: new Set(list("motifs").flatMap((o) => o.patterns ?? [])),
    shoes: new Set(list("chaussures").flatMap((o) => o.shapes ?? [])),
  };
}

const BOTTOMS: Shape[] = ["pantalon", "jupe", "short", "robe", "robe-longue", "combinaison"];
const SHOES: Shape[] = ["baskets", "bottines", "escarpins", "sandales", "mocassins"];

// Note d'un look pour la personne : plus elle est haute, plus il lui ressemble.
function lookScore(look: Look, answers: QuizAnswers, prefs: ReturnType<typeof preferences>) {
  const { articles } = look;
  let score = 0;
  if (forEvent(look, prefs.events)) score += 4;
  if (inBudget(look, answers.budget)) score += 3;
  // Une couleur qu'elle ne porte jamais : le look passe tout à la fin.
  if (articles.some((a) => a.colorFamily && prefs.avoid.has(a.colorFamily))) score -= 10;
  if (prefs.bottoms.size > 0) {
    const bottoms = articles.filter((a) => BOTTOMS.includes(a.shape));
    if (bottoms.some((a) => prefs.bottoms.has(a.shape))) score += 2;
    else if (bottoms.length > 0) score -= 3;
  }
  if (prefs.patterns.size > 0) {
    const pattern = (p?: Pattern) => (!p || p === "denim" || p === "cotele" ? "uni" : p);
    const liked = articles.filter((a) => prefs.patterns.has(pattern(a.pattern))).length;
    score += (1.5 * liked) / articles.length;
    // Un motif qu'elle n'a pas choisi (fleurs, pois…) : le look recule.
    if (articles.some((a) => pattern(a.pattern) !== "uni" && !prefs.patterns.has(pattern(a.pattern)))) score -= 2;
  }
  if (prefs.shoes.size > 0) {
    const shoes = outfitArticles(look).filter((a) => SHOES.includes(a.shape));
    if (shoes.some((a) => prefs.shoes.has(a.shape))) score += 1.5;
    else if (shoes.length > 0) score -= 1;
  }
  if (prefs.colors.length > 0) {
    score += (2 * articles.filter((a) => a.colorFamily && prefs.colors.includes(a.colorFamily)).length) / articles.length;
  }
  return score + (look.photo ? 1 : 0) + look.buzz / 1000;
}

export function quizResult(answers: QuizAnswers, allLooks: Look[], count = 9): QuizResult {
  const [best, next] = scoreStyles(answers);
  const second = next.score >= best.score - 1 && next.score > 0 ? next.slug : undefined;
  const prefs = preferences(answers);

  // Tous les looks du style, du plus adapté au moins adapté : il y en a
  // toujours assez, même quand aucun ne coche toutes les cases.
  const pick = (style: StyleSlug, n: number) =>
    allLooks
      .filter((l) => l.style === style)
      .map((look) => ({ look, score: lookScore(look, answers, prefs) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, n)
      .map((x) => x.look);

  const looks = pick(best.slug, count);
  const ofStyle = allLooks.filter((l) => l.style === best.slug);
  const relaxed: QuizResult["relaxed"] = [];
  if (ofStyle.filter((l) => forEvent(l, prefs.events) && inBudget(l, answers.budget)).length < 3) {
    if (ofStyle.filter((l) => forEvent(l, prefs.events)).length < 3) relaxed.push("evenement");
    if (ofStyle.filter((l) => inBudget(l, answers.budget)).length < 3 || !relaxed.length) relaxed.push("budget");
  }
  return {
    style: best.slug,
    second,
    colors: prefs.colors,
    looks,
    secondLooks: second ? pick(second, 3) : [],
    relaxed,
  };
}

export function answerLabel(key: QuizQuestion["key"], value: string) {
  return value
    .split(",")
    .map((slug) => option(key, slug).label)
    .join(" + ");
}
