import type { ShopId } from "@/lib/types";

// ─────────────────────────────────────────────────────────────────────────────
// LIENS AFFILIÉS : le seul fichier à modifier pour gagner une commission.
//
// Chaque boutique a son programme d'affiliation. Quand Emilie aura son
// identifiant (ex. « levestiaire-21 » pour Amazon Partenaires, ou les numéros
// Awin pour ASOS), il suffit de le mettre dans le fichier .env (ou dans les
// réglages Vercel) sous le nom indiqué. Sans identifiant, le lien reste le lien
// normal vers la page produit : rien ne casse.
//
// HYPOTHÈSE : programmes relevés le 11/12/2026, à confirmer à l'inscription.
// ─────────────────────────────────────────────────────────────────────────────

type Program = {
  programme: string; // nom du programme, pour s'y retrouver
  // Transforme le lien produit en lien affilié, avec l'identifiant fourni.
  wrap: (url: string, id: string) => string;
  id: string | undefined; // lu depuis l'environnement
};

const awin = (advertiserId: string | undefined) => (url: string, publisherId: string) =>
  advertiserId
    ? `https://www.awin1.com/cread.php?awinmid=${advertiserId}&awinaffid=${publisherId}&ued=${encodeURIComponent(url)}`
    : url;

const addParam = (name: string) => (url: string, id: string) => {
  const u = new URL(url);
  u.searchParams.set(name, id);
  return u.toString();
};

// SHEIN (programme d'affiliation direct de SHEIN) : les liens se créent dans l'espace
// affilié d'Emilie. On met dans NEXT_PUBLIC_SHEIN_LINK_TEMPLATE un lien modèle où
// {url} sera remplacé par la page produit (encodée) et {id} par l'identifiant affilié.
// Exemple (à adapter au format réel donné par l'espace affilié) :
//   https://fr.shein.com/aff?url={url}&aff_id={id}
// Si le modèle n'a pas {url}, on ajoute simplement les paramètres du modèle au lien produit.
const template = (tpl: string | undefined) => (url: string, id: string) => {
  if (!tpl) return url;
  if (tpl.includes("{url}")) return tpl.replaceAll("{url}", encodeURIComponent(url)).replaceAll("{id}", encodeURIComponent(id));
  const u = new URL(url);
  new URLSearchParams(tpl.replaceAll("{id}", id).replace(/^\?/, "")).forEach((v, k) => u.searchParams.set(k, v));
  return u.toString();
};

export const affiliatePrograms: Partial<Record<ShopId, Program>> = {
  // ASOS France passe par Awin : il faut l'id d'éditeur d'Emilie et l'id annonceur ASOS FR donné par Awin.
  asos: { programme: "Awin (ASOS)", wrap: awin(process.env.NEXT_PUBLIC_AWIN_ASOS_ADVERTISER_ID), id: process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID },
  // Zalando France passe aussi par Awin (même id d'éditeur, id annonceur Zalando FR donné par Awin).
  zalando: { programme: "Awin (Zalando)", wrap: awin(process.env.NEXT_PUBLIC_AWIN_ZALANDO_ADVERTISER_ID), id: process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID },
  // SHEIN : identifiant et modèle de lien venant de l'espace affilié SHEIN d'Emilie.
  shein: { programme: "SHEIN Affiliate", wrap: template(process.env.NEXT_PUBLIC_SHEIN_LINK_TEMPLATE), id: process.env.NEXT_PUBLIC_SHEIN_AFFILIATE_ID },
  // Mango et COS : programmes à vérifier (Awin pour Mango selon les pays). Sans réglage, lien normal.
  // Amazon Partenaires : un simple « tag » ajouté au lien.
  amazon: { programme: "Amazon Partenaires", wrap: addParam("tag"), id: process.env.NEXT_PUBLIC_AMAZON_TAG },
  // Rouje, Balzac, Musier, Des Petits Hauts, Polène, Sœur, Galeries Lafayette, & Other Stories, Jonak…
  // ont souvent un programme (Awin, Effiliation, Affilae, Kwanko) : à ajouter ici une fois inscrite.
  // Kiabi, La Redoute, H&M… passent par Awin, Effiliation ou Kwanko : à ajouter ici le jour venu.
};

// Lien à afficher sur le site : affilié si un identifiant est réglé, sinon le lien normal.
export function affiliateUrl(shop: ShopId, url: string): string {
  const program = affiliatePrograms[shop];
  if (!program?.id) return url;
  try {
    return program.wrap(url, program.id);
  } catch {
    return url;
  }
}

export function hasAffiliateLinks(): boolean {
  return Object.values(affiliatePrograms).some((p) => Boolean(p?.id));
}
