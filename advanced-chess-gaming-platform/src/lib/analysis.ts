import { Chess } from "chess.js";
import { evaluateFen } from "@/lib/client/engineClient";
import { materialAfterCaptures, quietEval, PIECE_VALUE } from "@/lib/engine";
import { bookName } from "@/lib/openings";

export type MoveClass =
  | "brilliant" | "great" | "tricky" | "book" | "best" | "excellent" | "good" | "forced" | "inaccuracy" | "mistake" | "miss" | "blunder";

export const CLASS_INFO: Record<MoveClass, { name: string; sym: string; color: string; text: string }> = {
  brilliant: { name: "Genialny", sym: "!!", color: "#1bbfd0", text: "text-cyan-300" },
  great: { name: "Wspaniały", sym: "!", color: "#4f8ef7", text: "text-blue-400" },
  tricky: { name: "Podchwytliwy", sym: "!?", color: "#a855f7", text: "text-purple-300" },
  book: { name: "Książkowy", sym: "📖", color: "#a98467", text: "text-amber-600" },
  best: { name: "Najlepszy", sym: "★", color: "#4ade80", text: "text-green-400" },
  excellent: { name: "Bardzo dobry", sym: "✓", color: "#86d36b", text: "text-lime-400" },
  good: { name: "Dobry", sym: "✓", color: "#a3b86c", text: "text-lime-200" },
  forced: { name: "Wymuszony", sym: "→", color: "#94a3b8", text: "text-slate-400" },
  inaccuracy: { name: "Niedokładność", sym: "?!", color: "#facc15", text: "text-yellow-300" },
  mistake: { name: "Błąd", sym: "?", color: "#fb923c", text: "text-orange-400" },
  miss: { name: "Przeoczenie", sym: "✕", color: "#f97316", text: "text-orange-500" },
  blunder: { name: "Poważny błąd", sym: "??", color: "#ef4444", text: "text-red-500" },
};
export const CLASS_ORDER: MoveClass[] = ["brilliant", "great", "tricky", "book", "best", "excellent", "good", "forced", "inaccuracy", "mistake", "miss", "blunder"];

export type AnalyzedMove = {
  ply: number; // 1-based
  san: string;
  color: "w" | "b";
  from: string;
  to: string;
  fenBefore: string;
  fenAfter: string;
  cls: MoveClass;
  loss: number; // utrata prawdopodobieństwa wygranej (0–1)
  evalAfter: number; // z perspektywy białych (cp)
  best: string | null;
  bestFrom?: string;
  bestTo?: string;
};

export type Analysis = { moves: AnalyzedMove[]; startEval: number; opening: string | null };

const wp = (cp: number) => 1 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp))));
const ERR: MoveClass[] = ["inaccuracy", "mistake", "blunder", "miss"];

