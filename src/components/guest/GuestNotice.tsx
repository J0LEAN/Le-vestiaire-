"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

// Petit message affiché au premier « j'aime » ou à la première tenue enregistrée
// sans compte. Une seule fois par visite, pour ne pas insister.
let shown = false;
let open = false;
const listeners = new Set<() => void>();

function setOpen(value: boolean) {
  open = value;
  listeners.forEach((listener) => listener());
}

export function showGuestNotice() {
  if (shown) return;
  shown = true;
  setOpen(true);
}

export function GuestNotice() {
  const pathname = usePathname();
  const visible = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => open,
    () => false,
  );
  if (!visible || pathname === "/inscription" || pathname === "/connexion") return null;
  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-start gap-3 rounded-[1.5rem] bg-ink p-4 text-cream shadow-[0_14px_30px_rgb(43_26_36/0.3)]"
    >
      <div className="flex-1 text-sm">
        <p className="font-bold">C&apos;est gardé sur cet appareil.</p>
        <p className="mt-0.5 text-cream/75">Avec un compte gratuit, tu retrouves tes tenues partout.</p>
        <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-bold text-halo-rose">
          <Link href={`/inscription?next=${encodeURIComponent(pathname)}`} onClick={() => setOpen(false)}>
            Créer un compte
          </Link>
          <Link href="/mes-tenues" onClick={() => setOpen(false)}>
            Voir mes tenues
          </Link>
        </p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Fermer"
        className="-m-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg hover:bg-white/10"
      >
        ×
      </button>
    </div>
  );
}
