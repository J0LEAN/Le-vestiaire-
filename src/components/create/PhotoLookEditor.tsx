"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { createLookAction } from "@/app/actions/creations";
import {
  ItemFields,
  LookDetailsFields,
  detailsPayload,
  emptyDetails,
  itemPayload,
  newKey,
  type ItemDraft,
  type LookDetails,
} from "@/components/create/fields";
import { photoSrc, uploadPhoto, type UploadedPhoto } from "@/components/create/upload";
import { itemCategories, outlineCenter, outlinePath, type Outline } from "@/lib/creation-types";

type Zone = ItemDraft & { outline: Outline };
type Phase =
  | { kind: "choose" }
  | { kind: "upload" }
  | { kind: "download"; percent: number }
  | { kind: "analyse" }
  | { kind: "edit"; note?: string };

const BLUE = "#2563eb";

// Méthode 1 : la personne met la photo de son look porté. Le site repère
// les vêtements, elle vérifie chaque zone et colle le lien de l'article.
export function PhotoLookEditor() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>({ kind: "choose" });
  const [photo, setPhoto] = useState<UploadedPhoto | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [rect, setRect] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  const [details, setDetails] = useState<LookDetails>(emptyDetails);
  const [error, setError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const overlayRef = useRef<SVGSVGElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setPhase({ kind: "upload" });
    let uploaded: UploadedPhoto;
    try {
      uploaded = await uploadPhoto(file);
    } catch (e) {
      setError((e as Error).message);
      setPhase({ kind: "choose" });
      return;
    }
    setPhase({ kind: "download", percent: 0 });
    setPhoto(uploaded);
    try {
      const { detectGarments } = await import("@/lib/detect-garments");
      const found = await detectGarments(photoSrc(uploaded.id), (step) => setPhase(step));
      setZones(
        found.map((f) => ({
          key: newKey(),
          category: f.category,
          name: itemCategories[f.category],
          url: "",
          price: "",
          outline: f.outline,
        })),
      );
      setPhase({
        kind: "edit",
        note: found.length
          ? undefined
          : "Aucun vêtement repéré sur cette photo. Tu peux entourer les articles toi-même.",
      });
    } catch (e) {
      console.error(e);
      setPhase({
        kind: "edit",
        note: "La détection automatique n'a pas marché sur cet appareil. Tu peux entourer les articles toi-même.",
      });
    }
  }

  // Dessin d'une zone à la main (rectangle).
  function pointAt(e: React.PointerEvent) {
    const box = overlayRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)),
      y: Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)),
    };
  }
  function onPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (!drawing) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pointAt(e);
    setRect({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drawing || !rect) return;
    const p = pointAt(e);
    setRect({ ...rect, x1: p.x, y1: p.y });
  }
  function onPointerUp() {
    if (!drawing || !rect) return;
    const x0 = Math.min(rect.x0, rect.x1);
    const x1 = Math.max(rect.x0, rect.x1);
    const y0 = Math.min(rect.y0, rect.y1);
    const y1 = Math.max(rect.y0, rect.y1);
    setRect(null);
    if (x1 - x0 < 0.03 || y1 - y0 < 0.03) return;
    const r = (n: number) => +n.toFixed(4);
    const outline: Outline = [[[[r(x0), r(y0)], [r(x1), r(y0)], [r(x1), r(y1)], [r(x0), r(y1)]]]];
    setZones((z) => [...z, { key: newKey(), category: "autre", name: "", url: "", price: "", outline }]);
    setDrawing(false);
  }

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (!photo) return;
    setError(null);
    setPublishing(true);
    const result = await createLookAction({
      mode: "photo",
      photoId: photo.id,
      ...detailsPayload(details),
      items: zones.map((z) => ({ ...itemPayload(z), photoId: null, outline: z.outline })),
    }).catch(() => ({ error: "Le look n'a pas pu être enregistré. Réessaie." }));
    if ("error" in result) {
      setError(result.error);
      setPublishing(false);
      return;
    }
    router.push(`/communaute/${result.id}`);
  }

  if (phase.kind === "choose" || !photo) {
    return (
      <div className="glass mx-auto max-w-xl rounded-[2rem] p-8 text-center">
        {phase.kind === "upload" ? (
          <p className="font-bold">Envoi de la photo…</p>
        ) : (
          <>
            <p className="text-lg font-bold">Choisis la photo de ton look porté</p>
            <p className="mt-2 text-sm text-ink-muted">
              Une photo en pied, bien éclairée, où l&apos;on voit toute la tenue. Le site repère le haut, le
              bas, les chaussures, le sac… et tu n&apos;as plus qu&apos;à mettre les liens.
            </p>
            <label className="lv-btn mt-6 inline-block cursor-pointer rounded-full bg-rose px-6 py-3 font-bold text-cream">
              Choisir une photo
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
          </>
        )}
        {error && <p className="mt-4 text-sm font-bold text-rose">{error}</p>}
      </div>
    );
  }

  const busy = phase.kind === "download" || phase.kind === "analyse";

  return (
    <form onSubmit={publish} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* La photo et les zones repérées */}
      <div className="self-start lg:sticky lg:top-28">
        <div className="glass rounded-[2rem] p-2.5">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoSrc(photo.id)} alt="Ton look" className="block h-auto w-full select-none" draggable={false} />
            <svg
              ref={overlayRef}
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              className={`absolute inset-0 h-full w-full touch-none ${drawing ? "cursor-crosshair" : ""}`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            >
              {zones.map((zone) => {
                const on = hovered === zone.key;
                return (
                  <path
                    key={zone.key}
                    d={outlinePath(zone.outline)}
                    fillRule="evenodd"
                    fill={on ? "rgba(37,99,235,0.16)" : "rgba(255,255,255,0.08)"}
                    stroke={on ? BLUE : "rgba(255,255,255,0.9)"}
                    strokeWidth={on ? 3 : 1.5}
                    strokeDasharray={on ? undefined : "5 4"}
                    vectorEffect="non-scaling-stroke"
                    className="transition-[fill,stroke] duration-150"
                    onPointerEnter={() => setHovered(zone.key)}
                    onPointerLeave={() => setHovered(null)}
                    style={{ pointerEvents: drawing ? "none" : "auto" }}
                  />
                );
              })}
              {rect && (
                <rect
                  x={Math.min(rect.x0, rect.x1)}
                  y={Math.min(rect.y0, rect.y1)}
                  width={Math.abs(rect.x1 - rect.x0)}
                  height={Math.abs(rect.y1 - rect.y0)}
                  fill="rgba(37,99,235,0.14)"
                  stroke={BLUE}
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>
            {zones.map((zone, i) => {
              const [cx, cy] = outlineCenter(zone.outline);
              return (
                <span
                  key={zone.key}
                  className="pointer-events-none absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xs font-extrabold text-white shadow-md transition-colors"
                  style={{ left: `${cx * 100}%`, top: `${cy * 100}%`, backgroundColor: hovered === zone.key ? BLUE : "#2b1a24" }}
                >
                  {i + 1}
                </span>
              );
            })}
            {busy && (
              <div className="absolute inset-0 grid place-items-center bg-white/55 backdrop-blur-[2px]">
                <div className="rounded-2xl bg-white px-5 py-4 text-center shadow-lg">
                  <p className="font-bold">
                    {phase.kind === "download" ? "Préparation de l'outil de détection…" : "Je repère les vêtements…"}
                  </p>
                  {phase.kind === "download" && (
                    <>
                      <div className="mt-3 h-2 w-52 overflow-hidden rounded-full bg-ink/10">
                        <div className="h-full bg-rose transition-all" style={{ width: `${phase.percent}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-ink/50">Seulement la première fois ({phase.percent} %)</p>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {!busy && (
          <button
            type="button"
            onClick={() => setDrawing((d) => !d)}
            className={`lv-btn mt-3 w-full rounded-full px-5 py-2.5 text-sm font-bold ${
              drawing ? "bg-[#2563eb] text-white" : "border border-ink/10 bg-white"
            }`}
          >
            {drawing ? "Fais glisser sur la photo pour entourer l'article… (annuler)" : "＋ Entourer un article oublié"}
          </button>
        )}
      </div>

      {/* Les articles et les infos du look */}
      <div>
        {phase.kind === "edit" && phase.note && (
          <p className="mb-4 rounded-2xl bg-butter px-4 py-3 text-sm font-bold">{phase.note}</p>
        )}
        <h2 className="font-serif text-2xl font-semibold">Les articles repérés</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Vérifie le type, donne un nom et colle le lien où l&apos;acheter. Sans lien, on proposera de le chercher en boutique.
        </p>
        <ol className="mt-4 grid gap-3">
          {zones.map((zone, i) => (
            <li
              key={zone.key}
              onPointerEnter={() => setHovered(zone.key)}
              onPointerLeave={() => setHovered(null)}
              className={`rounded-[1.5rem] border bg-white p-3 shadow-sm transition-colors ${
                hovered === zone.key ? "border-[#2563eb]" : "border-transparent"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-xs text-white">{i + 1}</span>
                  Article {i + 1}
                </span>
                <button
                  type="button"
                  onClick={() => setZones((z) => z.filter((x) => x.key !== zone.key))}
                  className="text-sm text-ink/50 underline-offset-4 hover:text-rose hover:underline"
                >
                  Retirer
                </button>
              </div>
              <ItemFields
                value={zone}
                onChange={(v) => setZones((z) => z.map((x) => (x.key === zone.key ? { ...x, ...v } : x)))}
              />
            </li>
          ))}
        </ol>
        {!busy && zones.length === 0 && (
          <p className="mt-4 rounded-2xl border border-dashed border-ink/20 p-4 text-sm text-ink-muted">
            Utilise « Entourer un article oublié » sous la photo pour ajouter un article.
          </p>
        )}

        <h2 className="mt-10 font-serif text-2xl font-semibold">Ton look</h2>
        <div className="mt-4">
          <LookDetailsFields value={details} onChange={setDetails} />
        </div>
        {error && <p className="mt-4 text-sm font-bold text-rose">{error}</p>}
        <button
          type="submit"
          disabled={busy || publishing || zones.length === 0}
          className="lv-btn mt-6 w-full rounded-full bg-rose px-6 py-3.5 font-bold text-cream disabled:opacity-50"
        >
          {publishing ? "Publication…" : "Publier mon look"}
        </button>
      </div>
    </form>
  );
}
