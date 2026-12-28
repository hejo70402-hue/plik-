import { chooseBotMove, evalPosition } from "./engine";
import { openingNext } from "./openings";

type Req =
  | { id: number; type: "move"; fen: string; elo: number; history: string[]; timeMs: number; book?: string[] | null }
  | { id: number; type: "eval"; fen: string; timeMs: number; depth: number };

const ctx = self as unknown as {
  onmessage: ((e: { data: Req }) => void) | null;
  postMessage: (m: unknown) => void;
};

ctx.onmessage = (e) => {
  const d = e.data;
  try {
    if (d.type === "move") {
      const bookNext = openingNext(d.history);
      const res = chooseBotMove(d.fen, d.elo, d.history, { timeMs: d.timeMs, book: d.book ?? null, bookNext });
      ctx.postMessage({ id: d.id, res });
    } else {
      ctx.postMessage({ id: d.id, res: evalPosition(d.fen, d.timeMs, d.depth) });
    }
  } catch {
    ctx.postMessage({ id: d.id, res: null });
  }
};
