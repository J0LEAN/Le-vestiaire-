import type { Metadata } from "next";
import { Suspense } from "react";
import { VotePicker } from "@/components/vote/VotePicker";
import { getLikedLookIds, getSavedLookIds } from "@/lib/activity";
import { getCurrentUser } from "@/lib/auth";
import { toThumb } from "@/lib/look-thumb";
import { getLooks } from "@/lib/looks";
import type { Look } from "@/lib/types";

export const metadata: Metadata = {
  title: "L'avis des copines · Petit cintre",
  description: "Tu hésites entre deux tenues ? Envoie un lien à tes copines, elles votent sans compte.",
};

export default function NouveauVotePage({ searchParams }: PageProps<"/vote/nouveau">) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-6 sm:py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
        L&apos;avis des <em className="text-rose not-italic">copines</em>
      </h1>
      <p className="mt-3 max-w-xl text-lg text-ink-muted">Choisis deux tenues, envoie le lien, et tes copines votent. Sans compte.</p>
      <Suspense fallback={<p className="mt-8 text-ink/50">Chargement…</p>}>
        <Picker searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const thumbs = (looks: Look[]) => looks.flatMap((look) => toThumb(look, 400) ?? []);

async function Picker({ searchParams }: { searchParams: PageProps<"/vote/nouveau">["searchParams"] }) {
  const { avec } = await searchParams;
  const [user, looks] = await Promise.all([getCurrentUser(), getLooks()]);
  const first = looks.find((look) => look.slug === avec);
  const ids = user ? [...new Set((await Promise.all([getSavedLookIds(user.id), getLikedLookIds(user.id)])).flat())] : null;
  const mine = ids?.flatMap((id) => looks.find((look) => look.id === id) ?? []).slice(0, 30);
  // Pour la même occasion, dans le même style d'abord.
  const ideas = first
    ? looks
        .filter((look) => look.id !== first.id && look.events.some((event) => first.events.includes(event)))
        .sort((a, b) => Number(b.style === first.style) - Number(a.style === first.style))
    : looks;
  return <VotePicker first={first ? toThumb(first, 400) : null} mine={mine ? thumbs(mine) : null} ideas={thumbs(ideas.slice(0, 16))} />;
}
