import { productImage } from "@/lib/shops";

// Une photo charge-t-elle encore ? On la demande comme le ferait un
// navigateur, à la taille utilisée par le site.
export type ImageResult = { state: "ok" | "broken" | "unknown"; detail: string };

export async function checkImage(url: string): Promise<ImageResult> {
  try {
    const response = await fetch(productImage(url, 640), {
      headers: {
        accept: "image/avif,image/webp,image/*,*/*;q=0.8",
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });
    const type = response.headers.get("content-type") ?? "";
    await response.body?.cancel().catch(() => {});
    if (response.ok && type.startsWith("image/")) return { state: "ok", detail: "" };
    if (response.ok) return { state: "broken", detail: `pas une image (${type || "type inconnu"})` };
    // Adresse morte : la photo a été retirée par la boutique.
    if (response.status === 404 || response.status === 410) return { state: "broken", detail: `erreur ${response.status}` };
    // 403, 429, 5xx… : la boutique refuse peut-être seulement les robots. On ne conclut pas.
    return { state: "unknown", detail: `erreur ${response.status}` };
  } catch (error) {
    return { state: "unknown", detail: error instanceof Error ? error.message : String(error) };
  }
}
