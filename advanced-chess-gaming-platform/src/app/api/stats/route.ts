import { getUser, json, unauthorized } from "@/lib/server/auth";
import { buildStats, achievementsFor, questsFor } from "@/lib/server/stats";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const stats = await buildStats(me.id);
  return json({ stats, achievements: achievementsFor(stats), quests: questsFor(stats) });
}
