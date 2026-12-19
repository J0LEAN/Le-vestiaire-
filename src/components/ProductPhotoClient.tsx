"use client";

import { useEffect, useRef, useState } from "react";
import { Garment } from "@/components/Garment";
import { productImage } from "@/lib/shops";
import type { PhotoArticle } from "@/components/ProductPhoto";

// Photo de l'article fournie par la boutique, en trois essais :
// 1. directement chez la boutique (le plus rapide) ;
// 2. si la boutique refuse (blocage des liens directs…), via le serveur du
//    site (/_next/image, autorisé dans next.config.ts) ;
// 3. si rien ne marche (photo retirée…), le dessin du vêtement.
function viaOurServer(url: string, width: number) {
  const w = width <= 384 ? 384 : 640; // tailles acceptées par défaut par /_next/image
  return `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;
}

export function ProductPhotoClient({
  article,
  width = 600,
  className = "",
  priority = false,
}: {
  article: PhotoArticle;
  width?: number;
  className?: string;
  priority?: boolean;
}) {
  const [attempt, setAttempt] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  // Si la photo a déjà échoué avant que la page soit active (onError raté),
  // on passe quand même à l'essai suivant.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setAttempt((n) => n + 1);
  }, [attempt]);

  if (!article.imageUrl || attempt >= 2) {
    return (
      <div className={`grid place-items-center bg-mist p-3 ${className}`}>
        <Garment article={article} className="max-h-full w-4/5" />
      </div>
    );
  }

  return (
    // Les photos viennent directement des boutiques : une simple balise <img>
    // évite de les faire transiter par notre serveur.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={attempt === 0 ? productImage(article.imageUrl, width) : viaOurServer(article.imageUrl, width)}
      alt={article.name}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setAttempt((n) => n + 1)}
      className={`bg-mist object-cover object-top ${className}`}
    />
  );
}
