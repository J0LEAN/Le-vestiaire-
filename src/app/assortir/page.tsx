import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { PiecePicker } from "@/components/match/PiecePicker";
import { ProductPhoto } from "@/components/ProductPhoto";
import { CATALOGUE_CHECKED_AT } from "@/data/products";
import { getCurrentUser } from "@/lib/auth";
import { colorFilters, colorName } from "@/lib/filters";
import { getEvents, getLiveCatalogue, getLooks, getStyles } from "@/lib/looks";
import { colorTips, findMatches, goesWith, groupNames, pieceKinds, type LookMatch, type PieceKind } from "@/lib/match";
import { articleUrl, shops } from "@/lib/shops";
import type { Article, ColorFamily, Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "J'ai cette pièce, je mets quoi avec ? · Petit cintre",
  description: "Choisis ou prends en photo un vêtement que tu as déjà : on te montre les looks et les articles qui vont avec.",
};

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export default function AssortirPage({ searchParams }: PageProps<"/assortir">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Assortir une pièce</p>
      <h1 className="mt-3 font-serif text-5xl font-semibold tracking-tight sm:text-6xl">
        J&apos;ai cette pièce, <em className="text-rose not-italic">je mets quoi avec ?</em>
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">
        Un vêtement que tu aimes mais que tu ne sais pas porter ? Dis-nous ce que c&apos;est, on te montre des tenues
        complètes avec une pièce comme la tienne, et ce qu&apos;il faut ajouter pour finir le look.
      </p>
      <Suspense fallback={<div className="glass mt-8 h-96 rounded-[2rem]" />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function toArticle(p: Product): Article {
  return {
    id: p.id, name: p.name, category: "haut", shape: p.shape, color: p.color, accent: p.accent, pattern: p.pattern,
    shop: p.shop, price: p.price, imageUrl: p.imageUrl, shopUrl: p.url, colorFamily: p.colorFamily, material: p.material,
    composition: p.composition,
  };
}

const levelLabel: Record<LookMatch["level"], string> = {
  "meme-piece": "La même pièce",
  "couleur-proche": "Couleur proche",
  "meme-couleur": "Même couleur",
};

async function Results({ searchParams }: { searchParams: PageProps<"/assortir">["searchParams"] }) {
  const params = await searchParams;
  const kind = pieceKinds.find((k) => k.slug === firstValue(params.piece))?.slug ?? null;
  const color = colorFilters.find((c) => c.slug === firstValue(params.couleur))?.slug ?? null;

  return (
    <>
      <div className="mt-8">
        <PiecePicker initialKind={kind} initialColor={color} signedIn={(await getCurrentUser()) !== null} />
      </div>
      {kind && color && <Matches kind={kind} color={color} />}
    </>
  );
}

async function Matches({ kind, color }: { kind: PieceKind; color: ColorFamily }) {
  const [styles, events, allLooks, catalogue] = await Promise.all([getStyles(), getEvents(), getLooks(), getLiveCatalogue()]);
  const { looks, suggestions } = findMatches(allLooks, kind, color, undefined, catalogue);
  const kindName = pieceKinds.find((k) => k.slug === kind)!.name;
  const checkedAt = new Date(CATALOGUE_CHECKED_AT).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div id="resultats" className="scroll-mt-28">
      {/* ——— Le conseil ——— */}
      <section className="mt-12 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[2rem] bg-sand p-6 sm:p-8">
          <p className="text-sm font-bold text-ink-muted">
            Ta pièce : {kindName} · {colorName(color)}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Le conseil</h2>
          <p className="mt-3 text-lg leading-relaxed">{colorTips[color]}</p>
        </div>
        <div className="glass rounded-[2rem] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold tracking-tight">Les couleurs qui vont avec</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {goesWith(color)
              .slice(0, 7)
              .map((c) => {
                const filter = colorFilters.find((f) => f.slug === c)!;
                return (
                  <li key={c} className="flex items-center gap-2 rounded-full border border-ink/10 bg-white py-1 pl-1 pr-3 text-sm font-bold">
                    <span className="h-5 w-5 rounded-full border border-ink/15" style={{ background: filter.swatch }} aria-hidden="true" />
                    {filter.name}
                  </li>
                );
              })}
          </ul>
        </div>
      </section>

      {/* ——— Les pièces à ajouter ——— */}
      <section className="mt-14">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          Ce que tu peux <em className="text-rose not-italic">ajouter</em>
        </h2>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Choisis une pièce par ligne et ton look est complet. Ces articles sont souvent portés avec une pièce comme la tienne dans nos looks.
        </p>
        <div className="mt-6 space-y-8">
          {suggestions.map((s) => (
            <div key={s.group}>
              <h3 className="text-lg font-bold">{groupNames[s.group]}</h3>
              <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                {s.products.map((p) => {
                  const article = toArticle(p);
                  const shop = shops[p.shop];
                  return (
                    <li key={p.id} className="lv-card glass flex flex-col rounded-[1.5rem] p-2">
                      <a href={articleUrl(article)} target="_blank" rel="sponsored noopener" className="flex flex-1 flex-col">
                        <ProductPhoto article={article} width={320} className="aspect-[3/4] w-full rounded-[1.1rem]" />
                        <span className="mt-2 line-clamp-2 px-1.5 text-sm font-bold leading-snug">{p.name}</span>
                        <span className="mt-auto flex items-center justify-between gap-2 px-1.5 pb-1 pt-2 text-sm">
                          <span
                            className="truncate rounded px-1.5 py-px text-[11px] font-bold uppercase tracking-wide text-white"
                            style={{ backgroundColor: shop.color }}
                          >
                            {shop.name}
                          </span>
                          <span className="shrink-0 font-bold">{euro.format(p.price)}</span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink/50">
          Prix vérifiés chaque nuit quand la boutique le permet (sinon relevés le {checkedAt}) : ils peuvent avoir changé. Certains liens sont affiliés : si tu achètes après avoir
          cliqué, Petit cintre peut toucher une petite commission, sans surcoût pour toi.
        </p>
      </section>

      {/* ——— Les looks ——— */}
      <section className="mt-16">
        <h2 className="font-serif text-4xl font-semibold tracking-tight">
          Des looks avec <em className="text-rose not-italic">une pièce comme la tienne</em>
        </h2>
        {looks.length > 0 ? (
          <>
            <p className="mt-2 max-w-2xl text-ink-muted">
              Remplace la pièce indiquée par la tienne et copie le reste de la tenue.
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {looks.map((m) => (
                <div key={m.look.id} className="flex min-w-0 flex-col gap-2">
                  <LookCard look={m.look} styles={styles} events={events} />
                  <p className="px-3 text-sm text-ink-muted">
                    <span className="mr-1.5 rounded-full bg-blush px-2 py-0.5 text-xs font-bold text-ink">{levelLabel[m.level]}</span>
                    Ta pièce à la place de : <span className="font-bold text-ink">{m.piece.name.replace(/^[^–]+– /, "")}</span>
                  </p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="glass mt-6 rounded-[2rem] px-6 py-12 text-center">
            <p className="font-serif text-2xl font-semibold">Pas encore de look avec cette pièce… pour l&apos;instant.</p>
            <p className="mt-2 text-ink/60">Les articles proposés plus haut vont quand même très bien avec.</p>
            <Link href="/looks" className="lv-btn mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream hover:bg-rose">
              Voir tous les looks
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
