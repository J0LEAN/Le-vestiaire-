"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Garment } from "@/components/Garment";
import { colorFilters } from "@/lib/filters";
import { pieceKinds, type PieceKind } from "@/lib/match";
import { savePiece, type NewPiece } from "@/components/wardrobe/save-piece";
import type { PhotoGuess } from "@/lib/piece-photo";
import type { Article, ColorFamily, Shape } from "@/lib/types";

const colorLabel = (c: ColorFamily) => colorFilters.find((f) => f.slug === c)!.name.toLowerCase();
const label = (g: Pick<PhotoGuess, "kind" | "color">) =>
  `${pieceKinds.find((k) => k.slug === g.kind)?.name.toLowerCase() ?? "pièce"}, couleur ${colorLabel(g.color)}`;

type Phase =
  | { kind: "idle" }
  | { kind: "download"; percent: number }
  | { kind: "analyse" }
  | { kind: "done"; message: string; guesses: PhotoGuess[] }
  | { kind: "error"; message: string };

const drawingColor = (color: ColorFamily | null) => {
  if (!color) return "#e6d8dc";
  if (color === "dore") return "#d9b86a";
  return colorFilters.find((c) => c.slug === color)!.swatch;
};

function drawing(shape: string, color: string): Article {
  return { id: shape, name: "", category: "haut", shape: shape as Shape, color, shop: "asos" };
}

