// Réseaux qu'un membre peut mettre sur son profil.
// La personne peut écrire son pseudo (« @emilie ») ou coller le lien entier :
// on range toujours un lien complet, et seulement vers le bon site.

export type SocialKey = "instagram" | "tiktok" | "pinterest" | "youtube" | "site";

export type SocialNetwork = {
  key: SocialKey;
  name: string;
  placeholder: string;
  hosts: string[]; // sites acceptés (vide = n'importe quel site, pour « Mon site »)
  fromHandle?: (handle: string) => string;
};

export const socialNetworks: SocialNetwork[] = [
  {
    key: "instagram",
    name: "Instagram",
    placeholder: "@ton.pseudo ou lien",
    hosts: ["instagram.com"],
    fromHandle: (h) => `https://www.instagram.com/${h}/`,
  },
  {
    key: "tiktok",
    name: "TikTok",
    placeholder: "@ton.pseudo ou lien",
    hosts: ["tiktok.com"],
    fromHandle: (h) => `https://www.tiktok.com/@${h}`,
  },
  {
    key: "pinterest",
    name: "Pinterest",
    placeholder: "ton pseudo ou lien",
    hosts: ["pinterest.com", "pinterest.fr", "pin.it"],
    fromHandle: (h) => `https://www.pinterest.fr/${h}/`,
  },
  {
    key: "youtube",
    name: "YouTube",
    placeholder: "@ta.chaine ou lien",
    hosts: ["youtube.com", "youtu.be"],
    fromHandle: (h) => `https://www.youtube.com/@${h}`,
  },
  { key: "site", name: "Mon site", placeholder: "monsite.fr", hosts: [] },
];

export type SocialLinks = Partial<Record<SocialKey, string>>;

const hostMatches = (host: string, allowed: string[]) =>
  allowed.some((a) => host === a || host.endsWith(`.${a}`));

/**
 * Transforme ce que la personne a écrit en lien propre.
 * Renvoie "" si le champ est vide, null si ce n'est pas un lien valable.
 */
export function normalizeSocial(network: SocialNetwork, raw: string): string | null {
  const value = raw.trim();
  if (!value) return "";
  if (value.length > 300) return null;

  // Juste un pseudo : « @emilie », « emilie.style »
  const handle = value.replace(/^@/, "");
  if (network.fromHandle && /^[\w.\-]{1,60}$/.test(handle) && !/\.(com|fr|net|org|it|be)$/i.test(handle)) {
    return network.fromHandle(handle);
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  if (!host.includes(".")) return null;
  if (network.hosts.length && !hostMatches(host, network.hosts)) return null;
  return url.toString();
}

/** Texte court à afficher pour un lien (« @emilie » ou « monsite.fr »). */
export function socialLabel(key: SocialKey, href: string): string {
  try {
    const url = new URL(href);
    if (key === "site") return url.hostname.replace(/^www\./, "") + (url.pathname === "/" ? "" : url.pathname);
    const first = url.pathname.split("/").filter(Boolean)[0];
    if (!first) return socialNetworks.find((n) => n.key === key)?.name ?? href;
    return first.startsWith("@") ? first : `@${first}`;
  } catch {
    return href;
  }
}
