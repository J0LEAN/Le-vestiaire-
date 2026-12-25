import type { Article, Look } from "@/lib/types";

// La tenue complète : les pièces de la photo, puis celles que Petit cintre
// propose pour la compléter (voir src/lib/completer.ts).
export function outfitArticles(look: Look): Article[] {
  return look.completions ? [...look.articles, ...look.completions] : look.articles;
}
