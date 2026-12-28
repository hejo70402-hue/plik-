import { db } from "@/db";
import { games, activity } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getUser, json, unauthorized } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getUser(req);
  if (!u) return unauthorized();
  const { id } = await ctx.params;
  const gid = Number(id);
  if (!Number.isInteger(gid)) return json({ error: "Nie znaleziono partii." }, 404);
  const [g] = await db.select().from(games).where(and(eq(games.id, gid), eq(games.userId, u.id))).limit(1);
  if (!g) return json({ error: "Nie znaleziono partii." }, 404);
  return json({ game: g });
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await getUser(req);
  if (!u) return unauthorized();
  const { id } = await ctx.params;
  const gid = Number(id);
  if (!Number.isInteger(gid)) return json({ error: "Nie znaleziono partii." }, 404);
  const [g] = await db.select().from(games).where(and(eq(games.id, gid), eq(games.userId, u.id))).limit(1);
  if (!g) return json({ error: "Nie znaleziono partii." }, 404);
  if (!g.analyzed) {
    await db.update(games).set({ analyzed: true }).where(eq(games.id, gid));
    await db.insert(activity).values({ userId: u.id, type: "analysis", ref: String(gid) });
  }
  return json({ ok: true });
}
