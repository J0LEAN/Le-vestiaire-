"use client";

import { useState } from "react";
import { Garment } from "@/components/Garment";
import { productImage } from "@/lib/shops";
import type { Article } from "@/lib/types";

// Photo de l'article fournie par la boutique. Si elle ne charge pas (photo
// retirée, réseau…), on affiche le dessin du vêtement à la place.
export function ProductPhoto({
  article,
  width = 600,
  className = "",
  priority = false,
}: {
  article: Article;
  width?: number;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!article.imageUrl || failed) {
    return (
      <div className={`grid place-items-center bg-sand/60 p-3 ${className}`}>
        <Garment article={article} className="max-h-full w-4/5" />
      </div>
    );
  }

  return (
    // Les photos viennent directement des boutiques : une simple balise <img>
    // évite de les faire transiter par notre serveur.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={productImage(article.imageUrl, width)}
      alt={article.name}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`bg-[#f3f1ee] object-cover object-top ${className}`}
    />
  );
}
