"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui";
import { api } from "@/lib/client/api";

type B = number[][]; // 1 = gracz, 2 = damka gracza, -1 = bot, -2 = damka bota
type Mv = { path: [number, number][]; caps: [number, number][] };

const init = (): B => {
  const b: B = Array.from({ length: 8 }, () => Array(8).fill(0));
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) {
    if (r < 3) b[r][c] = -1;
    else if (r > 4) b[r][c] = 1;
  }
  return b;
};

function genMoves(b: B, side: 1 | -1): Mv[] {
  const caps: Mv[] = [];
  const simple: Mv[] = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = b[r][c];
    if (!p || Math.sign(p) !== side) continue;
    const king = Math.abs(p) === 2;
    const dirs: [number, number][] = king ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : side === 1 ? [[-1, 1], [-1, -1]] : [[1, 1], [1, -1]];
    // bicia
    const dfs = (cr: number, cc: number, path: [number, number][], taken: [number, number][], isKing: boolean) => {
      let any = false;
      const ds: [number, number][] = isKing ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : dirs;
      for (const [dr, dc] of ds) {
        const mr = cr + dr, mc = cc + dc, lr = cr + 2 * dr, lc = cc + 2 * dc;
        if (lr < 0 || lr > 7 || lc < 0 || lc > 7) continue;
        const mid = b[mr][mc];
        if (!mid || Math.sign(mid) === side) continue;
        if (taken.some(([tr, tc]) => tr === mr && tc === mc)) continue;
        const land = b[lr][lc];
        if (land !== 0 && !(lr === r && lc === c)) continue;
        any = true;
        const becomesKing = !isKing && ((side === 1 && lr === 0) || (side === -1 && lr === 7));
        const np: [number, number][] = [...path, [lr, lc]];
        const nt: [number, number][] = [...taken, [mr, mc]];
        if (becomesKing) caps.push({ path: np, caps: nt });
        else dfs(lr, lc, np, nt, isKing);
      }
      if (!any && taken.length) caps.push({ path, caps: taken });
    };
    dfs(r, c, [[r, c]], [], king);
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nr > 7 || nc < 0 || nc > 7 || b[nr][nc] !== 0) continue;
      simple.push({ path: [[r, c], [nr, nc]], caps: [] });
    }
  }
  return caps.length ? caps : simple;
}

function apply(b: B, m: Mv): B {
  const nb = b.map((r) => [...r]);
  const [sr, sc] = m.path[0];
  const [er, ec] = m.path[m.path.length - 1];
  let p = nb[sr][sc];
  nb[sr][sc] = 0;
  for (const [cr, cc] of m.caps) nb[cr][cc] = 0;
  if (Math.abs(p) === 1 && ((p > 0 && er === 0) || (p < 0 && er === 7))) p = p * 2;
  nb[er][ec] = p;
  return nb;
}

function evalB(b: B): number {
  let s = 0;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const p = b[r][c];
    if (!p) continue;
    const sg = Math.sign(p);
    const v = Math.abs(p) === 2 ? 170 : 100 + (sg === 1 ? 7 - r : r) * 4 + (c > 1 && c < 6 ? 3 : 0);
    s += sg * v;
  }
  return s; // dodatni = gracz
}

