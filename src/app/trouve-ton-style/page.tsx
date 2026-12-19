import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LookCard } from "@/components/LookCard";
import { StyleQuiz } from "@/components/quiz/StyleQuiz";
import { getEvents, getLooks, getStyles } from "@/lib/looks";
import { answerLabel, quizResult, readAnswers, styleProfiles, type QuizAnswers, type StyleSlug } from "@/lib/quiz";
import { productImage } from "@/lib/shops";
import type { Event, Look, Style } from "@/lib/types";

export const metadata: Metadata = {
  title: "Trouve ton style · Le vestiaire",
  description: "5 questions simples pour découvrir ton style et recevoir des tenues complètes faites pour toi.",
};

export default function TrouveTonStylePage({ searchParams }: PageProps<"/trouve-ton-style">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Suspense fallback={<div className="glass mt-8 h-96 rounded-[2rem]" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/trouve-ton-style">["searchParams"] }) {
  const params = await searchParams;
  const [styles, events, looks] = await Promise.all([getStyles(), getEvents(), getLooks()]);
  const answers = readAnswers(params);
  if (answers) return <Result answers={answers} looks={looks} styles={styles} events={events} />;

  // Sur la première question, chaque tenue est illustrée par la photo d'un vrai look de ce style.
  const photos: Record<string, string> = {};
  for (const look of [...looks].sort((a, b) => b.buzz - a.buzz)) {
    if (look.photo && !photos[look.style]) photos[look.style] = productImage(look.photo.url, 400);
  }

  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Trouve ton style</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight sm:text-6xl">
        Tu ne sais pas ce qui te va ? <em className="text-rose not-italic">Réponds à 5 questions.</em>
      </h1>
      <p className="mt-4 max-w-2xl text-ink-muted sm:text-lg">
        Une minute, pas de compte à créer. À la fin, on te dit quel style te ressemble et on te montre des tenues
        complètes à ton budget, prêtes à copier.
      </p>
      <StyleQuiz photos={photos} />
    </>
  );
}

function Result({ answers, looks, styles, events }: { answers: QuizAnswers; looks: Look[]; styles: Style[]; events: Event[] }) {
  const result = quizResult(answers, looks);
  const profile = styleProfiles[result.style];
  const second = result.second ? styleProfiles[result.second] : undefined;
  const event = events.find((e) => e.slug === answers.evenement);
  const lookHref = (style: StyleSlug) => {
    const q = new URLSearchParams({ style });
    if (event) q.set("evenement", event.slug);
    if (answers.budget !== "peu-importe") q.set("budget", answers.budget);
    return `/looks?${q}`;
  };

  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-rose">Ton résultat</p>
      <h1 className="mt-3 font-serif text-5xl font-semibold tracking-tight sm:text-7xl">
        Ton style : <span className="text-rose">{profile.title}</span>
      </h1>
      {second && (
        <p className="mt-3 text-xl font-bold text-ink-muted">avec une touche {second.title.match(/^[aeiouéèh]/i) ? "d'" : "de "}{second.title.toLowerCase()}</p>
      )}
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">{profile.text}</p>

      <div className="mt-8 grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[1.75rem] border border-ink/10 bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold">Tes pièces clés</h2>
          <ul className="mt-3 space-y-2">
            {profile.pieces.map((p) => (
              <li key={p} className="flex gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-rose" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1.75rem] bg-sand p-6">
          <h2 className="font-serif text-2xl font-semibold">Le conseil</h2>
          <p className="mt-3 leading-relaxed">{profile.tip}</p>
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-muted">
        Tes réponses : {answerLabel("tenue", answers.tenue).toLowerCase()} · {answerLabel("couleurs", answers.couleurs).toLowerCase()} ·{" "}
        {answerLabel("evenement", answers.evenement).toLowerCase()} · {answerLabel("budget", answers.budget).toLowerCase()}.{" "}
        <Link href="/trouve-ton-style" className="font-bold text-rose underline-offset-4 hover:underline">
          Recommencer
        </Link>
      </p>

      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Des tenues pour toi</h2>
          <Link href={lookHref(result.style)} className="font-bold text-rose underline-offset-4 hover:underline">
            Tous les looks {profile.title.toLowerCase()} →
          </Link>
        </div>
        {result.relaxed.length > 0 && (
          <p className="mt-2 text-ink-muted">
            On n&apos;a pas encore assez de looks {profile.title.toLowerCase()}{" "}
            {[
              result.relaxed.includes("evenement") && `pour « ${answerLabel("evenement", answers.evenement).toLowerCase()} »`,
              result.relaxed.includes("budget") && "dans ce budget",
            ]
              .filter(Boolean)
              .join(" et ")}
            {", alors on a ajouté les plus proches."}
          </p>
        )}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.looks.map((look) => (
            <LookCard key={look.id} look={look} styles={styles} events={events} />
          ))}
        </div>
      </section>

      {second && result.secondLooks.length > 0 && (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-3xl font-semibold tracking-tight">Ta touche {second.title.toLowerCase()}</h2>
            <Link href={lookHref(result.second!)} className="font-bold text-rose underline-offset-4 hover:underline">
              Tous les looks {second.title.toLowerCase()} →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.secondLooks.map((look) => (
              <LookCard key={look.id} look={look} styles={styles} events={events} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
