import type { HotspotItem } from "@/components/CreationPhotoView";
import { creationItemLink } from "@/lib/creation-links";
import { itemCategories, outlineCenter, outlinePath, type Creation } from "@/lib/creation-types";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export const creationPhoto = (id: string) => `/api/photos/${id}`;

export function hotspotItems(creation: Creation): HotspotItem[] {
  return creation.items.map((item) => {
    const link = creationItemLink(item);
    return {
      name: item.name,
      category: itemCategories[item.category],
      price: item.price === null ? null : euro.format(item.price),
      href: link.href,
      label: link.label,
      path: item.outline ? outlinePath(item.outline) : null,
      center: item.outline ? outlineCenter(item.outline) : null,
      photo: item.photoId ? creationPhoto(item.photoId) : null,
    };
  });
}

export function creationTotal(creation: Creation): number {
  return creation.items.reduce((sum, i) => sum + (i.price ?? 0), 0);
}

export { euro };
