// Au démarrage du serveur : si une base de données est branchée, on crée
// les tables qui manquent. Ainsi, il suffit de brancher la base dans Vercel.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !(process.env.DATABASE_URL || process.env.POSTGRES_URL)) return;
  try {
    const [{ pool }, { setupDatabase }] = await Promise.all([import("@/lib/db"), import("@/lib/schema.mjs")]);
    await setupDatabase(pool);
  } catch (error) {
    console.error("Préparation de la base de données impossible :", error);
  }
}
