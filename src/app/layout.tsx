import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Suspense } from "react";
import { GarmentDefs } from "@/components/Garment";
import { GuestNotice } from "@/components/guest/GuestNotice";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Stats } from "@/components/Stats";
import "./globals.css";

// Bricolage Grotesque pour les titres (caractère original, très lisible)
// et Figtree pour le texte (simple et net).
const titre = Bricolage_Grotesque({ variable: "--font-titre", subsets: ["latin"] });
const texte = Figtree({ variable: "--font-texte", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Le vestiaire",
  description: "Des looks composés d'articles, classés par style et par événement.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <GarmentDefs />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <Suspense>
          <GuestNotice />
          <Stats />
        </Suspense>
      </body>
    </html>
  );
}
