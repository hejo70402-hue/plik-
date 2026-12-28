import { db } from "@/db";
import { users } from "@/db/schema";
import { json, toPublic, championId } from "@/lib/server/auth";
import { LEAGUES } from "@/lib/ratings";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(users);
  const champ = await championId();
  const all = rows.map((r) => toPublic(r, champ));
  const byBest = [...all].sort((a, b) => b.best - a.best || a.id - b.id);
  const top = (key: "bullet" | "blitz" | "rapid") => [...all].sort((a, b) => b[key] - a[key] || a.id - b.id).slice(0, 10);
  const leagues = LEAGUES.map((l) => ({
    id: l.id,
    players: byBest.filter((p) => p.league === l.id).slice(0, 50),
    count: byBest.filter((p) => p.league === l.id).length,
  }));
  return json({
    total: all.length,
    top10: byBest.slice(0, 10),
    categories: { bullet: top("bullet"), blitz: top("blitz"), rapid: top("rapid") },
    leagues,
    champion: champ ? all.find((p) => p.id === champ) ?? null : null,
  });
}