export async function analyzeGame(startFen: string | null, sans: string[], onProgress: (p: number) => void): Promise<Analysis> {
  const g = new Chess(startFen || undefined);
  const fens = [g.fen()];
  const infos: { san: string; from: string; to: string; color: "w" | "b"; nLegal: number }[] = [];
  for (const san of sans) {
    const color = g.turn();
    const nLegal = g.moves().length;
    const m = g.move(san);
    infos.push({ san: m.san, from: m.from, to: m.to, color, nLegal });
    fens.push(g.fen());
  }
  const evals: Awaited<ReturnType<typeof evaluateFen>>[] = [];
  for (let i = 0; i < fens.length; i++) {
    evals.push(await evaluateFen(fens[i], 260, 4));
    onProgress((i + 1) / (fens.length + 2));
  }
  const out: AnalyzedMove[] = [];
  let openingName: string | null = null;
  for (let i = 0; i < infos.length; i++) {
    const inf = infos[i];
    const s0 = evals[i].score;
    const s1 = -evals[i + 1].score;
    const loss = Math.max(0, wp(s0) - wp(s1));
    const best = evals[i].best?.san ?? null;
    let cls: MoveClass;
    const prev = out[i - 1];
    const book = bookName(fens[i + 1]);
    if (book) openingName = book;
    if (inf.nLegal === 1) cls = "forced";
    else if (book && i < 24 && loss < 0.05) cls = "book";
    else {
      const isBest = loss <= 0.008 || best === inf.san;
      // poświęcenie?
      const sign = inf.color === "w" ? 1 : -1;
      const matBefore = materialAfterCaptures(fens[i]) * sign;
      const matAfter = materialAfterCaptures(fens[i + 1]) * sign;
      const sacrifice = matAfter - matBefore <= -200;
      const quietGain = s0 - quietEval(fens[i]);
      if (isBest && sacrifice && s1 >= -50 && s0 < 700 && i > 4) cls = "brilliant";
      else if (loss <= 0.012 && quietGain >= 220 && s0 >= 120 && i > 4) cls = "great";
      else if (loss >= 0.20) cls = "blunder";
      else if (loss >= 0.10) cls = prev && ERR.includes(prev.cls) && s0 >= 100 ? "miss" : "mistake";
      else if (loss >= 0.05) cls = "inaccuracy";
      else if (isBest) cls = "best";
      else if (loss < 0.02) cls = "excellent";
      else cls = "good";
      // podchwytliwy: dobry ruch, po którym kuszące bicie jest błędem
      if (loss <= 0.03 && (cls === "best" || cls === "excellent" || cls === "good") && i > 3) {
        const gg = new Chess(fens[i + 1]);
        const caps = gg.moves({ verbose: true }).filter((m) => m.captured && PIECE_VALUE[m.captured] >= 300);
        if (caps.length) {
          caps.sort((a, b) => PIECE_VALUE[b.captured!] - PIECE_VALUE[a.captured!]);
          const c = caps[0];
          if (c.san !== evals[i + 1].best?.san) {
            gg.move({ from: c.from, to: c.to, promotion: c.promotion });
            const after = await evaluateFen(gg.fen(), 140, 3);
            // ocena dla strony wykonującej ruch (po kuszącym biciu ruch ma przeciwnik->my)
            const mine = after.score;
            if (mine >= s1 + 220) cls = "tricky";
          }
        }
      }
    }
    const e1 = evals[i + 1].score;
    out.push({
      ply: i + 1, san: inf.san, color: inf.color, from: inf.from, to: inf.to, fenBefore: fens[i], fenAfter: fens[i + 1], cls, loss,
      evalAfter: new Chess(fens[i + 1]).turn() === "w" ? e1 : -e1,
      best, bestFrom: evals[i].best?.from, bestTo: evals[i].best?.to,
    });
    onProgress((fens.length + 1 + i / infos.length) / (fens.length + 2));
  }
  const e0 = evals[0].score;
  return { moves: out, startEval: new Chess(fens[0]).turn() === "w" ? e0 : -e0, opening: openingName };
}

export function accuracyOf(moves: AnalyzedMove[]): number {
  if (!moves.length) return 100;
  const accs = moves.map((m) => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * m.loss * 100) - 3.1669)));
  return Math.round((accs.reduce((a, b) => a + b, 0) / accs.length) * 10) / 10;
}

export function commentFor(m: AnalyzedMove, canTeach: boolean): string {
  const info = CLASS_INFO[m.cls];
  const better = canTeach && m.best && m.best !== m.san ? ` Lepszy był ruch ${m.best}.` : "";
  switch (m.cls) {
    case "brilliant": return `${m.san} – Genialny! Poświęcenie, które naprawdę się opłaca.`;
    case "great": return `${m.san} – Wspaniały! Znalazłeś ruch, który zmienia ocenę pozycji.`;
    case "tricky": return `${m.san} – Podchwytliwy! Rywal może się skusić na bicie, a to byłby błąd.`;
    case "book": return `${m.san} – Ruch książkowy z teorii debiutowej.`;
    case "best": return `${m.san} – Najlepszy ruch w tej pozycji.`;
    case "excellent": return `${m.san} – Bardzo dobry ruch, prawie tak dobry jak najlepszy.`;
    case "good": return `${m.san} – Dobry ruch, choć były dokładniejsze.${better}`;
    case "forced": return `${m.san} – Wymuszony: był to jedyny legalny ruch.`;
    case "inaccuracy": return `${m.san} – Niedokładność. Tracisz część przewagi.${better}`;
    case "mistake": return `${m.san} – Błąd. Pozycja się pogorszyła.${better}`;
    case "miss": return `${m.san} – Przeoczenie! Rywal się pomylił, a ty nie skorzystałeś.${better}`;
    case "blunder": return `${m.san} – Poważny błąd! To mógł być ruch, który przesądził o partii.${better}`;
    default: return info.name;
  }
}
