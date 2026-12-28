"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { Board } from "@/components/Board";
import { mateIn, bestDefense } from "@/lib/mate";
import type { Puzzle } from "@/lib/puzzles";

type Status = "playing" | "solved" | "wrong" | "locked";

export function PuzzleSolver({
  puzzle,
  onSolved,
  onWrong,
  locked,
  lockedText,
}: {
  puzzle: Puzzle;
  onSolved: () => void;
  onWrong: () => void;
  locked?: boolean;
  lockedText?: string;
}) {
  const game = useRef(new Chess(puzzle.fen));
  const remaining = useRef(puzzle.mateIn);
  const [fen, setFen] = useState(puzzle.fen);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [status, setStatus] = useState<Status>("playing");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSol, setShowSol] = useState(false);

  const reset = useCallback(() => {
    game.current = new Chess(puzzle.fen);
    remaining.current = puzzle.mateIn;
    setFen(puzzle.fen);
    setLast(null);
    setStatus("playing");
    setBusy(false);
  }, [puzzle]);

  useEffect(() => {
    reset();
    setMsg("");
    setShowSol(false);
  }, [puzzle, reset]);

  function onMove(from: string, to: string, promotion?: string) {
    if (busy || status !== "playing" || locked) return;
    const g = game.current;
    const n = remaining.current;
    const probe = new Chess(g.fen());
    let mv;
    try {
      mv = probe.move({ from, to, promotion });
    } catch {
      return;
    }
    let ok = false;
    if (probe.isCheckmate()) ok = true;
    else if (n > 1) {
      const replies = probe.moves({ verbose: true });
      ok = replies.length > 0;
      for (const r of replies) {
        if (!ok) break;
        probe.move({ from: r.from, to: r.to, promotion: r.promotion });
        if (!mateIn(probe, n - 1, puzzle.checksOnly)) ok = false;
        probe.undo();
      }
    }
    if (!ok) {
      // pokaż błędny ruch na chwilę
      g.move({ from, to, promotion });
      setFen(g.fen());
      setLast({ from, to });
      setStatus("wrong");
      setMsg(`❌ ${mv.san} nie prowadzi do wymuszonego mata.`);
      setBusy(true);
      setTimeout(() => onWrong(), 400);
      return;
    }
    g.move({ from, to, promotion });
    setFen(g.fen());
    setLast({ from, to });
    if (g.isCheckmate()) {
      setStatus("solved");
      setMsg("✅ Szach i mat! Zadanie rozwiązane.");
      onSolved();
      return;
    }
    setMsg("👍 Dobry ruch! Rywal się broni…");
    setBusy(true);
    remaining.current = n - 1;
    setTimeout(() => {
      const def = bestDefense(g, n - 1, puzzle.checksOnly);
      if (def) {
        g.move({ from: def.from, to: def.to, promotion: def.promotion });
        setFen(g.fen());
        setLast({ from: def.from, to: def.to });
      }
      setBusy(false);
      setMsg(`Twój ruch – mat w ${remaining.current}.`);
    }, 600);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,520px)_1fr]">
      <div>
        <Board fen={fen} orientation={puzzle.turn} playerColor={puzzle.turn} interactive={!busy && status === "playing" && !locked} lastMove={last} onMove={onMove} />
      </div>
      <div className="space-y-3">
        <div className="card p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Zadanie</div>
          <div className="mt-1 text-xl font-bold">{puzzle.turn === "w" ? "Białe" : "Czarne"} grają i matują w {puzzle.mateIn}</div>
          <div className="mt-1 text-sm text-slate-400">Znajdź najlepszy ruch. {puzzle.checksOnly ? "Wskazówka: seria szachów." : ""}</div>
          {msg && <div className={`mt-3 rounded-lg p-2 text-sm ${status === "solved" ? "bg-emerald-500/15 text-emerald-200" : status === "wrong" ? "bg-rose-500/15 text-rose-200" : "bg-white/5"}`}>{msg}</div>}
          {locked && <div className="mt-3 rounded-lg bg-rose-500/15 p-2 text-sm text-rose-200">{lockedText}</div>}
        </div>
        <div className="flex flex-wrap gap-2">
          {(status === "wrong" || status === "solved") && !locked && <button className="btn-ghost" onClick={() => { reset(); setMsg(""); }}>🔄 Od nowa</button>}
          <button className="btn-ghost" onClick={() => setShowSol(true)} disabled={!locked && status === "playing" && puzzle.mateIn >= 3 && false}>💡 Pokaż pierwszy ruch</button>
        </div>
        {showSol && <div className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100">Pierwszy ruch rozwiązania: <b>{puzzle.solution}</b></div>}
      </div>
    </div>
  );
}
