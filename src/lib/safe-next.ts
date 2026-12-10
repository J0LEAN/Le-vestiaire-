// Après la connexion, on renvoie la personne sur la page d'où elle venait,
// mais seulement vers une page de ce site.
export function safeNext(value: unknown): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}
