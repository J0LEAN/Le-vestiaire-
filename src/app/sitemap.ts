import type { MetadataRoute } from "next";
import { teamProfiles } from "@/data/equipe";
import { siteUrl } from "@/lib/email";
import { getLooks } from "@/lib/looks";
import { silhouettes } from "@/lib/silhouettes";

const pages = [
  "", "/looks", "/tenue-du-jour", "/trouve-ton-style", "/budget", "/garde-robe", "/assortir", "/tendances",
  "/silhouette", "/communaute", "/vote/nouveau", "/confidentialite", "/mentions-legales",
];

// La liste des pages donnée à Google. Les looks des membres et leurs profils n'y sont pas.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const looks = await getLooks();
  const paths = [
    ...pages,
    ...silhouettes.map((s) => `/silhouette/${s.slug}`),
    ...teamProfiles.map((t) => `/equipe/${t.slug}`),
    ...looks.map((look) => `/looks/${look.slug}`),
  ];
  return paths.map((path) => ({ url: `${siteUrl()}${path}` }));
}
