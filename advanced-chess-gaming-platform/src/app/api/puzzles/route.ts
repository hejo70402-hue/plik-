import { db } from "@/db";
import { puzzleProgress } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getUser, json, unauthorized } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const rows = await db.select().from(puzzleProgress).where(eq(puzzleProgress.userId, me.id));
  return json({ progress: rows.map((r) => ({ key: r.key, attempts: r.attempts, solved: r.solved })) });
}

export async function POST(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const b = (await req.json().catch(() => ({}))) as { key?: string; result?: string };
  const key = b.key ?? "";
  if (!/^(daily-\d{4}-\d{2}-\d{2}|q-m\d-\d+)$/.test(key)) return json({ error: "Błędny klucz." }, 400);
  if (b.result !== "fail" && b.result !== "solve") return json({ error: "Błędny wynik." }, 400);
  const [row] = await db.select().from(puzzleProgress).where(and(eq(puzzleProgress.userId, me.id), eq(puzzleProgress.key, key))).limit(1);
  const isDaily = key.startsWith("daily-");
  if (row) {
    if (row.solved) return json({ key, attempts: row.attempts, solved: true });
    if (isDaily && row.attempts >= 5) return json({ error: "Wykorzystałeś wszystkie 5 prób." }, 403);
    const attempts = row.attempts + 1;
    await db.update(puzzleProgress).set({ attempts, solved: b.result === "solve", updatedAt: new Date() }).where(eq(puzzleProgress.id, row.id));
    return json({ key, attempts, solved: b.result === "solve" });
  }
  await db.insert(puzzleProgress).values({ userId: me.id, key, attempts: 1, solved: b.result === "solve" });
  return json({ key, attempts: 1, solved: b.result === "solve" });
}
