import { db } from "@/db";
import { users, ratingHistory } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSession, hashPassword, newSalt, json, toPublic, championId } from "@/lib/server/auth";
import { AVATARS } from "@/lib/ratings";

export async function POST(req: Request) {
  let body: { username?: string; password?: string; avatar?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Nieprawidłowe dane." }, 400);
  }
  const username = (body.username ?? "").trim();
  const password = body.password ?? "";
  const avatar = body.avatar && AVATARS.includes(body.avatar) ? body.avatar : "♞";
  if (username.length < 3 || username.length > 20) return json({ error: "Nazwa musi mieć od 3 do 20 znaków." }, 400);
  if (!/^[\p{L}\p{N}_\-. ]+$/u.test(username)) return json({ error: "Nazwa może zawierać litery, cyfry, spacje oraz _ - ." }, 400);
  if (password.length < 4) return json({ error: "Hasło musi mieć co najmniej 4 znaki." }, 400);
  const lower = username.toLowerCase();
  const exists = await db.select({ id: users.id }).from(users).where(eq(users.usernameLower, lower)).limit(1);
  if (exists.length) return json({ error: "Ta nazwa jest już zajęta. Wybierz inną." }, 409);
  const salt = newSalt();
  const [u] = await db
    .insert(users)
    .values({ username, usernameLower: lower, passwordHash: hashPassword(password, salt), salt, avatar })
    .returning();
  await db.insert(ratingHistory).values([
    { userId: u.id, category: "bullet", rating: 100 },
    { userId: u.id, category: "blitz", rating: 100 },
    { userId: u.id, category: "rapid", rating: 100 },
  ]);
  const token = await createSession(u.id);
  return json({ token, user: toPublic(u, await championId()) });
}
