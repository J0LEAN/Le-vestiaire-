import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import { products } from "@/data/products";
import { CHECKS_TAG } from "@/lib/catalogue-status";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { checkProduct, plausiblePrice, type CheckResult } from "@/lib/verify-product";

// Vérification de tous les articles du catalogue, lancée chaque nuit par
// Vercel (voir vercel.json). Pour chaque article : encore en vente ? en stock ?
// à quel prix ? Les résultats vont dans la table product_check, puis le site
// les applique aux looks (src/lib/catalogue-live.ts).
//
// Les articles vérifiés depuis le plus longtemps passent en premier : si la
// nuit ne suffit pas, la suite est vérifiée la nuit suivante.

export const maxDuration = 300;

const TIME_BUDGET_MS = 240_000; // on s'arrête avant la limite de Vercel
const PARALLEL = 8; // requêtes en même temps, toutes boutiques confondues
const PER_SHOP = 2; // et au plus 2 à la fois chez une même boutique, pour rester poli
const PAUSE_MS = 400; // pause entre deux pages d'une même boutique
const MIN_HOURS_BETWEEN_RUNS = 12;
// Une boutique qui refuse 3 fois de suite (anti-robot) : on n'insiste pas cette nuit.
const MAX_BLOCKED_IN_A_ROW = 3; // sans CRON_SECRET, on refuse de relancer trop souvent

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function authorized(request: Request): boolean | "rate-limit" {
  const secret = process.env.CRON_SECRET;
  // Vercel envoie « Authorization: Bearer <CRON_SECRET> » quand CRON_SECRET est réglé.
  if (secret) return request.headers.get("authorization") === `Bearer ${secret}`;
  // Sans secret, tout le monde peut appeler l'adresse : on limite à une vérification toutes les 12 h.
  return "rate-limit";
}

async function save(productId: string, url: string, result: CheckResult, cataloguePrice: number) {
  const price = plausiblePrice(result.price, cataloguePrice) ?? null;
  if (result.state === "blocked" || result.state === "unknown") {
    // On ne sait pas : on garde l'état précédent, on note seulement la tentative.
    await pool.query(
      `insert into product_check (product_id, url, state, streak, last_result, detail)
       values ($1, $2, 'ok', 0, $3, $4)
       on conflict (product_id) do update
         set checked_at = now(), last_result = excluded.last_result, detail = excluded.detail`,
      [productId, url, result.state, result.detail],
    );
    return;
  }
  await pool.query(
    `insert into product_check (product_id, url, state, price, streak, seen_at, last_result, detail)
     values ($1, $2, $3, $4, 1, case when $3 = 'ok' then now() end, $3, $5)
     on conflict (product_id) do update set
       streak = case when product_check.state = excluded.state and product_check.url = excluded.url
                     then product_check.streak + 1 else 1 end,
       state = excluded.state,
       url = excluded.url,
       price = coalesce(excluded.price, product_check.price),
       seen_at = coalesce(excluded.seen_at, product_check.seen_at),
       checked_at = now(),
       last_result = excluded.last_result,
       detail = excluded.detail`,
    [productId, url, result.state, price, result.detail],
  );
}

export async function GET(request: Request) {
  await connection(); // jamais pendant la construction du site : seulement quand on appelle l'adresse
  if (!isDatabaseConfigured) return Response.json({ error: "Pas de base de données" }, { status: 503 });
  const auth = authorized(request);
  if (auth === false) return Response.json({ error: "Non autorisé" }, { status: 401 });

  if (auth === "rate-limit") {
    const { rows } = await pool.query<{ recent: boolean }>(
      `select exists(select 1 from product_check_run
                      where started_at > now() - make_interval(hours => $1)) as recent`,
      [MIN_HOURS_BETWEEN_RUNS],
    );
    if (rows[0]?.recent) return Response.json({ skipped: "Vérification déjà faite il y a moins de 12 h" });
  }

  const started = Date.now();
  const run = await pool.query<{ id: number }>("insert into product_check_run default values returning id");

  // Les articles jamais vérifiés, puis ceux vérifiés depuis le plus longtemps.
  const { rows: last } = await pool.query<{ product_id: string; checked_at: Date }>(
    "select product_id, checked_at from product_check",
  );
  const lastChecked = new Map(last.map((r) => [r.product_id, r.checked_at.getTime()]));
  const queue = Object.values(products).sort(
    (a, b) => (lastChecked.get(a.id) ?? 0) - (lastChecked.get(b.id) ?? 0),
  );

  const summary: Record<string, number> = { ok: 0, out_of_stock: 0, gone: 0, blocked: 0, unknown: 0, priceChanged: 0, skipped: 0 };
  const blockedInARow = new Map<string, number>();
  const skippedShops = new Set<string>();
  const changes: string[] = [];
  const busy = new Map<string, number>();

  async function worker() {
    while (Date.now() - started < TIME_BUDGET_MS) {
      // Le prochain article d'une boutique qui n'est pas déjà occupée.
      const i = queue.findIndex((p) => (busy.get(new URL(p.url).host) ?? 0) < PER_SHOP);
      if (i < 0) {
        if (queue.length === 0) return;
        await sleep(100);
        continue;
      }
      const [product] = queue.splice(i, 1);
      const host = new URL(product.url).host;
      busy.set(host, (busy.get(host) ?? 0) + 1);
      try {
        const result = await checkProduct(product.url);
        summary[result.state]++;
        blockedInARow.set(host, result.state === "blocked" ? (blockedInARow.get(host) ?? 0) + 1 : 0);
        if ((blockedInARow.get(host) ?? 0) >= MAX_BLOCKED_IN_A_ROW && !skippedShops.has(host)) {
          skippedShops.add(host);
          for (let j = queue.length - 1; j >= 0; j--) {
            if (new URL(queue[j].url).host === host) {
              queue.splice(j, 1);
              summary.skipped++;
            }
          }
        }
        const price = plausiblePrice(result.price, product.price);
        if (result.state === "ok" && price !== undefined && Math.abs(price - product.price) >= 0.5) {
          summary.priceChanged++;
          changes.push(`${product.id} : ${product.price} € → ${price} €`);
        }
        if (result.state === "gone" || result.state === "out_of_stock") changes.push(`${product.id} : ${result.detail}`);
        await save(product.id, product.url, result, product.price);
        await sleep(PAUSE_MS);
      } finally {
        busy.set(host, (busy.get(host) ?? 1) - 1);
      }
    }
  }

  await Promise.all(Array.from({ length: PARALLEL }, worker));
  const checked = Object.values(products).length - queue.length - summary.skipped;
  const report = { checked, remaining: queue.length, blockedShops: [...skippedShops], seconds: Math.round((Date.now() - started) / 1000), ...summary, changes };

  await pool.query("update product_check_run set finished_at = now(), summary = $2 where id = $1", [run.rows[0].id, report]);
  // Les pages reprennent les nouveaux prix et remplacements à la prochaine visite.
  revalidateTag(CHECKS_TAG, "max");
  return Response.json(report);
}
