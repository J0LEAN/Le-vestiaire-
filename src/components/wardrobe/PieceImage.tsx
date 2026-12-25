import { Garment } from "@/components/Garment";
import { colorFilters, colorName } from "@/lib/filters";
import { pieceKinds } from "@/lib/match";
import type { Article, Shape } from "@/lib/types";
import type { WardrobeItem } from "@/lib/wardrobe";

export function pieceLabel({ kind, color }: Pick<WardrobeItem, "kind" | "color">) {
  return `${pieceKinds.find((k) => k.slug === kind)?.name} · ${colorName(color)}`;
}

// Un vêtement de la garde-robe : sa photo, ou un dessin de la bonne couleur.
export function PieceImage({ item }: { item: WardrobeItem }) {
  if (item.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.photo} alt={pieceLabel(item)} className="aspect-[4/5] w-full rounded-[1.1rem] bg-mist object-cover" />;
  }
  const swatch = item.color === "dore" ? "#d9b86a" : colorFilters.find((c) => c.slug === item.color)!.swatch;
  const drawing: Article = {
    id: item.id, name: "", category: "haut", shop: "asos", color: swatch,
    shape: pieceKinds.find((k) => k.slug === item.kind)!.icon as Shape,
  };
  return (
    <span role="img" aria-label={pieceLabel(item)} className="grid aspect-[4/5] w-full place-items-center rounded-[1.1rem] bg-mist">
      <Garment article={drawing} className="h-3/5 w-3/5" />
    </span>
  );
}