function minimax(b: B, depth: number, alpha: number, beta: number, side: 1 | -1): number {
  const ms = genMoves(b, side);
  if (ms.length === 0) return side === 1 ? -9999 - depth : 9999 + depth;
  if (depth === 0) return evalB(b);
  if (side === 1) {
    let best = -Infinity;
    for (const m of ms) {
      best = Math.max(best, minimax(apply(b, m), depth - 1, alpha, beta, -1));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of ms) {
    best = Math.min(best, minimax(apply(b, m), depth - 1, alpha, beta, 1));
    beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  return best;
}

const LEVELS = [
  { id: 0, name: "Łatwy", depth: 1, rnd: 0.5 },
  { id: 1, name: "Średni", depth: 3, rnd: 0.12 },
  { id: 2, name: "Trudny", depth: 5, rnd: 0.02 },
  { id: 3, name: "Mistrz", depth: 7, rnd: 0 },
];

export default function Checkers() {
  const [level, setLevel] = useState(1);
  const [board, setBoard] = useState<B>(init());
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [turn, setTurn] = useState<1 | -1>(1);
  const [over, setOver] = useState<string | null>(null);
  const [msg, setMsg] = useState("Twój ruch – grasz czerwonymi.");
  const [last, setLast] = useState<[number, number][]>([]);
  const noCap = useRef(0);
  const logged = useRef(false);

  const reset = useCallback(() => {
    setBoard(init());
    setSel(null);
    setTurn(1);
    setOver(null);
    setLast([]);
    noCap.current = 0;
    logged.current = false;
    setMsg("Twój ruch – grasz czerwonymi.");
  }, []);

  const endCheck = useCallback((b: B, next: 1 | -1) => {
    const ms = genMoves(b, next);
    if (ms.length === 0) {
      setOver(next === 1 ? "Przegrałeś – nie masz ruchów." : "Wygrałeś! Bot nie ma ruchów.");
      if (next === -1 && !logged.current) {
        logged.current = true;
        api("/api/activity", { body: { type: "checkers_win", ref: "checkers" } }).catch(() => {});
      }
      return true;
    }
    if (noCap.current >= 80) {
      setOver("Remis – 40 ruchów bez bicia.");
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (turn !== -1 || over) return;
    const t = setTimeout(() => {
      const ms = genMoves(board, -1);
      if (!ms.length) return;
      const L = LEVELS[level];
      let pick = ms[Math.floor(Math.random() * ms.length)];
      if (Math.random() >= L.rnd) {
        let best = Infinity;
        const shuffled = [...ms].sort(() => Math.random() - 0.5);
        for (const m of shuffled) {
          const v = minimax(apply(board, m), L.depth - 1, -Infinity, Infinity, 1);
          if (v < best) {
            best = v;
            pick = m;
          }
        }
      }
      const nb = apply(board, pick);
      noCap.current = pick.caps.length ? 0 : noCap.current + 1;
      setBoard(nb);
      setLast([pick.path[0], pick.path[pick.path.length - 1]]);
      setTurn(1);
      if (!endCheck(nb, 1)) setMsg(genMoves(nb, 1)[0]?.caps.length ? "Masz obowiązkowe bicie!" : "Twój ruch.");
    }, 450);
    return () => clearTimeout(t);
  }, [turn, board, level, over, endCheck]);

  const myMoves = turn === 1 && !over ? genMoves(board, 1) : [];
  const movable = new Set(myMoves.map((m) => m.path[0].join(",")));
  const dests = sel ? myMoves.filter((m) => m.path[0][0] === sel[0] && m.path[0][1] === sel[1]) : [];

  function click(r: number, c: number) {
    if (turn !== 1 || over) return;
    const m = dests.find((x) => x.path[x.path.length - 1][0] === r && x.path[x.path.length - 1][1] === c);
    if (m) {
      const nb = apply(board, m);
      noCap.current = m.caps.length ? 0 : noCap.current + 1;
      setBoard(nb);
      setLast([m.path[0], m.path[m.path.length - 1]]);
      setSel(null);
      setTurn(-1);
      if (!endCheck(nb, -1)) setMsg("Bot myśli…");
      return;
    }
    if (movable.has(`${r},${c}`)) setSel([r, c]);
    else setSel(null);
  }

  const mustCapture = myMoves.length > 0 && myMoves[0].caps.length > 0;

  return (
    <div>
      <Link href="/variants" className="text-sm text-slate-400 hover:text-white">← Warianty</Link>
      <div className="mt-3" />
      <PageHeader title="Warcaby" icon="⚫" subtitle="Klasyczne warcaby: bicie jest obowiązkowe, można bić wielokrotnie, a pionek na ostatniej linii zostaje damką." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
        <div className="board overflow-hidden rounded-xl shadow-2xl ring-4 ring-[#3b2a1a]/80" style={{ aspectRatio: "1/1" }}>
          <div className="grid h-full w-full grid-cols-8 grid-rows-8">
            {board.map((row, r) =>
              row.map((p, c) => {
                const dark = (r + c) % 2 === 1;
                const isSel = sel && sel[0] === r && sel[1] === c;
                const dest = dests.some((m) => m.path[m.path.length - 1][0] === r && m.path[m.path.length - 1][1] === c);
                const isLast = last.some(([lr, lc]) => lr === r && lc === c);
                return (
                  <div key={`${r}-${c}`} onClick={() => click(r, c)} className="relative flex items-center justify-center" style={{ background: dark ? "#6b4a2f" : "#f0d9b5" }}>
                    {isLast && <div className="absolute inset-0 bg-yellow-300/30" />}
                    {isSel && <div className="absolute inset-0 bg-emerald-400/50" />}
                    {dest && <div className="absolute h-[28%] w-[28%] rounded-full bg-emerald-300/80" />}
                    {p !== 0 && (
                      <div
                        className={`relative flex h-[78%] w-[78%] items-center justify-center rounded-full shadow-[0_4px_6px_rgba(0,0,0,0.5)] ring-2 ${p > 0 ? "bg-gradient-to-br from-rose-400 to-red-700 ring-red-950/60" : "bg-gradient-to-br from-slate-600 to-slate-950 ring-black"} ${movable.has(`${r},${c}`) && turn === 1 ? "cursor-pointer outline outline-2 outline-amber-300/70" : ""}`}
                      >
                        <div className="absolute inset-[14%] rounded-full ring-2 ring-white/25" />
                        {Math.abs(p) === 2 && <span className="relative text-[4.5cqw] text-amber-200 drop-shadow">♛</span>}
                      </div>
                    )}
                  </div>
                );
              }),
            )}
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Poziom bota</div>
            <div className="flex flex-wrap gap-2">
              {LEVELS.map((l) => (
                <button key={l.id} onClick={() => { setLevel(l.id); reset(); }} className={`btn ${level === l.id ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>{l.name}</button>
              ))}
            </div>
          </div>
          <div className={`card p-4 ${mustCapture ? "!border-amber-300/50" : ""}`}>
            <div className="text-sm">{over ?? msg}</div>
            {mustCapture && !over && <div className="mt-1 text-xs text-amber-200">⚠️ Bicie jest obowiązkowe.</div>}
          </div>
          <button className="btn-violet w-full" onClick={reset}>🔄 Nowa partia</button>
        </div>
      </div>
    </div>
  );
}
