import type { MetadataRoute } from "next";

// Permet d'« ajouter à l'écran d'accueil » le site sur téléphone,
// avec l'icône « v » au cintre.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Le vestiaire",
    short_name: "Le vestiaire",
    description: "Des looks composés d'articles, classés par style et par événement.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f4f3",
    theme_color: "#2b1a24",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
