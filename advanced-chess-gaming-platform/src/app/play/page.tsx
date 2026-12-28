"use client";
import Link from "next/link";
import { useState } from "react";
import { PLAYABLE_BOTS, eloTier } from "@/lib/bots";
import { Face } from "@/components/Face";
import { PageHeader } from "@/components/ui";
import { TIME_CONTROLS } from "@/lib/ratings";
import { useAuth } from "@/components/AuthProvider";

export default function PlayPage() {
  const { user } = useAuth();
  const [tc, setTc] = useState("10+0");
  const [color, setColor] = useState<"w" | "b" | "r">("w");
  const cat = TIME_CONTROLS.find((t) => t.id === tc)!.category;
  const catName = cat === "bullet" ? "Bullet" : cat === "blitz" ? "Błyskawiczne" : "Szybkie";
  return (
    <div>
      <PageHeader title="Zagraj z botem" icon="♟️" subtitle="Wybierz tempo gry, kolor i przeciwnika. Boty mają od 100 do 3200 Elo – każdy ma własną twarz i charakter." />
      <div className="card mb-6 grid gap-5 p-5 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Tempo gry — twoje Elo ({catName}): <span className="text-amber-200">{user ? user[cat === "unrated" ? "rapid" : cat] : 100}</span></div>
          <div className="flex flex-wrap gap-2">
            {TIME_CONTROLS.map((t) => (
              <button key={t.id} onClick={() => setTc(t.id)} className={`btn ${tc === t.id ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>
                {t.category === "bullet" ? "⚡" : t.category === "blitz" ? "🔥" : "⏱️"} {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Twój kolor</div>
          <div className="flex gap-2">
            {([["w", "⬜ Białe"], ["r", "🎲 Losowo"], ["b", "⬛ Czarne"]] as const).map(([c, l]) => (
              <button key={c} onClick={() => setColor(c)} className={`btn ${color === c ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>{l}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PLAYABLE_BOTS.map((b) => (
          <Link key={b.id} href={`/game?bot=${b.id}&tc=${tc}&color=${color}`} className="card card-hover group flex items-center gap-4 p-4">
            <Face spec={b.face} size={76} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><span className="truncate font-bold">{b.name}</span> <span>{b.country}</span></div>
              <div className="text-xs italic text-slate-400">„{b.tagline}”</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="chip !bg-amber-300/15 !text-amber-200">Elo {b.elo}</span>
                <span className="chip">{eloTier(b.elo)}</span>
                {b.trainer && <span className="chip !bg-violet-500/20 !text-violet-200">trener</span>}
              </div>
            </div>
            <span className="text-xl opacity-0 transition group-hover:opacity-100">▶</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
