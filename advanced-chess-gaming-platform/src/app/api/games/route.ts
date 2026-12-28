import { db } from "@/db";
import { games, users, ratingHistory } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { Chess } from "chess.js";
import { getUser, json, unauthorized, toPublic, championId } from "@/lib/server/auth";
import { botById, trainerById } from "@/lib/bots";
import { categoryOf, newRating, type Category } from "@/lib/ratings";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = await getUser(req);
  if (!u) return unauthorized();
  const rows = await db
    .select({
      id: games.id, botId: games.botId, botElo: games.botElo, color: games.color, result: games.result, reason: games.reason,
      category: games.category, timeControl: games.timeControl, moveCount: games.moveCount, ratingBefore: games.ratingBefore,
      ratingAfter: games.ratingAfter, analyzed: games.analyzed, createdAt: games.createdAt, startFen: games.startFen,
    })
    .from(games)
    .where(eq(games.userId, u.id))
    .orderBy(desc(games.id))
    .limit(200);
  return json({ games: rows });
}

export async function POST(req: Request) {
  const u = await getUser(req);
  if (!u) return unauthorized();
  const b = (await req.json().catch(() => null)) as {
    botId?: string; color?: string; result?: string; reason?: string; timeControl?: string; pgn?: string; startFen?: string | null; finalFen?: string;
  } | null;
  if (!b) return json({ error: "Nieprawidłowe dane." }, 400);
  const bot = botById(b.botId);
  if (!bot || bot.elo <= 0 || (trainerById(bot.id) && !trainerById(bot.id)!.canPlay)) return json({ error: "Nieznany bot." }, 400);
  if (!["win", "loss", "draw"].includes(b.result ?? "")) return json({ error: "Nieprawidłowy wynik." }, 400);
  const color = b.color === "b" ? "b" : "w";
  const startFen = b.startFen || null;
  let moveCount = 0;
  let finalFen = b.finalFen ?? "";
  try {
    const g = new Chess(startFen ?? undefined);
    g.loadPgn(b.pgn ?? "");
    moveCount = g.history().length;
    finalFen = g.fen();
  } catch {
    return json({ error: "Nieprawidłowy zapis partii." }, 400);
  }
  if (moveCount < 2) return json({ saved: false });
  const category = startFen ? "unrated" : categoryOf(b.timeControl ?? "10+0");
  const result = b.result as "win" | "loss" | "draw";
  const score = result === "win" ? 1 : result === "draw" ? 0.5 : 0;
  let before = Math.max(u.bullet, u.blitz, u.rapid);
  let after = before;
  if (category !== "unrated") {
    const cat = category as Category;
    before = u[cat];
    after = newRating(before, bot.elo, score);
    const peak = Math.max(u.peak, after);
    await db.update(users).set({ [cat]: after, peak }).where(eq(users.id, u.id));
    await db.insert(ratingHistory).values({ userId: u.id, category: cat, rating: after });
  }
  const [g] = await db
    .insert(games)
    .values({
      userId: u.id, botId: bot.id, botElo: bot.elo, color, result, reason: (b.reason ?? "").slice(0, 40), category,
      timeControl: b.timeControl ?? "10+0", pgn: b.pgn ?? "", startFen, finalFen, moveCount, ratingBefore: before, ratingAfter: after,
    })
    .returning({ id: games.id });
  const [nu] = await db.select().from(users).where(eq(users.id, u.id)).limit(1);
  return json({ saved: true, id: g.id, ratingBefore: before, ratingAfter: after, category, user: toPublic(nu, await championId()) });
}
