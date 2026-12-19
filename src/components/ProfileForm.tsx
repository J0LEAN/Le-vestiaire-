"use client";

import { useRouter } from "next/navigation";
import { useActionState, useRef, useState } from "react";
import { updateProfile, updateProfilePhoto, type AccountFormState } from "@/app/actions/account";
import { inputClass, Message } from "@/components/AccountForms";
import { SocialIcon } from "@/components/SocialIcon";
import { socialNetworks, type SocialLinks } from "@/lib/social";

const BIO_MAX = 300;

// « Personnaliser mon profil » : prénom, bio, liens vers ses réseaux.
export function ProfileForm({ name, bio, links }: { name: string; bio: string; links: SocialLinks }) {
  const [state, action, pending] = useActionState<AccountFormState, FormData>(updateProfile, {});
  // Champs contrôlés : ce qui a été tapé reste affiché même si l'enregistrement échoue.
  const [nameText, setNameText] = useState(name);
  const [bioText, setBioText] = useState(bio);
  const [linkTexts, setLinkTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries(socialNetworks.map((n) => [n.key, links[n.key] ?? ""])),
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Prénom ou pseudo
        <input name="name" required maxLength={60} autoComplete="nickname" value={nameText} onChange={(e) => setNameText(e.target.value)} className={`${inputClass} font-normal`} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        Ma bio
        <textarea
          name="bio"
          rows={4}
          maxLength={BIO_MAX}
          value={bioText}
          onChange={(e) => setBioText(e.target.value)}
          placeholder="Ex. : Fan de vintage et de baskets blanches. Je partage mes looks du quotidien à Lyon."
          className={`${inputClass} resize-y font-normal leading-relaxed`}
        />
        <span className="self-end text-xs font-normal text-ink/50">
          {bioText.length} / {BIO_MAX}
        </span>
      </label>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-bold">Mes réseaux</legend>
        {socialNetworks.map((n) => (
          <label key={n.key} className="flex items-center gap-3 text-sm">
            <span className="flex w-28 shrink-0 items-center gap-2 font-bold">
              <SocialIcon network={n.key} />
              {n.name}
            </span>
            <input
              name={`link-${n.key}`}
              value={linkTexts[n.key]}
              onChange={(e) => setLinkTexts((t) => ({ ...t, [n.key]: e.target.value }))}
              placeholder={n.placeholder}
              inputMode="url"
              autoCapitalize="off"
              spellCheck={false}
              maxLength={300}
              className={`${inputClass} min-w-0 font-normal`}
            />
          </label>
        ))}
        <span className="text-xs text-ink/50">Laisse vide ce que tu n&apos;as pas. Tes liens s&apos;affichent sur ton profil public.</span>
      </fieldset>

      <Message state={state} />
      <button
        type="submit"
        disabled={pending}
        className="lv-btn self-start rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose disabled:opacity-60"
      >
        {pending ? "Un instant…" : "Enregistrer mon profil"}
      </button>
    </form>
  );
}

// Choisir, changer ou enlever la photo de profil ou de couverture.
export function ProfilePhotoPicker({ kind, hasPhoto }: { kind: "avatar" | "cover"; hasPhoto: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const label = kind === "avatar" ? "photo de profil" : "photo de couverture";

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("photo", file);
      const res = await fetch("/api/photos", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (!res.ok || !data.id) throw new Error(data.error ?? "La photo n'a pas pu être envoyée.");
      const result = await updateProfilePhoto(kind, data.id);
      if (result.error) throw new Error(result.error);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "La photo n'a pas pu être envoyée.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    const result = await updateProfilePhoto(kind, null);
    if (result.error) setError(result.error);
    else router.refresh();
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          id={`photo-${kind}`}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload(file);
          }}
        />
        <label
          htmlFor={`photo-${kind}`}
          aria-disabled={busy}
          className={`lv-btn cursor-pointer rounded-full bg-ink px-4 py-2 text-sm font-bold text-cream hover:bg-rose ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          {busy ? "Envoi…" : hasPhoto ? `Changer la ${label}` : `Ajouter une ${label}`}
        </label>
        {hasPhoto && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="lv-btn rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-bold hover:text-rose disabled:opacity-60"
          >
            Enlever
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-rose/10 px-4 py-2 text-sm text-rose">
          {error}
        </p>
      )}
    </div>
  );
}
