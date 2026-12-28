"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Chess, type Square } from "chess.js";
import { Board, type Arrow } from "@/components/Board";
import { Face } from "@/components/Face";
import { Avatar, Modal, TitleBadge, type PublicUser } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { api } from "@/lib/client/api";
import { botById, botLine, trainerById, eloTier } from "@/lib/bots";
import { TIME_CONTROLS } from "@/lib/ratings";
import { botMove, evaluateFen } from "@/lib/client/engineClient";
import { detectOpening } from "@/lib/openings";
import { staticEval, PIECE_VALUE } from "@/lib/engine";

type Result = "win" | "loss" | "draw";
type Mistake = { ply: number; san: string; loss: number; best: string | null };

export function fmtClock(ms: number) {
  const s = Math.max(0, ms) / 1000;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  if (s < 10 && s > 0) return `${m}:${sec.toString().padStart(2, "0")}.${Math.floor((s * 10) % 10)}`;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

const REASONS: Record<string, string> = {
  checkmate: "szach i mat", stalemate: "pat", timeout: "czas się skończył", resignation: "poddanie", agreement: "zgoda na remis",
  insufficient: "brak materiału", repetition: "trzykrotne powtórzenie", fifty: "reguła 50 posunięć",
};

export function GameClient({ botId, tc, color, startFen, mode = "normal" }: { botId: string; tc: string; color: "w" | "b"; startFen?: string | null; mode?: "normal" | "dummies" }) {
  const { user, setUser } = useAuth();
  const bot = botById(botId);
  const coach = trainerById(user?.trainerId);
  const dummies = mode === "dummies";
  const timeCtl = TIME_CONTROLS.find((t) => t.id === tc) ?? TIME_CONTROLS[4];
  const untimed = dummies;
  const baseMs = timeCtl.minutes * 60000;

  const chess = useRef<Chess | null>(null);
  const token = useRef(0);
  const prevEval = useRef<{ score: number; best: string | null } | null>(null);
  const mistakes = useRef<Mistake[]>([]);
  const clocksRef = useRef({ w: baseMs, b: baseMs });
  const lastTick = useRef(Date.now());
  const overRef = useRef(false);

  const [fen, setFen] = useState("");
  const [moves, setMoves] = useState<string[]>([]);
  const [last, setLast] = useState<{ from: string; to: string } | null>(null);
  const [clocks, setClocks] = useState({ w: baseMs, b: baseMs });
  const [thinking, setThinking] = useState(false);
  const [over, setOver] = useState<{ result: Result; reason: string } | null>(null);
  const [saved, setSaved] = useState<{ id?: number; before: number; after: number; category: string } | null>(null);
  const [coachMsg, setCoachMsg] = useState("");
  const [botMsg, setBotMsg] = useState("");
  const [evalWhite, setEvalWhite] = useState(0);
  const [hint, setHint] = useState<Arrow | null>(null);
  const [showModal, setShowModal] = useState(true);
  const [confirmResign, setConfirmResign] = useState(false);
  const [note, setNote] = useState("");
  const [keyMistake, setKeyMistake] = useState<Mistake | null>(null);

  const opponentColor = color === "w" ? "b" : "w";

  const say = useCallback((text: string) => setCoachMsg(text), []);

  const finish = useCallback(
    async (result: Result, reason: string) => {
      if (overRef.current) return;
      overRef.current = true;
      token.current++;
      setThinking(false);
      setOver({ result, reason });
      setShowModal(true);
      const g = chess.current!;
      const ms = mistakes.current;
      const worst = ms.length ? [...ms].sort((a, b) => b.loss - a.loss)[0] : null;
      setKeyMistake(worst);
      if (bot) setBotMsg(botLine(bot.id, result === "win" ? "lose" : result === "loss" ? "win" : "draw"));
      if (coach) say(botLine(coach.id, result === "win" ? "lose" : result === "loss" ? "win" : "draw"));
      if (dummies) {
        if (result === "win") api("/api/activity", { body: { type: "dummies_win", ref: botId } }).catch(() => {});
        return;
      }
      try {
        const r = await api<{ saved: boolean; id?: number; ratingBefore?: number; ratingAfter?: number; category?: string; user?: PublicUser }>("/api/games", {
          body: { botId, color, result, reason, timeControl: tc, pgn: g.pgn(), startFen: startFen || null, finalFen: g.fen() },
        });
        if (r.saved) {
          setSaved({ id: r.id, before: r.ratingBefore ?? 0, after: r.ratingAfter ?? 0, category: r.category ?? "rapid" });
          if (r.user) setUser(r.user);
        }
      } catch {
        setNote("Nie udało się zapisać partii.");
      }
    },
    [bot, botId, coach, color, dummies, say, setUser, startFen, tc],
  );

  const checkEnd = useCallback(
    (g: Chess): boolean => {
      if (g.isCheckmate()) {
        const loser = g.turn();
        finish(loser === color ? "loss" : "win", "checkmate");
        return true;
      }
      if (g.isDraw()) {
        const reason = g.isStalemate() ? "stalemate" : g.isInsufficientMaterial() ? "insufficient" : g.isThreefoldRepetition() ? "repetition" : "fifty";
        finish("draw", reason);
        return true;
      }
      return false;
    },
    [color, finish],
  );

  const afterMove = useCallback(
    (mover: "w" | "b", from: string, to: string) => {
      const g = chess.current!;
      const hist = g.history();
      setFen(g.fen());
      setMoves(hist);
      setLast({ from, to });
      setHint(null);
      if (!untimed && hist.length > 2) {
        clocksRef.current[mover] += timeCtl.inc * 1000;
        setClocks({ ...clocksRef.current });
      }
      lastTick.current = Date.now();
    },
    [timeCtl.inc, untimed],
  );

  const runBot = useCallback(async () => {
    const g = chess.current;
    if (!g || !bot || overRef.current) return;
    const my = ++token.current;
    setThinking(true);
    const remaining = clocksRef.current[opponentColor];
    const base = timeCtl.category === "bullet" ? 350 : timeCtl.category === "blitz" ? 800 : 1500;
    const timeMs = untimed ? 700 : Math.max(120, Math.min(base, remaining / 25));
    const started = Date.now();
    const res = await botMove(g.fen(), bot.elo, g.history(), timeMs, bot.book?.[opponentColor] ?? null);
    const wait = Math.max(0, (untimed ? 500 : timeCtl.category === "bullet" ? 120 : 380) - (Date.now() - started));
    await new Promise((r) => setTimeout(r, wait));
    if (my !== token.current || overRef.current) return;
    if (!res) {
      checkEnd(g);
      setThinking(false);
      return;
    }
    const mv = g.move({ from: res.from, to: res.to, promotion: res.promotion });
    setThinking(false);
    afterMove(opponentColor, mv.from, mv.to);
    if (checkEnd(g)) return;
    // ocena nowej pozycji dla trenera
    const fenNow = g.fen();
    evaluateFen(fenNow, 160, 3).then((ev) => {
      if (my !== token.current && overRef.current) return;
      prevEval.current = { score: ev.score, best: ev.best?.san ?? null };
      setEvalWhite(g.turn() === "w" ? ev.score : -ev.score);
    });
  }, [afterMove, bot, checkEnd, opponentColor, timeCtl.category, untimed]);

  // start / reset
  useEffect(() => {
    const g = new Chess(startFen || undefined);
    chess.current = g;
    overRef.current = false;
    token.current++;
    mistakes.current = [];
    clocksRef.current = { w: baseMs, b: baseMs };
    lastTick.current = Date.now();
    setFen(g.fen());
    setMoves([]);
    setLast(null);
    setOver(null);
    setSaved(null);
    setClocks({ w: baseMs, b: baseMs });
    setHint(null);
    setKeyMistake(null);
    prevEval.current = null;
    if (coach) setCoachMsg(botLine(coach.id, "greet"));
    if (bot) setBotMsg(botLine(bot.id, "greet"));
    if (g.turn() !== color) setTimeout(() => runBot(), 400);
    else evaluateFen(g.fen(), 150, 3).then((ev) => (prevEval.current = { score: ev.score, best: ev.best?.san ?? null }));
    return () => {
      token.current++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [botId, tc, color, startFen]);

  // zegar
  useEffect(() => {
    if (untimed) return;
    const id = setInterval(() => {
      const g = chess.current;
      if (!g || overRef.current) return;
      const now = Date.now();
      const dt = now - lastTick.current;
      lastTick.current = now;
      if (g.history().length < 2) return;
      const t = g.turn();
      clocksRef.current[t] -= dt;
      if (clocksRef.current[t] <= 0) {
        clocksRef.current[t] = 0;
        setClocks({ ...clocksRef.current });
        // brak materiału u przeciwnika -> remis
        const opp = t === "w" ? "b" : "w";
        let only = true;
        for (const row of g.board()) for (const s of row) if (s && s.color === opp && s.type !== "k" && s.type !== "p") only = false;
        let pawns = false;
        for (const row of g.board()) for (const s of row) if (s && s.color === opp && s.type === "p") pawns = true;
        finish(only && !pawns ? "draw" : t === color ? "loss" : "win", "timeout");
        return;
      }
      setClocks({ ...clocksRef.current });
    }, 100);
    return () => clearInterval(id);
  }, [untimed, color, finish]);

  async function onUserMove(from: string, to: string, promotion?: string) {
    const g = chess.current;
    if (!g || overRef.current || thinking || g.turn() !== color) return;
    let mv;
    try {
      mv = g.move({ from, to, promotion });
    } catch {
      return;
    }
    const mover = color;
    afterMove(mover, mv.from, mv.to);
    const before = prevEval.current;
    const fenAfter = g.fen();
    const ply = g.history().length;
    const ended = checkEnd(g);
    if (ended) return;
    // trener ocenia ruch
    evaluateFen(fenAfter, 150, 3).then((ev) => {
      const userAfter = -ev.score;
      setEvalWhite(g.turn() === "w" ? ev.score : -ev.score);
      if (!before || overRef.current) return;
      const loss = before.score - userAfter;
      if (loss >= 130 && Math.abs(before.score) < 5000) {
        mistakes.current.push({ ply, san: mv.san, loss: Math.min(loss, 2000), best: before.best });
        if (coach) {
          const detail = coach.canTeach && before.best && before.best !== mv.san ? ` Lepszy był ruch ${before.best}.` : "";
          say(`${botLine(coach.id, "badMove")}${loss >= 300 ? " To poważny błąd!" : ""}${detail}`);
        }
      } else if (loss <= 25 && coach && Math.random() < 0.4) {
        say(botLine(coach.id, "goodMove"));
      }
    });
    runBot();
  }

  function resign() {
    setConfirmResign(false);
    finish("loss", "resignation");
  }

  function offerDraw() {
    const g = chess.current;
    if (!g || !bot || overRef.current) return;
    const ev = staticEval(g.fen()) * (g.turn() === opponentColor ? 1 : -1); // z perspektywy bota
    if (g.history().length >= 16 && ev <= 40) {
      setNote("");
      finish("draw", "agreement");
    } else {
      setNote(`${bot.name}: „Nie, dziękuję. Gram dalej.”`);
    }
  }

  function undo() {
    const g = chess.current;
    if (!g || thinking || overRef.current) return;
    if (g.history().length < 2) return;
    g.undo();
    g.undo();
    setFen(g.fen());
    setMoves(g.history());
    setLast(null);
    setHint(null);
  }

  async function giveHint() {
    const g = chess.current;
    if (!g || g.turn() !== color || overRef.current) return;
    const ev = await evaluateFen(g.fen(), 400, 3);
    if (ev.best) setHint({ from: ev.best.from, to: ev.best.to });
  }

  const danger = useMemo(() => {
    if (!dummies || !fen) return [];
    try {
      const g = new Chess(fen);
      const out: string[] = [];
      for (const row of g.board())
        for (const s of row) {
          if (!s || s.color !== color || s.type === "k") continue;
          const att = g.isAttacked(s.square as Square, opponentColor);
          const def = g.isAttacked(s.square as Square, color);
          if (att && !def && PIECE_VALUE[s.type] >= 0) out.push(s.square);
        }
      return out;
    } catch {
      return [];
    }
  }, [dummies, fen, color, opponentColor]);

  const opening = useMemo(() => detectOpening(moves), [moves]);
  const isMyTurn = !over && chess.current?.turn() === color;
  const botTop = (
    <PlayerBar
      name={bot?.name ?? "Bot"}
      sub={`Elo ${bot?.elo} • ${bot ? eloTier(bot.elo) : ""}`}
      face={bot?.face}
      clock={untimed ? null : clocks[opponentColor]}
      active={!over && chess.current?.turn() === opponentColor}
      thinking={thinking}
    />
  );
  const me = (
    <PlayerBar
      name={user?.username ?? "Ty"}
      sub={user ? `Elo ${timeCtl.category === "unrated" ? user.best : (user as unknown as Record<string, number>)[timeCtl.category]}` : ""}
      avatar={user?.avatar}
      title={user?.title}
      clock={untimed ? null : clocks[color]}
      active={!!isMyTurn}
    />
  );

  const pairs: [string, string | undefined][] = [];
  for (let i = 0; i < moves.length; i += 2) pairs.push([moves[i], moves[i + 1]]);
  const movesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    movesRef.current?.scrollTo({ top: 99999 });
  }, [moves.length]);

  const pct = 50 + 50 * Math.tanh(evalWhite / 500);
  const arrows: Arrow[] = hint ? [hint] : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,640px)_1fr]">
      <div>
        {botTop}
        <div className="my-2 flex gap-2">
          <div className="relative hidden w-3 overflow-hidden rounded-full bg-neutral-900 sm:block" title="Ocena pozycji">
            <div className="absolute inset-x-0 bottom-0 bg-white transition-all duration-500" style={{ height: `${color === "w" ? pct : 100 - pct}%` }} />
          </div>
          <div className="min-w-0 flex-1">
            <Board fen={fen || new Chess().fen()} orientation={color} playerColor={color} interactive={!over && !thinking} lastMove={last} onMove={onUserMove} arrows={arrows} dangerSquares={danger} />
          </div>
        </div>
        {me}
        {opening && <div className="mt-2 text-center text-xs text-slate-400">📖 Debiut: <b className="text-amber-200">{opening}</b></div>}
      </div>

      <div className="flex flex-col gap-4">
        {bot && botMsg && (
          <div className="card flex items-start gap-3 p-3">
            <Face spec={bot.face} size={44} />
            <div>
              <div className="text-xs font-bold text-slate-300">{bot.name}</div>
              <div className="text-sm italic text-slate-200">„{botMsg}”</div>
            </div>
          </div>
        )}
        {coach && coachMsg && (
          <div className="card flex items-start gap-3 border-amber-300/30 bg-amber-300/[0.06] p-3">
            <Face spec={coach.face} size={52} />
            <div>
              <div className="text-xs font-bold text-amber-200">Trener: {coach.name}</div>
              <div className="text-sm text-slate-100">{coachMsg}</div>
            </div>
          </div>
        )}
        <div className="card flex flex-col p-3">
          <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
            <span>Ruchy</span>
            <span>{untimed ? "bez zegara" : `${timeCtl.label} • ${timeCtl.category}`}</span>
          </div>
          <div ref={movesRef} className="max-h-60 overflow-auto font-mono text-sm">
            {pairs.length === 0 && <div className="py-4 text-center text-slate-500">Partia się zaczyna. Powodzenia!</div>}
            {pairs.map((p, i) => (
              <div key={i} className="grid grid-cols-[2rem_1fr_1fr] rounded px-1 py-0.5 odd:bg-white/[0.03]">
                <span className="text-slate-500">{i + 1}.</span>
                <span>{p[0]}</span>
                <span>{p[1] ?? ""}</span>
              </div>
            ))}
          </div>
        </div>
        {note && <div className="rounded-xl border border-white/10 bg-white/5 p-2 text-center text-sm text-slate-300">{note}</div>}
        <div className="flex flex-wrap gap-2">
          {!over ? (
            <>
              {dummies && (
                <>
                  <button className="btn-violet" onClick={giveHint} disabled={!isMyTurn || thinking}>💡 Podpowiedź</button>
                  <button className="btn-ghost" onClick={undo} disabled={thinking || moves.length < 2}>↩️ Cofnij ruch</button>
                </>
              )}
              {!dummies && <button className="btn-ghost" onClick={offerDraw}>🤝 Zaproponuj remis</button>}
              {confirmResign ? (
                <>
                  <button className="btn-danger" onClick={resign}>Na pewno się poddaję</button>
                  <button className="btn-ghost" onClick={() => setConfirmResign(false)}>Anuluj</button>
                </>
              ) : (
                <button className="btn-danger" onClick={() => setConfirmResign(true)}>🏳️ Poddaj się</button>
              )}
            </>
          ) : (
            <button className="btn-gold" onClick={() => setShowModal(true)}>Pokaż wynik</button>
          )}
        </div>
        {dummies && <div className="text-xs text-slate-400">🤪 Tryb dla debili: czerwone pola = twoje niebronione figury pod biciem. Możesz cofać ruchy i prosić o podpowiedź.</div>}
      </div>

      {over && showModal && (
        <Modal onClose={() => setShowModal(false)}>
          <div className="text-center">
            <div className="text-5xl">{over.result === "win" ? "🏆" : over.result === "draw" ? "🤝" : "💔"}</div>
            <h2 className="h-title mt-2 text-3xl">{over.result === "win" ? "Zwycięstwo!" : over.result === "draw" ? "Remis" : "Porażka"}</h2>
            <p className="text-sm text-slate-400">{REASONS[over.reason] ?? over.reason}</p>
            {saved && saved.before !== saved.after && (
              <div className="mt-3 text-lg font-bold">
                Elo: {saved.before} → <span className={saved.after >= saved.before ? "text-emerald-300" : "text-rose-300"}>{saved.after}</span>{" "}
                <span className="text-sm">({saved.after - saved.before >= 0 ? "+" : ""}{saved.after - saved.before})</span>
              </div>
            )}
            {saved && saved.before === saved.after && !startFen && <div className="mt-2 text-sm text-slate-400">Elo bez zmian ({saved.after}).</div>}
            {startFen && <div className="mt-2 text-xs text-slate-500">Własne ustawienie – partia nierankingowa.</div>}
            {coach && coachMsg && (
              <div className="mt-4 flex items-start gap-3 rounded-2xl bg-white/5 p-3 text-left">
                <Face spec={coach.face} size={48} />
                <div className="text-sm"><b className="text-amber-200">{coach.name}:</b> {coachMsg}</div>
              </div>
            )}
            {keyMistake && over.result !== "win" && (
              <div className="mt-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-left text-sm">
                <div className="font-bold text-rose-200">❌ Ruch, który najbardziej zaważył na wyniku</div>
                <div className="mt-1 text-slate-200">
                  Ruch {Math.ceil(keyMistake.ply / 2)}: <b>{keyMistake.san}</b> (strata ok. {Math.round(keyMistake.loss / 100 * 10) / 10} piona).
                  {keyMistake.best && coach?.canTeach !== false && <> Lepiej było zagrać <b className="text-emerald-300">{keyMistake.best}</b>.</>}
                </div>
              </div>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {saved?.id && <Link href={`/review/${saved.id}`} className="btn-gold">🔍 Przegląd partii</Link>}
              <Link href={dummies ? "/variants/dummies" : "/play"} className="btn-ghost">Wybierz bota</Link>
              <button className="btn-violet" onClick={() => location.reload()}>♻️ Rewanż</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function PlayerBar({ name, sub, face, avatar, title, clock, active, thinking }: { name: string; sub: string; face?: import("@/lib/bots").FaceSpec; avatar?: string; title?: "IM" | "GM" | "CH" | null; clock: number | null; active: boolean; thinking?: boolean }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition ${active ? "border-amber-300/50 bg-amber-300/10" : "border-white/10 bg-white/[0.04]"}`}>
      {face ? <Face spec={face} size={44} /> : <Avatar emoji={avatar ?? "♞"} size={44} />}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 font-bold"><TitleBadge title={title} /><span className="truncate">{name}</span>{thinking && <span className="text-xs font-normal text-slate-400">myśli…</span>}</div>
        <div className="text-xs text-slate-400">{sub}</div>
      </div>
      {clock !== null && (
        <div className={`rounded-lg px-3 py-1 font-mono text-xl font-bold tabular-nums ${active ? "bg-white text-slate-900" : "bg-black/40 text-slate-300"} ${clock < 10000 && active ? "!bg-rose-500 !text-white" : ""}`}>{fmtClock(clock)}</div>
      )}
    </div>
  );
}
