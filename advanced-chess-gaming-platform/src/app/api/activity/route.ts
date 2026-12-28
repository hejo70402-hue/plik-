import { db } from "@/db";
import { activity } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getUser, json, unauthorized } from "@/lib/server/auth";

const TYPES = ["opening", "lesson", "checkers_win", "fourp_win", "dummies_win"];

export async function POST(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const b = (await req.json().catch(() => ({}))) as { type?: string; ref?: string };
  if (!b.type || !TYPES.includes(b.type)) return json({ error: "Błędny typ." }, 400);
  const ref = (b.ref ?? "").slice(0, 60);
  const ex = await db.select().from(activity).where(and(eq(activity.userId, me.id), eq(activity.type, b.type), eq(activity.ref, ref))).limit(1);
  if (!ex.length || b.type.endsWith("_win")) await db.insert(activity).values({ userId: me.id, type: b.type, ref });
  return json({ ok: true });
}
