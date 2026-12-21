import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VoteBoard } from "@/components/vote/VoteBoard";
import { toThumb } from "@/lib/look-thumb";
import { getVote, VOTE_DAYS } from "@/lib/votes";

// La page attend de connaître le vote (vraie erreur 404 si le lien est faux ou trop ancien).
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/vote/[id]">): Promise<Metadata> {
  const { id } = await params;
  const title = "Laquelle je mets ? · Le vestiaire";
  const description = "J'hésite entre deux tenues. Vote pour ta préférée, sans compte.";
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, images: [{ url: `/api/apercu/vote/${encodeURIComponent(id)}`, width: 1200, height: 630 }] },
  };
}

export default async function VotePage({ params }: PageProps<"/vote/[id]">) {
  const { id } = await params;
  const vote = await getVote(id);
  const looks = vote?.looks.flatMap((look) => toThumb(look) ?? []);
  if (!vote || looks?.length !== 2) notFound();
  return (
    <div className="mx-auto max-w-3xl px-5 py-6 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
        Laquelle <em className="text-rose not-italic">je mets ?</em>
      </h1>
      <VoteBoard id={vote.id} looks={looks} counts={vote.counts} />
      <p className="mt-6 text-sm text-ink-muted">Le vote est effacé au bout de {VOTE_DAYS} jours. On ne garde que le nombre de voix.</p>
    </div>
  );
}
