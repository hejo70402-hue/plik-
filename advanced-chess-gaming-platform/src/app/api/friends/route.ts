import { db } from "@/db";
import { friends, users } from "@/db/schema";
import { and, eq, inArray, or } from "drizzle-orm";
import { getUser, json, unauthorized, toPublic, championId } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const rows = await db.select().from(friends).where(or(eq(friends.userId, me.id), eq(friends.friendId, me.id)));
  const ids = [...new Set(rows.flatMap((r) => [r.userId, r.friendId]).filter((i) => i !== me.id))];
  const us = ids.length ? await db.select().from(users).where(inArray(users.id, ids)) : [];
  const champ = await championId();
  const pub = (id: number) => {
    const u = us.find((x) => x.id === id);
    return u ? toPublic(u, champ) : null;
  };
  return json({
    friends: rows.filter((r) => r.status === "accepted").map((r) => pub(r.userId === me.id ? r.friendId : r.userId)).filter(Boolean),
    incoming: rows.filter((r) => r.status === "pending" && r.friendId === me.id).map((r) => ({ id: r.id, user: pub(r.userId) })),
    outgoing: rows.filter((r) => r.status === "pending" && r.userId === me.id).map((r) => ({ id: r.id, user: pub(r.friendId) })),
  });
}

export async function POST(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { username?: string };
  const name = (body.username ?? "").trim().toLowerCase();
  const [target] = await db.select().from(users).where(eq(users.usernameLower, name)).limit(1);
  if (!target) return json({ error: "Nie ma takiego gracza." }, 404);
  if (target.id === me.id) return json({ error: "Nie możesz dodać samego siebie." }, 400);
  const [rel] = await db
    .select()
    .from(friends)
    .where(or(and(eq(friends.userId, me.id), eq(friends.friendId, target.id)), and(eq(friends.userId, target.id), eq(friends.friendId, me.id))));
  if (rel) {
    if (rel.status === "accepted") return json({ error: "Już jesteście znajomymi." }, 400);
    if (rel.userId === target.id) {
      await db.update(friends).set({ status: "accepted" }).where(eq(friends.id, rel.id));
      return json({ ok: true, status: "friends" });
    }
    return json({ error: "Zaproszenie zostało już wysłane." }, 400);
  }
  await db.insert(friends).values({ userId: me.id, friendId: target.id });
  return json({ ok: true, status: "pending_out" });
}

export async function PATCH(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { id?: number; accept?: boolean };
  const [rel] = await db.select().from(friends).where(and(eq(friends.id, Number(body.id)), eq(friends.friendId, me.id)));
  if (!rel) return json({ error: "Nie znaleziono zaproszenia." }, 404);
  if (body.accept) await db.update(friends).set({ status: "accepted" }).where(eq(friends.id, rel.id));
  else await db.delete(friends).where(eq(friends.id, rel.id));
  return json({ ok: true });
}

export async function DELETE(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const uid = Number(new URL(req.url).searchParams.get("userId"));
  if (!Number.isInteger(uid)) return json({ error: "Błędne dane." }, 400);
  await db
    .delete(friends)
    .where(or(and(eq(friends.userId, me.id), eq(friends.friendId, uid)), and(eq(friends.userId, uid), eq(friends.friendId, me.id))));
  return json({ ok: true });
}
