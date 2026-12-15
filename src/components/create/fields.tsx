"use client";

import { events, styles } from "@/data/categories";
import { itemCategories, type ItemCategory } from "@/lib/creation-types";

export const inputClass =
  "w-full rounded-2xl border border-ink/10 bg-white px-4 py-2.5 text-[15px] outline-none transition focus:border-rose focus:ring-2 focus:ring-rose/20";

export type LookDetails = { title: string; description: string; style: string; event: string };
export const emptyDetails: LookDetails = { title: "", description: "", style: "", event: "" };

// Nom, description, style et événement du look.
export function LookDetailsFields({ value, onChange }: { value: LookDetails; onChange: (v: LookDetails) => void }) {
  const set = (patch: Partial<LookDetails>) => onChange({ ...value, ...patch });
  return (
    <div className="grid gap-4">
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">Nom du look</span>
        <input
          className={inputClass}
          value={value.title}
          maxLength={80}
          placeholder="Ex. : Dimanche au marché"
          onChange={(e) => set({ title: e.target.value })}
          required
        />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-bold">
          Description <span className="font-normal text-ink/50">(facultatif)</span>
        </span>
        <textarea
          className={`${inputClass} min-h-20`}
          value={value.description}
          maxLength={500}
          placeholder="Pour quelle occasion, comment tu le portes…"
          onChange={(e) => set({ description: e.target.value })}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="text-sm font-bold">Style</span>
          <select className={inputClass} value={value.style} onChange={(e) => set({ style: e.target.value })}>
            <option value="">Choisir…</option>
            {styles.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-sm font-bold">Événement</span>
          <select className={inputClass} value={value.event} onChange={(e) => set({ event: e.target.value })}>
            <option value="">Choisir…</option>
            {events.map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

export type ItemDraft = { key: string; name: string; category: ItemCategory; url: string; price: string };

// Type, nom, lien et prix d'un article.
export function ItemFields({ value, onChange }: { value: ItemDraft; onChange: (v: ItemDraft) => void }) {
  const set = (patch: Partial<ItemDraft>) => onChange({ ...value, ...patch });
  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-[8.5rem_1fr] gap-2">
        <select
          aria-label="Type d'article"
          className={inputClass}
          value={value.category}
          onChange={(e) => set({ category: e.target.value as ItemCategory })}
        >
          {Object.entries(itemCategories).map(([slug, name]) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
        <input
          aria-label="Nom de l'article"
          className={inputClass}
          value={value.name}
          maxLength={80}
          placeholder="Ex. : T-shirt blanc col rond"
          onChange={(e) => set({ name: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-[1fr_6.5rem] gap-2">
        <input
          aria-label="Lien vers l'article"
          className={inputClass}
          value={value.url}
          inputMode="url"
          placeholder="Lien de l'article (ASOS, Zalando, SHEIN…)"
          onChange={(e) => set({ url: e.target.value })}
        />
        <input
          aria-label="Prix en euros"
          className={inputClass}
          value={value.price}
          inputMode="decimal"
          placeholder="Prix €"
          onChange={(e) => set({ price: e.target.value.replace(/[^\d.,]/g, "") })}
        />
      </div>
    </div>
  );
}

export function itemPayload(item: ItemDraft) {
  const price = parseFloat(item.price.replace(",", "."));
  return {
    name: item.name.trim(),
    category: item.category,
    url: item.url.trim() || null,
    price: Number.isFinite(price) ? price : null,
  };
}

export function detailsPayload(details: LookDetails) {
  return {
    title: details.title.trim(),
    description: details.description.trim(),
    style: details.style || null,
    event: details.event || null,
  };
}

export const newKey = () => Math.random().toString(36).slice(2);
