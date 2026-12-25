import { outfitArticles } from "@/lib/outfit";
import type { Look, Shape } from "@/lib/types";
import { outfitsFrom, type WardrobeItem } from "@/lib/wardrobe";

// « Ta tenue du jour » : une seule proposition par jour, selon le temps qu'il
// fait et les vêtements de la garde-robe. Partagé entre le navigateur et le serveur.

export type Weather = "froid" | "doux" | "chaud" | "pluie";

export const weathers: { slug: Weather; name: string; tip: string }[] = [
  { slug: "froid", name: "Froid", tip: "Superpose : une maille et un manteau tiennent plus chaud qu'une seule grosse pièce." },
  { slug: "doux", name: "Doux", tip: "Une veste facile à enlever suffit, le matin et le soir." },
  { slug: "chaud", name: "Chaud", tip: "Choisis des matières légères, comme le coton ou la viscose." },
  { slug: "pluie", name: "Pluie", tip: "Garde le daim et les chaussures ouvertes pour un autre jour." },
];

// Le jour à Paris : son numéro (change à minuit), son nom, et le temps probable de la saison.
export function parisDay(now: Date) {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(now); // 2026-12-21
  const month = Number(date.slice(5, 7));
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  const weather: Weather = month >= 6 && month <= 9 ? "chaud" : month === 12 || month <= 3 ? "froid" : "doux";
  return {
    number: Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000),
    label: new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" }).format(now),
    weekend: weekday === 0 || weekday === 6,
    weather,
  };
}

// ——— Avec ses vêtements ———

function wearable(items: WardrobeItem[], weather: Weather): WardrobeItem[] {
  const hasCoat = items.some((item) => item.kind === "manteau");
  return items.filter(({ kind }) => {
    if (kind === "short") return weather === "chaud";
    if (kind === "manteau") return weather === "froid" || weather === "pluie";
    if (kind === "veste") return weather === "doux" || (weather !== "chaud" && !hasCoat);
    if (kind === "pull") return weather !== "chaud";
    return true;
  });
}

// La tenue numéro `index` parmi celles possibles (on recommence au début à la fin).
export function ownDayOutfit(items: WardrobeItem[], weather: Weather, index: number): { outfit: WardrobeItem[]; total: number } | null {
  const outfits = outfitsFrom(wearable(items, weather), 14);
  if (outfits.length === 0) return null;
  return { outfit: outfits[index % outfits.length], total: outfits.length };
}

// ——— Avec les looks du site ———

const warm: Shape[] = ["pull", "sweat", "manteau", "blouson", "blazer"];

export function suitsWeather(look: Look, weather: Weather): boolean {
  const pieces = outfitArticles(look);
  const has = (...shapes: Shape[]) => pieces.some((a) => shapes.includes(a.shape));
  const bareLegs = has("short", "jupe", "robe");
  if (weather === "froid") return has(...warm) && !has("short", "sandales", "debardeur") && (!bareLegs || has("manteau"));
  if (weather === "pluie") return !has("short", "sandales", "robe-longue") && !pieces.some((a) => a.material === "paille");
  if (weather === "doux") return !has("manteau", "short", "sandales");
  return !has(...warm) && !pieces.some((a) => a.material === "laine" || a.material === "maille");
}

// Ordre mélangé mais toujours le même : chaque jour avance d'un look.
function shuffleKey(id: string): number {
  let hash = 2166136261;
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

const MIN_CHOICES = 14; // en dessous, on élargit à tous les styles pour ne pas se répéter

export function siteDayLook(
  looks: Look[],
  { weather, weekend, style, index }: { weather: Weather; weekend: boolean; style?: string; index: number },
): Look | undefined {
  const fits = looks.filter((look) => suitsWeather(look, weather));
  const everyday = fits.filter((look) => look.events.includes("quotidien") || (weekend && look.events.includes("week-end")));
  // Certains styles (glamour, rock…) ont peu de looks « Quotidien » : on accepte alors ceux du week-end et du travail.
  const casualEnough = fits.filter((look) => ["quotidien", "week-end", "travail"].some((event) => look.events.includes(event)));
  const choices =
    [everyday, casualEnough].map((list) => list.filter((look) => look.style === style)).find((list) => list.length >= MIN_CHOICES) ??
    everyday;
  if (choices.length === 0) return undefined;
  return choices.sort((a, b) => shuffleKey(a.id) - shuffleKey(b.id))[index % choices.length];
}
