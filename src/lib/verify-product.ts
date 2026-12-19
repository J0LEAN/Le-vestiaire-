// Vérification d'un article chez la boutique : est-il encore vendu, en stock,
// et à quel prix ? Utilisé chaque nuit par /api/verifier-articles.
//
// Deux façons de lire une page produit :
// - boutiques Shopify (Balzac, Rouje, Musier, Motel Rocks…) : l'adresse
//   <page produit>.js renvoie la fiche en JSON (prix, disponibilité) ;
// - les autres : on lit la page et ses données « schema.org » (le bloc
//   que les boutiques écrivent pour Google : prix, InStock / OutOfStock).
//
// Certaines boutiques bloquent les robots (ASOS, Zalando, COS, Mango…).
// Dans ce cas le résultat est « blocked » : on ne touche à rien, l'article
// garde son dernier prix connu. On ne déclare un article disparu que sur
// un signal net (page introuvable, ou redirection vers une autre page).

export type CheckState =
  | "ok" // en vente, en stock
  | "out_of_stock" // la page existe, mais plus aucune taille disponible
  | "gone" // la page produit n'existe plus
  | "blocked" // la boutique refuse les robots : on ne sait pas
  | "unknown"; // page lue, mais sans prix ni disponibilité

export type CheckResult = {
  state: CheckState;
  price?: number; // prix en euros, si on l'a lu
  detail: string; // explication courte (code HTTP, raison…)
};

const HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "accept-language": "fr-FR,fr;q=0.9",
};
const TIMEOUT_MS = 10_000;

const round = (n: number) => Math.round(n * 100) / 100;

