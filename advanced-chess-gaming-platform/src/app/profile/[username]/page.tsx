"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { Avatar, Emblem, Empty, LeagueBadge, ProgressBar, Spinner, TitleBadge, UserLink, timeAgo, type PublicUser } from "@/components/ui";
import { EloChart } from "@/components/EloChart";
import { useAuth } from "@/components/AuthProvider";
import { AVATARS, CATEGORIES, TITLE_NAMES, type Category } from "@/lib/ratings";
import { botById } from "@/lib/bots";
import { Face } from "@/components/Face";
import type { Stats } from "@/lib/achievements";

type Ach = { id: string; icon: string; name: string; desc: string; unlocked: boolean; cur: number; goal: number };
type P = {
  user: PublicUser;
  isSelf: boolean;
  friendStatus: "none" | "friends" | "pending_out" | "pending_in";
  history: Record<Category, { rating: number; at: string }[]>;
  recent: { id: number; botId: string; botElo: number; result: string; category: string; ratingBefore: number; ratingAfter: number; createdAt: string; moveCount: number }[];
  friends: PublicUser[];
  clubs: { id: number; name: string; emblem: string; isPrivate: boolean }[];
  stats: Stats;
  achievements: Ach[];
};

export default function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const { user: me, setUser } = useAuth();
  const [p, setP] = useState<P | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [cat, setCat] = useState<Category>("rapid");
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [showAch, setShowAch] = useState(false);

  const load = useCallback(() => {
    setNotFound(false);
    api<P>(`/api/users/${encodeURIComponent(username)}`).then((r) => {
      setP(r);
      setBio(r.user.bio);
      setAvatar(r.user.avatar);
    }).catch(() => setNotFound(true));
  }, [username]);
  useEffect(() => {
    setP(null);
    load();
  }, [load]);

  async function save() {
    const r = await api<{ user: PublicUser }>("/api/me", { method: "PATCH", body: { bio, avatar } });
    setUser(r.user);
    setEditing(false);
    load();
  }
  async function friendAction() {
    if (!p) return;
    if (p.friendStatus === "none" || p.friendStatus === "pending_in") await api("/api/friends", { body: { username: p.user.username } });
    else await api(`/api/friends?userId=${p.user.id}`, { method: "DELETE" });
    load();
  }

  if (notFound) return <div className="card p-8 text-center">Nie znaleziono gracza „{decodeURIComponent(username)}”. <Link href="/friends" className="text-amber-200 underline">Szukaj graczy</Link></div>;
  if (!p) return <Spinner />;
  const u = p.user;
  const s = p.stats;
  const winRate = s.games ? Math.round((s.wins / s.games) * 100) : 0;
  const unlocked = p.achievements.filter((a) => a.unlocked).length;
  const colors: Record<Category, string> = { bullet: "#f87171", blitz: "#fbbf24", rapid: "#34d399" };
  const joined = new Date(u.createdAt).toLocaleDateString("pl-PL", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-6 -top-6 text-[150px] leading-none opacity-[0.06]">{u.avatar}</div>
        <div className="relative flex flex-wrap items-center gap-5">
          <Avatar emoji={editing ? avatar : u.avatar} size={96} ring="#f5c451" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <TitleBadge title={u.title} />
              <h1 className="h-title text-3xl">{u.username}</h1>
              <LeagueBadge id={u.league} />
            </div>
            {u.title && <div className="text-xs text-amber-200">{TITLE_NAMES[u.title]}</div>}
            <div className="mt-1 text-xs text-slate-500">Dołączył: {joined}</div>
            {!editing && <p className="mt-3 max-w-xl text-sm text-slate-300">{u.bio || (p.isSelf ? "Dodaj bio, aby inni gracze wiedzieli, kim jesteś." : "Ten gracz nie dodał jeszcze bio.")}</p>}
          </div>
          <div className="flex flex-col gap-2">
            {p.isSelf ? (
              <button className="btn-ghost" onClick={() => setEditing(!editing)}>{editing ? "Anuluj" : "✏️ Edytuj profil"}</button>
            ) : me ? (
              <button className={p.friendStatus === "friends" || p.friendStatus === "pending_out" ? "btn-ghost" : "btn-gold"} onClick={friendAction}>
                {p.friendStatus === "none" ? "➕ Dodaj do znajomych" : p.friendStatus === "pending_in" ? "✅ Przyjmij zaproszenie" : p.friendStatus === "pending_out" ? "⏳ Anuluj zaproszenie" : "✖ Usuń ze znajomych"}
              </button>
            ) : null}
          </div>
        </div>
        {editing && (
          <div className="relative mt-5 space-y-3">
            <div className="grid max-h-32 grid-cols-10 gap-1.5 overflow-auto rounded-xl bg-black/25 p-2 sm:grid-cols-14">
              {AVATARS.map((a) => <button key={a} onClick={() => setAvatar(a)} className={`rounded-lg p-1 hover:bg-white/10 ${avatar === a ? "bg-amber-300/25 ring-1 ring-amber-300" : ""}`}><Avatar emoji={a} size={30} /></button>)}
            </div>
            <textarea className="input" rows={3} maxLength={240} placeholder="Napisz coś o sobie (bio)…" value={bio} onChange={(e) => setBio(e.target.value)} />
            <div className="flex gap-2"><button className="btn-gold" onClick={save}>Zapisz</button><Link href="/trainers" className="btn-ghost">🎓 Zmień trenera</Link></div>
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={`card card-hover p-4 text-left ${cat === c.id ? "!border-amber-300/60" : ""}`}>
            <div className="text-sm text-slate-400">{c.icon} {c.name}</div>
            <div className="text-3xl font-black text-amber-200">{u[c.id]}</div>
            <div className="text-xs text-slate-500">{p.history[c.id].length - 1} zmian ratingu</div>
          </button>
        ))}
      </section>

      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">📈 Wykres Elo – {CATEGORIES.find((c) => c.id === cat)!.name}</h2><span className="chip">Szczyt ogółem: {u.peak}</span></div>
        <EloChart points={p.history[cat]} color={colors[cat]} />
      </section>

      <section className="grid gap-4 sm:grid-cols-4">
        {[["Partie", s.games], ["Wygrane", s.wins], ["Remisy", s.draws], ["Porażki", s.losses]].map(([l, v]) => (
          <div key={l as string} className="card p-4 text-center"><div className="text-3xl font-black">{v}</div><div className="text-xs text-slate-400">{l}</div></div>
        ))}
        <div className="card p-4 sm:col-span-4"><div className="mb-1 flex justify-between text-sm"><span>Skuteczność</span><b>{winRate}%</b></div><ProgressBar value={winRate} max={100} color="from-emerald-300 to-emerald-500" /></div>
      </section>

      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">🏅 Osiągnięcia ({unlocked}/{p.achievements.length})</h2><button className="text-xs text-amber-200 hover:underline" onClick={() => setShowAch(!showAch)}>{showAch ? "Tylko zdobyte" : "Pokaż wszystkie"}</button></div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {p.achievements.filter((a) => showAch || a.unlocked).map((a) => (
            <div key={a.id} className={`flex items-center gap-3 rounded-xl p-3 ${a.unlocked ? "bg-amber-300/10 ring-1 ring-amber-300/30" : "bg-white/[0.03] opacity-60"}`}>
              <div className="text-3xl">{a.unlocked ? a.icon : "🔒"}</div>
              <div className="min-w-0"><div className="text-sm font-bold">{a.name}</div><div className="text-xs text-slate-400">{a.desc}</div>{!a.unlocked && <div className="mt-1"><ProgressBar value={a.cur} max={a.goal} /></div>}</div>
            </div>
          ))}
          {unlocked === 0 && !showAch && <div className="col-span-full"><Empty icon="🏅" title="Brak osiągnięć" text="Zagraj pierwszą partię, aby zdobyć pierwsze osiągnięcie." /></div>}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-bold">🕘 Ostatnie partie</h2>
          {p.recent.length === 0 ? <div className="text-sm text-slate-400">Brak rozegranych partii.</div> : (
            <div className="space-y-2">
              {p.recent.map((g) => {
                const b = botById(g.botId);
                const d = g.ratingAfter - g.ratingBefore;
                const row = (
                  <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-2">
                    {b && <Face spec={b.face} size={36} />}
                    <div className="flex-1 text-sm"><b>{b?.name}</b> <span className="text-slate-400">({g.botElo})</span><div className="text-xs text-slate-500">{timeAgo(g.createdAt)} • {g.category === "unrated" ? "nierankingowa" : g.category}</div></div>
                    <div className="text-right"><span className={`chip ${g.result === "win" ? "!bg-emerald-500/20 !text-emerald-200" : g.result === "loss" ? "!bg-rose-500/20 !text-rose-200" : ""}`}>{g.result === "win" ? "W" : g.result === "loss" ? "P" : "R"}</span>{g.category !== "unrated" && <div className={`text-xs ${d >= 0 ? "text-emerald-300" : "text-rose-300"}`}>{d >= 0 ? "+" : ""}{d}</div>}</div>
                  </div>
                );
                return p.isSelf ? <Link key={g.id} href={`/review/${g.id}`}>{row}</Link> : <div key={g.id}>{row}</div>;
              })}
            </div>
          )}
        </section>
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 font-bold">🏰 Kluby</h2>
            {p.clubs.length === 0 ? <div className="text-sm text-slate-400">Brak klubów.</div> : (
              <div className="flex flex-wrap gap-2">{p.clubs.map((c) => <Link key={c.id} href={`/clubs/${c.id}`} className="flex items-center gap-2 rounded-xl bg-white/[0.05] px-3 py-2 hover:bg-white/10"><Emblem e={c.emblem} size={30} /><span className="text-sm font-semibold">{c.name}</span>{c.isPrivate && <span>🔒</span>}</Link>)}</div>
            )}
          </section>
          <section className="card p-5">
            <h2 className="mb-3 font-bold">🫂 Znajomi ({p.friends.length})</h2>
            {p.friends.length === 0 ? <div className="text-sm text-slate-400">Brak znajomych.</div> : <div className="grid gap-2 sm:grid-cols-2">{p.friends.map((f) => <UserLink key={f.id} user={f} showElo size={32} />)}</div>}
          </section>
        </div>
      </div>
    </div>
  );
}
