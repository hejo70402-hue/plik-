"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { Empty, PageHeader, Spinner, timeAgo } from "@/components/ui";
import { botById } from "@/lib/bots";
import { Face } from "@/components/Face";

type G = { id: number; botId: string; botElo: number; color: string; result: string; reason: string; category: string; timeControl: string; moveCount: number; ratingBefore: number; ratingAfter: number; analyzed: boolean; createdAt: string; startFen: string | null };

export default function ReviewList() {
  const [games, setGames] = useState<G[] | null>(null);
  const [f, setF] = useState<"all" | "win" | "loss" | "draw">("all");
  useEffect(() => {
    api<{ games: G[] }>("/api/games").then((r) => setGames(r.games)).catch(() => setGames([]));
  }, []);
  if (!games) return <Spinner />;
  const list = games.filter((g) => f === "all" || g.result === f);
  return (
    <div>
      <PageHeader title="Przegląd partii" icon="🔍" subtitle="Wybierz zagraną partię, aby zobaczyć ocenę każdego ruchu: od Genialnego po Poważny błąd, wykres przewagi i kluczowy moment." />
      <div className="mb-4 flex flex-wrap gap-2">
        {([["all", "Wszystkie"], ["win", "Wygrane"], ["loss", "Przegrane"], ["draw", "Remisy"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={`btn ${f === k ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>{l}</button>
        ))}
        <span className="ml-auto self-center text-sm text-slate-400">Historia partii: {games.length}</span>
      </div>
      {list.length === 0 ? (
        <Empty icon="🔍" title="Brak partii do przeglądu" text="Zagraj pierwszą partię z botem – pojawi się tutaj i będziesz mógł ją przeanalizować." action={<Link href="/play" className="btn-gold">Zagraj teraz</Link>} />
      ) : (
        <div className="space-y-2">
          {list.map((g) => {
            const b = botById(g.botId);
            const d = g.ratingAfter - g.ratingBefore;
            return (
              <Link key={g.id} href={`/review/${g.id}`} className="card card-hover flex items-center gap-4 p-3">
                {b && <Face spec={b.face} size={52} />}
                <div className="min-w-0 flex-1">
                  <div className="font-bold">vs {b?.name} <span className="text-sm font-normal text-slate-400">({g.botElo})</span></div>
                  <div className="text-xs text-slate-400">{timeAgo(g.createdAt)} • {g.category === "unrated" ? "własne ustawienie" : g.category} {g.timeControl} • {Math.ceil(g.moveCount / 2)} ruchów {g.analyzed && "• ✅ przeanalizowana"}</div>
                </div>
                <div className="text-right">
                  <span className={`chip ${g.result === "win" ? "!bg-emerald-500/20 !text-emerald-200" : g.result === "loss" ? "!bg-rose-500/20 !text-rose-200" : ""}`}>{g.result === "win" ? "Wygrana" : g.result === "loss" ? "Porażka" : "Remis"}</span>
                  {g.category !== "unrated" && <div className={`mt-1 text-xs ${d >= 0 ? "text-emerald-300" : "text-rose-300"}`}>{d >= 0 ? "+" : ""}{d} Elo</div>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
