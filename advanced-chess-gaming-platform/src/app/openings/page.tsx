"use client";
import Link from "next/link";
import { useState } from "react";
import { OPENINGS } from "@/lib/openings";
import { PageHeader } from "@/components/ui";

export default function OpeningsPage() {
  const [f, setF] = useState<"all" | "w" | "b">("all");
  const list = OPENINGS.filter((o) => f === "all" || o.color === f);
  return (
    <div>
      <PageHeader title="Trening otwarć" icon="📖" subtitle="Ćwicz debiuty ruch po ruchu: Gambit Królewski, London, Karo-Kann, Alien Gambit, Obrona Słowiańska i wiele innych." />
      <div className="mb-5 flex gap-2">
        {([["all", "Wszystkie"], ["w", "⬜ Dla białych"], ["b", "⬛ Dla czarnych"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} className={`btn ${f === k ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>{l}</button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((o) => (
          <Link key={o.id} href={`/openings/${o.id}`} className="card card-hover flex flex-col gap-2 p-5">
            <div className="flex items-start justify-between">
              <div className="text-3xl">{o.color === "w" ? "⬜" : "⬛"}</div>
              <span className="chip">{o.eco}</span>
            </div>
            <div className="text-lg font-bold">{o.name}</div>
            <p className="text-sm text-slate-400">{o.summary}</p>
            <div className="mt-auto flex items-center justify-between pt-2 text-xs text-slate-500">
              <span>{"★".repeat(o.difficulty)}{"☆".repeat(3 - o.difficulty)} trudność</span>
              <span>{o.moves.length} półruchów</span>
            </div>
          </Link>
        ))}
      </div>
      <div className="card mt-8 flex flex-wrap items-center gap-4 p-5">
        <div className="text-4xl">🤖</div>
        <div className="flex-1 text-sm text-slate-300">Chcesz sprawdzić otwarcie w praktyce? Zagraj z <b>Witty Alienem</b> (Alien Gambit) albo z <b>Londynem</b> (System Londyński) i zobacz, jak grają je boty.</div>
        <Link href="/game?bot=witty-alien&tc=10+0&color=b" className="btn-violet">Zagraj z Witty Alienem</Link>
        <Link href="/game?bot=london&tc=10+0&color=b" className="btn-ghost">Zagraj z Londynem</Link>
      </div>
    </div>
  );
}
