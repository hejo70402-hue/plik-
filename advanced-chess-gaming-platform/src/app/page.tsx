"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/client/api";
import { Face } from "@/components/Face";
import { LeagueBadge, ProgressBar, TitleBadge, timeAgo } from "@/components/ui";
import { botById, trainerById } from "@/lib/bots";
import { CATEGORIES, leagueOf } from "@/lib/ratings";

type Quest = { id: string; icon: string; name: string; desc: string; cur: number; goal: number; done: boolean };
type GameRow = { id: number; botId: string; botElo: number; result: string; category: string; ratingBefore: number; ratingAfter: number; createdAt: string; moveCount: number };

export default function Home() {
  const { user } = useAuth();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [gamesList, setGames] = useState<GameRow[]>([]);
  useEffect(() => {
    api<{ quests: Quest[] }>("/api/stats").then((r) => setQuests(r.quests)).catch(() => {});
    api<{ games: GameRow[] }>("/api/games").then((r) => setGames(r.games.slice(0, 5))).catch(() => {});
  }, []);
  if (!user) return null;
  const trainer = trainerById(user.trainerId);
  const league = leagueOf(user.best);
  const active = quests.filter((q) => !q.done).slice(0, 3);

  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 text-[200px] leading-none opacity-[0.07]">♛</div>
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="mb-2 flex items-center gap-2"><TitleBadge title={user.title} /><LeagueBadge id={league.id} /></div>
            <h1 className="h-title text-4xl sm:text-5xl">Witaj, {user.username}!</h1>
            <p className="mt-2 max-w-lg text-slate-300">Gotowy na kolejną partię? Zagraj z jednym z 30 botów, rozwiąż zagadkę dnia albo poproś trenera o lekcję.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/play" className="btn-gold px-6 py-3 text-base">♟️ Zagraj teraz</Link>
              <Link href="/puzzles" className="btn-violet px-6 py-3 text-base">🧩 Zagadka dnia</Link>
              <Link href="/review" className="btn-ghost px-6 py-3 text-base">🔍 Przegląd partii</Link>
            </div>
          </div>
          {trainer && (
            <Link href={`/trainers/${trainer.id}`} className="card card-hover flex max-w-xs items-center gap-3 p-4">
              <Face spec={trainer.face} size={72} />
              <div>
                <div className="text-xs text-slate-400">Twój trener</div>
                <div className="font-bold">{trainer.name}</div>
                <div className="text-xs italic text-amber-100/80">„{trainer.dialogues.tips[0]}”</div>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => (
          <div key={c.id} className="card p-5">
            <div className="flex items-center justify-between text-sm text-slate-400"><span>{c.icon} {c.name}</span><span className="chip">Elo</span></div>
            <div className="mt-2 text-4xl font-black text-amber-200">{user[c.id]}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">🗺️ Aktywne questy</h2><Link href="/quests" className="text-xs text-amber-200 hover:underline">Wszystkie →</Link></div>
          {active.length === 0 && <div className="py-4 text-sm text-slate-400">Wszystkie questy ukończone – brawo! 🎉</div>}
          <div className="space-y-4">
            {active.map((q) => (
              <div key={q.id}>
                <div className="mb-1 flex justify-between text-sm"><span>{q.icon} <b>{q.name}</b> <span className="text-slate-400">– {q.desc}</span></span><span className="text-xs text-slate-400">{q.cur}/{q.goal}</span></div>
                <ProgressBar value={q.cur} max={q.goal} />
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">🕘 Ostatnie partie</h2><Link href="/review" className="text-xs text-amber-200 hover:underline">Przegląd →</Link></div>
          {gamesList.length === 0 && <div className="py-4 text-sm text-slate-400">Jeszcze nie zagrałeś żadnej partii. Zacznij od <Link className="text-amber-200 underline" href="/play">pierwszego bota</Link>.</div>}
          <div className="space-y-2">
            {gamesList.map((g) => {
              const b = botById(g.botId);
              return (
                <Link key={g.id} href={`/review/${g.id}`} className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-2 hover:bg-white/[0.08]">
                  {b && <Face spec={b.face} size={36} />}
                  <div className="flex-1 text-sm"><b>{b?.name}</b> <span className="text-slate-400">({g.botElo})</span><div className="text-xs text-slate-500">{timeAgo(g.createdAt)} • {g.moveCount} półruchów</div></div>
                  <span className={`chip ${g.result === "win" ? "!bg-emerald-500/20 !text-emerald-200" : g.result === "loss" ? "!bg-rose-500/20 !text-rose-200" : ""}`}>{g.result === "win" ? "Wygrana" : g.result === "loss" ? "Porażka" : "Remis"}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: "/openings", icon: "📖", t: "Otwarcia", d: "Gambit Królewski, London, Karo-Kann, Alien Gambit i więcej" },
          { href: "/variants", icon: "🎪", t: "Warianty", d: "Szachy 4-osobowe, warcaby i szachy dla debili" },
          { href: "/clubs", icon: "🏰", t: "Kluby", d: "Załóż własny klub publiczny lub prywatny" },
          { href: "/rankings", icon: "🏆", t: "Ligi i rankingi", d: "Brąz, srebro, złoto i diament" },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="card card-hover p-5">
            <div className="text-3xl">{x.icon}</div>
            <div className="mt-2 font-bold">{x.t}</div>
            <div className="text-xs text-slate-400">{x.d}</div>
          </Link>
        ))}
      </section>
    </div>
  );
}
