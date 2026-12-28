import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { users, sessions } from "@/db/schema";
import { desc, asc, eq } from "drizzle-orm";
import { baseTitle, leagueOf, CHAMPION_MIN } from "@/lib/ratings";

export type UserRow = typeof users.$inferSelect;

export function hashPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}

export function verifyPassword(password: string, salt: string, hash: string) {
  const a = Buffer.from(hashPassword(password, salt), "hex");
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function newSalt() {
  return randomBytes(16).toString("hex");
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await db.insert(sessions).values({ token, userId });
  return token;
}

function tokenFrom(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (h && h.startsWith("Bearer ")) return h.slice(7).trim() || null;
  const c = req.headers.get("cookie");
  if (c) {
    const m = c.match(/(?:^|;\s*)ct_token=([^;]+)/);
    if (m) return decodeURIComponent(m[1]);
  }
  return null;
}

export async function getUser(req: Request): Promise<UserRow | null> {
  const token = tokenFrom(req);
  if (!token) return null;
  const rows = await db
    .select({ u: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.token, token))
    .limit(1);
  return rows[0]?.u ?? null;
}

export async function championId(): Promise<number | null> {
  const rows = await db.select({ id: users.id, peak: users.peak }).from(users).orderBy(desc(users.peak), asc(users.id)).limit(1);
  if (rows[0] && rows[0].peak >= CHAMPION_MIN) return rows[0].id;
  return null;
}

export function titleFor(u: Pick<UserRow, "id" | "peak">, champ: number | null): "IM" | "GM" | "CH" | null {
  if (champ !== null && u.id === champ) return "CH";
  return baseTitle(u.peak);
}

export function toPublic(u: UserRow, champ: number | null) {
  const best = Math.max(u.bullet, u.blitz, u.rapid);
  return {
    id: u.id,
    username: u.username,
    avatar: u.avatar,
    bio: u.bio,
    trainerId: u.trainerId,
    bullet: u.bullet,
    blitz: u.blitz,
    rapid: u.rapid,
    peak: u.peak,
    best,
    league: leagueOf(best).id,
    title: titleFor(u, champ),
    createdAt: u.createdAt,
  };
}

export const json = (data: unknown, status = 200) => Response.json(data, { status });
export const unauthorized = () => json({ error: "Musisz być zalogowany." }, 401);
