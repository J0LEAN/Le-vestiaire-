import "server-only";
import { cache } from "react";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { answersQuery, readAnswers, scoreStyles, styleProfiles, type StyleSlug } from "@/lib/quiz";

// Le style trouvé avec le questionnaire, gardé dans le compte du membre.

export type SavedStyle = { style: StyleSlug; title: string; query: string; href: string };

// Les réponses gardées sont relues avec les règles du jour : si une question
// a changé depuis, on retombe quand même sur un résultat valable.
function toSaved(answers: string): SavedStyle | null {
  const parsed = readAnswers(Object.fromEntries(new URLSearchParams(answers)));
  if (!parsed) return null;
  const style = scoreStyles(parsed)[0].slug;
  const query = answersQuery(parsed);
  return { style, title: styleProfiles[style].title, query, href: `/trouve-ton-style?${query}` };
}

export const getSavedStyle = cache(async (userId: string): Promise<SavedStyle | null> => {
  if (!isDatabaseConfigured) return null;
  try {
    const { rows } = await pool.query<{ answers: string }>("select answers from user_style where user_id = $1", [userId]);
    return rows[0] ? toSaved(rows[0].answers) : null;
  } catch (error) {
    // Table pas encore créée, base qui ne répond pas : on fait comme s'il n'y avait rien.
    console.error(error);
    return null;
  }
});

export async function saveStyle(userId: string, answers: string): Promise<SavedStyle | null> {
  const saved = toSaved(answers);
  if (!saved) return null;
  await pool.query(
    `insert into user_style (user_id, style, answers, updated_at) values ($1, $2, $3, now())
     on conflict (user_id) do update set style = excluded.style, answers = excluded.answers, updated_at = now()`,
    [userId, saved.style, saved.query],
  );
  return saved;
}
