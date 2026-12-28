import { db } from "@/db";
import { clubs, clubMembers, clubInvites, users } from "@/db/schema";
import { eq, inArray, desc } from "drizzle-orm";
import { getUser, json, unauthorized } from "@/lib/server/auth";
import { CLUB_EMBLEMS } from "@/lib/ratings";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const me = await getUser(req);
  const all = await db.select().from(clubs).orderBy(desc(clubs.id));
  const members = await db.select().from(clubMembers);
  const countOf = (id: number) => members.filter((m) => m.clubId === id).length;
  const mine = me ? members.filter((m) => m.userId === me.id).map((m) => m.clubId) : [];
  const shape = (c: (typeof all)[number]) => ({
    id: c.id, name: c.name, emblem: c.emblem, description: c.description, isPrivate: c.isPrivate, members: countOf(c.id), isMember: mine.includes(c.id),
  });
  let invites: { id: number; club: ReturnType<typeof shape>; invitedBy: string }[] = [];
  if (me) {
    const inv = await db.select().from(clubInvites).where(eq(clubInvites.userId, me.id));
    const by = inv.length ? await db.select().from(users).where(inArray(users.id, inv.map((i) => i.invitedBy))) : [];
    invites = inv
      .map((i) => {
        const c = all.find((x) => x.id === i.clubId);
        return c ? { id: i.id, club: shape(c), invitedBy: by.find((b) => b.id === i.invitedBy)?.username ?? "?" } : null;
      })
      .filter((x): x is NonNullable<typeof x> => !!x);
  }
  return json({
    publicClubs: all.filter((c) => !c.isPrivate).map(shape),
    myClubs: all.filter((c) => mine.includes(c.id)).map(shape),
    invites,
  });
}

export async function POST(req: Request) {
  const me = await getUser(req);
  if (!me) return unauthorized();
  const b = (await req.json().catch(() => ({}))) as { name?: string; emblem?: string; description?: string; isPrivate?: boolean };
  const name = (b.name ?? "").trim();
  if (name.length < 3 || name.length > 24) return json({ error: "Nazwa klubu musi mieć 3–24 znaków." }, 400);
  const emblem = b.emblem && CLUB_EMBLEMS.includes(b.emblem) ? b.emblem : "♛";
  const exists = await db.select({ id: clubs.id }).from(clubs).where(eq(clubs.nameLower, name.toLowerCase())).limit(1);
  if (exists.length) return json({ error: "Klub o takiej nazwie już istnieje." }, 409);
  const [c] = await db
    .insert(clubs)
    .values({ name, nameLower: name.toLowerCase(), emblem, description: (b.description ?? "").slice(0, 200), isPrivate: !!b.isPrivate, ownerId: me.id })
    .returning();
  await db.insert(clubMembers).values({ clubId: c.id, userId: me.id, role: "owner" });
  return json({ id: c.id });
}
