"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PuzzleSolver } from "@/components/PuzzleSolver";
import { PUZZLES, PUZZLE_SETS, dailyPuzzle, dateKey, type Puzzle } from "@/lib/puzzles";
import { api } from "@/lib/client/api";
import { Empty, PageHeader, Spinner } from "@/components/ui";

type Prog = { key: string; attempts: number; solved: boolean };

export default function PuzzlesPage() {
  const [tab, setTab] = useState<"daily" | "sets">("daily");
  const [progress, setProgress] = useState<Prog[] | null>(null);
  const today = dateKey();
  const daily = useMemo(() => dailyPuzzle(today), [today]);
  const [active, setActive] = useState<Puzzle | null>(null);
  const [setId, setSetId] = useState("m1");

  const load = useCallback(() => api<{ progress: Prog[] }>("/api/puzzles").then((r) => setProgress(r.progress)).catch(() => setProgress([])), []);
  useEffect(() => {
    load();
  }, [load]);

  const dKey = `daily-${today}`;
  const dProg = progress?.find((p) => p.key === dKey);
  const attemptsUsed = dProg?.attempts ?? 0;
  const dSolved = !!dProg?.solved;
  const dLocked = dSolved || attemptsUsed >= 5;

  async function post(key: string, result: "fail" | "solve") {
    try {
      const r = await api<Prog>("/api/puzzles", { body: { key, result } });
      setProgress((p) => [...(p ?? []).filter((x) => x.key !== key), { key, attempts: r.attempts, solved: r.solved }]);
    } catch {
      load();
    }
  }

  const set = PUZZLE_SETS.find((s) => s.id === setId)!;
  const list = PUZZLES.filter(set.filter);

  return (
    <div>
      <PageHeader title="Zadania" icon="🧩" subtitle="Codzienna turbo trudna zagadka (5 prób) oraz serie zadań, w których musisz znaleźć najlepszy ruch." />
      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("daily")} className={`btn ${tab === "daily" ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>📅 Zagadka dnia</button>
        <button onClick={() => setTab("sets")} className={`btn ${tab === "sets" ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>🗂️ Serie zadań</button>
      </div>

      {tab === "daily" && (
        <div>
          {!daily && <Empty title="Brak zagadek" />}
          {daily && progress === null && <Spinner />}
          {daily && progress !== null && (
            <>
              <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-200">🔥 Turbo trudna zagadka dnia • {today}</div>
                  <div className="text-sm text-slate-300">Masz 5 prób. Każdy błędny ruch zużywa jedną próbę. Mat w {daily.mateIn}!</div>
                </div>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${dSolved && i === attemptsUsed - 1 ? "bg-emerald-500 text-white" : i < attemptsUsed ? "bg-rose-500/80 text-white" : "bg-white/10 text-slate-400"}`}>
                      {dSolved && i === attemptsUsed - 1 ? "✓" : i < attemptsUsed ? "✕" : "♟"}
                    </span>
                  ))}
                </div>
              </div>
              {dSolved && <div className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-center text-emerald-200">🎉 Zagadka dnia rozwiązana w {attemptsUsed}. próbie! Wróć jutro po nową.</div>}
              {!dSolved && attemptsUsed >= 5 && <div className="mb-4 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-center text-rose-200">Wykorzystałeś wszystkie 5 prób. Nowa zagadka pojawi się jutro!</div>}
              <PuzzleSolver
                puzzle={daily}
                locked={dLocked}
                lockedText={dSolved ? "Rozwiązane!" : "Brak prób – wróć jutro."}
                onSolved={() => post(dKey, "solve")}
                onWrong={() => post(dKey, "fail")}
              />
            </>
          )}
        </div>
      )}

      {tab === "sets" && (
        <div>
          <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PUZZLE_SETS.map((s) => {
              const items = PUZZLES.filter(s.filter);
              const solved = items.filter((p) => progress?.find((x) => x.key === `q-${p.id}` && x.solved)).length;
              return (
                <button key={s.id} onClick={() => { setSetId(s.id); setActive(null); }} className={`card card-hover p-4 text-left ${setId === s.id ? "!border-amber-300/60" : ""}`}>
                  <div className="text-3xl">{s.icon}</div>
                  <div className="mt-1 font-bold">{s.name}</div>
                  <div className="text-xs text-slate-400">{s.desc}</div>
                  <div className="mt-2 text-xs text-amber-200">{solved}/{items.length} rozwiązanych</div>
                </button>
              );
            })}
          </div>
          {active ? (
            <div>
              <button className="btn-ghost mb-3" onClick={() => setActive(null)}>← Lista zadań</button>
              <PuzzleSolver puzzle={active} onSolved={() => post(`q-${active.id}`, "solve")} onWrong={() => {}} />
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
              {list.map((p, i) => {
                const done = progress?.find((x) => x.key === `q-${p.id}` && x.solved);
                return (
                  <button key={p.id} onClick={() => setActive(p)} className={`card card-hover flex flex-col items-center p-3 ${done ? "!border-emerald-400/50 !bg-emerald-500/10" : ""}`}>
                    <div className="text-2xl">{done ? "✅" : set.icon}</div>
                    <div className="text-sm font-bold">#{i + 1}</div>
                  </button>
                );
              })}
              {list.length === 0 && <Empty title="Brak zadań w tej serii" />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
