import { ProductPhoto } from "@/components/ProductPhoto";
import { colorName, materialName } from "@/lib/filters";
import type { LookReason, ProductRecommendation, ProductReason } from "@/lib/recommend";
import { articleUrl, shops } from "@/lib/shops";
import type { ColorFamily, Style } from "@/lib/types";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

function colorList(colors: ColorFamily[]) {
  const names = colors.map((c) => colorName(c)?.toLowerCase()).filter(Boolean) as string[];
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} et ${names[names.length - 1]}`;
}

// La petite phrase « pourquoi on te le propose » sous chaque look.
export function lookReasonText(reason: LookReason, styles: Style[]): string | undefined {
  switch (reason.kind) {
    case "comme":
      return `Comme « ${reason.look.title} », que tu as ${reason.how === "enregistre" ? "enregistré" : "aimé"}`;
    case "membres":
      return `Aimé par ${reason.count} membres qui ont les mêmes goûts que toi`;
    case "style":
      return `Parce que tu aimes le style ${styles.find((s) => s.slug === reason.style)?.name ?? reason.style}`;
    case "couleurs":
      return `Dans tes couleurs : ${colorList(reason.colors)}`;
    case "tendance":
      return undefined;
  }
}

function productReasonText(reason: ProductReason): string {
  if (reason.kind === "ressemble") return `Ressemble à une pièce de « ${reason.look.title} »`;
  const material = reason.material ? materialName(reason.material)?.toLowerCase() : undefined;
  if (reason.colors.length && material) return `${colorName(reason.colors[0])} et en ${material}, comme tu aimes`;
  if (reason.colors.length) return `Dans tes couleurs : ${colorList(reason.colors)}`;
  if (material) return `En ${material}, comme les pièces que tu aimes`;
  return "Va avec les looks que tu aimes";
}

// Grille de pièces recommandées, chacune avec un lien vers la boutique.
export function ProductPicks({ picks }: { picks: ProductRecommendation[] }) {
  return (
    <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {picks.map(({ product, article, reason }) => {
        const shop = shops[product.shop];
        return (
          <li key={product.id}>
            <a
              href={articleUrl(article)}
              target="_blank"
              rel="sponsored noopener"
              className="lv-card glass flex h-full flex-col gap-2 rounded-[1.5rem] p-2.5"
            >
              <ProductPhoto article={article} width={360} className="aspect-[3/4] w-full rounded-[1.1rem]" />
              <span className="flex flex-1 flex-col gap-1.5 px-1 pb-1">
                <span className="line-clamp-2 text-sm font-bold leading-snug">{product.name}</span>
                <span className="flex flex-wrap items-center gap-1.5 text-sm">
                  <span
                    className="rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-white"
                    style={{ backgroundColor: shop.color }}
                  >
                    {shop.name}
                  </span>
                  <span className="font-bold">{euro.format(product.price)}</span>
                </span>
                <span className="mt-auto text-xs font-bold leading-snug text-rose">♥ {productReasonText(reason)}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
