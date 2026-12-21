import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/email";

// Les images d'aperçu restent lisibles : WhatsApp, Pinterest et les autres en ont besoin.
// Les pages de vote aussi : elles demandent elles-mêmes à ne pas être dans Google.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/apercu/"], disallow: ["/api/", "/compte", "/statistiques"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
