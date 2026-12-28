import { Chess } from "chess.js";
import { mateIn, findMates } from "../src/lib/mate.ts";
import { writeFileSync } from "node:fs";

type P = { id: string; fen: string; mateIn: number; checksOnly: boolean; solution: string; turn: "w" | "b" };
const targets: Record<string, number> = { "1": 14, "2": 14, "3": 12, "4": 8 };
const have: Record<string, P[]> = { "1": [], "2": [], "3": [], "4": [] };
const seen = new Set<string>();
const start = Date.now();
const LIMIT = 9 * 60 * 1000;

const full = () => Object.keys(targets).every((k) => have[k].length >= targets[k]);

function pieceCount(g: Chess) {
  let c = 0;
  for (const r of g.board()) for (const s of r) if (s) c++;
  return c;
}

let games = 0;
while (!full() && Date.now() - start < LIMIT) {
  games++;
  const g = new Chess();
  const hist: string[] = [];
  const elo = 700 + Math.floor(Math.random() * 600);
  for (let ply = 0; ply < 140 && !g.isGameOver(); ply++) {
    const legal = g.moves({ verbose: true });
    if (!legal.length) break;
    const caps = legal.filter((m) => m.captured);
    const chks = legal.filter((m) => m.san.includes("+"));
    const x = Math.random();
    const pool = x < elo / 3000 && caps.length ? caps : x < 0.45 && chks.length ? chks : legal;
    const mv = pool[Math.floor(Math.random() * pool.length)];
    const r = g.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
    hist.push(r.san);
    if (ply < 14 || g.isGameOver()) continue;
    const key = g.fen().split(" ").slice(0, 2).join(" ");
    if (seen.has(key)) continue;
    if (pieceCount(g) < 8 || pieceCount(g) > 26) continue;
    if (g.inCheck()) continue;
    // sprawdź od najkrótszych
    let found = 0;
    let checks = false;
    if (mateIn(g, 1, false)) found = 1;
    else if (mateIn(g, 2, false)) found = 2;
    else if (mateIn(g, 3, true)) { found = 3; checks = true; }
    else if (mateIn(g, 4, true)) { found = 4; checks = true; }
    if (!found) continue;
    if (have[String(found)].length >= targets[String(found)]) continue;
    if (found === 2 && Math.random() < 0.5) continue;
    const mates = findMates(g, found, checks);
    if (!mates.length) continue;
    seen.add(key);
    const p: P = { id: `m${found}-${have[String(found)].length + 1}`, fen: g.fen(), mateIn: found, checksOnly: checks, solution: mates[0].san, turn: g.turn() };
    have[String(found)].push(p);
    console.error(`found m${found} (${have[String(found)].length}/${targets[String(found)]}) after ${games} games`);
  }
}

const all = [...have["1"], ...have["2"], ...have["3"], ...have["4"]];
writeFileSync(
  new URL("../src/lib/puzzles.generated.ts", import.meta.url),
  `// wygenerowane automatycznie przez scripts/genpuzzles.mts – każde zadanie ma zweryfikowanego mata\nexport type RawPuzzle = { id: string; fen: string; mateIn: number; checksOnly: boolean; solution: string; turn: "w" | "b" };\nexport const RAW_PUZZLES: RawPuzzle[] = ${JSON.stringify(all, null, 1)};\n`,
);
console.error("done", all.length, Object.fromEntries(Object.entries(have).map(([k, v]) => [k, v.length])));
