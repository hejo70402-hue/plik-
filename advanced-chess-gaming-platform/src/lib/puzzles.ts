import { RAW_PUZZLES, type RawPuzzle } from "./puzzles.generated";

export type Puzzle = RawPuzzle;
export const PUZZLES: Puzzle[] = RAW_PUZZLES;

export const PUZZLE_SETS = [
  { id: "m1", name: "Mat w 1 ruchu", icon: "🎯", desc: "Znajdź ruch, który kończy partię matem.", filter: (p: Puzzle) => p.mateIn === 1 },
  { id: "m2", name: "Mat w 2 ruchach", icon: "🧩", desc: "Wymuszony mat w dwóch posunięciach.", filter: (p: Puzzle) => p.mateIn === 2 },
  { id: "m3", name: "Mat w 3 ruchach", icon: "🧠", desc: "Seria szachów prowadząca do mata w trzech ruchach.", filter: (p: Puzzle) => p.mateIn === 3 },
  { id: "m4", name: "Mat w 4 ruchach", icon: "🔮", desc: "Turbo trudne – cztery ruchy do mata.", filter: (p: Puzzle) => p.mateIn === 4 },
];

export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Codzienna zagadka – zawsze z puli najtrudniejszych (mat w 3–4) */
export function dailyPuzzle(key = dateKey()): Puzzle | null {
  const hard = PUZZLES.filter((p) => p.mateIn >= 3);
  const pool = hard.length ? hard : PUZZLES;
  if (!pool.length) return null;
  const [y, m, d] = key.split("-").map(Number);
  const days = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return pool[days % pool.length];
}
