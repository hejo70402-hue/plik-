"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { PageHeader, ProgressBar, Spinner } from "@/components/ui";
import type { Stats } from "@/lib/achievements";
import { useAuth } from "@/components/AuthProvider";
import { CATEGORIES, leagueOf } from "@/lib/ratings";

type Ach = { id: string; icon: string; name: string; desc: string; unlocked: boolean; cur: number; goal: number };

export default function StatsPage() {
  const { user } = useAuth();
  const [d, setD] = useState<{ stats: Stats; achievements: Ach[] } | null>(null);
  useEffect(() => {
    api<{ stats: Stats; achievements: Ach[] }>("/api/stats").then(setD).catch(() => {});
  }, []);
  if (!d || !user) return <Spinner />;
  const s = d.stats;
  const un = d.achievements.filter((a) => a.unlocked).length;
  const league = leagueOf(user.best);
  const bars = [
    ["Wygrane", s.wins, "from-emerald-300 to-emerald-500"],
    ["Remisy", s.draws, "from-slate-300 to-slate-500"],
    ["Porażki", s.losses, "from-rose-300 to-rose-500"],
  ] as const;
  return (
    <div>
      <PageHeader title="Statystyki i osiągnięcia" icon="📊" subtitle="Podsumowanie twoich partii, zadań i postępów." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Liga", `${league.icon} ${league.name}`], ["Najlepsze Elo", user.peak], ["Partie", s.games], ["Najlepsza seria", s.winStreak],
          ["Pokonany najsilniejszy bot", s.maxBotBeaten || "—"], ["Maty", s.checkmates], ["Zadania", s.puzzlesSolved], ["Przeanalizowane", s.analyses],
        ].map(([l, v]) => (
          <div key={l as string} className="card p-4"><div className="text-xs text-slate-400">{l}</div><div className="mt-1 text-2xl font-black text-amber-200">{v}</div></div>
        ))}
      </div>
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 font-bold">Wyniki partii</h2>
          <div className="space-y-3">{bars.map(([l, v, c]) => (
            <div key={l}><div className="mb-1 flex justify-between text-sm"><span>{l}</span><b>{v}</b></div><ProgressBar value={v} max={Math.max(1, s.games)} color={c} /></div>
          ))}</div>
        </section>
        <section className="card p-5">
          <h2 className="mb-4 font-bold">Rating w kategoriach</h2>
          <div className="space-y-3">{CATEGORIES.map((c) => (
            <div key={c.id}><div className="mb-1 flex justify-between text-sm"><span>{c.icon} {c.name}</span><b>{user[c.id]}</b></div><ProgressBar value={user[c.id]} max={3200} /></div>
          ))}</div>
        </section>
      </div>
      <section className="card p-5">
        <h2 className="mb-4 font-bold">🏅 Osiągnięcia ({un}/{d.achievements.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {d.achievements.map((a) => (
            <div key={a.id} className={`flex items-center gap-3 rounded-xl p-3 ${a.unlocked ? "bg-amber-300/10 ring-1 ring-amber-300/30" : "bg-white/[0.03]"}`}>
              <div className={`text-3xl ${a.unlocked ? "" : "grayscale"}`}>{a.unlocked ? a.icon : "🔒"}</div>
              <div className="min-w-0 flex-1"><div className="text-sm font-bold">{a.name}</div><div className="text-xs text-slate-400">{a.desc}</div><div className="mt-1.5"><ProgressBar value={a.cur} max={a.goal} color={a.unlocked ? "from-emerald-300 to-emerald-500" : undefined} /></div></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
