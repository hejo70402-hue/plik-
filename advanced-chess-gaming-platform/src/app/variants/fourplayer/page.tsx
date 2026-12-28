"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components/ui";
import { api } from "@/lib/client/api";

type Piece = { t: "p" | "n" | "b" | "r" | "q" | "k"; o: number };
type Cell = Piece | null;
type Brd = Cell[][];
type Mv = { fr: number; fc: number; tr: number; tc: number };

const N = 14;
const valid = (r: number, c: number) => r >= 0 && r < N && c >= 0 && c < N && !((r < 3 || r > 10) && (c < 3 || c > 10));
const FWD: [number, number][] = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const COLORS = ["#ef4444", "#3b82f6", "#eab308", "#22c55e"];
const NAMES = ["Ty (czerwony)", "Bot niebieski", "Bot żółty", "Bot zielony"];
const VAL = { p: 100, n: 300, b: 320, r: 500, q: 900, k: 20000 };
const GL = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

function initBoard(): Brd {
  const b: Brd = Array.from({ length: N }, () => Array(N).fill(null));
  const back: Piece["t"][] = ["r", "n", "b", "q", "k", "b", "n", "r"];
  const backR = [...back];
  const backY = ["r", "n", "b", "k", "q", "b", "n", "r"] as Piece["t"][];
  for (let i = 0; i < 8; i++) {
    b[13][3 + i] = { t: back[i], o: 0 };
    b[12][3 + i] = { t: "p", o: 0 };
    b[0][3 + i] = { t: backY[i], o: 2 };
    b[1][3 + i] = { t: "p", o: 2 };
    b[3 + i][0] = { t: backR[i], o: 1 };
    b[3 + i][1] = { t: "p", o: 1 };
    b[3 + i][13] = { t: backY[i], o: 3 };
    b[3 + i][12] = { t: "p", o: 3 };
  }
  return b;
}

function gen(b: Brd, r: number, c: number, attackOnly: boolean): [number, number][] {
  const p = b[r][c]!;
  const out: [number, number][] = [];
  const add = (nr: number, nc: number, canCapture = true) => {
    if (!valid(nr, nc)) return false;
    const t = b[nr][nc];
    if (!t) {
      out.push([nr, nc]);
      return true;
    }
    if (attackOnly || (canCapture && t.o !== p.o)) out.push([nr, nc]);
    return false;
  };
  if (p.t === "p") {
    const [fr, fc] = FWD[p.o];
    const perp: [number, number][] = p.o % 2 === 0 ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]];
    for (const [pr, pc] of perp) {
      const nr = r + fr + pr, nc = c + fc + pc;
      if (!valid(nr, nc)) continue;
      const t = b[nr][nc];
      if (attackOnly) out.push([nr, nc]);
      else if (t && t.o !== p.o) out.push([nr, nc]);
    }
    if (!attackOnly) {
      const nr = r + fr, nc = c + fc;
      if (valid(nr, nc) && !b[nr][nc]) {
        out.push([nr, nc]);
        const start = (p.o === 0 && r === 12) || (p.o === 1 && c === 1) || (p.o === 2 && r === 1) || (p.o === 3 && c === 12);
        const n2r = nr + fr, n2c = nc + fc;
        if (start && valid(n2r, n2c) && !b[n2r][n2c]) out.push([n2r, n2c]);
      }
    }
    return out;
  }
  if (p.t === "n") {
    for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) add(r + dr, c + dc);
    return out;
  }
  if (p.t === "k") {
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) add(r + dr, c + dc);
    return out;
  }
  const dirs: [number, number][] = [];
  if (p.t !== "b") dirs.push([1, 0], [-1, 0], [0, 1], [0, -1]);
  if (p.t !== "r") dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
  for (const [dr, dc] of dirs) {
    let nr = r + dr, nc = c + dc;
    while (add(nr, nc)) {
      nr += dr;
      nc += dc;
    }
  }
  return out;
}

function attacked(b: Brd, sr: number, sc: number, owner: number, alive: boolean[]): boolean {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const p = b[r][c];
    if (!p || p.o === owner || !alive[p.o]) continue;
    if (gen(b, r, c, true).some(([tr, tc]) => tr === sr && tc === sc)) return true;
  }
  return false;
}

function findKing(b: Brd, o: number): [number, number] | null {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (b[r][c]?.t === "k" && b[r][c]!.o === o) return [r, c];
  return null;
}

function applyMove(b: Brd, m: Mv): Brd {
  const nb = b.map((row) => [...row]);
  const p = { ...nb[m.fr][m.fc]! };
  nb[m.fr][m.fc] = null;
  if (p.t === "p") {
    const promo = (p.o === 0 && m.tr === 6) || (p.o === 2 && m.tr === 7) || (p.o === 1 && m.tc === 7) || (p.o === 3 && m.tc === 6);
    if (promo) p.t = "q";
  }
  nb[m.tr][m.tc] = p;
  return nb;
}

