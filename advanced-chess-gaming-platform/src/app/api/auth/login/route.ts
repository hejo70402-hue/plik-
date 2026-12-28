import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createSession, verifyPassword, json, toPublic, championId } from "@/lib/server/auth";

export async function POST(req: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Nieprawidłowe dane." }, 400);
  }
  const username = (body.username ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  if (!username || !password) return json({ error: "Podaj nazwę i hasło." }, 400);
  const [u] = await db.select().from(users).where(eq(users.usernameLower, username)).limit(1);
  if (!u || !verifyPassword(password, u.salt, u.passwordHash)) return json({ error: "Nieprawidłowa nazwa lub hasło." }, 401);
  const token = await createSession(u.id);
  return json({ token, user: toPublic(u, await championId()) });
}
