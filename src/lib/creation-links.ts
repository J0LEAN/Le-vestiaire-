import { affiliateUrl } from "@/lib/affiliate";
import { shopFromUrl, siteName, type CreationItem } from "@/lib/creation-types";
import { shops } from "@/lib/shops";
import type { ShopId } from "@/lib/types";

// Boutique proposée quand la personne n'a pas mis de lien pour un article :
// on y cherche l'article par son nom.
const SEARCH_SHOP: ShopId = "shein";

// Lien « Acheter » d'un article d'un look créé par un membre.
export function creationItemLink(item: Pick<CreationItem, "name" | "url">): { href: string; label: string } {
  if (item.url) {
    const shop = shopFromUrl(item.url);
    return {
      href: shop ? affiliateUrl(shop, item.url) : item.url,
      label: `Acheter sur ${shop ? shops[shop].name : siteName(item.url)}`,
    };
  }
  const shop = shops[SEARCH_SHOP];
  return {
    href: affiliateUrl(SEARCH_SHOP, shop.search(encodeURIComponent(item.name))),
    label: `Chercher sur ${shop.name}`,
  };
}