function legal(b: Brd, o: number, alive: boolean[]): Mv[] {
  const out: Mv[] = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const p = b[r][c];
    if (!p || p.o !== o) continue;
    for (const [tr, tc] of gen(b, r, c, false)) {
      const m = { fr: r, fc: c, tr, tc };
      const nb = applyMove(b, m);
      const k = findKing(nb, o);
      if (!k) continue;
      if (!attacked(nb, k[0], k[1], o, alive)) out.push(m);
    }
  }
  return out;
}

function botPick(b: Brd, o: number, alive: boolean[], ms: Mv[]): Mv {
  let best = ms[0];
  let bs = -Infinity;
  for (const m of ms) {
    const target = b[m.tr][m.tc];
    const mover = b[m.fr][m.fc]!;
    let s = target ? VAL[target.t] * 1.2 : 0;
    if (target?.t === "k") s += 50000;
    const nb = applyMove(b, m);
    if (attacked(nb, m.tr, m.tc, o, alive)) s -= VAL[mover.t] * 0.9;
    if (attacked(b, m.fr, m.fc, o, alive)) s += VAL[mover.t] * 0.4;
    const cr = Math.abs(m.tr - 6.5) + Math.abs(m.tc - 6.5);
    s += (13 - cr) * (mover.t === "p" ? 1.5 : 2.5);
    if (mover.t === "k") s -= 30;
    s += Math.random() * 25;
    if (s > bs) {
      bs = s;
      best = m;
    }
  }
  return best;
}