// Choix de la pièce qu'on a déjà : son type et sa couleur, à la main ou par photo.
// Avec onAdd (page « Ma garde-robe »), la pièce est ajoutée au lieu de mener aux résultats.
export function PiecePicker({
  initialKind,
  initialColor,
  signedIn,
  onAdd,
}: {
  initialKind: PieceKind | null;
  initialColor: ColorFamily | null;
  signedIn: boolean;
  onAdd?: (piece: NewPiece) => Promise<boolean>;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<PieceKind | null>(initialKind);
  const [color, setColor] = useState<ColorFamily | null>(initialColor);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; piece: string }>();
  const busy = phase.kind === "download" || phase.kind === "analyse";

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    setPhase({ kind: "download", percent: 0 });
    try {
      const { guessPiecesFromPhoto } = await import("@/lib/piece-photo");
      const guesses = await guessPiecesFromPhoto(file, (step) => setPhase(step));
      const first = guesses[0];
      setColor(first.color);
      if (first.kind) setKind(first.kind);
      setPhase({
        kind: "done",
        guesses,
        message: first.kind
          ? guesses.length > 1
            ? "On a repéré plusieurs pièces. Laquelle est la tienne ? Tu peux aussi corriger ci-dessous."
            : `On dirait : ${label(first)}. Vérifie ci-dessous et corrige si besoin.`
          : `On a repéré la couleur ${colorLabel(first.color)}, mais pas le type de pièce : choisis-le ci-dessous.`,
      });
    } catch (e) {
      setPhase({ kind: "error", message: (e as Error).message || "La photo n'a pas pu être analysée. Choisis ta pièce à la main." });
    }
  }

  function submit() {
    if (!kind || !color) return;
    router.push(`/assortir?piece=${kind}&couleur=${color}#resultats`);
  }

  async function keep() {
    if (!kind || !color) return;
    // La photo ne va qu'avec la pièce repérée dessus, même si la couleur a été corrigée.
    const guesses = phase.kind === "done" ? phase.guesses : [];
    const photo = (guesses.find((g) => g.kind === kind) ?? (guesses.length === 1 ? guesses[0] : undefined))?.photo ?? null;
    setSaving(true);
    setNotice(undefined);
    const piece = { kind, color, photo };
    const ok = await (onAdd ? onAdd(piece) : savePiece(piece, signedIn).then(Boolean)).catch(() => false);
    setSaving(false);
    setNotice({ ok, piece: label(piece) });
    if (ok && onAdd) {
      // Prêt pour la pièce suivante. S'il y en a d'autres sur la photo, on les garde sous la main.
      setKind(null);
      setColor(null);
      if (guesses.length <= 1) {
        setPhase({ kind: "idle" });
        setPreview(null);
      }
    }
  }

  return (
    <div className="glass rounded-[2rem] p-5 sm:p-7">
      {/* ——— Par photo ——— */}
      <div className="flex flex-col gap-4 rounded-[1.5rem] bg-mist p-4 sm:flex-row sm:items-center">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Ta pièce" className="h-28 w-24 shrink-0 rounded-xl object-cover" />
        ) : (
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-2xl" aria-hidden="true">
            📷
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-bold">Le plus simple : prends ta pièce en photo</p>
          <p className="mt-1 text-sm text-ink-muted">
            Portée ou posée à plat. On devine le type et la couleur. {signedIn
              ? "La photo n'est envoyée que si tu gardes la pièce dans ta garde-robe : seule une petite image va dans ton compte."
              : "La photo reste sur ton appareil, elle n'est envoyée nulle part."}
          </p>
          {phase.kind === "download" && (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full bg-rose transition-all" style={{ width: `${phase.percent}%` }} />
              </div>
              <p className="mt-1 text-xs text-ink/50">Préparation de l&apos;outil, seulement la première fois ({phase.percent} %)</p>
            </div>
          )}
          {phase.kind === "analyse" && <p className="mt-2 text-sm font-bold text-rose">Analyse de la photo…</p>}
          {phase.kind === "done" && (
            <>
              <p className="mt-2 text-sm font-bold text-ink">{phase.message}</p>
              {phase.guesses.length > 1 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {phase.guesses.map((g) => {
                    const selected = g.kind === kind && g.color === color;
                    return (
                      <button
                        key={g.kind}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setKind(g.kind);
                          setColor(g.color);
                        }}
                        className={`rounded-full border px-3 py-1.5 text-sm font-bold first-letter:uppercase ${
                          selected ? "border-rose bg-white ring-2 ring-rose" : "border-ink/10 bg-white hover:border-ink/30"
                        }`}
                      >
                        {label(g)}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
          {phase.kind === "error" && <p className="mt-2 text-sm font-bold text-rose">{phase.message}</p>}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="lv-btn shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream disabled:opacity-50"
        >
          {preview ? "Une autre photo" : "Choisir une photo"}
        </button>
      </div>

      {/* ——— À la main ——— */}
      <fieldset className="mt-7">
        <legend className="font-serif text-2xl font-semibold tracking-tight">
          <span className="text-rose">1.</span> Quelle pièce as-tu ?
        </legend>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {pieceKinds.map((k) => {
            const selected = kind === k.slug;
            return (
              <button
                key={k.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => setKind(k.slug)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center text-[13px] font-bold leading-tight transition ${
                  selected ? "border-rose bg-white ring-2 ring-rose" : "border-ink/10 bg-white/60 hover:border-ink/30"
                }`}
              >
                <span className="grid h-14 w-full place-items-center">
                  <Garment article={drawing(k.icon, drawingColor(color))} className="h-14 w-14" />
                </span>
                {k.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-7">
        <legend className="font-serif text-2xl font-semibold tracking-tight">
          <span className="text-rose">2.</span> De quelle couleur ?
        </legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {colorFilters.map((c) => {
            const selected = color === c.slug;
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => setColor(c.slug)}
                className={`flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-sm font-bold transition ${
                  selected ? "border-rose bg-white ring-2 ring-rose" : "border-ink/10 bg-white/60 hover:border-ink/30"
                }`}
              >
                <span className="h-6 w-6 rounded-full border border-ink/15" style={{ background: c.swatch }} aria-hidden="true" />
                {c.name}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {!onAdd && (
          <button
            type="button"
            onClick={submit}
            disabled={!kind || !color || busy}
            className="lv-btn rounded-full bg-rose px-7 py-3.5 font-bold text-cream disabled:cursor-not-allowed disabled:opacity-45"
          >
            Voir ce qui va avec
          </button>
        )}
        <button
          type="button"
          onClick={keep}
          disabled={!kind || !color || busy || saving}
          className={`lv-btn rounded-full px-6 py-3.5 font-bold disabled:cursor-not-allowed disabled:opacity-45 ${
            onAdd ? "bg-rose text-cream" : "border border-ink/10 bg-white"
          }`}
        >
          {saving ? "Un instant…" : "＋ Ajouter à ma garde-robe"}
        </button>
        {(!kind || !color) && (
          <p className="text-sm text-ink-muted">
            {!kind && !color && notice?.ok ? "Tu peux en ajouter une autre." : !kind && !color ? "Choisis le type et la couleur de ta pièce." : !kind ? "Choisis le type de ta pièce." : "Choisis sa couleur."}
          </p>
        )}
      </div>
      {notice && (
        <p role="status" className={`mt-4 text-sm font-bold ${notice.ok ? "text-ink" : "text-rose"}`}>
          {notice.ok ? (
            <>
              <span className="inline-block first-letter:uppercase">{notice.piece}</span> : c&apos;est dans ta garde-robe.{" "}
              {!onAdd && (
                <Link href="/garde-robe" className="text-rose underline underline-offset-4">
                  La voir
                </Link>
              )}
            </>
          ) : (
            "Cette pièce n'a pas pu être gardée : ta garde-robe est peut-être pleine (100 pièces). Réessaie."
          )}
        </p>
      )}
    </div>
  );
}
