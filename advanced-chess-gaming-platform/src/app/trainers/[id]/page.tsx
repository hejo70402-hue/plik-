"use client";
import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { trainerById, botLine } from "@/lib/bots";
import { OPENINGS } from "@/lib/openings";
import { Face } from "@/components/Face";
import { api } from "@/lib/client/api";
import { useAuth } from "@/components/AuthProvider";
import type { PublicUser } from "@/components/ui";

type Msg = { from: "t" | "me"; text: string };

export default function TrainerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = trainerById(id);
  const { user, setUser } = useAuth();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (t) setMsgs([{ from: "t", text: botLine(t.id, "greet") }]);
  }, [t]);
  useEffect(() => {
    box.current?.scrollTo({ top: 99999, behavior: "smooth" });
  }, [msgs.length]);

  if (!t) return <div className="card p-8 text-center">Nie znaleziono trenera. <Link href="/trainers" className="text-amber-200 underline">Wróć do listy</Link></div>;

  const ask = (label: string, kind: "tips" | "chat" | "goodMove" | "badMove") => {
    setMsgs((m) => [...m, { from: "me", text: label }, { from: "t", text: botLine(t.id, kind) }]);
  };

  async function readLesson(i: number) {
    setOpen(open === i ? null : i);
    if (t && t.canTeach) api("/api/activity", { body: { type: "lesson", ref: `${t.id}:${i}` } }).catch(() => {});
  }

  async function choose() {
    const r = await api<{ user: PublicUser }>("/api/me", { method: "PATCH", body: { trainerId: t!.id } });
    setUser(r.user);
    setMsgs((m) => [...m, { from: "t", text: `Świetnie! Od teraz jestem twoim trenerem. ${botLine(t!.id, "tips")}` }]);
  }

  const mine = user?.trainerId === t.id;
  const mateusz = t.id === "ojciec-mateusz";

  return (
    <div>
      <Link href="/trainers" className="text-sm text-slate-400 hover:text-white">← Wszyscy trenerzy</Link>
      <div className="mt-3 grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="card flex flex-col items-center p-6 text-center">
          <Face spec={t.face} size={180} />
          <h1 className="h-title mt-4 text-3xl">{t.name}</h1>
          <div className="text-sm text-slate-400">{t.title} {t.country}</div>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {t.canPlay ? <span className="chip !bg-amber-300/15 !text-amber-200">Elo {t.elo}</span> : <span className="chip !bg-rose-500/20 !text-rose-200">nie można z nim zagrać</span>}
            {!t.canTeach && <span className="chip !bg-orange-500/20 !text-orange-200">nie umie uczyć</span>}
            {mateusz && <span className="chip !bg-emerald-500/20 !text-emerald-200">najlepszy trener</span>}
          </div>
          <p className="mt-4 text-sm text-slate-300">{t.about}</p>
          <p className="mt-2 text-xs text-slate-500">Specjalność: {t.specialty}</p>
          <div className="mt-5 flex w-full flex-col gap-2">
            {t.canPlay ? <Link href={`/game?bot=${t.id}&tc=10+0&color=w`} className="btn-gold">♟️ Zagraj z {t.name.split(" ")[0]}</Link> : <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-2 text-xs text-rose-200">Z Dawidem nie można grać – on tylko uczy.</div>}
            {mine ? <div className="btn-ghost !cursor-default">✅ To twój trener</div> : <button className="btn-violet" onClick={choose}>🎓 Wybierz na trenera</button>}
          </div>
        </div>

        <div className="space-y-5">
          <div className="card flex h-[360px] flex-col p-4">
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Rozmowa z trenerem</div>
            <div ref={box} className="flex-1 space-y-2 overflow-auto pr-1">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"} gap-2`}>
                  {m.from === "t" && <Face spec={t.face} size={32} />}
                  <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.from === "me" ? "bg-amber-300 text-slate-900" : "bg-white/10"}`}>{m.text}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn-ghost !py-1.5 !text-xs" onClick={() => ask("Daj mi poradę", "tips")}>💡 Porada</button>
              <button className="btn-ghost !py-1.5 !text-xs" onClick={() => ask("Pogadajmy", "chat")}>💬 Pogadajmy</button>
              <button className="btn-ghost !py-1.5 !text-xs" onClick={() => ask("Co powiesz na dobry ruch?", "goodMove")}>👍 Pochwal mnie</button>
              <button className="btn-ghost !py-1.5 !text-xs" onClick={() => ask("A gdy zrobię błąd?", "badMove")}>👎 Gdy zrobię błąd</button>
            </div>
          </div>

          <div className="card p-4">
            <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Lekcje {t.canTeach ? "" : "(uwaga: ten trener nie umie uczyć!)"}</div>
            <div className="space-y-2">
              {t.lessons.map((l, i) => (
                <div key={i} className="rounded-xl bg-white/[0.04]">
                  <button className="flex w-full items-center justify-between px-4 py-3 text-left font-semibold" onClick={() => readLesson(i)}>
                    <span>📘 {l.title}</span><span>{open === i ? "▲" : "▼"}</span>
                  </button>
                  {open === i && <div className="px-4 pb-4 text-sm text-slate-300">{l.text}</div>}
                </div>
              ))}
            </div>
          </div>

          {mateusz && (
            <div className="card p-4">
              <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Ojciec Mateusz uczy otwarć</div>
              <div className="flex flex-wrap gap-2">
                {OPENINGS.map((o) => <Link key={o.id} href={`/openings/${o.id}`} className="chip hover:!bg-amber-300/20">📖 {o.name}</Link>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
