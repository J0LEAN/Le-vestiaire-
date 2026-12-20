// Deuxième essai pour une photo de boutique : la faire passer par le serveur
// du site (/_next/image, hôtes autorisés dans next.config.ts). Utile quand la
// boutique refuse la photo au navigateur (blocage, réseau capricieux…).

// Largeurs acceptées par défaut par /_next/image (imageSizes + deviceSizes).
const SIZES = [256, 384, 640, 750, 828, 1080, 1200];

export function viaOurServer(url: string, width: number): string {
  const w = SIZES.find((s) => s >= width) ?? SIZES[SIZES.length - 1];
  return `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;
}
