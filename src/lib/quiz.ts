import { budgetFilters, lookTotal } from "@/lib/filters";
import type { ColorFamily, Look } from "@/lib/types";

// Questionnaire « Trouve ton style » : 5 questions simples, puis un style
// et des looks choisis pour la personne. Tout est calculé ici, sans compte
// ni base de données : les réponses voyagent dans l'adresse de la page.

export type StyleSlug = "chic" | "casual" | "boheme" | "streetwear" | "minimaliste";

export type QuizOption = {
  slug: string;
  label: string;
  hint?: string;
  points?: Partial<Record<StyleSlug, number>>; // ce que la réponse ajoute à chaque style
  colors?: ColorFamily[]; // couleurs à mettre en avant dans les looks proposés
  swatches?: string[]; // pastilles de couleur affichées sur le bouton
  photoStyle?: StyleSlug; // photo d'un look de ce style sur le bouton
};

export type QuizQuestion = {
  key: "tenue" | "couleurs" | "priorite" | "evenement" | "budget";
  title: string;
  help: string;
  multiple?: boolean; // plusieurs réponses possibles (bouton « Valider »)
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
    ],
  },
  {
    key: "couleurs",
    title: "Les couleurs que tu aimes porter",
    help: "Choisis-en autant que tu veux, puis valide.",
    multiple: true,
    options: [
      { slug: "neutres", label: "Noir, blanc, gris", points: { minimaliste: 2, chic: 1 }, colors: ["noir", "blanc", "gris"], swatches: ["#1f1a1c", "#ffffff", "#9b9699"] },
      { slug: "naturels", label: "Beige, camel, marron", points: { boheme: 2, minimaliste: 1 }, colors: ["beige", "marron"], swatches: ["#e3d3bc", "#b98a5e", "#6b4a33"] },
      { slug: "jean", label: "Bleu, bleu jean", points: { casual: 2 }, colors: ["bleu"], swatches: ["#2f4468", "#4d6b94", "#9db3d1"] },
      { slug: "douces", label: "Rose, lilas, tons poudrés", points: { chic: 1, boheme: 1 }, colors: ["rose", "violet"], swatches: ["#ecc4d0", "#d9a3b5", "#cdbfe0"] },
      { slug: "rouges", label: "Rouge, bordeaux", points: { chic: 1, streetwear: 1 }, colors: ["rouge"], swatches: ["#c8343b", "#8c2333", "#5e1a26"] },
      { slug: "verts", label: "Vert, kaki", points: { boheme: 1, casual: 1 }, colors: ["vert"], swatches: ["#a9c3a0", "#3f8a5a", "#6b6b3a"] },
      { slug: "vives", label: "Jaune, couleurs pop", points: { streetwear: 2, casual: 1 }, colors: ["jaune", "dore"], swatches: ["#f3dc7a", "#e9c23d", "#e8873a"] },
    ],
  },
  {
    key: "priorite",
    title: "Quand tu t'habilles, le plus important c'est…",
    help: "Il n'y a pas de mauvaise réponse.",
    options: [
      { slug: "confort", label: "Être à l'aise toute la journée", points: { casual: 2, streetwear: 1 } },
      { slug: "allure", label: "Être élégante", points: { chic: 2 } },
      { slug: "simplicite", label: "Ne pas avoir à réfléchir", points: { minimaliste: 2, casual: 1 } },
      { slug: "original", label: "Avoir un look qui sort du lot", points: { boheme: 1, streetwear: 2 } },
      { slug: "feminite", label: "Me sentir féminine", points: { boheme: 2, chic: 1 } },
    ],
  },
  {
    key: "evenement",
    title: "Tu cherches une tenue pour…",
    help: "On te montrera d'abord des looks pour cette occasion.",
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
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (!value) return undefined;
    // Plusieurs réponses : séparées par des virgules, ex. couleurs=neutres,douces
    const picked = (q.multiple ? value.split(",") : [value]).filter((v) => q.options.some((o) => o.slug === v));
    if (picked.length === 0) return undefined;
    answers[q.key] = [...new Set(picked)].join(",");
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
};

export type QuizResult = {
  style: StyleSlug;
  second?: StyleSlug; // un deuxième style proche, quand il compte presque autant
  colors: ColorFamily[];
  looks: Look[]; // looks proposés, du plus adapté au moins adapté
  secondLooks: Look[];
  relaxed: ("evenement" | "budget")[]; // critères qu'on a dû assouplir faute de looks
};

const ORDER: StyleSlug[] = ["casual", "chic", "minimaliste", "boheme", "streetwear"];

export function scoreStyles(answers: QuizAnswers): { slug: StyleSlug; score: number }[] {
  const scores = Object.fromEntries(ORDER.map((s) => [s, 0])) as Record<StyleSlug, number>;
  for (const key of ["tenue", "couleurs", "priorite"] as const) {
    const options = picked(answers, key);
    for (const o of options) {
      // Avec plusieurs couleurs, la question compte autant qu'avec une seule.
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

function forEvent(look: Look, event: string) {
  // Ancien lien « tous-les-jours » : c'est maintenant l'occasion Quotidien.
  if (event === "tous-les-jours") return look.events.includes("quotidien");
  return look.events.includes(event);
}

function rank(looks: Look[], colors: ColorFamily[]) {
  const colorScore = (look: Look) => look.articles.filter((a) => a.colorFamily && colors.includes(a.colorFamily)).length / look.articles.length;
  return [...looks].sort(
    (a, b) =>
      Number(Boolean(b.photo)) - Number(Boolean(a.photo)) ||
      colorScore(b) - colorScore(a) ||
      b.buzz - a.buzz,
  );
}

export function quizResult(answers: QuizAnswers, allLooks: Look[], count = 9): QuizResult {
  const [best, next] = scoreStyles(answers);
  const second = next.score >= best.score - 1 && next.score > 0 ? next.slug : undefined;
  const colors = [...new Set(picked(answers, "couleurs").flatMap((o) => o.colors ?? []))];

  // D'abord les looks qui collent à tout (style, occasion, budget), puis on
  // complète avec les plus proches pour toujours proposer assez de tenues.
  const pick = (style: StyleSlug, n: number) => {
    const ofStyle = allLooks.filter((l) => l.style === style);
    const tiers = [
      ofStyle.filter((l) => forEvent(l, answers.evenement) && inBudget(l, answers.budget)),
      ofStyle.filter((l) => forEvent(l, answers.evenement)),
      ofStyle.filter((l) => inBudget(l, answers.budget)),
      ofStyle,
    ];
    const seen = new Set<string>();
    const list: Look[] = [];
    for (const tier of tiers) {
      for (const look of rank(tier, colors)) {
        if (list.length >= n) break;
        if (!seen.has(look.id)) {
          seen.add(look.id);
          list.push(look);
        }
      }
    }
    const relaxed: QuizResult["relaxed"] = [];
    if (tiers[0].length < Math.min(n, 3)) {
      if (tiers[1].length < 3) relaxed.push("evenement");
      if (tiers[2].length < 3 || tiers[1].length >= 3) relaxed.push("budget");
    }
    return { looks: list, relaxed };
  };

  const main = pick(best.slug, count);
  return {
    style: best.slug,
    second,
    colors,
    looks: main.looks,
    secondLooks: second ? pick(second, 3).looks : [],
    relaxed: main.relaxed,
  };
}

export function answerLabel(key: QuizQuestion["key"], value: string) {
  return value
    .split(",")
    .map((slug) => option(key, slug).label)
    .join(" + ");
}
