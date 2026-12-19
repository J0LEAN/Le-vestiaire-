import { LookPhotos } from "@/components/LookPhotos";
import { productImage } from "@/lib/shops";
import type { Look } from "@/lib/types";

// Image d'un look dans les listes : la photo de la tenue portée quand le look
// en a une, sinon la mosaïque des photos d'articles.
export function LookCover({ look, priority = false, width = 640 }: { look: Look; priority?: boolean; width?: number }) {
  if (!look.photo) return <LookPhotos articles={look.articles} priority={priority} />;
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-[1.1rem] bg-mist">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={productImage(look.photo.url, width)}
        alt={look.title}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-ink/70 px-3 py-1 text-xs font-bold text-white backdrop-blur">
        {look.articles.length} pièces
      </span>
    </div>
  );
}
