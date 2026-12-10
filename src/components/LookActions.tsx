import { Suspense } from "react";
import { HeartIcon } from "@/components/icons";
import { LikeButton, SaveButton } from "@/components/LookButtons";
import { getLookActivity } from "@/lib/activity";
import type { Look } from "@/lib/types";

// Le cœur "j'aime" et le bouton "enregistrer la tenue" d'un look.
// Ils dépendent de la personne connectée, donc ils arrivent juste après
// le reste de la page (le temps de lire la base).
export function LookActions({ look }: { look: Look }) {
  return (
    <Suspense fallback={<StaticLikes count={null} />}>
      <LookActionsInner look={look} />
    </Suspense>
  );
}

async function LookActionsInner({ look }: { look: Look }) {
  const activity = await getLookActivity();
  // Sans base de données branchée : on affiche le compteur d'exemple.
  if (!activity) return <StaticLikes count={look.likes} />;

  const liked = activity.liked.has(look.id);
  const count = activity.likeCounts.get(look.id) ?? 0;
  const saved = activity.saved.has(look.id);

  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <LikeButton
        lookId={look.id}
        userId={activity.userId}
        initialLiked={liked}
        initialCount={count}
      />
      <SaveButton
        lookId={look.id}
        userId={activity.userId}
        initialSaved={saved}
      />
    </div>
  );
}

function StaticLikes({ count }: { count: number | null }) {
  return (
    <span className="flex shrink-0 items-center gap-1 px-2 py-1 text-sm text-rose">
      <HeartIcon filled />
      {count !== null && <span>{count}</span>}
    </span>
  );
}
