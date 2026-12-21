import { addWardrobeAction } from "@/app/actions/wardrobe";
import { readGuestWardrobe, writeGuestWardrobe } from "@/lib/guest-wardrobe";
import type { WardrobeItem } from "@/lib/wardrobe";

export type NewPiece = Omit<WardrobeItem, "id">;

// Garde un vêtement : dans le compte si la personne est connectée, sinon dans son navigateur.
export async function savePiece(piece: NewPiece, signedIn: boolean): Promise<WardrobeItem | null> {
  const item: WardrobeItem = { ...piece, id: crypto.randomUUID() };
  const ok = signedIn ? (await addWardrobeAction([item])).ok : writeGuestWardrobe([item, ...readGuestWardrobe()]);
  return ok ? item : null;
}
