import { ProductPhotoClient } from "@/components/ProductPhotoClient";
import type { Article } from "@/lib/types";

// Ce dont la photo a besoin (et le dessin de secours) : rien de plus n'est
// envoyé au navigateur, sinon chaque photo emporterait toute la fiche de
// l'article et la page des looks deviendrait très lourde.
export type PhotoArticle = Pick<Article, "name" | "imageUrl" | "shape" | "color" | "accent" | "pattern">;

export function ProductPhoto({
  article,
  ...props
}: {
  article: Article;
  width?: number;
  className?: string;
  priority?: boolean;
}) {
  const { name, imageUrl, shape, color, accent, pattern } = article;
  return <ProductPhotoClient article={{ name, imageUrl, shape, color, accent, pattern }} {...props} />;
}
