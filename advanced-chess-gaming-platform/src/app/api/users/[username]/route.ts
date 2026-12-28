import { db } from "@/db";
import { users, games, ratingHistory, friends, clubs, clubMembers } from "@/db/schema";
import { and, asc, desc, eq, inArray, or } from "drizzle-orm";
import { getUser, json, toPublic, championId } from "@/lib/server/auth";
import { buildStats, achievementsFor } from "@/lib/server/stats";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ username: string }> }) {
  const viewer = await getUser(req);
  const { username } = await ctx.params;
  const [u] = await db.select().from(users).where(eq(users.usernameLower, decodeURIComponent(username).toLowerCase())).limit(1);
  if (!u) return json({ error: "Nie znaleziono gracza." }, 404);
  const champ = await championId();
  const isSelf = viewer?.id === u.id;

  const hist = await db.select().from(ratingHistory).where(eq(ratingHistory.userId, u.id)).orderBy(asc(ratingHistory.id));
  const history: Record<string, { rating: number; at: Date }[]> = { bullet: [], blitz: [], rapid: [] };
  for (const h of hist) history[h.category]?.push({ rating: h.rating, at: h.createdAt });

  const recent = await db
    .select({
      id: games.id, botId: games.botId, botElo: games.botElo, color: games.color, result: games.result, reason: games.reason,
      category: games.category, timeControl: games.timeControl, moveCount: games.moveCount, ratingBefore: games.ratingBefore,
      ratingAfter: games.ratingAfter, createdAt: games.createdAt,
    })
    .from(games)
    .where(eq(games.userId, u.id))
    .orderBy(desc(games.id))
    .limit(10);

  // znajomi
  const fr = await db
    .select()
    .from(friends)
    .where(and(eq(friends.status, "accepted"), or(eq(friends.userId, u.id), eq(friends.friendId, u.id))));
  const friendIds = fr.map((f) => (f.userId === u.id ? f.friendId : f.userId));
  const friendRows = friendIds.length ? await db.select().from(users).where(inArray(users.id, friendIds)) : [];

  // kluby
  const mem = await db.select().from(clubMembers).where(eq(clubMembers.userId, u.id));
  const clubIds = mem.map((m) => m.clubId);
  let clubRows = clubIds.length ? await db.select().from(clubs).where(inArray(clubs.id, clubIds)) : [];
  if (!isSelf) {
    let viewerClubs: number[] = [];
    if (viewer) viewerClubs = (await db.select().from(clubMembers).where(eq(clubMembers.userId, viewer.id))).map((m) => m.clubId);
    clubRows = clubRows.filter((c) => !c.isPrivate || viewerClubs.includes(c.id));
  }

  let friendStatus: "none" | "friends" | "pending_out" | "pending_in" = "none";
  if (viewer && !isSelf) {
    const rel = await db
      .select()
      .from(friends)
      .where(or(and(eq(friends.userId, viewer.id), eq(friends.friendId, u.id)), and(eq(friends.userId, u.id), eq(friends.friendId, viewer.id))));
    if (rel[0]) friendStatus = rel[0].status === "accepted" ? "friends" : rel[0].userId === viewer.id ? "pending_out" : "pending_in";
  }

  const stats = await buildStats(u.id);
  return json({
    user: toPublic(u, champ),
    isSelf,
    friendStatus,
    history,
    recent,
    friends: friendRows.map((f) => toPublic(f, champ)),
    clubs: clubRows.map((c) => ({ id: c.id, name: c.name, emblem: c.emblem, isPrivate: c.isPrivate })),
    stats,
    achievements: achievementsFor(stats),
  });
}
