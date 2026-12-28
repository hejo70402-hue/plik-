import { db } from "@/db";
import { clubs, clubMembers, clubInvites, users } from "@/db/schema";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getUser, json, unauthorized, toPublic, championId } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

async function load(id: number) {
  const [c] = await db.select().from(clubs).where(eq(clubs.id, id)).limit(1);
  return c ?? null;
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await getUser(req);
  const { id } = await ctx.params;
  const cid = Number(id);
  if (!Number.isInteger(cid)) return json({ error: "Nie znaleziono klubu." }, 404);
  const c = await load(cid);
  if (!c) return json({ error: "Nie znaleziono klubu." }, 404);
  const mem = await db.select().from(clubMembers).where(eq(clubMembers.clubId, cid)).orderBy(asc(clubMembers.id));
  const isMember = !!me && mem.some((m) => m.userId === me.id);
  const invited = me ? (await db.select().from(clubInvites).where(and(eq(clubInvites.clubId, cid), eq(clubInvites.userId, me.id)))).length > 0 : false;
  const base = { id: c.id, name: c.name, emblem: c.emblem, description: c.description, isPrivate: c.isPrivate, members: mem.length, isMember, invited, isOwner: !!me && c.ownerId === me.id };
  if (c.isPrivate && !isMember && !invited) return json({ club: { ...base, hidden: true }, members: [] });
  const us = mem.length ? await db.select().from(users).where(inArray(users.id, mem.map((m) => m.userId))) : [];
  const champ = await championId();
  const members = mem
    .map((m) => {
      const u = us.find((x) => x.id === m.userId);
      return u ? { ...toPublic(u, champ), role: m.role } : null;
    })
    .filter(Boolean);
  const pending = isMember
    ? await db.select().from(clubInvites).where(eq(clubInvites.clubId, cid))
    : [];
  const pUsers = pending.length ? await db.select().from(users).where(inArray(users.id, pending.map((p) => p.userId))) : [];
  return json({ club: base, members, pending: pUsers.map((u) => u.username) });
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const { id } = await ctx.params;
  const cid = Number(id);
  const c = Number.isInteger(cid) ? await load(cid) : null;
  if (!c) return json({ error: "Nie znaleziono klubu." }, 404);
  const body = (await req.json().catch(() => ({}))) as { action?: string; username?: string; userId?: number };
  const mem = await db.select().from(clubMembers).where(eq(clubMembers.clubId, cid)).orderBy(asc(clubMembers.id));
  const isMember = mem.some((m) => m.userId === me.id);
  const isOwner = c.ownerId === me.id;
  const [inv] = await db.select().from(clubInvites).where(and(eq(clubInvites.clubId, cid), eq(clubInvites.userId, me.id))).limit(1);

  switch (body.action) {
    case "join": {
      if (isMember) return json({ error: "Już jesteś w tym klubie." }, 400);
      if (c.isPrivate && !inv) return json({ error: "To klub prywatny – potrzebujesz zaproszenia." }, 403);
      await db.insert(clubMembers).values({ clubId: cid, userId: me.id });
      await db.delete(clubInvites).where(and(eq(clubInvites.clubId, cid), eq(clubInvites.userId, me.id)));
      return json({ ok: true });
    }
    case "decline": {
      await db.delete(clubInvites).where(and(eq(clubInvites.clubId, cid), eq(clubInvites.userId, me.id)));
      return json({ ok: true });
    }
    case "leave": {
      if (!isMember) return json({ error: "Nie jesteś w tym klubie." }, 400);
      await db.delete(clubMembers).where(and(eq(clubMembers.clubId, cid), eq(clubMembers.userId, me.id)));
      const rest = mem.filter((m) => m.userId !== me.id);
      if (rest.length === 0) {
        await db.delete(clubs).where(eq(clubs.id, cid));
        await db.delete(clubInvites).where(eq(clubInvites.clubId, cid));
      } else if (isOwner) {
        await db.update(clubs).set({ ownerId: rest[0].userId }).where(eq(clubs.id, cid));
        await db.update(clubMembers).set({ role: "owner" }).where(and(eq(clubMembers.clubId, cid), eq(clubMembers.userId, rest[0].userId)));
      }
      return json({ ok: true });
    }
    case "invite": {
      if (!isMember) return json({ error: "Tylko członkowie mogą zapraszać." }, 403);
      if (c.isPrivate && !isOwner) return json({ error: "W klubie prywatnym zapraszać może tylko właściciel." }, 403);
      const [target] = await db.select().from(users).where(eq(users.usernameLower, (body.username ?? "").trim().toLowerCase())).limit(1);
      if (!target) return json({ error: "Nie ma takiego gracza." }, 404);
      if (mem.some((m) => m.userId === target.id)) return json({ error: "Ten gracz już jest w klubie." }, 400);
      const ex = await db.select().from(clubInvites).where(and(eq(clubInvites.clubId, cid), eq(clubInvites.userId, target.id)));
      if (ex.length) return json({ error: "Ten gracz został już zaproszony." }, 400);
      await db.insert(clubInvites).values({ clubId: cid, userId: target.id, invitedBy: me.id });
      return json({ ok: true });
    }
    case "kick": {
      if (!isOwner) return json({ error: "Tylko właściciel może usuwać członków." }, 403);
      const uid = Number(body.userId);
      if (uid === me.id) return json({ error: "Nie możesz usunąć siebie." }, 400);
      await db.delete(clubMembers).where(and(eq(clubMembers.clubId, cid), eq(clubMembers.userId, uid)));
      return json({ ok: true });
    }
    case "delete": {
      if (!isOwner) return json({ error: "Tylko właściciel może usunąć klub." }, 403);
      await db.delete(clubMembers).where(eq(clubMembers.clubId, cid));
      await db.delete(clubInvites).where(eq(clubInvites.clubId, cid));
      await db.delete(clubs).where(eq(clubs.id, cid));
      return json({ ok: true });
    }
    default:
      return json({ error: "Nieznana akcja." }, 400);
  }
}
