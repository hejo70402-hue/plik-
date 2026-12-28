import { Chess, type Move, type PieceSymbol } from "chess.js";

export const PIECE_VALUE: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

const PST: Record<string, number[]> = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
};

const MATE = 100000;

/** Ocena z perspektywy strony, która ma ruch */
export function evaluate(game: Chess): number {
  const board = game.board();
  let score = 0;
  let npm = 0;
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r][f];
      if (!sq) continue;
      const idx = sq.color === "w" ? r * 8 + f : (7 - r) * 8 + f;
      const v = PIECE_VALUE[sq.type] + PST[sq.type][idx];
      if (sq.type !== "p" && sq.type !== "k") npm += PIECE_VALUE[sq.type];
      score += sq.color === "w" ? v : -v;
    }
  }
  void npm;
  return game.turn() === "w" ? score : -score;
}

/** Sam materiał (do wykrywania poświęceń) z perspektywy białych */
export function materialWhite(game: Chess): number {
  let s = 0;
  for (const row of game.board())
    for (const sq of row) if (sq) s += sq.color === "w" ? PIECE_VALUE[sq.type] : -PIECE_VALUE[sq.type];
  return s;
}

function orderMoves(moves: Move[]): Move[] {
  return moves
    .map((m) => {
      let s = 0;
      if (m.captured) s += 10 * PIECE_VALUE[m.captured] - PIECE_VALUE[m.piece] / 10 + 1000;
      if (m.promotion) s += PIECE_VALUE[m.promotion] + 800;
      if (m.san.includes("+")) s += 60;
      return { m, s };
    })
    .sort((a, b) => b.s - a.s)
    .map((x) => x.m);
}

type Ctx = { deadline: number; nodes: number; aborted: boolean };

function play(game: Chess, m: Move) {
  game.move({ from: m.from, to: m.to, promotion: m.promotion });
}

