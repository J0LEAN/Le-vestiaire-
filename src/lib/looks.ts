import { cache } from "react";
import { events, styles } from "@/data/categories";
import { looks } from "@/data/looks";
import { liveCatalogue, liveLook } from "@/lib/catalogue-live";
import { getBrokenImages, getProductChecks } from "@/lib/catalogue-status";
import { matchesFilter, type LookFilter } from "@/lib/filters";
import type { Event, Look, Product, Style } from "@/lib/types";

// Point d'accès unique aux données. Aujourd'hui les looks viennent de
// src/data ; plus tard ces fonctions liront la base de données sans que
// les pages aient à changer.
//
// Les looks reçoivent ici le résultat de la vérification de la nuit (prix à
// jour, pièces disparues remplacées) : voir src/lib/catalogue-live.ts.

const getLive = cache(async (): Promise<{ catalogue: Record<string, Product>; looks: Look[] }> => {
  const [checks, broken] = await Promise.all([getProductChecks(), getBrokenImages()]);
  const brokenImages = new Map(broken);
  const catalogue = withoutBrokenImages(liveCatalogue(checks), brokenImages);
  return {
    catalogue,
    looks: looks.map((look) => withoutBrokenPhotos(liveLook(look, checks, catalogue), brokenImages)),
  };
});

// Photos mortes (url → nouvelle adresse retrouvée, ou null).
type BrokenImages = Map<string, string | null>;

// Photo d'article morte : sa nouvelle adresse si elle a été retrouvée, sinon le dessin du vêtement.
function withoutBrokenImages(catalogue: Record<string, Product>, broken: BrokenImages): Record<string, Product> {
  if (broken.size === 0) return catalogue;
  return Object.fromEntries(
    Object.entries(catalogue).map(([id, p]) => [id, broken.has(p.imageUrl) ? { ...p, imageUrl: broken.get(p.imageUrl) ?? "" } : p]),
  );
}

// Photo de look morte : sa nouvelle adresse si elle a été retrouvée, sinon le
// look est retiré des listes (jamais de carte vide).
function withoutBrokenPhotos(look: Look, broken: BrokenImages): Look {
  if (broken.size === 0) return look;
  const articles = look.articles.map((a) =>
    a.imageUrl && broken.has(a.imageUrl) ? { ...a, imageUrl: broken.get(a.imageUrl) ?? undefined } : a,
  );
  if (!look.photo || !broken.has(look.photo.url)) return { ...look, articles };
  const moved = broken.get(look.photo.url);
  if (moved) return { ...look, articles, photo: { ...look.photo, url: moved } };
  return { ...look, articles, withdrawn: true };
}

// Les articles encore en vente, à leur prix vérifié (pour les alternatives et suggestions).
export async function getLiveCatalogue(): Promise<Record<string, Product>> {
  return (await getLive()).catalogue;
}

// withWithdrawn : garder aussi les looks retirés (pièce principale plus vendue),
// par exemple pour les tenues qu'une personne avait enregistrées.
export async function getLooks(filter?: LookFilter, options?: { withWithdrawn?: boolean }): Promise<Look[]> {
  const { looks: live } = await getLive();
  return live
    .filter((look) => options?.withWithdrawn || !look.withdrawn)
    .filter((look) => !filter || matchesFilter(look, filter))
    .sort(
      // Les looks en une seule photo d'abord, puis les plus récents.
      (a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)) || b.createdAt.localeCompare(a.createdAt),
    );
}

export async function getLookBySlug(slug: string): Promise<Look | undefined> {
  const { looks: live } = await getLive();
  return live.find((look) => look.slug === slug);
}

export async function getStyles(): Promise<Style[]> {
  return styles;
}

export async function getEvents(): Promise<Event[]> {
  return events;
}
