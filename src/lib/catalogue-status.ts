import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ProductChecks } from "@/lib/catalogue-live";
import { isDatabaseConfigured, pool } from "@/lib/db";

// Résultats de la vérification de la nuit, lus dans la base.
// Gardés en cache ; la vérification vide ce cache quand elle a fini.
export const CHECKS_TAG = "verification-articles";

export async function getProductChecks(): Promise<ProductChecks> {
  "use cache";
  cacheLife("hours");
  cacheTag(CHECKS_TAG);
  if (!isDatabaseConfigured) return {};
  try {
    const { rows } = await pool.query<{
      product_id: string;
      state: "ok" | "out_of_stock" | "gone";
      price: string | null;
      streak: number;
      seen_at: Date | null;
    }>("select product_id, state, price, streak, seen_at from product_check");
    return Object.fromEntries(
      rows.map((r) => [
        r.product_id,
        {
          state: r.state,
          price: r.price === null ? null : Number(r.price),
          streak: r.streak,
          seenAt: r.seen_at ? r.seen_at.toISOString() : null,
        },
      ]),
    );
  } catch (error) {
    // Table pas encore créée, base injoignable : on affiche le catalogue tel quel.
    console.error("Lecture des vérifications d'articles impossible :", error);
    return {};
  }
}

// Photos mortes relevées par la vérification de la nuit (src/app/api/verifier-photos),
// avec leur nouvelle adresse quand elle a été retrouvée (sinon null).
export async function getBrokenImages(): Promise<[url: string, replacement: string | null][]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CHECKS_TAG);
  if (!isDatabaseConfigured) return [];
  try {
    const { rows } = await pool.query<{ url: string; replacement: string | null }>(
      "select url, replacement from image_check where state = 'broken'",
    );
    return rows.map((r) => [r.url, r.replacement]);
  } catch (error) {
    console.error("Lecture des vérifications de photos impossible :", error);
    return [];
  }
}
