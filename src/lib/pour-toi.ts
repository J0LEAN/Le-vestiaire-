import "server-only";
import { cache } from "react";
import { getLikedLookIds, getSavedLookIds } from "@/lib/activity";
import { isCreationId } from "@/lib/creation-types";
import { isDatabaseConfigured, pool } from "@/lib/db";
import { quizResult, readAnswers } from "@/lib/quiz";
import type { Taste } from "@/lib/recommend";
import type { Look } from "@/lib/types";
import { getSavedStyle } from "@/lib/user-style";

// Rassemble les goûts d'un membre pour les recommandations « Pour toi » :
// ses cœurs, ses tenues enregistrées, son style du questionnaire, et ce
// qu'aiment les autres membres qui aiment les mêmes looks.
export const getTaste = cache(async (userId: string, looks: Look[]): Promise<Taste> => {
  if (!isDatabaseConfigured) return { liked: [], saved: [] };
  const [liked, saved, style] = await Promise.all([
    getLikedLookIds(userId).catch(() => []),
    getSavedLookIds(userId).catch(() => []),
    getSavedStyle(userId),
  ]);
  // Les looks créés par les membres n'entrent pas (encore) dans le calcul.
  const taste: Taste = { liked: liked.filter((id) => !isCreationId(id)), saved: saved.filter((id) => !isCreationId(id)) };

  if (style) {
    const answers = readAnswers(Object.fromEntries(new URLSearchParams(style.query)));
    if (answers) {
      const result = quizResult(answers, looks, 0);
      taste.style = result.style;
      taste.colors = result.colors;
    }
  }

  const known = [...new Set([...taste.liked, ...taste.saved])];
  if (known.length > 0) taste.alsoLiked = await getAlsoLiked(userId, known);
  return taste;
});

// Les membres qui ont aimé ou enregistré au moins un des mêmes looks : quels
// autres looks aiment-ils ? (nombre de membres par look)
async function getAlsoLiked(userId: string, lookIds: string[]): Promise<Record<string, number>> {
  try {
    const { rows } = await pool.query<{ look_id: string; n: string }>(
      `with mine as (select unnest($2::text[]) as look_id),
            activity as (
              select user_id, look_id from look_like
              union
              select user_id, look_id from saved_look
            ),
            neighbours as (
              select distinct a.user_id from activity a join mine m on m.look_id = a.look_id
               where a.user_id <> $1
            )
       select a.look_id, count(distinct a.user_id) as n
         from activity a join neighbours n on n.user_id = a.user_id
        where a.look_id <> all($2::text[])
        group by a.look_id`,
      [userId, lookIds],
    );
    return Object.fromEntries(rows.map((r) => [r.look_id, Number(r.n)]));
  } catch (error) {
    // Base qui ne répond pas : on recommande quand même, sans cette partie.
    console.error(error);
    return {};
  }
}
