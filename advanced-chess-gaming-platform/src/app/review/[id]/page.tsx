"use client";
import Link from "next/link";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { Chess } from "chess.js";
import { Board, type Arrow } from "@/components/Board";
import { Face } from "@/components/Face";
import { Spinner, ProgressBar } from "@/components/ui";
import { api } from "@/lib/client/api";
import { analyzeGame, accuracyOf, commentFor, CLASS_INFO, CLASS_ORDER, type Analysis } from "@/lib/analysis";
import { botById, botLine, trainerById } from "@/lib/bots";
import { useAuth } from "@/components/AuthProvider";

type G = { id: number; botId: string; color: "w" | "b"; result: string; reason: string; pgn: string; startFen: string | null; analyzed: boolean; moveCount: number };

export default function ReviewGame({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const coach = trainerById(user?.trainerId);
  const [game, setGame] = useState<G | null>(null);
  const [err, setErr] = useState("");
  const [prog, setProg] = useState(0);
  const [an, setAn] = useState<Analysis | null>(null);
  const [idx, setIdx] = useState(0);
  const started = useRef(false);

  const sans = useMemo(() => {
    if (!game) return [];
    try {
      const g = new Chess(game.startFen || undefined);
      g.loadPgn(game.pgn);
      return g.history();
    } catch {
      return [];
    }
  }, [game]);

  useEffect(() => {
    api<{ game: G }>(`/api/games/${id}`).then((r) => setGame(r.game)).catch((e) => setErr(e.message));
  }, [id]);

  useEffect(() => {
    if (!game || started.current || !sans.length) return;
    started.current = true;
    analyzeGame(game.startFen, sans, setProg)
      .then((a) => {
        setAn(a);
        setIdx(a.moves.length);
        api(`/api/games/${game.id}`, { body: {} }).catch(() => {});
      })
      .catch(() => setErr("Nie udało się przeanalizować partii."));
  }, [game, sans]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!an) return;
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
      if (e.key === "ArrowRight") setIdx((i) => Math.min(an.moves.length, i + 1));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [an]);

  const bot = botById(game?.botId);
  const startFen = game?.startFen || new Chess().fen();
  const cur = an && idx > 0 ? an.moves[idx - 1] : null;
  const fen = cur ? cur.fenAfter : startFen;

  const mine = an?.moves.filter((m) => m.color === game?.color) ?? [];
  const theirs = an?.moves.filter((m) => m.color !== game?.color) ?? [];
  const count = (arr: typeof mine, c: string) => arr.filter((m) => m.cls === c).length;
  const key = useMemo(() => {
    if (!mine.length) return null;
    const w = [...mine].sort((a, b) => b.loss - a.loss)[0];
    return w.loss >= 0.1 ? w : null;
  }, [mine]);

  if (err) return <div className="card p-8 text-center">{err} <Link href="/review" className="text-amber-200 underline">Wróć</Link></div>;
  if (!game) return <Spinner />;

  const arrows: Arrow[] = [];
  const nextMove = an && idx < an.moves.length ? an.moves[idx] : null;
  if (nextMove && nextMove.color === game.color && nextMove.best && nextMove.best !== nextMove.san && nextMove.bestFrom && nextMove.bestTo && ["inaccuracy", "mistake", "miss", "blunder"].includes(nextMove.cls)) {
    arrows.push({ from: nextMove.bestFrom, to: nextMove.bestTo, color: "rgba(34,197,94,0.85)" });
  }
  const evalCp = cur ? cur.evalAfter : an?.startEval ?? 0;
  const pct = 50 + 50 * Math.tanh(evalCp / 500);

  // wykres
  const pts = an ? [an.startEval, ...an.moves.map((m) => m.evalAfter)] : [];
  const W = 600, H = 90;
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"}${(i / Math.max(1, pts.length - 1)) * W},${H / 2 - (Math.tanh(v / 600) * H) / 2}`).join(" ");

  const pairs: { n: number; w?: number; b?: number }[] = [];
  if (an) for (let i = 0; i < an.moves.length; i += 2) pairs.push({ n: i / 2 + 1, w: i, b: i + 1 < an.moves.length ? i + 1 : undefined });
  const startOff = new Chess(startFen).turn() === "b" ? 1 : 0;
  void startOff;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <Link href="/review" className="text-sm text-slate-400 hover:text-white">← Wszystkie partie</Link>
        <div className="flex items-center gap-2 text-sm text-slate-400">{bot && <Face spec={bot.face} size={28} />} vs {bot?.name} • {game.result === "win" ? "Wygrana" : game.result === "loss" ? "Porażka" : "Remis"}</div>
      </div>

      {!an && (
        <div className="card mb-5 p-6 text-center">
          <div className="text-4xl anim-float">🔍</div>
          <div className="mt-2 font-bold">Analizuję twoją partię…</div>
          <div className="mx-auto mt-3 max-w-sm"><ProgressBar value={prog * 100} max={100} /></div>
          <div className="mt-1 text-xs text-slate-400">{Math.round(prog * 100)}% – ocena każdego ruchu silnikiem</div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,600px)_1fr]">
        <div>
          <div className="flex gap-2">
            <div className="relative hidden w-3 overflow-hidden rounded-full bg-neutral-900 sm:block">
              <div className="absolute inset-x-0 bottom-0 bg-white transition-all" style={{ height: `${game.color === "w" ? pct : 100 - pct}%` }} />
            </div>
            <div className="min-w-0 flex-1">
              <Board
                fen={fen}
                orientation={game.color}
                interactive={false}
                lastMove={cur ? { from: cur.from, to: cur.to } : null}
                arrows={arrows}
                badge={cur ? { square: cur.to, text: CLASS_INFO[cur.cls].sym.length > 2 ? "★" : CLASS_INFO[cur.cls].sym, color: CLASS_INFO[cur.cls].color } : null}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <button className="btn-ghost" onClick={() => setIdx(0)}>⏮</button>
            <button className="btn-ghost" onClick={() => setIdx(Math.max(0, idx - 1))}>◀</button>
            <span className="min-w-16 text-center text-sm text-slate-400">{idx}/{an?.moves.length ?? sans.length}</span>
            <button className="btn-ghost" onClick={() => an && setIdx(Math.min(an.moves.length, idx + 1))}>▶</button>
            <button className="btn-ghost" onClick={() => an && setIdx(an.moves.length)}>⏭</button>
          </div>
          {an && (
            <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full rounded-xl bg-black/30">
              <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="#fff" strokeOpacity="0.2" />
              <path d={`${path} L${W},${H / 2} L0,${H / 2}Z`} fill="rgba(245,196,81,0.18)" />
              <path d={path} stroke="#f5c451" strokeWidth="2" fill="none" />
              {pts.length > 1 && <circle cx={(idx / (pts.length - 1)) * W} cy={H / 2 - (Math.tanh(pts[idx] / 600) * H) / 2} r="5" fill="#fff" />}
              {an.moves.map((m, i) => (["blunder", "mistake", "miss", "brilliant", "great"].includes(m.cls) ? <circle key={i} cx={((i + 1) / (pts.length - 1)) * W} cy={H / 2 - (Math.tanh(m.evalAfter / 600) * H) / 2} r="3.5" fill={CLASS_INFO[m.cls].color} /> : null))}
            </svg>
          )}
        </div>

        <div className="space-y-4">
          {an && (
            <>
              <div className="card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Podsumowanie {an.opening && <span className="ml-2 normal-case text-amber-200">📖 {an.opening}</span>}</div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl bg-white/5 p-3"><div className="text-xs text-slate-400">Ty – celność</div><div className="text-3xl font-black text-emerald-300">{accuracyOf(mine)}%</div></div>
                  <div className="rounded-xl bg-white/5 p-3"><div className="text-xs text-slate-400">{bot?.name} – celność</div><div className="text-3xl font-black text-sky-300">{accuracyOf(theirs)}%</div></div>
                </div>
                <div className="mt-3 grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-1 text-sm">
                  {CLASS_ORDER.map((c) => (
                    <div key={c} className="contents">
                      <span className={`flex items-center gap-2 ${CLASS_INFO[c].text}`}><span className="inline-flex h-5 w-6 items-center justify-center rounded text-[10px] font-black text-white" style={{ background: CLASS_INFO[c].color }}>{CLASS_INFO[c].sym}</span>{CLASS_INFO[c].name}</span>
                      <b className="text-right">{count(mine, c)}</b>
                      <span className="text-right text-slate-400">{count(theirs, c)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {key && game.result !== "win" ? (
                <button onClick={() => setIdx(key.ply)} className="card block w-full border-rose-400/40 !bg-rose-500/10 p-4 text-left">
                  <div className="font-bold text-rose-200">❌ Ruch, który doprowadził do {game.result === "loss" ? "porażki" : "utraty przewagi"}</div>
                  <div className="mt-1 text-sm text-slate-200">Ruch {Math.ceil(key.ply / 2)}: <b>{key.san}</b> ({CLASS_INFO[key.cls].name}).{key.best && coach?.canTeach !== false && <> Zamiast tego zagraj <b className="text-emerald-300">{key.best}</b>.</>} <span className="text-amber-200 underline">Pokaż na szachownicy</span></div>
                </button>
              ) : key ? (
                <button onClick={() => setIdx(key.ply)} className="card block w-full p-4 text-left">
                  <div className="font-bold text-amber-200">⚠️ Twój największy błąd w wygranej partii</div>
                  <div className="text-sm">Ruch {Math.ceil(key.ply / 2)}: <b>{key.san}</b> – {CLASS_INFO[key.cls].name}.</div>
                </button>
              ) : <div className="card p-4 text-sm text-emerald-200">✨ Brak poważnych błędów – świetna partia!</div>}

              {coach && (
                <div className="card flex items-start gap-3 border-amber-300/30 bg-amber-300/[0.05] p-4">
                  <Face spec={coach.face} size={56} />
                  <div className="text-sm">
                    <div className="text-xs font-bold text-amber-200">{coach.name}</div>
                    {cur ? (
                      <p>{cur.color === game.color ? commentFor(cur, coach.canTeach) : `Ruch rywala: ${commentFor(cur, false)}`}</p>
                    ) : <p>{botLine(coach.id, "greet")} Przejdź przez partię strzałkami ◀ ▶.</p>}
                  </div>
                </div>
              )}

              <div className="card p-3">
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Ruchy</div>
                <div className="max-h-72 overflow-auto text-sm">
                  {pairs.map((p) => (
                    <div key={p.n} className="grid grid-cols-[2rem_1fr_1fr] items-center gap-1 py-0.5">
                      <span className="text-slate-500">{p.n}.</span>
                      {[p.w, p.b].map((mi, k) =>
                        mi !== undefined ? (
                          <button key={k} onClick={() => setIdx(mi + 1)} className={`flex items-center gap-1.5 rounded px-1.5 py-1 text-left font-mono ${idx === mi + 1 ? "bg-amber-300/25" : "hover:bg-white/10"}`}>
                            <span className="inline-flex h-4 min-w-5 items-center justify-center rounded px-0.5 text-[9px] font-black text-white" style={{ background: CLASS_INFO[an.moves[mi].cls].color }}>{CLASS_INFO[an.moves[mi].cls].sym}</span>
                            {an.moves[mi].san}
                          </button>
                        ) : <span key={k} />,
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
          <Link href={`/game?bot=${game.botId}&tc=10+0&color=${game.color}`} className="btn-gold w-full">♻️ Zagraj rewanż z {bot?.name}</Link>
        </div>
      </div>
    </div>
  );
}
