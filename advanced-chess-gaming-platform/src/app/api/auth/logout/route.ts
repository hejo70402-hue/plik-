import { db } from "@/db";
import { sessions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { json } from "@/lib/server/auth";

export async function POST(req: Request) {
  const h = req.headers.get("authorization");
  if (h?.startsWith("Bearer ")) await db.delete(sessions).where(eq(sessions.token, h.slice(7).trim()));
  return json({ ok: true });
}
