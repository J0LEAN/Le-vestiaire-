"use client";

import { useRef, useState } from "react";

export type HotspotItem = {
  name: string;
  category: string;
  price: string | null;
  href: string;
  label: string; // « Acheter sur ASOS »
  path: string | null; // contour SVG (repère 0-1), méthode « photo »
  center: [number, number] | null;
  photo: string | null; // photo de l'article, méthode « articles »
};

const BLUE = "#2563eb";

// Photo du look porté : au survol d'un vêtement, il est entouré en bleu et
// une petite fiche propose d'aller l'acheter. Sur téléphone : un premier
// appui montre la fiche, le bouton de la fiche ouvre la boutique.
export function CreationPhotoView({
  photo,
  title,
  items,
  intro,
  outro,
}: {
  photo: string;
  title: string;
  items: HotspotItem[];
  intro?: React.ReactNode;
  outro?: React.ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);
  const pointerType = useRef<string>("mouse");

  const card = active !== null ? items[active] : null;
  const [cx, cy] = card?.center ?? [0.5, 0.5];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="self-start lg:sticky lg:top-28">
        <div className="glass rounded-[2.5rem] p-3">
          <div className="relative overflow-hidden rounded-[2rem] bg-mist" onPointerLeave={() => pointerType.current === "mouse" && setActive(null)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt={title} className="block h-auto w-full" />
            <svg viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              {items.map((item, i) =>
                item.path ? (
                  <a
                    key={i}
                    href={item.href}
                    target="_blank"
                    rel="ugc sponsored noopener nofollow"
                    aria-label={`${item.name} : ${item.label}`}
                    onPointerDown={(e) => (pointerType.current = e.pointerType)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onClick={(e) => {
                      if (pointerType.current !== "mouse" && active !== i) {
                        e.preventDefault();
                        setActive(i);
                      }
                    }}
                  >
                    <path
                      d={item.path}
                      fillRule="evenodd"
                      fill={active === i ? "rgba(37,99,235,0.14)" : "rgba(0,0,0,0)"}
                      stroke={active === i ? BLUE : "transparent"}
                      strokeWidth={3}
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      className="cursor-pointer transition-[fill,stroke] duration-150"
                    />
                  </a>
                ) : null,
              )}
            </svg>
            {/* petits points pour montrer qu'on peut survoler */}
            {items.map((item, i) =>
              item.center && active !== i ? (
                <span
                  key={i}
                  className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/40 shadow-[0_0_0_1px_rgba(0,0,0,0.15)]"
                  style={{ left: `${item.center[0] * 100}%`, top: `${item.center[1] * 100}%` }}
                />
              ) : null,
            )}
            {card && card.center && (
              <div
                className="absolute z-10 w-52 max-w-[calc(100%-1rem)] rounded-2xl bg-white p-3 shadow-xl"
                style={{
                  // la fiche reste entière dans la photo, même sur un petit écran
                  left: `clamp(min(6.5rem, 50%), ${cx * 100}%, max(calc(100% - 6.5rem), 50%))`,
                  top: `${cy * 100}%`,
                  transform: `translate(-50%, ${cy > 0.6 ? "calc(-100% - 14px)" : "14px"})`,
                }}
              >
                <p className="text-xs font-bold uppercase tracking-wide text-ink/50">{card.category}</p>
                <p className="font-bold leading-snug">{card.name}</p>
                {card.price && <p className="text-sm font-semibold">{card.price}</p>}
                <a
                  href={card.href}
                  target="_blank"
                  rel="ugc sponsored noopener nofollow"
                  className="mt-2 block rounded-full px-3 py-1.5 text-center text-sm font-bold text-white"
                  style={{ backgroundColor: BLUE }}
                >
                  {card.label} ↗
                </a>
              </div>
            )}
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-ink-muted">
          Passe la souris sur un vêtement (ou touche-le) pour l&apos;acheter.
        </p>
      </div>

      <div>
        {intro}
        <PieceList items={items} active={active} onHover={setActive} />
        {outro}
      </div>
    </div>
  );
}

export function PieceList({
  items,
  active,
  onHover,
}: {
  items: HotspotItem[];
  active?: number | null;
  onHover?: (i: number | null) => void;
}) {
  return (
    <div>
      <h2 className="font-serif text-3xl font-semibold tracking-tight">
        Les pièces <span className="text-rose">du look</span>
      </h2>
      <ul className="mt-4 space-y-3">
        {items.map((item, i) => (
          <li
            key={i}
            onPointerEnter={(e) => e.pointerType === "mouse" && onHover?.(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && onHover?.(null)}
            className={`glass flex items-center gap-4 rounded-[1.5rem] border p-3 transition ${
              active === i ? "border-[#2563eb] bg-white/80" : "border-transparent"
            }`}
          >
            {item.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.photo} alt="" className="h-20 w-16 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-sm font-extrabold text-white">
                {i + 1}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wide text-ink/50">{item.category}</p>
              <p className="font-bold leading-snug">{item.name}</p>
              {item.price && <p className="text-sm font-semibold">{item.price}</p>}
            </div>
            <a
              href={item.href}
              target="_blank"
              rel="ugc sponsored noopener nofollow"
              className="lv-btn shrink-0 rounded-full bg-rose px-4 py-2 text-sm font-bold text-cream"
            >
              {item.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
