"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { OPENINGS } from "@/lib/openings";
import { Board } from "@/components/Board";
import { Face } from "@/components/Face";
import { api } from "@/lib/client/api";
import { trainerById } from "@/lib/bots";
import { useAuth } from "@/components/AuthProvider";

export default function OpeningTrainer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const o = OPENINGS.find((x) => x.id === id);
  const { user } = useAuth();
  const coach = trainerById(user?.trainerId) ?? trainerById("ojciec-mateusz")!;
  const [mode, setMode] = useState<"learn" | "train">("learn");
  const [idx, setIdx] = useState(0); // liczba wykonanych półruchów
  const [msg, setMsg] = useState("");
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);
  const [hintArrow, setHintArrow] = useState<{ from: string; to: string } | null>(null);
  const logged = useRef(false);

  const positions = useMemo(() => {
    if (!o) return [];
    const g = new Chess();
    const arr: { fen: string; from?: string; to?: string; san?: string }[] = [{ fen: g.fen() }];
    for (const san of o.moves) {
      const m = g.move(san);
      arr.push({ fen: g.fen(), from: m.from, to: m.to, san: m.san });
    }
    return arr;
  }, [o]);

  const finish = useCallback(() => {
    setDone(true);
    if (!logged.current && o) {
      logged.current = true;
      api("/api/activity", { body: { type: "opening", ref: o.id } }).catch(() => {});
    }
  }, [o]);

  const userIsMyTurn = useCallback((i: number) => (o ? (i % 2 === 0 ? "w" : "b") === o.color : false), [o]);

  // w trybie treningu automatycznie graj ruchy rywala
  useEffect(() => {
    if (!o || mode !== "train" || done) return;
    if (idx >= o.moves.length) {
      finish();
      return;
    }
    if (!userIsMyTurn(idx)) {
      const t = setTimeout(() => setIdx((i) => i + 1), 650);
      return () => clearTimeout(t);
    }
  }, [idx, mode, o, done, finish, userIsMyTurn]);

  if (!o) return <div className="card p-8 text-center">Nie znaleziono otwarcia. <Link href="/openings" className="text-amber-200 underline">Wróć</Link></div>;

  const cur = positions[idx];

  function onMove(from: string, to: string, promo?: string) {
    if (mode !== "train" || !o) return;
    const want = positions[idx + 1];
    if (want && want.from === from && want.to === to) {
      setMsg("✅ Dobrze! To ruch książkowy.");
      setHintArrow(null);
      setIdx(idx + 1);
      void promo;
    } else {
      setWrong((w) => w + 1);
      setMsg(`❌ To nie jest ruch z ${o.name}. ${coach.canTeach ? "Spróbuj jeszcze raz lub użyj podpowiedzi." : "Eee... chyba nie ten."}`);
    }
  }

  function start() {
    setMode("train");
    setIdx(0);
    setWrong(0);
    setDone(false);
    setMsg(`Zagraj ${o!.color === "w" ? "białymi" : "czarnymi"} ruchy z otwarcia: ${o!.name}.`);
    logged.current = false;
  }

  const hint = () => {
    const want = positions[idx + 1];
    if (want?.from && want.to) setHintArrow({ from: want.from, to: want.to });
  };

  const pairs: { n: number; w?: string; b?: string }[] = [];
  for (let i = 0; i < o.moves.length; i += 2) pairs.push({ n: i / 2 + 1, w: o.moves[i], b: o.moves[i + 1] });

  return (
    <div>
      <Link href="/openings" className="text-sm text-slate-400 hover:text-white">← Wszystkie otwarcia</Link>
      <div className="mt-3 grid gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
        <div>
          <Board
            fen={cur.fen}
            orientation={o.color}
            interactive={mode === "train" && !done && userIsMyTurn(idx) && idx < o.moves.length}
            playerColor={o.color}
            lastMove={cur.from ? { from: cur.from, to: cur.to! } : null}
            onMove={onMove}
            arrows={hintArrow ? [hintArrow] : []}
          />
          {mode === "learn" && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <button className="btn-ghost" onClick={() => setIdx(0)}>⏮</button>
              <button className="btn-ghost" onClick={() => setIdx(Math.max(0, idx - 1))}>◀</button>
              <span className="min-w-20 text-center text-sm text-slate-400">{idx}/{o.moves.length}</span>
              <button className="btn-ghost" onClick={() => setIdx(Math.min(o.moves.length, idx + 1))}>▶</button>
              <button className="btn-ghost" onClick={() => setIdx(o.moves.length)}>⏭</button>
            </div>
          )}
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 text-xs text-slate-400"><span className="chip">{o.eco}</span><span>{o.color === "w" ? "Grasz białymi" : "Grasz czarnymi"}</span><span>{"★".repeat(o.difficulty)}</span></div>
            <h1 className="h-title mt-2 text-3xl">{o.name}</h1>
            <p className="mt-2 text-sm text-slate-300">{o.summary}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-300">{o.ideas.map((x, i) => <li key={i}>💡 {x}</li>)}</ul>
            {o.trap && <div className="mt-3 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100">🪤 <b>Pułapka:</b> {o.trap}</div>}
          </div>

          <div className="card p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Linia główna</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-sm">
              {pairs.map((p) => (
                <span key={p.n}>
                  <span className="text-slate-500">{p.n}.</span>{" "}
                  <button className={`rounded px-1 ${idx === p.n * 2 - 1 ? "bg-amber-300 text-slate-900" : "hover:bg-white/10"}`} onClick={() => mode === "learn" && setIdx(p.n * 2 - 1)}>{p.w}</button>{" "}
                  {p.b && <button className={`rounded px-1 ${idx === p.n * 2 ? "bg-amber-300 text-slate-900" : "hover:bg-white/10"}`} onClick={() => mode === "learn" && setIdx(p.n * 2)}>{p.b}</button>}
                </span>
              ))}
            </div>
          </div>

          <div className="card flex items-start gap-3 border-amber-300/30 bg-amber-300/[0.05] p-4">
            <Face spec={coach.face} size={56} />
            <div className="flex-1 text-sm">
              <div className="text-xs font-bold text-amber-200">{coach.name}</div>
              {mode === "learn" && <p>{coach.canTeach ? `Przejdź przez linię strzałkami, a potem sprawdź się w treningu. ${cur.san ? `Ostatni ruch: ${cur.san}.` : ""}` : "Nie umiem tego uczyć. Kliknij trening, może samo wyjdzie."}</p>}
              {mode === "train" && !done && <p>{msg || "Twoja kolej."}</p>}
              {done && <p>🎉 Ukończono! Błędy: <b>{wrong}</b>. {wrong === 0 ? "Perfekcyjnie – bez pomyłki!" : "Powtórz, aż wyjdzie bez błędów."}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {mode === "learn" ? (
              <button className="btn-gold" onClick={start}>🎯 Trenuj to otwarcie</button>
            ) : (
              <>
                <button className="btn-violet" onClick={hint} disabled={done || !userIsMyTurn(idx)}>💡 Podpowiedź</button>
                <button className="btn-ghost" onClick={start}>🔄 Od nowa</button>
                <button className="btn-ghost" onClick={() => { setMode("learn"); setIdx(0); setDone(false); setMsg(""); }}>📖 Tryb nauki</button>
              </>
            )}
            {done && <Link href="/openings" className="btn-gold">Następne otwarcie</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