function qsearch(game: Chess, alpha: number, beta: number, ctx: Ctx, depth: number): number {
  const stand = evaluate(game);
  if (depth <= 0) return stand;
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  const caps = orderMoves(game.moves({ verbose: true }).filter((m) => m.captured || m.promotion));
  for (const m of caps) {
    play(game, m);
    const sc = -qsearch(game, -beta, -alpha, ctx, depth - 1);
    game.undo();
    if (sc >= beta) return sc;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

function negamax(game: Chess, depth: number, alpha: number, beta: number, ply: number, ctx: Ctx): number {
  ctx.nodes++;
  if ((ctx.nodes & 255) === 0 && Date.now() > ctx.deadline) ctx.aborted = true;
  if (ctx.aborted) return 0;
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return game.inCheck() ? -MATE + ply : 0;
  if (game.isInsufficientMaterial()) return 0;
  if (depth <= 0) return qsearch(game, alpha, beta, ctx, 4);
  let best = -Infinity;
  for (const m of orderMoves(moves)) {
    play(game, m);
    const sc = -negamax(game, depth - 1, -beta, -alpha, ply + 1, ctx);
    game.undo();
    if (ctx.aborted) return 0;
    if (sc > best) best = sc;
    if (sc > alpha) alpha = sc;
    if (alpha >= beta) break;
  }
  return best;
}

export type SearchResult = { move: Move | null; score: number; depth: number };

/** Iteracyjne pogłębianie. Wynik: ocena dla strony na ruchu. */
export function searchBest(fen: string, timeMs: number, maxDepth: number): SearchResult {
  const game = new Chess(fen);
  const moves = orderMoves(game.moves({ verbose: true }));
  if (moves.length === 0) return { move: null, score: game.inCheck() ? -MATE : 0, depth: 0 };
  const ctx: Ctx = { deadline: Date.now() + timeMs, nodes: 0, aborted: false };
  let bestMove = moves[0];
  let bestScore = 0;
  let doneDepth = 0;
  let ordered = moves;
  for (let d = 1; d <= maxDepth; d++) {
    let alpha = -Infinity;
    let curBest: Move | null = null;
    let curScore = -Infinity;
    for (const m of ordered) {
      play(game, m);
      const sc = -negamax(game, d - 1, -Infinity, -alpha, 1, ctx);
      game.undo();
      if (ctx.aborted) break;
      if (sc > curScore) {
        curScore = sc;
        curBest = m;
      }
      if (sc > alpha) alpha = sc;
    }
    if (ctx.aborted) break;
    if (curBest) {
      bestMove = curBest;
      bestScore = curScore;
      doneDepth = d;
      ordered = [curBest, ...ordered.filter((x) => x !== curBest)];
      if (Math.abs(curScore) > MATE - 100) break;
    }
  }
  return { move: bestMove, score: bestScore, depth: doneDepth };
}

/** Ocena wszystkich ruchów (pełne okno), z szumem – do słabszych botów */
function scoreRoot(game: Chess, depth: number, timeMs: number) {
  const ctx: Ctx = { deadline: Date.now() + timeMs, nodes: 0, aborted: false };
  const out: { m: Move; sc: number }[] = [];
  for (const m of orderMoves(game.moves({ verbose: true }))) {
    play(game, m);
    let sc: number;
    if (game.isCheckmate()) sc = MATE;
    else sc = -negamax(game, depth - 1, -Infinity, Infinity, 1, ctx);
    game.undo();
    if (ctx.aborted) {
      sc = -evaluateAfter(game, m);
    }
    out.push({ m, sc });
  }
  return out;
}

function evaluateAfter(game: Chess, m: Move) {
  play(game, m);
  const v = evaluate(game);
  game.undo();
  return v;
}

function gauss() {
  return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.7;
}

export type BotMoveResult = { from: string; to: string; promotion?: string; san: string } | null;

export function chooseBotMove(
  fen: string,
  elo: number,
  history: string[],
  opts: { timeMs?: number; book?: string[] | null; bookNext?: string | null } = {},
): BotMoveResult {
  const game = new Chess(fen);
  const legal = game.moves({ verbose: true });
  if (legal.length === 0) return null;
  const pack = (m: Move) => ({ from: m.from, to: m.to, promotion: m.promotion, san: m.san });

  // księga otwarć konkretnego bota
  if (opts.book && opts.book.length) {
    const myIndex = Math.floor(history.length / 2);
    const want = opts.book[myIndex];
    if (want && Math.random() < 0.97) {
      const m = legal.find((x) => x.san.replace(/[+#]/g, "") === want);
      if (m) return pack(m);
    }
  }
  if (opts.bookNext && elo >= 1100 && history.length < 14) {
    const m = legal.find((x) => x.san === opts.bookNext);
    if (m && Math.random() < 0.9) return pack(m);
  }

  // losowy "wtopa"
  const randProb = elo <= 100 ? 0.92 : elo <= 400 ? 0.7 : elo <= 800 ? 0.4 : elo <= 1200 ? 0.2 : elo <= 1600 ? 0.08 : elo <= 2000 ? 0.03 : 0;
  if (Math.random() < randProb) {
    // trochę rozsądku: nie zawsze losowo – 30% preferuj bicie / mat
    const mates = legal.filter((m) => m.san.endsWith("#"));
    if (mates.length && Math.random() < 0.5) return pack(mates[0]);
    if (elo > 200 && Math.random() < 0.35) {
      const caps = legal.filter((m) => m.captured);
      if (caps.length) return pack(caps[Math.floor(Math.random() * caps.length)]);
    }
    return pack(legal[Math.floor(Math.random() * legal.length)]);
  }

  const time = opts.timeMs ?? 1200;
  if (elo >= 2400) {
    const depth = elo >= 3000 ? 6 : elo >= 2700 ? 5 : 4;
    const r = searchBest(fen, Math.min(time, elo >= 3000 ? 2600 : 1800), depth);
    return r.move ? pack(r.move) : pack(legal[0]);
  }
  const depth = elo < 500 ? 1 : elo < 1000 ? 2 : elo < 1800 ? 2 : 3;
  const noise = Math.max(0, (2400 - elo) / 9);
  const scored = scoreRoot(game, depth, Math.min(time, 1500));
  let best = scored[0];
  let bestV = -Infinity;
  for (const s of scored) {
    const v = s.sc + gauss() * noise;
    if (v > bestV) {
      bestV = v;
      best = s;
    }
  }
  return pack(best.m);
}

export type EvalResult = { score: number; best: { from: string; to: string; promotion?: string; san: string } | null; depth: number };

export function evalPosition(fen: string, timeMs = 300, maxDepth = 4): EvalResult {
  const r = searchBest(fen, timeMs, maxDepth);
  return { score: r.score, best: r.move ? { from: r.move.from, to: r.move.to, promotion: r.move.promotion, san: r.move.san } : null, depth: r.depth };
}

/** statyczna ocena po rozstrzygnięciu bić (ocena "spokojna") */
export function quietEval(fen: string): number {
  const game = new Chess(fen);
  const ctx: Ctx = { deadline: Date.now() + 500, nodes: 0, aborted: false };
  return qsearch(game, -Infinity, Infinity, ctx, 6);
}

export function staticEval(fen: string): number {
  return evaluate(new Chess(fen));
}

/** Materiał po rozstrzygnięciu bić, z perspektywy białych */
export function materialAfterCaptures(fen: string): number {
  const game = new Chess(fen);
  // prosty qsearch materiałowy
  const turnSign = () => (game.turn() === "w" ? 1 : -1);
  const q = (alpha: number, beta: number, d: number): number => {
    const stand = materialWhite(game) * turnSign();
    if (d <= 0 || stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    for (const m of orderMoves(game.moves({ verbose: true }).filter((x) => x.captured))) {
      play(game, m);
      const sc = -q(-beta, -alpha, d - 1);
      game.undo();
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  };
  return q(-Infinity, Infinity, 6) * turnSign();
}

export const MATE_SCORE = MATE;
