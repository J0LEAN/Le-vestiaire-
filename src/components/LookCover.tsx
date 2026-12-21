import { CoverPhoto } from "@/components/CoverPhoto";
import { LookPhotos } from "@/components/LookPhotos";
import { viaOurServer } from "@/lib/image-proxy";
import { outfitArticles } from "@/lib/outfit";
import { productImage } from "@/lib/shops";
import type { Look } from "@/lib/types";

// Image d'un look dans les listes : la photo de la tenue portée quand le look
// en a une, sinon la mosaïque des photos d'articles.
// Si la photo ne charge vraiment pas :
// - onError="hide" (cartes des listes) : la carte du look disparaît ;
// - onError="mosaic" (grandes mises en avant) : les photos des pièces la remplacent.
export function LookCover({
  look,
  priority = false,
  width = 640,
  onError = "hide",
}: {
  look: Look;
  priority?: boolean;
  width?: number;
  onError?: "hide" | "mosaic";
}) {
  if (!look.photo) return <LookPhotos articles={look.articles} priority={priority} />;
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-[1.1rem] bg-mist">
      <CoverPhoto
        src={productImage(look.photo.url, width)}
        proxySrc={viaOurServer(look.photo.url, width)}
        alt={look.title}
        priority={priority}
        fallback={
          onError === "mosaic" ? (
            <div className="grid h-full place-items-center p-2">
              <LookPhotos articles={look.articles} />
            </div>
          ) : undefined
        }
        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink/70 px-3 py-1 text-xs font-bold text-white backdrop-blur">
        {outfitArticles(look).length} pièces
      </span>
    </div>
  );
}
