import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Photos des articles : si le navigateur n'arrive pas à les charger
  // directement chez la boutique, le site les sert par son propre serveur.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.asos-media.com", pathname: "/products/**" },
      { protocol: "https", hostname: "img01.ztat.net", pathname: "/article/**" },
      { protocol: "https", hostname: "media.mango.com", pathname: "/is/image/**" },
      { protocol: "https", hostname: "media.cos.com", pathname: "/assets/**" },
      { protocol: "https", hostname: "img.ltwebstatic.com", pathname: "/v4/**" },
    ],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
