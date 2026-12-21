import "server-only";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { productImage } from "@/lib/shops";

// Images d'aperçu montrées quand on envoie un lien du site (WhatsApp, Instagram…).

const SIZE = { width: 1200, height: 630 };
const INK = "#2b1a24";
const ROSE = "#a8446a";
const PAPER = "#f8f4f3";

const assets = join(process.cwd(), "src/assets");
let fonts: Promise<[Buffer, Buffer]> | undefined;

// Photo de la boutique, recadrée depuis le haut. Sans photo, l'image se fait quand même.
async function photoData(url: string, width: number, height: number): Promise<string | null> {
  try {
    const response = await fetch(productImage(url, 800), { signal: AbortSignal.timeout(6_000) });
    if (!response.ok) return null;
    const jpeg = await sharp(Buffer.from(await response.arrayBuffer()))
      .resize(width, height, { fit: "cover", position: "top" })
      .jpeg({ quality: 82 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch (error) {
    console.error("Photo d'aperçu impossible", error);
    return null;
  }
}

function Wordmark() {
  return <div style={{ display: "flex", fontFamily: "Titre", fontSize: 40, letterSpacing: "-0.035em", color: INK }}>le vestiaire</div>;
}

export async function shareImage({
  photos,
  kicker,
  title,
  badge,
}: {
  photos: string[]; // une ou deux photos de looks
  kicker: string;
  title: string;
  badge?: string;
}): Promise<Response> {
  fonts ??= Promise.all([
    readFile(join(assets, "BricolageGrotesque-Bold.ttf")),
    readFile(join(assets, "Figtree-SemiBold.ttf")),
  ]);
  const photoWidth = photos.length > 1 ? 330 : 430;
  const [[titleFont, textFont], ...images] = await Promise.all([
    fonts,
    ...photos.slice(0, 2).map((url) => photoData(url, photoWidth, 570)),
  ]);
  const complete = images.every(Boolean);

  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, padding: 30, fontFamily: "Texte", color: INK }}>
        {images.map((photo, i) =>
          photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={photo} alt="" width={photoWidth} height={570} style={{ borderRadius: 36, marginRight: 20 }} />
          ) : null,
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between", padding: "16px 10px 16px 28px" }}>
          <Wordmark />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, color: ROSE }}>{kicker}</div>
            <div
              style={{
                display: "block",
                lineClamp: 5,
                fontFamily: "Titre",
                fontSize: title.length > 40 ? 50 : 62,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
                marginTop: 12,
              }}
            >
              {title}
            </div>
          </div>
          <div style={{ display: "flex" }}>
            {badge && (
              <div style={{ display: "flex", background: INK, color: PAPER, borderRadius: 999, padding: "14px 28px", fontSize: 30 }}>{badge}</div>
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...SIZE,
      fonts: [
        { name: "Titre", data: titleFont, weight: 700 },
        { name: "Texte", data: textFont, weight: 600 },
      ],
    },
  );
  // En JPEG : bien plus léger que le PNG d'origine (WhatsApp ignore les images trop lourdes).
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 85 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      // Une image sans sa photo n'est pas gardée longtemps : la prochaine sera peut-être complète.
      "Cache-Control": complete ? "public, max-age=3600, s-maxage=86400" : "public, max-age=60",
    },
  });
}