export default function FourPlayer() {
  const [board, setBoard] = useState<Brd>(initBoard());
  const [alive, setAlive] = useState([true, true, true, true]);
  const [turn, setTurn] = useState(0);
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [log, setLog] = useState<string[]>(["Zaczynasz czerwonymi (dół). Pionki idą do góry. Cel: bądź ostatnim graczem z królem."]);
  const [over, setOver] = useState<string | null>(null);
  const [last, setLast] = useState<[number, number][]>([]);
  const moveCount = useRef(0);
  const logged = useRef(false);

  const reset = useCallback(() => {
    setBoard(initBoard());
    setAlive([true, true, true, true]);
    setTurn(0);
    setSel(null);
    setOver(null);
    setLast([]);
    moveCount.current = 0;
    logged.current = false;
    setLog(["Nowa partia! Zaczynasz czerwonymi."]);
  }, []);

  const nextAlive = useCallback((from: number, al: boolean[]) => {
    for (let i = 1; i <= 4; i++) if (al[(from + i) % 4]) return (from + i) % 4;
    return from;
  }, []);

  /** Rozpocznij turę gracza o: sprawdź, czy ma ruchy; eliminuj, jeśli nie */
  const advance = useCallback(
    (b: Brd, al: boolean[], o: number) => {
      let cur = o;
      let nb = b;
      const alive2 = [...al];
      for (let guard = 0; guard < 4; guard++) {
        const ms = legal(nb, cur, alive2);
        if (ms.length > 0) break;
        const k = findKing(nb, cur);
        const inCheck = k ? attacked(nb, k[0], k[1], cur, alive2) : true;
        alive2[cur] = false;
        nb = nb.map((row) => row.map((p) => (p && p.o === cur ? null : p)));
        setLog((l) => [...l, `${NAMES[cur]} ${inCheck ? "dostał mata" : "nie ma ruchów"} i odpada z gry!`]);
        if (alive2.filter(Boolean).length <= 1) break;
        cur = nextAlive(cur, alive2);
      }
      setBoard(nb);
      setAlive(alive2);
      const left = alive2.filter(Boolean).length;
      if (!alive2[0]) {
        setOver("Przegrałeś – twój król został zamatowany.");
        return;
      }
      if (left <= 1) {
        setOver("🏆 Wygrałeś! Zostałeś ostatnim graczem.");
        if (!logged.current) {
          logged.current = true;
          api("/api/activity", { body: { type: "fourp_win", ref: "fourplayer" } }).catch(() => {});
        }
        return;
      }
      if (moveCount.current > 400) {
        setOver("Remis – zbyt długa partia.");
        return;
      }
      setTurn(cur);
    },
    [nextAlive],
  );

  useEffect(() => {
    if (over || turn === 0) return;
    const t = setTimeout(() => {
      const ms = legal(board, turn, alive);
      if (!ms.length) {
        advance(board, alive, turn);
        return;
      }
      const m = botPick(board, turn, alive, ms);
      const cap = board[m.tr][m.tc];
      const nb = applyMove(board, m);
      moveCount.current++;
      setLast([[m.fr, m.fc], [m.tr, m.tc]]);
      if (cap) setLog((l) => [...l.slice(-6), `${NAMES[turn]} zbija ${cap.o === 0 ? "twoją" : "figurę"} ${GL[cap.t]}`]);
      const nxt = nextAlive(turn, alive);
      advance(nb, alive, nxt);
    }, 600);
    return () => clearTimeout(t);
  }, [turn, board, alive, over, advance, nextAlive]);

  const myMoves = useMemo(() => (turn === 0 && !over ? legal(board, 0, alive) : []), [board, alive, turn, over]);
  const dests = sel ? myMoves.filter((m) => m.fr === sel[0] && m.fc === sel[1]) : [];
  const movable = new Set(myMoves.map((m) => `${m.fr},${m.fc}`));
  const myKing = findKing(board, 0);
  const inCheck = !!myKing && attacked(board, myKing[0], myKing[1], 0, alive);

  function click(r: number, c: number) {
    if (turn !== 0 || over) return;
    const m = dests.find((x) => x.tr === r && x.tc === c);
    if (m) {
      const cap = board[r][c];
      const nb = applyMove(board, m);
      moveCount.current++;
      setLast([[m.fr, m.fc], [m.tr, m.tc]]);
      setSel(null);
      if (cap) setLog((l) => [...l.slice(-6), `Zbijasz ${GL[cap.t]} (${NAMES[cap.o]})`]);
      advance(nb, alive, nextAlive(0, alive));
      return;
    }
    if (movable.has(`${r},${c}`)) setSel([r, c]);
    else setSel(null);
  }

  return (
    <div>
      <Link href="/variants" className="text-sm text-slate-400 hover:text-white">← Warianty</Link>
      <div className="mt-3" />
      <PageHeader title="Szachy dla 4 osób" icon="🎪" subtitle="Cztery armie, jedna plansza. Nie możesz zostawić swojego króla pod biciem – kto nie ma ruchu, odpada. Wygrywa ostatni gracz." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,640px)_1fr]">
        <div className="board overflow-hidden rounded-xl shadow-2xl ring-4 ring-[#3b2a1a]/80" style={{ aspectRatio: "1/1" }}>
          <div className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, gridTemplateRows: `repeat(${N}, 1fr)` }}>
            {board.map((row, r) =>
              row.map((p, c) => {
                if (!valid(r, c)) return <div key={`${r}-${c}`} style={{ background: "#0a0e1f" }} />;
                const dark = (r + c) % 2 === 1;
                const isSel = sel && sel[0] === r && sel[1] === c;
                const dest = dests.some((m) => m.tr === r && m.tc === c);
                const isLast = last.some(([lr, lc]) => lr === r && lc === c);
                const kingDanger = inCheck && myKing && myKing[0] === r && myKing[1] === c;
                return (
                  <div key={`${r}-${c}`} onClick={() => click(r, c)} className="relative flex items-center justify-center" style={{ background: dark ? "#b58863" : "#f0d9b5" }}>
                    {isLast && <div className="absolute inset-0 bg-yellow-300/40" />}
                    {isSel && <div className="absolute inset-0 bg-emerald-400/60" />}
                    {kingDanger && <div className="absolute inset-0 bg-red-500/60" />}
                    {dest && <div className={`absolute z-10 rounded-full bg-black/35 ${p ? "inset-[8%] border-[3px] border-black/40 bg-transparent" : "h-[30%] w-[30%]"}`} />}
                    {p && (
                      <span className="piece-sm relative z-[2] select-none" style={{ fontSize: "4.1cqw", color: COLORS[p.o], WebkitTextStroke: "0.7px #111", textShadow: "0 1px 2px rgba(0,0,0,.5)", cursor: p.o === 0 && turn === 0 ? "pointer" : "default" }}>
                        {GL[p.t] + "\uFE0E"}
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Gracze</div>
            <div className="space-y-2">
              {NAMES.map((n, i) => (
                <div key={n} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${turn === i && !over ? "bg-white/10 ring-1 ring-amber-300/60" : "bg-white/[0.04]"} ${alive[i] ? "" : "opacity-40 line-through"}`}>
                  <span className="h-4 w-4 rounded-full" style={{ background: COLORS[i] }} />
                  <span className="flex-1 text-sm font-semibold">{n}</span>
                  {turn === i && !over && <span className="chip">ruch</span>}
                  {!alive[i] && <span className="chip">odpadł</span>}
                </div>
              ))}
            </div>
          </div>
          <div className="card p-4">
            <div className={`text-sm font-semibold ${over ? "text-amber-200" : ""}`}>{over ?? (inCheck ? "⚠️ Twój król jest szachowany!" : turn === 0 ? "Twój ruch." : "Boty grają…")}</div>
            <div className="mt-2 max-h-40 space-y-1 overflow-auto text-xs text-slate-400">{log.slice(-8).map((l, i) => <div key={i}>• {l}</div>)}</div>
          </div>
          <button className="btn-violet w-full" onClick={reset}>🔄 Nowa partia</button>
        </div>
      </div>
    </div>
  );
}
