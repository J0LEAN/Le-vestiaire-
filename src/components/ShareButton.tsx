"use client";

import { useState } from "react";

// Ouvre le partage du téléphone (WhatsApp, Messages…). Sur ordinateur, copie le lien.
export function ShareButton({ path, text, label, className }: { path: string; text: string; label: string; className: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const url = () => new URL(path, window.location.origin).toString();

  async function share() {
    // Le partage du système n'est pratique que sur un écran tactile.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: text, text, url: url() });
        return;
      } catch (error) {
        if ((error as Error).name === "AbortError") return; // la personne a refermé le partage
      }
    }
    try {
      await navigator.clipboard.writeText(url());
      setState("copied");
      setTimeout(() => setState("idle"), 3000);
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button type="button" onClick={share} className={className}>
        <span aria-live="polite">{state === "copied" ? "Lien copié ✓" : label}</span>
      </button>
      {state === "failed" && <span className="w-full break-all text-sm text-ink-muted">Copie ce lien : {url()}</span>}
    </>
  );
}
