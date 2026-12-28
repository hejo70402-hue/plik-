import { db } from "@/db";
import { games, puzzleProgress, activity, friends, clubMembers, users } from "@/db/schema";
import { and, asc, eq, or } from "drizzle-orm";
import { emptyStats, ACHIEVEMENTS, QUESTS, type Stats } from "@/lib/achievements";

export async function buildStats(userId: number): Promise<Stats> {
  const s = emptyStats();
  const [u] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (u) {
    s.peak = u.peak;
    s.bullet = u.bullet;
    s.blitz = u.blitz;
    s.rapid = u.rapid;
  }
  const gs = await db.select().from(games).where(eq(games.userId, userId)).orderBy(asc(games.id));
  let streak = 0;
  for (const g of gs) {
    s.games++;
    if (g.startFen) s.customGames++;
    if (g.result === "win") {
      s.wins++;
      streak++;
      s.winStreak = Math.max(s.winStreak, streak);
      if (!g.startFen) s.maxBotBeaten = Math.max(s.maxBotBeaten, g.botElo);
      if (g.reason === "checkmate") s.checkmates++;
    } else {
      streak = 0;
      if (g.result === "loss") s.losses++;
      else s.draws++;
    }
  }
  const pp = await db.select().from(puzzleProgress).where(and(eq(puzzleProgress.userId, userId), eq(puzzleProgress.solved, true)));
  for (const p of pp) {
    if (p.key.startsWith("daily-")) {
      s.dailySolved++;
      s.puzzlesSolved++;
    } else if (p.key.startsWith("q-")) {
      s.puzzlesSolved++;
      if (p.key.startsWith("q-m1-")) s.mate1++;
      else if (p.key.startsWith("q-m2-")) s.mate2++;
      else s.mate3++;
    }
  }
  const acts = await db.select().from(activity).where(eq(activity.userId, userId));
  const distinct = (t: string) => new Set(acts.filter((a) => a.type === t).map((a) => a.ref)).size;
  s.analyses = distinct("analysis");
  s.openings = distinct("opening");
  s.lessons = distinct("lesson");
  s.checkersWins = acts.filter((a) => a.type === "checkers_win").length;
  s.fourpWins = acts.filter((a) => a.type === "fourp_win").length;
  s.dummiesWins = acts.filter((a) => a.type === "dummies_win").length;
  const fr = await db
    .select()
    .from(friends)
    .where(and(eq(friends.status, "accepted"), or(eq(friends.userId, userId), eq(friends.friendId, userId))));
  s.friends = fr.length;
  const cm = await db.select().from(clubMembers).where(eq(clubMembers.userId, userId));
  s.clubs = cm.length;
  return s;
}

export function achievementsFor(s: Stats) {
  return ACHIEVEMENTS.map((a) => {
    const [cur, goal] = a.progress ? a.progress(s) : [a.test(s) ? 1 : 0, 1];
    return { id: a.id, icon: a.icon, name: a.name, desc: a.desc, unlocked: a.test(s), cur, goal };
  });
}

export function questsFor(s: Stats) {
  return QUESTS.map((q) => {
    const cur = Math.min(q.get(s), q.goal);
    return { id: q.id, icon: q.icon, name: q.name, desc: q.desc, reward: q.reward, cur, goal: q.goal, done: cur >= q.goal };
  });
}
