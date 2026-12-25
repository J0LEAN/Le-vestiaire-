import "server-only";
import { colorFilters } from "@/lib/filters";
import { pool } from "@/lib/db";
import { pieceKinds } from "@/lib/match";
import { MAX_ITEMS, MAX_PHOTO_LENGTH, type WardrobeItem, type WardrobePiece } from "@/lib/wardrobe";

// La garde-robe des membres, dans la base. Sans compte, elle reste dans le
// navigateur : voir src/lib/guest-wardrobe.ts.

const PHOTO = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const ID = /^[0-9a-f-]{36}$/;

export function isPiece(value: unknown): value is WardrobePiece {
  const piece = value as Partial<WardrobePiece> | null;
  return pieceKinds.some((k) => k.slug === piece?.kind) && colorFilters.some((c) => c.slug === piece?.color);
}

export async function getWardrobe(userId: string): Promise<WardrobeItem[]> {
  const { rows } = await pool.query<WardrobeItem>(
    "select id, kind, color, photo from wardrobe_item where user_id = $1 order by created_at desc, id",
    [userId],
  );
  return rows.filter(isPiece);
}

// Ajoute des vêtements. Renvoie false si la garde-robe est pleine ou l'envoi incorrect.
export async function addToWardrobe(userId: string, input: unknown): Promise<boolean> {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_ITEMS) return false;
  const items = input.filter((item): item is WardrobeItem => isPiece(item) && ID.test((item as WardrobeItem).id));
  if (items.length !== input.length) return false;
  const { rows } = await pool.query<{ n: string }>("select count(*) as n from wardrobe_item where user_id = $1", [userId]);
  if (Number(rows[0].n) + items.length > MAX_ITEMS) return false;
  for (const { id, kind, color, photo } of items) {
    const safePhoto = typeof photo === "string" && photo.length <= MAX_PHOTO_LENGTH && PHOTO.test(photo) ? photo : null;
    await pool.query(
      "insert into wardrobe_item (id, user_id, kind, color, photo) values ($1, $2, $3, $4, $5) on conflict do nothing",
      [id, userId, kind, color, safePhoto],
    );
  }
  return true;
}

export async function removeFromWardrobe(userId: string, id: string) {
  await pool.query("delete from wardrobe_item where user_id = $1 and id = $2", [userId, id]);
}
