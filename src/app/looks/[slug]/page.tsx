import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Alternatives } from "@/components/Alternatives";
import { SilhouetteFigure } from "@/components/SilhouetteFigure";
import { silhouettesFor } from "@/lib/silhouettes";
import { BuyAllButton } from "@/components/BuyAllButton";
import { LookActions } from "@/components/LookActions";
import { LookCard, styleBackdrops, ticketNumber } from "@/components/LookCard";
import { LookPhotoView } from "@/components/LookPhotoView";
import { sortForDisplay } from "@/components/LookPhotos";
import { ShareButton } from "@/components/ShareButton";
import { ProductPhoto } from "@/components/ProductPhoto";
import { CATALOGUE_CHECKED_AT, products } from "@/data/products";
import { alternativesFor, smallBudgetTotal } from "@/lib/alternatives";
import { colorName, lookTotal, materialName } from "@/lib/filters";
import { outfitArticles } from "@/lib/outfit";
import { viaOurServer } from "@/lib/image-proxy";
import { articleUrl, productImage, shops } from "@/lib/shops";
import type { Article, ArticleCategory } from "@/lib/types";
import { getEvents, getLiveCatalogue, getLookBySlug, getLooks, getStyles } from "@/lib/looks";

// La page attend de connaître le look avant de s'afficher (et renvoie une
// vraie erreur 404 pour un look inconnu).
export const instant = false;

// Les looks d'exemple sont connus d'avance : leurs pages sont préparées à l'avance.
export async function generateStaticParams() {
  const looks = await getLooks(undefined, { withWithdrawn: true });
  return looks.map((look) => ({ slug: look.slug }));
}

export async function generateMetadata({ params }: PageProps<"/looks/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const look = await getLookBySlug(slug);
  if (!look) return { title: "Look introuvable · Le vestiaire" };
  const title = `${look.title} · Le vestiaire`;
  return {
    title,
    description: look.description,
    openGraph: { title, description: look.description, images: [{ url: `/api/apercu/look/${look.slug}`, width: 1200, height: 630 }] },
  };
}

const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

const categoryLabel: Record<ArticleCategory, string> = {
  haut: "Haut",
  bas: "Bas",
  robe: "Robe",
  veste: "Veste",
  chaussures: "Chaussures",
  sac: "Sac",
  accessoire: "Accessoire",
};

