"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { PageHeader, ProgressBar, Spinner } from "@/components/ui";

type Quest = { id: string; icon: string; name: string; desc: string; reward: string; cur: number; goal: number; done: boolean };

const LINKS: Record<string, { href: string; label: string }> = {
  "q-play": { href: "/play", label: "Graj" }, "q-win": { href: "/play", label: "Graj" }, "q-mate1": { href: "/puzzles", label: "Zadania" },
  "q-mate2": { href: "/puzzles", label: "Zadania" }, "q-mate3": { href: "/puzzles", label: "Zadania" }, "q-analyse": { href: "/review", label: "Przegląd" },
  "q-opening": { href: "/openings", label: "Otwarcia" }, "q-lesson": { href: "/trainers", label: "Trenerzy" }, "q-strong": { href: "/play", label: "Graj" }, "q-variants": { href: "/variants", label: "Warianty" },
};

export default function QuestsPage() {
  const [quests, setQuests] = useState<Quest[] | null>(null);
  useEffect(() => {
    api<{ quests: Quest[] }>("/api/stats").then((r) => setQuests(r.quests)).catch(() => setQuests([]));
  }, []);
  if (!quests) return <Spinner />;
  const done = quests.filter((q) => q.done).length;
  return (
    <div>
      <PageHeader title="Questy" icon="🗺️" subtitle="Wykonuj wyzwania: rozwiązuj zadania, graj, analizuj partie i ucz się otwarć." right={<span className="chip !text-base">{done}/{quests.length} ukończonych</span>} />
      <div className="mb-6 card flex flex-wrap items-center gap-4 p-5">
        <div className="text-4xl">🧩</div>
        <div className="flex-1 text-sm text-slate-300">Serie zadań „znajdź dobry ruch” (mat w 1, 2, 3 i 4 ruchach) znajdziesz w zakładce <b>Zadania</b>. Codziennie czeka też turbo trudna zagadka z 5 próbami.</div>
        <Link href="/puzzles" className="btn-gold">Przejdź do zadań</Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {quests.map((q) => (
          <div key={q.id} className={`card p-5 ${q.done ? "!border-emerald-400/40 !bg-emerald-500/[0.07]" : ""}`}>
            <div className="flex items-start gap-3">
              <div className="text-3xl">{q.done ? "✅" : q.icon}</div>
              <div className="flex-1">
                <div className="flex items-center justify-between"><b>{q.name}</b><span className="chip !bg-amber-300/15 !text-amber-200">{q.reward}</span></div>
                <div className="text-sm text-slate-400">{q.desc}</div>
                <div className="mt-3"><ProgressBar value={q.cur} max={q.goal} color={q.done ? "from-emerald-300 to-emerald-500" : undefined} /></div>
                <div className="mt-1 flex items-center justify-between text-xs text-slate-400"><span>{q.cur}/{q.goal}</span>{!q.done && LINKS[q.id] && <Link href={LINKS[q.id].href} className="text-amber-200 hover:underline">{LINKS[q.id].label} →</Link>}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
