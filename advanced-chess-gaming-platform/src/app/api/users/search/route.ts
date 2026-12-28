import { db } from "@/db";
import { users } from "@/db/schema";
import { ilike, desc } from "drizzle-orm";
import { json, toPublic, championId } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 1) return json({ users: [] });
  const safe = q.replace(/[%_\\]/g, "");
  const rows = await db.select().from(users).where(ilike(users.username, `%${safe}%`)).orderBy(desc(users.peak)).limit(15);
  const champ = await championId();
  return json({ users: rows.map((r) => toPublic(r, champ)) });
}
