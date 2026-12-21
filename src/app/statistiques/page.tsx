import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { canSeeStats, getStats } from "@/lib/stats";

export const metadata: Metadata = { title: "Statistiques · Le vestiaire", robots: { index: false } };

// Page réservée aux comptes listés dans STATS_EMAILS.
export default function StatistiquesPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Statistiques</h1>
      <Suspense fallback={<p className="mt-10 text-ink/50">Chargement…</p>}>
        <Numbers />
      </Suspense>
    </div>
  );
}

const sum = (group: Record<string, number> = {}) => Object.values(group).reduce((a, b) => a + b, 0);
const percent = (n: number, total: number) => (total ? `${Math.round((100 * n) / total)} %` : "–");

async function Numbers() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion?next=/statistiques");
  if (!canSeeStats(user.email)) notFound();
  const [week, month] = await Promise.all([getStats(7), getStats(30)]);

  const rows = [
    { label: "Visites", value: (s: typeof week) => String(sum(s.visite)) },
    { label: "Personnes revenues dans les 7 jours", value: (s: typeof week) => percent(s.visite?.["revenue-7j"] ?? 0, sum(s.visite)) },
    { label: "Visites avec une tenue enregistrée", value: (s: typeof week) => percent(sum(s.enregistrement), sum(s.visite)) },
    { label: "Visites avec un clic vers une boutique", value: (s: typeof week) => percent(sum(s["clic-boutique"]), sum(s.visite)) },
  ];

  return (
    <>
      <p className="mt-3 text-ink-muted">Une visite = une personne sur une journée. Rien n&apos;est lié à quelqu&apos;un en particulier.</p>
      <div className="glass mt-8 overflow-x-auto rounded-[2rem] p-5">
        <table className="w-full text-left">
          <thead className="text-sm text-ink-muted">
            <tr>
              <th className="py-2 pr-4">À mesurer</th>
              <th className="py-2 pr-4">7 jours</th>
              <th className="py-2">30 jours</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-ink/10">
                <td className="py-3 pr-4">{row.label}</td>
                <td className="py-3 pr-4 font-bold">{row.value(week)}</td>
                <td className="py-3 font-bold">{row.value(month)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Top title="Rubriques les plus ouvertes (30 jours)" group={month.page} />
        <Top title="Boutiques les plus cliquées (30 jours)" group={month.boutique} />
      </div>
    </>
  );
}

function Top({ title, group = {} }: { title: string; group?: Record<string, number> }) {
  const entries = Object.entries(group).slice(0, 10);
  return (
    <section className="glass rounded-[2rem] p-5">
      <h2 className="font-bold">{title}</h2>
      {entries.length === 0 && <p className="mt-2 text-sm text-ink-muted">Rien pour l&apos;instant.</p>}
      <ul className="mt-2 text-sm">
        {entries.map(([name, n]) => (
          <li key={name} className="flex justify-between gap-4 border-t border-ink/10 py-2 first:border-t-0">
            <span>{name}</span>
            <span className="font-bold">{n}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
