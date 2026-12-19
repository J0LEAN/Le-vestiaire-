"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { answersQuery, quizQuestions, type QuizAnswers } from "@/lib/quiz";

// Une question à la fois, avec une barre d'avancement. À la dernière réponse,
// on ouvre la page de résultat (les réponses sont dans l'adresse).
export function StyleQuiz({ photos }: { photos: Record<string, string> }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const question = quizQuestions[step];
  const total = quizQuestions.length;

  const current = answers[question.key]?.split(",").filter(Boolean) ?? [];

  // Question à plusieurs réponses : un toucher coche ou décoche, puis « Valider ».
  function toggle(slug: string) {
    const exclusive = (v: string) => question.options.find((o) => o.slug === v)?.exclusive;
    let list = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    // « Aucune » / « J'aime tout » ne va pas avec les autres réponses.
    if (!current.includes(slug)) list = exclusive(slug) ? [slug] : list.filter((v) => !exclusive(v));
    setAnswers({ ...answers, [question.key]: list.join(",") });
  }

  function choose(value: string) {
    const next = { ...answers, [question.key]: value };
    setAnswers(next);
    if (step + 1 < total) {
      setStep(step + 1);
      // On remonte au début de la question (utile sur téléphone).
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push(`/trouve-ton-style?${answersQuery(next as QuizAnswers)}`);
    }
  }

  const withPhotos = question.options.some((o) => o.photoStyle && photos[o.photoStyle]);

  return (
    <div ref={box} className="glass mt-6 scroll-mt-32 rounded-[2rem] p-5 sm:mt-8 sm:p-8">
      <div className="flex items-center justify-between gap-4 text-sm font-bold text-ink-muted">
        <span>
          Question {step + 1} sur {total}
        </span>
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="rounded-full px-3 py-1 hover:bg-white">
            ← Retour
          </button>
        )}
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand" aria-hidden>
        <div className="h-full rounded-full bg-rose transition-all duration-300" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>

      <h2 className="mt-6 font-serif text-2xl font-semibold tracking-tight sm:mt-7 sm:text-4xl">{question.title}</h2>
      <p className="mt-2 text-ink-muted">{question.help}</p>

      <ul
        key={question.key}
        className={
          withPhotos
            ? "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
            : "mt-6 grid gap-3 sm:grid-cols-2"
        }
      >
        {question.options.map((o) => {
          const selected = current.includes(o.slug);
          const photo = o.photoStyle ? photos[o.photoStyle] : undefined;
          return (
            <li key={o.slug}>
              <button
                type="button"
                onClick={() => (question.multiple ? toggle(o.slug) : choose(o.slug))}
                aria-pressed={selected}
                className={`lv-btn flex h-full w-full rounded-[1.4rem] border bg-white text-left font-bold transition hover:border-rose ${
                  selected ? "border-rose ring-2 ring-rose/30" : "border-ink/10"
                } ${withPhotos ? "flex-col p-2" : "items-center gap-4 px-5 py-4"}`}
              >
                {withPhotos &&
                  (photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="aspect-[3/4] w-full rounded-[1rem] bg-mist object-cover object-top"
                    />
                  ) : (
                    <span className="aspect-[3/4] w-full rounded-[1rem] bg-mist" />
                  ))}
                {o.swatches && (
                  <span className="flex shrink-0 -space-x-2">
                    {o.swatches.map((c) => (
                      <span key={c} className="h-8 w-8 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: c }} />
                    ))}
                  </span>
                )}
                {question.multiple && (
                  <span
                    aria-hidden
                    className={`order-last ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 text-sm ${
                      selected ? "border-rose bg-rose text-cream" : "border-ink/20"
                    }`}
                  >
                    {selected ? "✓" : ""}
                  </span>
                )}
                <span className={withPhotos ? "px-1.5 pb-1.5 pt-2.5 text-[15px] leading-snug" : "text-[17px]"}>
                  {o.label}
                  {o.hint && <span className="mt-0.5 block text-sm font-normal text-ink-muted">{o.hint}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {question.multiple && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-ink-muted">
            {current.length === 0
              ? "Touche une ou plusieurs réponses"
              : current.length === 1
                ? "1 choix"
                : `${current.length} choix`}
          </p>
          <button
            type="button"
            disabled={current.length === 0}
            onClick={() => choose(current.join(","))}
            className="lv-btn rounded-full bg-rose px-7 py-3.5 font-bold text-cream disabled:cursor-not-allowed disabled:opacity-40"
          >
            Valider
          </button>
        </div>
      )}
    </div>
  );
}
