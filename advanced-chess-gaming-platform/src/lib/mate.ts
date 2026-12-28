import { Chess, type Move } from "chess.js";

const isCheck = (m: Move) => m.san.includes("+") || m.san.includes("#");

/** Czy strona na ruchu wymusi mata w co najwyżej n ruchach? */
export function mateIn(game: Chess, n: number, checksOnly: boolean): boolean {
  if (n <= 0) return false;
  const moves = game.moves({ verbose: true });
  if (moves.some((m) => m.san.endsWith("#"))) return true;
  if (n === 1) return false;
  for (const m of moves) {
    if (checksOnly && !isCheck(m)) continue;
    game.move({ from: m.from, to: m.to, promotion: m.promotion });
    let ok = true;
    const replies = game.moves({ verbose: true });
    if (replies.length === 0) ok = false;
    else {
      for (const r of replies) {
        game.move({ from: r.from, to: r.to, promotion: r.promotion });
        const good = mateIn(game, n - 1, checksOnly);
        game.undo();
        if (!good) {
          ok = false;
          break;
        }
      }
    }
    game.undo();
    if (ok) return true;
  }
  return false;
}

export function findMates(game: Chess, n: number, checksOnly: boolean): Move[] {
  const out: Move[] = [];
  for (const m of game.moves({ verbose: true })) {
    if (checksOnly && !isCheck(m) && n > 1) continue;
    game.move({ from: m.from, to: m.to, promotion: m.promotion });
    let ok: boolean;
    if (game.isCheckmate()) ok = true;
    else if (n === 1) ok = false;
    else {
      const replies = game.moves({ verbose: true });
      ok = replies.length > 0;
      for (const r of replies) {
        if (!ok) break;
        game.move({ from: r.from, to: r.to, promotion: r.promotion });
        if (!mateIn(game, n - 1, checksOnly)) ok = false;
        game.undo();
      }
    }
    game.undo();
    if (ok) out.push(m);
  }
  return out;
}

/** Najlepsza obrona (maksymalnie opóźniająca mata) po ruchu atakującego */
export function bestDefense(game: Chess, n: number, checksOnly: boolean): Move | null {
  const replies = game.moves({ verbose: true });
  let best: Move | null = null;
  let bestLen = -1;
  for (const r of replies) {
    game.move({ from: r.from, to: r.to, promotion: r.promotion });
    let len = n + 1;
    for (let k = 1; k <= n; k++) {
      if (mateIn(game, k, checksOnly)) {
        len = k;
        break;
      }
    }
    game.undo();
    if (len > bestLen) {
      bestLen = len;
      best = r;
    }
  }
  return best;
}
