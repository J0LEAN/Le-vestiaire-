import { lookTotal } from "@/lib/filters";
import { getLookBySlug, getLooks } from "@/lib/looks";
import { outfitArticles } from "@/lib/outfit";
import { shareImage } from "@/lib/share-image";
import { getVote } from "@/lib/votes";

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

// Images d'aperçu : /api/apercu/site, /api/apercu/look/[slug] et /api/apercu/vote/[id].
export async function GET(_request: Request, { params }: RouteContext<"/api/apercu/[...quoi]">) {
  const [type, key] = (await params).quoi;

  if (type === "site") {
    const photos = (await getLooks()).flatMap((look) => (look.photo ? [look.photo.url] : [])).slice(6, 8);
    return shareImage({ photos, kicker: "Des tenues complètes", title: "Tu ne sais pas quoi porter ? Copie la tenue." });
  }

  if (type === "look" && key) {
    const look = await getLookBySlug(key);
    if (look) {
      return shareImage({
        photos: look.photo ? [look.photo.url] : [],
        kicker: `La tenue complète · ${outfitArticles(look).length} pièces`,
        title: look.title,
        badge: `≈ ${euro.format(lookTotal(look))}`,
      });
    }
  }

  if (type === "vote" && key) {
    const vote = await getVote(key);
    if (vote) {
      return shareImage({
        photos: vote.looks.flatMap((look) => (look.photo ? [look.photo.url] : [])),
        kicker: "J'hésite, aide-moi",
        title: "Laquelle je mets ?",
        badge: "Vote ici",
      });
    }
  }

  return new Response("Image introuvable", { status: 404 });
}
