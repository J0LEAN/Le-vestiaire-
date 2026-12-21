import { countStat } from "@/lib/stats";

const ROBOTS = /bot|crawl|spider|headless|preview|lighthouse/i;

// Reçoit les évènements anonymes envoyés par src/lib/track.ts.
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (ROBOTS.test(request.headers.get("user-agent") ?? "bot")) return done;
  // Seulement depuis nos propres pages.
  const origin = request.headers.get("origin");
  if (origin && URL.canParse(origin) && new URL(origin).host !== request.headers.get("host")) return done;
  try {
    const { name, detail } = JSON.parse((await request.text()).slice(0, 500));
    await countStat(name, detail);
  } catch (error) {
    // Une statistique perdue ne doit jamais gêner la visite.
    console.error("Statistique non comptée", error);
  }
  return done;
}
