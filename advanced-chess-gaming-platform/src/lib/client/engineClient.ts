import { chooseBotMove, evalPosition, type BotMoveResult, type EvalResult } from "@/lib/engine";
import { openingNext } from "@/lib/openings";

let worker: Worker | null = null;
let failed = false;
let counter = 0;
const pending = new Map<number, (v: unknown) => void>();

function getWorker(): Worker | null {
  if (failed || typeof window === "undefined") return null;
  if (worker) return worker;
  try {
    // zbundlowany przez esbuild z src/lib/engine.worker.ts -> public/engine-worker.js
    worker = new Worker("/engine-worker.js");
    worker.onmessage = (e: MessageEvent<{ id: number; res: unknown }>) => {
      const cb = pending.get(e.data.id);
      if (cb) {
        pending.delete(e.data.id);
        cb(e.data.res);
      }
    };
    worker.onerror = () => {
      failed = true;
      worker = null;
      for (const [, cb] of pending) cb(null);
      pending.clear();
    };
    return worker;
  } catch {
    failed = true;
    return null;
  }
}

function call<T>(msg: Record<string, unknown>, fallback: () => T): Promise<T> {
  const w = getWorker();
  if (!w) return new Promise((res) => setTimeout(() => res(fallback()), 30));
  const id = ++counter;
  return new Promise<T>((resolve) => {
    pending.set(id, (v) => {
      if (v === null || v === undefined) resolve(fallback());
      else resolve(v as T);
    });
    w.postMessage({ id, ...msg });
  });
}

export function botMove(fen: string, elo: number, history: string[], timeMs = 1200, book?: string[] | null): Promise<BotMoveResult> {
  return call<BotMoveResult>({ type: "move", fen, elo, history, timeMs, book }, () =>
    chooseBotMove(fen, elo, history, { timeMs, book: book ?? null, bookNext: openingNext(history) }),
  );
}

export function evaluateFen(fen: string, timeMs = 250, depth = 4): Promise<EvalResult> {
  return call<EvalResult>({ type: "eval", fen, timeMs, depth }, () => evalPosition(fen, timeMs, depth));
}
