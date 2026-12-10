import type { Article } from "@/lib/types";

const categoryLabels: Record<Article["category"], string> = {
  haut: "Haut",
  bas: "Bas",
  robe: "Robe",
  veste: "Veste",
  chaussures: "Chaussures",
  sac: "Sac",
  accessoire: "Accessoire",
};

// Vignette d'un article : sa photo si elle existe, sinon un aplat de couleur.
// compact : vignette sans étiquette, pour les petites listes.
export function ArticleSwatch({ article, compact = false }: { article: Article; compact?: boolean }) {
  return (
    <div
      className="relative aspect-square overflow-hidden"
      style={{ backgroundColor: article.color }}
    >
      {article.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.imageUrl} alt={article.name} className="h-full w-full object-cover" />
      )}
      {!compact && (
        <span className="absolute bottom-2 left-2 rounded-full bg-cream/85 px-2 py-0.5 text-[11px] text-ink">
          {categoryLabels[article.category]}
        </span>
      )}
    </div>
  );
}
