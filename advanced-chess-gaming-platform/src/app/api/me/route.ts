import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getUser, json, unauthorized, toPublic, championId } from "@/lib/server/auth";
import { AVATARS } from "@/lib/ratings";
import { TRAINERS } from "@/lib/bots";

export async function PATCH(req: Request) {
  const u = await getUser(req);
  if (!u) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { bio?: string; avatar?: string; trainerId?: string };
  const patch: Partial<typeof users.$inferInsert> = {};
  if (typeof body.bio === "string") patch.bio = body.bio.slice(0, 240);
  if (typeof body.avatar === "string" && AVATARS.includes(body.avatar)) patch.avatar = body.avatar;
  if (typeof body.trainerId === "string" && TRAINERS.some((t) => t.id === body.trainerId)) patch.trainerId = body.trainerId;
  if (Object.keys(patch).length) await db.update(users).set(patch).where(eq(users.id, u.id));
  const [n] = await db.select().from(users).where(eq(users.id, u.id)).limit(1);
  return json({ user: toPublic(n, await championId()) });
}
