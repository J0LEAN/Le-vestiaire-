import { getCurrentUser } from "@/lib/auth";
import { MAX_UPLOAD_BYTES, savePhoto } from "@/lib/creations";

// Envoi d'une photo (look porté ou article) par une personne connectée.
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Connecte-toi pour ajouter une photo." }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File)) return Response.json({ error: "Aucune photo reçue." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return Response.json({ error: "Photo trop lourde (8 Mo maximum)." }, { status: 413 });

  try {
    const photo = await savePhoto(user.id, Buffer.from(await file.arrayBuffer()));
    return Response.json(photo);
  } catch {
    return Response.json({ error: "Ce fichier n'est pas une photo lisible (JPEG, PNG, WebP ou HEIC)." }, { status: 400 });
  }
}
