import { whyItWorks } from "@/data/why";
import type { ColorFamily, Look } from "@/lib/types";

// Phrase « Pourquoi ça marche » d'un look : celle écrite à la main dans
// src/data/why.ts, sinon une phrase simple tirée des couleurs des articles.
const neutrals: ColorFamily[] = ["noir", "blanc", "beige", "marron", "gris"];

export function whyLookWorks(look: Omit<Look, "why">): string {
  const written = whyItWorks[look.id];
  if (written) return written;

  const families = look.articles.map((a) => a.colorFamily).filter((c): c is ColorFamily => Boolean(c));
  const distinct = [...new Set(families)];
  const colors = distinct.filter((c) => !neutrals.includes(c) && c !== "dore");
  if (distinct.length === 1) {
    return "Une seule couleur de la tête aux pieds : la silhouette paraît plus longue et la tenue toujours pensée.";
  }
  if (colors.length === 0) {
    return "Uniquement des couleurs neutres : elles vont toutes ensemble, on peut les mélanger sans risque.";
  }
  if (colors.length === 1) {
    const repeated = families.filter((c) => c === colors[0]).length > 1;
    return repeated
      ? "Une seule couleur vive, répétée deux fois, et des neutres autour : la tenue reste cohérente."
      : "Une seule couleur vive et des neutres autour : la couleur ressort sans fatiguer l'œil.";
  }
  return "Peu de couleurs, qui se répondent d'une pièce à l'autre : c'est ce qui rend la tenue harmonieuse.";
}
