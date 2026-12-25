import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import { looks } from "@/data/looks";
import { products } from "@/data/products";
import { CHECKS_TAG } from "@/lib/catalogue-status";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { checkImage, findMovedPhoto } from "@/lib/verify-image";

// Vérification de toutes les photos du site, lancée chaque nuit par Vercel
// (voir vercel.json) : photos de looks portés et photos d'articles.
// Photo morte : on cherche d'abord sa nouvelle adresse sur la fiche boutique
// (Shopify renomme parfois les photos) et le site l'utilise. Sinon, le look est
// retiré des listes (src/lib/looks.ts) et l'article montre le dessin du vêtement.
//
// Pour vérifier à la main : ouvrir /api/verifier-photos (au plus une fois
// toutes les 12 h sans CRON_SECRET).

export const maxDuration = 300;

const TIME_BUDGET_MS = 240_000;
const PARALLEL = 8;
const MIN_HOURS_BETWEEN_RUNS = 12;

function authorized(request: Request): boolean | "rate-limit" {
  const secret = process.env.CRON_SECRET;
  if (secret) return request.headers.get("authorization") === `Bearer ${secret}`;
  return "rate-limit";
}

export async function GET(request: Request) {
  await connection(); // jamais pendant la construction du site
  if (!isDatabaseConfigured) return Response.json({ error: "Pas de base de données" }, { status: 503 });
  const auth = authorized(request);
  if (auth === false) return Response.json({ error: "Non autorisé" }, { status: 401 });

  if (auth === "rate-limit") {
    const { rows } = await pool.query<{ recent: boolean }>(
      `select exists(select 1 from image_check
                      where checked_at > now() - make_interval(hours => $1)) as recent`,
      [MIN_HOURS_BETWEEN_RUNS],
    );
    if (rows[0]?.recent) return Response.json({ skipped: "Vérification déjà faite il y a moins de 12 h" });
  }

  const started = Date.now();
  // Photos des looks d'abord (une carte vide se voit tout de suite), puis celles des articles.
  const urls = [
    ...new Set([
      ...looks.flatMap((look) => (look.photo ? [look.photo.url] : [])),
      ...Object.values(products).map((p) => p.imageUrl),
    ]),
  ].filter(Boolean);
  const queue = [...urls];
  // Les fiches boutique où retrouver chaque photo si elle a changé d'adresse.
  const pages = new Map<string, string[]>();
  const addPage = (url: string, page: string | undefined) => {
    if (!page) return;
    const list = pages.get(url) ?? [];
    if (!list.includes(page)) list.push(page);
    pages.set(url, list);
  };
  for (const p of Object.values(products)) addPage(p.imageUrl, p.url);
  for (const look of looks) {
    if (!look.photo) continue;
    for (const a of look.articles) addPage(look.photo.url, a.productId ? products[a.productId]?.url : undefined);
  }
  const summary = { ok: 0, broken: 0, unknown: 0 };
  const broken: string[] = [];

  async function worker() {
    while (queue.length && Date.now() - started < TIME_BUDGET_MS) {
      const url = queue.shift()!;
      const result = await checkImage(url);
      summary[result.state]++;
      if (result.state === "unknown") {
        // On ne sait pas : on garde l'état précédent.
        await pool.query(
          `insert into image_check (url, state, streak, detail) values ($1, 'ok', 0, $2)
           on conflict (url) do update set checked_at = now(), detail = excluded.detail`,
          [url, result.detail],
        );
        continue;
      }
      let replacement: string | null = null;
      if (result.state === "broken") {
        replacement = (await findMovedPhoto(url, pages.get(url) ?? [])) ?? null;
        broken.push(`${url} : ${result.detail}${replacement ? ` → retrouvée : ${replacement}` : ""}`);
      }
      await pool.query(
        `insert into image_check (url, state, streak, detail, replacement) values ($1, $2, 1, $3, $4)
         on conflict (url) do update set
           streak = case when image_check.state = excluded.state then image_check.streak + 1 else 1 end,
           state = excluded.state, checked_at = now(), detail = excluded.detail, replacement = excluded.replacement`,
        [url, result.state, result.detail, replacement],
      );
    }
  }

  await Promise.all(Array.from({ length: PARALLEL }, worker));
  revalidateTag(CHECKS_TAG, "max");
  return Response.json({
    checked: urls.length - queue.length,
    remaining: queue.length,
    seconds: Math.round((Date.now() - started) / 1000),
    ...summary,
    broken,
  });
}
