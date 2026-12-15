// Envoie une photo au site. On la réduit d'abord dans le navigateur
// (les photos de téléphone font souvent plus de 5 Mo).
const MAX_SIDE = 1600;

async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.9),
    );
  } catch {
    return file; // format que le navigateur ne sait pas lire : le serveur essaiera
  }
}

export type UploadedPhoto = { id: string; width: number; height: number };

export async function uploadPhoto(file: File): Promise<UploadedPhoto> {
  const body = new FormData();
  body.append("photo", await shrink(file), "photo.jpg");
  const res = await fetch("/api/photos", { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "La photo n'a pas pu être envoyée.");
  return data as UploadedPhoto;
}

export const photoSrc = (id: string) => `/api/photos/${id}`;