export function isShopifyProductUrl(url: string): boolean {
  try {
    return /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?products\/[^/]+\/?$/i.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

async function get(url: string, accept: string): Promise<Response> {
  return fetch(url, {
    headers: { ...HEADERS, accept },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
}

function blockedOrGone(status: number): CheckResult | undefined {
  if (status === 404 || status === 410) return { state: "gone", detail: `page introuvable (${status})` };
  if (status === 401 || status === 403 || status === 429 || status >= 500)
    return { state: "blocked", detail: `la boutique refuse (${status})` };
  if (status !== 200) return { state: "unknown", detail: `réponse ${status}` };
  return undefined;
}

// ——— Shopify ———

type ShopifyVariant = { available?: boolean; price?: number };
type ShopifyProduct = { available?: boolean; price?: number; price_min?: number; variants?: ShopifyVariant[] };

export function readShopifyProduct(data: ShopifyProduct): CheckResult {
  const variants = data.variants ?? [];
  const inStock = variants.filter((v) => v.available);
  const available = data.available ?? inStock.length > 0;
  // Les prix Shopify sont en centimes.
  const cents = inStock.length > 0 ? Math.min(...inStock.map((v) => v.price ?? Infinity)) : (data.price_min ?? data.price);
  const price = typeof cents === "number" && Number.isFinite(cents) ? round(cents / 100) : undefined;
  return available
    ? { state: "ok", price, detail: "fiche Shopify" }
    : { state: "out_of_stock", price, detail: "fiche Shopify : plus aucune taille" };
}

async function checkShopify(url: string): Promise<CheckResult> {
  const clean = url.split(/[?#]/)[0].replace(/\/$/, "");
  // Prix de la boutique française, en euros (sinon Shopify devine le pays d'après l'adresse du robot).
  const res = await get(`${clean}.js?country=FR&currency=EUR`, "application/json");
  const bad = blockedOrGone(res.status);
  if (bad) return bad;
  // Un produit supprimé redirige parfois vers l'accueil ou une collection.
  if (looksLikeGate(url, res.url)) return { state: "blocked", detail: "page anti-robot" };
  if (!/\/products\//.test(new URL(res.url).pathname))
    return { state: "gone", detail: "redirigé hors de la fiche produit" };
  try {
    return readShopifyProduct((await res.json()) as ShopifyProduct);
  } catch {
    return { state: "unknown", detail: "fiche Shopify illisible" };
  }
}

// ——— Pages produit classiques (schema.org) ———

type Offer = { price?: number; currency?: string; availability?: string };

function collectOffers(node: unknown, out: Offer[]) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const n of node) collectOffers(n, out);
    return;
  }
  const o = node as Record<string, unknown>;
  const type = String(o["@type"] ?? "");
  if (/Offer$/.test(type)) {
    const raw = o.price ?? o.lowPrice;
    const price = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.replace(",", ".")) : NaN;
    out.push({
      price: Number.isFinite(price) && price > 0 ? price : undefined,
      currency: typeof o.priceCurrency === "string" ? o.priceCurrency : undefined,
      availability: typeof o.availability === "string" ? o.availability : undefined,
    });
  }
  for (const value of Object.values(o)) if (value && typeof value === "object") collectOffers(value, out);
}

const OUT = /(OutOfStock|SoldOut|Discontinued|out_of_stock|outofstock)/i;
const IN = /(InStock|LimitedAvailability|PreOrder|PreSale|OnlineOnly|InStoreOnly|in_stock|instock)/i;

export function readProductPage(html: string): CheckResult {
  const offers: Offer[] = [];
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collectOffers(JSON.parse(m[1].trim()), offers);
    } catch {
      // bloc mal écrit : on passe au suivant
    }
  }
  // Microdonnées (<meta itemprop="price" content="45">), utilisées par Jonak par exemple.
  if (offers.length === 0) {
    const price = html.match(/itemprop=["']price["'][^>]*content=["']([\d.,]+)["']/i)?.[1];
    const availability = html.match(/itemprop=["']availability["'][^>]*content=["']([^"']+)["']/i)?.[1]
      ?? html.match(/itemprop=["']availability["'][^>]*href=["']([^"']+)["']/i)?.[1];
    if (price || availability)
      offers.push({ price: price ? Number(price.replace(",", ".")) : undefined, currency: "EUR", availability });
  }
  if (offers.length === 0) return { state: "unknown", detail: "pas de prix lisible sur la page" };

  // Prix en euros seulement (certaines boutiques affichent une autre devise aux robots).
  const euro = offers.filter((o) => o.price !== undefined && (!o.currency || o.currency === "EUR"));
  const inStock = offers.filter((o) => o.availability && IN.test(o.availability));
  const outOfStock = offers.filter((o) => o.availability && OUT.test(o.availability));
  const pricesOf = (list: Offer[]) => list.filter((o) => euro.includes(o)).map((o) => o.price as number);
  const prices = pricesOf(inStock).length > 0 ? pricesOf(inStock) : euro.map((o) => o.price as number);
  const price = prices.length > 0 ? round(Math.min(...prices)) : undefined;

  if (inStock.length > 0) return { state: "ok", price, detail: "page produit" };
  if (outOfStock.length > 0) return { state: "out_of_stock", price, detail: "page produit : épuisé" };
  return { state: price !== undefined ? "ok" : "unknown", price, detail: "page produit (sans disponibilité)" };
}

// Pages « prouve que tu n'es pas un robot » ou « connecte-toi ».
export function looksLikeGate(asked: string, got: string): boolean {
  if (samePage(asked, got)) return false;
  if (/(risk|challenge|captcha|robot|verify|login|signin|connexion|account)/i.test(got)) return true;
  // L'adresse demandée est recopiée dans la nouvelle (?redirection=…) : c'est un détour, pas une disparition.
  try {
    return decodeURIComponent(new URL(got).search).includes(new URL(asked).pathname);
  } catch {
    return false;
  }
}

function samePage(asked: string, got: string): boolean {
  try {
    const a = new URL(asked);
    const b = new URL(got);
    const strip = (p: string) => p.replace(/\/$/, "").toLowerCase();
    return strip(a.pathname) === strip(b.pathname);
  } catch {
    return true;
  }
}

async function checkPage(url: string): Promise<CheckResult> {
  const res = await get(url, "text/html,application/xhtml+xml");
  const bad = blockedOrGone(res.status);
  if (bad) return bad;
  // Redirigé vers une page anti-robot ou de connexion (SHEIN le fait) : on ne sait pas.
  if (looksLikeGate(url, res.url)) return { state: "blocked", detail: "page anti-robot" };
  const html = await res.text();
  if (/captcha|are you a robot|access denied|challenge-platform/i.test(html.slice(0, 20_000)) && !/application\/ld\+json/i.test(html))
    return { state: "blocked", detail: "page anti-robot" };
  const result = readProductPage(html);
  // Redirigé vers une autre page (liste, accueil) et sans fiche produit : l'article a disparu.
  if (result.state === "unknown" && !samePage(url, res.url))
    return { state: "gone", detail: "redirigé vers une autre page" };
  return result;
}

export async function checkProduct(url: string): Promise<CheckResult> {
  try {
    return isShopifyProductUrl(url) ? await checkShopify(url) : await checkPage(url);
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    return { state: "blocked", detail: name === "TimeoutError" ? "trop long à répondre" : "connexion impossible" };
  }
}

// Un prix lu très loin de celui du catalogue est sans doute une erreur de
// lecture (autre devise, prix d'un lot…) : on le garde de côté.
export function plausiblePrice(read: number | undefined, catalogue: number): number | undefined {
  if (read === undefined || !(read > 0)) return undefined;
  if (read > catalogue * 3 || read < catalogue / 4) return undefined;
  return read;
}
