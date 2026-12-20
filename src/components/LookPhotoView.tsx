"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type PhotoPiece = {
  number: number;
  name: string;
  category: string; // « Manteau », « Sac »…
  shopName: string;
  price: string | null;
  href: string;
  image: string | null; // photo de l'article seul
  spot: [number, number];
  similar: boolean;
};

// Photo de la tenue portée, avec une pastille numérotée sur chaque vêtement.
// On touche (ou survole) une pastille : la fiche de l'article s'ouvre sur la
// photo, avec son prix et le lien vers la boutique.
// Si la photo ne charge pas chez la boutique, on la reprend via le serveur du
// site (proxyPhoto) ; si elle ne charge toujours pas, on montre `fallback`
// (les photos des articles) plutôt qu'un cadre vide.
export function LookPhotoView({
  photo,
  proxyPhoto,
  fallback,
  title,
  pieces,
}: {
  photo: string;
  proxyPhoto: string;
  fallback: ReactNode;
  title: string;
  pieces: PhotoPiece[];
}) {
  const [active, setActive] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);
  // Photo déjà en échec avant que la page soit active (onError raté) : essai suivant.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setAttempt((n) => n + 1);
  }, [attempt]);
  const piece = active !== null ? pieces[active] : null;
  const [cx, cy] = piece?.spot ?? [0.5, 0.5];

  if (attempt >= 2) return <>{fallback}</>;

  return (
    <div>
      <div className="relative overflow-hidden rounded-[2rem] bg-mist">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={attempt === 0 ? photo : proxyPhoto}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setAttempt((n) => n + 1)}
          className="block h-auto w-full"
          onClick={() => setActive(null)}
        />
        {pieces.map((p, i) => (
          <button
            key={p.number}
            type="button"
            aria-label={`${p.number}. ${p.name}`}
            aria-expanded={active === i}
            onClick={() => setActive(active === i ? null : i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            className={`absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[13px] font-extrabold shadow-[0_2px_10px_rgba(0,0,0,0.25)] ring-[5px] transition ${
              active === i ? "z-20 bg-rose text-white ring-white/80" : "bg-white/95 text-rose ring-white/45 hover:scale-110"
            }`}
            style={{ left: `${p.spot[0] * 100}%`, top: `${p.spot[1] * 100}%` }}
          >
            {p.number}
          </button>
        ))}
        {piece && (
          <div
            className="absolute z-10 flex w-72 max-w-[calc(100%-1rem)] gap-3 rounded-2xl bg-white p-3 shadow-xl"
            style={{
              // la fiche reste entière dans la photo, même sur un petit écran
              left: `clamp(min(9rem, 50%), ${cx * 100}%, max(calc(100% - 9rem), 50%))`,
              top: `${cy * 100}%`,
              transform: `translate(-50%, ${cy > 0.55 ? "calc(-100% - 24px)" : "24px"})`,
            }}
          >
            {piece.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={piece.image} alt="" referrerPolicy="no-referrer" className="h-28 w-20 shrink-0 rounded-xl bg-mist object-cover object-top" />
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink-muted">
                {piece.shopName} · {piece.category}
              </p>
              <p className="font-bold leading-snug">{piece.name}</p>
              {piece.price && <p className="mt-0.5 font-extrabold">{piece.price}</p>}
              {piece.similar && <p className="text-xs text-ink-muted">Modèle très proche de celui de la photo</p>}
              <a
                href={piece.href}
                target="_blank"
                rel="sponsored noopener"
                className="lv-btn mt-2 inline-block rounded-full bg-rose px-3.5 py-1.5 text-sm font-bold text-cream"
              >
                Voir l&apos;article ↗
              </a>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-sm font-bold text-rose">
        Touche un vêtement sur la photo pour voir l&apos;article
      </p>
    </div>
  );
}
