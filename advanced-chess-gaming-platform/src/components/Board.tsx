"use client";
import { useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";

const GLYPH: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
export const glyph = (t: string) => GLYPH[t] + "\uFE0E";

export function PieceGlyph({ type, color, className = "" }: { type: string; color: "w" | "b"; className?: string }) {
  return <span className={`piece ${color} ${className}`}>{glyph(type)}</span>;
}

export type Badge = { square: string; text: string; color: string };
export type Arrow = { from: string; to: string; color?: string };

type Props = {
  fen: string;
  orientation?: "w" | "b";
  interactive?: boolean;
  /** kolor, którym może ruszać gracz (undefined = obie strony) */
  playerColor?: "w" | "b";
  lastMove?: { from: string; to: string } | null;
  onMove?: (from: string, to: string, promotion?: string) => void;
  arrows?: Arrow[];
  badge?: Badge | null;
  showHints?: boolean; // pokaż atakowane pola/zagrożenia (szachy dla debili)
  dangerSquares?: string[];
};

const FILES = "abcdefgh";

export function Board({ fen, orientation = "w", interactive = true, playerColor, lastMove, onMove, arrows = [], badge, dangerSquares = [] }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<string | null>(null);
  const [promo, setPromo] = useState<{ from: string; to: string } | null>(null);

  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return null;
    }
  }, [fen]);

  const board = game?.board() ?? [];
  const turn = game?.turn() ?? "w";
  const canMove = interactive && game && (!playerColor || playerColor === turn);

  const legalFrom = useMemo(() => {
    const map = new Map<string, { to: string; capture: boolean }[]>();
    if (!game) return map;
    for (const m of game.moves({ verbose: true })) {
      const arr = map.get(m.from) ?? [];
      arr.push({ to: m.to, capture: !!m.captured });
      map.set(m.from, arr);
    }
    return map;
  }, [game]);

  const kingInCheck = useMemo(() => {
    if (!game || !game.inCheck()) return null;
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
      const p = board[r][f];
      if (p && p.type === "k" && p.color === game.turn()) return FILES[f] + (8 - r);
    }
    return null;
  }, [game, board]);

  const targets = selected ? legalFrom.get(selected) ?? [] : [];

  function tryMove(from: string, to: string) {
    if (!game || !onMove) return;
    const piece = game.get(from as Square);
    const ok = (legalFrom.get(from) ?? []).some((t) => t.to === to);
    if (!ok) return;
    if (piece?.type === "p" && (to[1] === "8" || to[1] === "1")) {
      setPromo({ from, to });
      return;
    }
    setSelected(null);
    onMove(from, to);
  }

  function clickSquare(sq: string) {
    if (!canMove || !game) return;
    const piece = game.get(sq as Square);
    if (selected && selected !== sq && targets.some((t) => t.to === sq)) {
      tryMove(selected, sq);
      return;
    }
    if (piece && piece.color === turn && (!playerColor || piece.color === playerColor)) setSelected(sq === selected ? null : sq);
    else setSelected(null);
  }

  const rows = orientation === "w" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const cols = orientation === "w" ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

  const center = (sq: string) => {
    const f = FILES.indexOf(sq[0]);
    const r = 8 - Number(sq[1]);
    const cx = (orientation === "w" ? f : 7 - f) * 12.5 + 6.25;
    const cy = (orientation === "w" ? r : 7 - r) * 12.5 + 6.25;
    return { cx, cy };
  };

  return (
    <div className="board relative w-full overflow-hidden rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.55)] ring-4 ring-[#3b2a1a]/80" style={{ aspectRatio: "1 / 1" }}>
      <div className="grid h-full w-full grid-cols-8 grid-rows-8">
        {rows.map((r) =>
          cols.map((f) => {
            const sq = FILES[f] + (8 - r);
            const p = board[r]?.[f];
            const dark = (r + f) % 2 === 1;
            const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
            const isSel = selected === sq;
            const tgt = targets.find((t) => t.to === sq);
            const isDanger = dangerSquares.includes(sq);
            return (
              <div
                key={sq}
                onClick={() => clickSquare(sq)}
                onDragOver={(e) => {
                  if (dragFrom) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFrom && dragFrom !== sq) tryMove(dragFrom, sq);
                  setDragFrom(null);
                }}
                className="relative"
                style={{ background: dark ? "var(--sq-dark)" : "var(--sq-light)" }}
              >
                {isLast && <div className="absolute inset-0 bg-yellow-300/45" />}
                {isSel && <div className="absolute inset-0 bg-emerald-400/50" />}
                {isDanger && <div className="absolute inset-0 bg-rose-500/35" />}
                {kingInCheck === sq && <div className="absolute inset-0" style={{ background: "radial-gradient(circle, rgba(255,40,40,0.95) 0%, rgba(255,40,40,0.35) 55%, transparent 75%)" }} />}
                {f === (orientation === "w" ? 0 : 7) && (
                  <span className="pointer-events-none absolute left-0.5 top-0 text-[2.2cqw] font-bold" style={{ color: dark ? "var(--sq-light)" : "var(--sq-dark)" }}>{8 - r}</span>
                )}
                {r === (orientation === "w" ? 7 : 0) && (
                  <span className="pointer-events-none absolute bottom-0 right-0.5 text-[2.2cqw] font-bold" style={{ color: dark ? "var(--sq-light)" : "var(--sq-dark)" }}>{FILES[f]}</span>
                )}
                {p && (
                  <div
                    className="relative z-[2] h-full w-full"
                    draggable={!!canMove && p.color === turn && (!playerColor || p.color === playerColor)}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", sq);
                      e.dataTransfer.effectAllowed = "move";
                      setDragFrom(sq);
                      setSelected(sq);
                    }}
                    onDragEnd={() => setDragFrom(null)}
                  >
                    <PieceGlyph type={p.type} color={p.color} />
                  </div>
                )}
                {tgt && !tgt.capture && <div className="pointer-events-none absolute left-1/2 top-1/2 z-[3] h-[28%] w-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/30" />}
                {tgt && tgt.capture && <div className="pointer-events-none absolute inset-[4%] z-[3] rounded-full border-[0.9cqw] border-black/30" />}
                {badge && badge.square === sq && (
                  <div className="absolute -right-0.5 -top-0.5 z-[5] flex h-[40%] w-[40%] items-center justify-center rounded-full text-[3.2cqw] font-black text-white shadow-lg" style={{ background: badge.color }}>
                    {badge.text}
                  </div>
                )}
              </div>
            );
          }),
        )}
      </div>
      {arrows.length > 0 && (
        <svg className="pointer-events-none absolute inset-0 z-[4]" viewBox="0 0 100 100">
          <defs>
            <marker id="ah" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4Z" fill="context-stroke" />
            </marker>
          </defs>
          {arrows.map((a, i) => {
            const s = center(a.from);
            const e = center(a.to);
            const dx = e.cx - s.cx;
            const dy = e.cy - s.cy;
            const len = Math.hypot(dx, dy) || 1;
            const ex = e.cx - (dx / len) * 3.2;
            const ey = e.cy - (dy / len) * 3.2;
            return <line key={i} x1={s.cx} y1={s.cy} x2={ex} y2={ey} stroke={a.color ?? "rgba(34,197,94,0.85)"} strokeWidth="2.2" strokeLinecap="round" markerEnd="url(#ah)" />;
          })}
        </svg>
      )}
      {promo && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60" onClick={() => setPromo(null)}>
          <div className="flex gap-2 rounded-2xl bg-[#101735] p-3 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {["q", "r", "b", "n"].map((t) => (
              <button
                key={t}
                className="flex h-[16cqw] w-[16cqw] items-center justify-center rounded-xl bg-white/10 hover:bg-amber-300/30"
                onClick={() => {
                  const pr = promo;
                  setPromo(null);
                  setSelected(null);
                  onMove?.(pr.from, pr.to, t);
                }}
              >
                <PieceGlyph type={t} color={turn} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
