"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Photo de tenue portée, qui ne reste jamais vide :
// 1. directement chez la boutique (le plus rapide) ;
// 2. si elle ne charge pas, via le serveur du site (/_next/image) ;
// 3. si rien ne marche : soit on montre `fallback` (les photos des pièces),
//    soit on retire toute la carte du look de la liste (carte marquée
//    data-look-card), plutôt qu'un cadre vide avec seulement le titre.
export function CoverPhoto({
  src,
  proxySrc,
  alt,
  priority = false,
  className = "",
  fallback,
}: {
  src: string;
  proxySrc: string;
  alt: string;
  priority?: boolean;
  className?: string;
  fallback?: ReactNode;
}) {
  const [attempt, setAttempt] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);

  // Photo déjà en échec avant que la page soit active (onError raté) : essai suivant.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setAttempt((n) => n + 1);
  }, [attempt]);

  useEffect(() => {
    if (attempt < 2 || fallback) return;
    const card = boxRef.current?.closest<HTMLElement>("[data-look-card]");
    if (card) card.style.display = "none";
  }, [attempt, fallback]);

  if (attempt >= 2) return fallback ? <>{fallback}</> : <span ref={boxRef} hidden />;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={attempt === 0 ? src : proxySrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setAttempt((n) => n + 1)}
      className={className}
    />
  );
}
