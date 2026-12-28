"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Chess } from "chess.js";
import { PieceGlyph } from "@/components/Board";
import { PageHeader } from "@/components/ui";
import { PLAYABLE_BOTS } from "@/lib/bots";
import { Face } from "@/components/Face";

const FILES = "abcdefgh";
const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

function parse(placement: string): string[][] {
  return placement.split("/").map((row) => {
    const out: string[] = [];
    for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < Number(ch); i++) out.push("");
      else out.push(ch);
    }
    return out;
  });
}
function serialize(b: string[][]) {
  return b
    .map((row) => {
      let s = "";
      let n = 0;
      for (const c of row) {
        if (!c) n++;
        else {
          if (n) s += n;
          n = 0;
          s += c;
        }
      }
      if (n) s += n;
      return s;
    })
    .join("/");
}

const PALETTE = ["K", "Q", "R", "B", "N", "P", "k", "q", "r", "b", "n", "p"];

export default function SetupPage() {
  const router = useRouter();
  const [board, setBoard] = useState<string[][]>(() => parse(START));
  const [tool, setTool] = useState<string>("Q");
  const [turn, setTurn] = useState<"w" | "b">("w");
  const [botId, setBotId] = useState("kebab-kamil");
  const [color, setColor] = useState<"w" | "b">("w");
  const [err, setErr] = useState("");

  const fen = useMemo(() => `${serialize(board)} ${turn} - - 0 1`, [board, turn]);

  function place(r: number, f: number) {
    setErr("");
    setBoard((b) => {
      const nb = b.map((row) => [...row]);
      nb[r][f] = tool === "erase" ? "" : nb[r][f] === tool ? "" : tool;
      return nb;
    });
  }
  const preset = (p: string) => setBoard(parse(p));

  function start() {
    try {
      const g = new Chess(fen);
      if (g.isGameOver()) throw new Error("Ta pozycja jest już zakończona (mat lub pat).");
      const wk = board.flat().filter((c) => c === "K").length;
      const bk = board.flat().filter((c) => c === "k").length;
      if (wk !== 1 || bk !== 1) throw new Error("Potrzebny jest dokładnie jeden biały i jeden czarny król.");
      router.push(`/game?bot=${botId}&tc=10+0&color=${color}&fen=${encodeURIComponent(fen)}`);
    } catch (e) {
      setErr(e instanceof Error && e.message.length < 120 ? e.message : "Nieprawidłowa pozycja. Sprawdź króli i pionki na skrajnych liniach, a także czy strona bez ruchu nie stoi pod szachem.");
    }
  }

  return (
    <div>
      <PageHeader title="Własne ustawienie figur" icon="🧪" subtitle="Ustaw szachownicę jak chcesz – np. same hetmany – i zagraj z botem. Takie partie są nierankingowe, ale można je przeanalizować." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,560px)_1fr]">
        <div>
          <div className="board overflow-hidden rounded-xl ring-4 ring-[#3b2a1a]/80" style={{ aspectRatio: "1/1" }}>
            <div className="grid h-full w-full grid-cols-8 grid-rows-8">
              {board.map((row, r) =>
                row.map((c, f) => {
                  const dark = (r + f) % 2 === 1;
                  return (
                    <button key={r * 8 + f} onClick={() => place(r, f)} className="relative" style={{ background: dark ? "var(--sq-dark)" : "var(--sq-light)" }} aria-label={FILES[f] + (8 - r)}>
                      {c && <PieceGlyph type={c.toLowerCase()} color={c === c.toUpperCase() ? "w" : "b"} />}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Paleta figur (kliknij pole, by postawić / usunąć)</div>
            <div className="grid grid-cols-6 gap-2">
              {PALETTE.map((p) => (
                <button key={p} onClick={() => setTool(p)} className={`flex h-14 items-center justify-center rounded-xl border ${tool === p ? "border-amber-300 bg-amber-300/20" : "border-white/10 bg-white/5"}`}>
                  <span className="block h-12 w-12"><PieceGlyph type={p.toLowerCase()} color={p === p.toUpperCase() ? "w" : "b"} className="!text-[2.6rem]" /></span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn-ghost" onClick={() => preset("8/8/8/8/8/8/8/8")}>🧹 Wyczyść</button>
              <button className="btn-ghost" onClick={() => preset(START)}>♟️ Pozycja startowa</button>
              <button className="btn-ghost" onClick={() => preset("qqqqkqqq/8/8/8/8/8/8/QQQQKQQQ")}>👸 Same hetmany</button>
              <button className="btn-ghost" onClick={() => preset("rnbqkbnr/8/8/8/8/8/8/RNBQKBNR")}>🚫 Bez pionów</button>
              <button className="btn-ghost" onClick={() => preset("4k3/8/8/8/8/8/PPPPPPPP/4K3")}>♙ Pionki vs król</button>
            </div>
          </div>
          <div className="card grid gap-4 p-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Kto ma ruch</div>
              <div className="flex gap-2">
                <button className={`btn ${turn === "w" ? "bg-amber-300 text-slate-900" : "border border-white/15 bg-white/5"}`} onClick={() => setTurn("w")}>⬜ Białe</button>
                <button className={`btn ${turn === "b" ? "bg-amber-300 text-slate-900" : "border border-white/15 bg-white/5"}`} onClick={() => setTurn("b")}>⬛ Czarne</button>
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Grasz kolorem</div>
              <div className="flex gap-2">
                <button className={`btn ${color === "w" ? "bg-amber-300 text-slate-900" : "border border-white/15 bg-white/5"}`} onClick={() => setColor("w")}>⬜ Białe</button>
                <button className={`btn ${color === "b" ? "bg-amber-300 text-slate-900" : "border border-white/15 bg-white/5"}`} onClick={() => setColor("b")}>⬛ Czarne</button>
              </div>
            </div>
            <div className="sm:col-span-2">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Przeciwnik</div>
              <div className="flex items-center gap-3">
                <Face spec={PLAYABLE_BOTS.find((b) => b.id === botId)!.face} size={44} />
                <select className="input" value={botId} onChange={(e) => setBotId(e.target.value)}>
                  {PLAYABLE_BOTS.map((b) => (
                    <option key={b.id} value={b.id} className="bg-slate-900">{b.name} – {b.elo} Elo</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          {err && <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">{err}</div>}
          <button className="btn-gold w-full py-3 text-base" onClick={start}>▶ Zagraj z tego ustawienia</button>
        </div>
      </div>
    </div>
  );
}
