import { getPhoto } from "@/lib/creations";

// Affiche une photo envoyée par un membre. Une photo ne change jamais
// (une nouvelle photo = un nouvel identifiant), donc le navigateur la garde.
export async function GET(_request: Request, { params }: RouteContext<"/api/photos/[id]">) {
  const { id } = await params;
  const photo = await getPhoto(id);
  if (!photo) return new Response("Photo introuvable", { status: 404 });
  return new Response(new Uint8Array(photo.data), {
    headers: {
      "Content-Type": photo.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