export default async function LookPage({ params }: PageProps<"/looks/[slug]">) {
  const { slug } = await params;
  const [look, styles, events, allLooks, catalogue] = await Promise.all([
    getLookBySlug(slug),
    getStyles(),
    getEvents(),
    getLooks(),
    getLiveCatalogue(),
  ]);
  if (!look) notFound();
  const suits = silhouettesFor(look);

  const lookStyles = styles.filter((s) => s.slug === look.style);
  const lookEvents = events.filter((e) => look.events.includes(e.slug));
  const total = lookTotal(look);
  const outfit = outfitArticles(look);
  const completions = look.completions ?? [];
  const photoTotal = Math.round(look.articles.reduce((sum, a) => sum + (a.price ?? 0), 0) * 100) / 100;
  const smallBudget = smallBudgetTotal({ ...look, articles: outfit }, catalogue);
  // Look en une seule photo : les pièces sont numérotées de haut en bas,
  // comme les pastilles posées sur la photo.
  const pieces = look.photo
    ? [...look.articles].sort((a, b) => (a.spot?.[1] ?? 1) - (b.spot?.[1] ?? 1))
    : sortForDisplay(look.articles);
  const checkedAt = new Date(CATALOGUE_CHECKED_AT).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  // « prix vu le 19/12 » : date de la dernière vérification réussie, sinon du relevé à la main.
  const seenOn = (article: (typeof look.articles)[number]) =>
    new Date(article.checkedAt ?? CATALOGUE_CHECKED_AT).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" });
  const onSale = outfit.filter((a) => !a.unavailable);

  // Looks qui partagent le style ou au moins un événement.
  const similar = allLooks
    .filter(
      (other) =>
        other.id !== look.id &&
        (other.style === look.style || other.events.some((e) => look.events.includes(e))),
    )
    .sort(
      (a, b) =>
        Number(b.style === look.style) - Number(a.style === look.style),
    )
    .slice(0, 3);

  // Une pièce dans la liste : photo, prix, lien vers la boutique et alternatives.
  const pieceRow = (article: Article, number?: number) => {
    const shop = shops[article.shop];
    return (
      <li key={article.id} className="glass rounded-[1.5rem] p-3 transition hover:bg-white/80">
        <div className="flex items-center gap-4">
          {number !== undefined && (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-rose/10 text-[13px] font-extrabold text-rose">
              {number}
            </span>
          )}
          <ProductPhoto article={article} width={160} className="h-20 w-16 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-snug">{article.name}</p>
            {article.similar && !article.replaces && <p className="text-xs font-semibold text-ink-muted">Modèle très proche de celui de la photo</p>}
            {article.replaces && (
              <p className="text-xs font-semibold text-emerald-800">
                Remplace « {article.replaces} », qui n&apos;est plus vendu
              </p>
            )}
            {article.unavailable && (
              <p className="text-xs font-bold text-amber-800">Plus en vente chez la boutique</p>
            )}
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink/60">
              <span
                className="rounded px-1.5 py-px text-[11px] font-bold uppercase tracking-wide text-white"
                style={{ backgroundColor: shop.color }}
              >
                {shop.name}
              </span>
              {article.price !== undefined && (
                <span className="font-semibold text-ink">
                  {euro.format(article.price)}{" "}
                  <span className="text-xs font-normal text-ink/50">prix vu le {seenOn(article)}</span>
                </span>
              )}
              {article.colorFamily && <span>· {colorName(article.colorFamily)}</span>}
            </p>
            {article.composition && (
              <p className="mt-0.5 text-xs text-ink/50">
                {materialName(article.material)} · {article.composition}
              </p>
            )}
        </div>
        <a
          href={articleUrl(article)}
          target="_blank"
          rel="sponsored noopener"
          className="lv-btn shrink-0 rounded-full bg-rose px-4 py-2 text-sm font-bold text-cream"
        >
          {article.unavailable ? "Chercher" : "Voir"} <span className="hidden sm:inline">sur {shop.name}</span> ↗
        </a>
        </div>
        <Alternatives
          alternatives={alternativesFor(
            // Pièce plus vendue : on cherche autour de son ancien prix.
            article.unavailable && article.productId
              ? { ...article, price: products[article.productId]?.price }
              : article,
            { ...look, articles: outfit },
            catalogue,
          )}
        />
      </li>
    );
  };

  // Les photos des articles : la vue du look sans photo portée, et la solution de secours
  // si la photo portée ne charge pas.
  const articleGrid = (
    <div
      className="grid grid-cols-2 gap-2 rounded-[2rem] p-2"
      style={{ backgroundColor: styleBackdrops[look.style] ?? "#fbf4f7" }}
    >
      {sortForDisplay(look.articles).map((article, i) => (
        <a
          key={article.id}
          href={articleUrl(article)}
          target="_blank"
          rel="sponsored noopener"
          className="group/photo relative aspect-[3/4] overflow-hidden rounded-[1.4rem]"
        >
          <ProductPhoto
            article={article}
            width={480}
            priority={i < 3}
            className="h-full w-full transition duration-500 group-hover/photo:scale-[1.03]"
          />
          <span className="absolute inset-x-2 bottom-2 truncate rounded-full bg-white/85 px-3 py-1 text-xs font-bold shadow-sm backdrop-blur">
            {article.name}
          </span>
        </a>
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/looks" className="lv-btn glass inline-block rounded-full px-4 py-2 text-sm font-bold">
        ← Retour au vestiaire
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        {/* La tenue : une seule photo portée, ou les photos des articles */}
        <div
          className="glass self-start rounded-[2.5rem] p-3 lg:sticky lg:top-28"
        >
          {look.photo ? (
            <LookPhotoView
              photo={productImage(look.photo.url, 1000)}
              proxyPhoto={viaOurServer(look.photo.url, 1080)}
              fallback={articleGrid}
              title={look.title}
              pieces={pieces.map((article, i) => ({
                number: i + 1,
                // le nom de la boutique est déjà affiché au-dessus
                name: article.name.replace(`${shops[article.shop].name} – `, ""),
                category: categoryLabel[article.category],
                shopName: shops[article.shop].name,
                price: article.price !== undefined ? euro.format(article.price) : null,
                href: articleUrl(article),
                image: article.imageUrl ? productImage(article.imageUrl, 240) : null,
                spot: article.spot ?? [0.5, 0.5],
                similar: Boolean(article.similar),
              }))}
            />
          ) : (
            articleGrid
          )}
          {look.photo && <p className="mt-2 text-center text-xs text-ink/50">Photo : {look.photo.credit}</p>}
        </div>

        <div>
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">
            Tenue {ticketNumber(look)}
          </span>
          <h1 className="mt-4 font-serif text-5xl font-semibold leading-[0.98] tracking-[-0.02em] sm:text-6xl">{look.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-muted">{look.description}</p>
          {look.withdrawn && (
            <p className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              Ce look n&apos;est plus complet chez la boutique (pièce principale plus vendue ou photo retirée). Il
              n&apos;apparaît plus dans le vestiaire, mais tu peux encore voir les pièces qui restent et leurs
              alternatives.
            </p>
          )}

          <ul className="mt-5 flex flex-wrap gap-2">
            {lookStyles.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/looks?style=${s.slug}`}
                  className="lv-btn block rounded-full bg-ink px-3.5 py-1.5 text-sm font-bold text-cream hover:bg-rose"
                >
                  {s.name}
                </Link>
              </li>
            ))}
            {lookEvents.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/looks?evenement=${e.slug}`}
                  className="lv-btn block rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-sm font-bold hover:bg-white"
                >
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <LookActions look={look} variant="large" />
            <div className="mt-3 flex flex-wrap gap-3">
              <ShareButton
                path={`/looks/${look.slug}`}
                text={look.title}
                label="Partager"
                className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 font-bold hover:border-ink/30"
              />
              {look.photo && !look.withdrawn && (
                <Link
                  href={`/vote/nouveau?avec=${look.slug}`}
                  rel="nofollow"
                  className="lv-btn rounded-full border border-ink/10 bg-white px-5 py-2.5 font-bold hover:border-ink/30"
                >
                  L&apos;avis des copines
                </Link>
              )}
            </div>
          </div>

          {suits.length > 0 && (
            <div className="glass mt-8 rounded-[1.75rem] p-5">
              <h2 className="font-serif text-2xl font-semibold tracking-tight">
                Ce look va bien aux <em className="text-rose not-italic">silhouettes</em>
              </h2>
              <ul className="mt-3 space-y-3">
                {suits.map(({ silhouette, why }) => (
                  <li key={silhouette.slug} className="flex items-start gap-3">
                    <Link
                      href={`/silhouette/${silhouette.slug}`}
                      className="lv-btn flex shrink-0 items-center gap-1 rounded-full bg-blush/60 py-0.5 pl-1 pr-3 text-sm font-bold hover:text-rose"
                    >
                      <SilhouetteFigure shape={silhouette.shape} highlight={false} className="h-8 w-4 text-ink" />
                      {silhouette.letter}
                    </Link>
                    <p className="text-sm leading-snug">
                      <span className="font-bold">{silhouette.name} : </span>
                      {why}
                    </p>
                  </li>
                ))}
              </ul>
              <Link href="/silhouette" className="mt-3 inline-block text-sm font-bold text-rose underline underline-offset-4">
                Quelle est ma silhouette ?
              </Link>
            </div>
          )}

          <h2 className="mt-10 font-serif text-3xl font-semibold tracking-tight">
            Les pièces <em className="text-rose not-italic">{look.photo ? "de la photo" : "du look"}</em>
          </h2>
          <ul className="mt-4 space-y-3">
            {pieces.map((article, i) => pieceRow(article, look.photo ? i + 1 : undefined))}
          </ul>
          {completions.length > 0 && (
            <>
              <h2 className="mt-10 font-serif text-3xl font-semibold tracking-tight">
                Pour compléter <em className="text-rose not-italic">la tenue</em>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Proposées par Le vestiaire pour aller avec ce look. Ce ne sont pas les pièces portées sur la photo.
              </p>
              <ul className="mt-4 space-y-3">{completions.map((article) => pieceRow(article))}</ul>
              <p className="mt-4 flex items-center justify-between px-6 text-sm font-semibold text-ink-muted">
                <span>{look.articles.length > 1 ? "Pièces de la photo seules" : "Pièce de la photo seule"}</span>
                <span>{euro.format(photoTotal)}</span>
              </p>
            </>
          )}
          {total > 0 && (
            <p className="mt-4 flex items-center justify-between gap-3 rounded-full bg-ink px-6 py-3 font-bold text-cream">
              <span className="leading-tight">La tenue complète <span className="whitespace-nowrap font-medium opacity-80">· {outfit.length} pièces</span></span>
              <span className="whitespace-nowrap font-serif font-semibold text-2xl">{euro.format(total)}</span>
            </p>
          )}
          {total > 0 && smallBudget.swapped > 0 && smallBudget.total < total && (
            <p className="mt-2 flex flex-wrap items-center justify-between gap-x-4 rounded-full border border-emerald-200 bg-emerald-50 px-6 py-2.5 text-sm font-bold text-emerald-900">
              <span>
                Version petit budget{" "}
                <span className="font-normal text-emerald-800/80">
                  ({smallBudget.swapped} pièce{smallBudget.swapped > 1 ? "s" : ""} remplacée{smallBudget.swapped > 1 ? "s" : ""} par une qui ressemble)
                </span>
              </span>
              <span>
                {euro.format(smallBudget.total)}{" "}
                <span className="font-normal">· {euro.format(total - smallBudget.total)} de moins</span>
              </span>
            </p>
          )}
          <div className="mt-3">
            <BuyAllButton
              items={onSale.map((a) => ({ url: articleUrl(a), name: a.name }))}
              shopCount={new Set(onSale.map((a) => a.shop)).size}
            />
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            Trop cher pour toi ?{" "}
            <Link href={`/budget?evenement=${look.events[0] ?? ""}&max=${Math.max(20, Math.floor(total / 10) * 10 - 10)}`} className="font-bold text-rose underline underline-offset-4">
              Trouve un look complet à ton budget
            </Link>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink/50">
            Les prix et les stocks sont vérifiés chaque nuit sur le site des boutiques, quand elles le
            permettent (sinon, prix relevés le {checkedAt}). Ils peuvent avoir changé depuis.
            Certains liens sont affiliés : si tu achètes après avoir cliqué, Le vestiaire peut toucher une
            petite commission, sans surcoût pour toi.
          </p>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Dans le <em className="text-rose not-italic">même esprit</em>
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((other) => (
              <LookCard key={other.id} look={other} styles={styles} events={events} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
