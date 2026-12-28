import { getUser, json, toPublic, championId } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = await getUser(req);
  if (!u) return json({ user: null });
  return json({ user: toPublic(u, await championId()) });
}
