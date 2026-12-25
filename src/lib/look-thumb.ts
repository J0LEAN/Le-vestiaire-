import { lookTotal } from "@/lib/filters";
import { viaOurServer } from "@/lib/image-proxy";
import { productImage } from "@/lib/shops";
import type { Look } from "@/lib/types";

// L'essentiel d'un look pour une petite carte affichée par le navigateur.
export type LookThumb = { id: string; slug: string; title: string; total: number; src: string; proxySrc: string };

// Ce que le navigateur retient d'un vote : « 0 » ou « 1 » (tenue choisie), ou « createur ».
export const voteStorageKey = (id: string) => `vestiaire:vote:${id}`;

export function toThumb(look: Look, width = 640): LookThumb | null {
  if (!look.photo) return null;
  const { id, slug, title, photo } = look;
  return { id, slug, title, total: lookTotal(look), src: productImage(photo.url, width), proxySrc: viaOurServer(photo.url, width) };
}
