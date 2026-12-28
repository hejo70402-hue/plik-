"use client";
import Link from "next/link";
import { useState } from "react";
import { TRAINER_ORDER, trainerById } from "@/lib/bots";
import { Face } from "@/components/Face";
import { PageHeader } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";
import { TrainerPicker } from "@/components/TrainerPicker";

export default function TrainersPage() {
  const { user } = useAuth();
  const [changing, setChanging] = useState(false);
  const list = TRAINER_ORDER.map((id) => trainerById(id)!);
  if (changing) {
    return (
      <div>
        <button className="btn-ghost mb-4" onClick={() => setChanging(false)}>← Wróć</button>
        <TrainerPicker initial={user?.trainerId} title="Zmień trenera" onDone={() => setChanging(false)} />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Trenerzy"
        icon="🎓"
        subtitle="Dziesięciu trenerów, dziesięć charakterów. Każdy ma własne dialogi, lekcje i styl. Jeden z nich komentuje twoje partie."
        right={<button className="btn-gold" onClick={() => setChanging(true)}>🔁 Zmień trenera</button>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <Link key={t.id} href={`/trainers/${t.id}`} className={`card card-hover flex flex-col gap-3 p-5 ${user?.trainerId === t.id ? "!border-amber-300/60" : ""}`}>
            <div className="flex items-center gap-4">
              <Face spec={t.face} size={88} />
              <div>
                <div className="text-lg font-bold">{t.name}</div>
                <div className="text-xs text-slate-400">{t.title}</div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {t.canPlay ? <span className="chip !bg-amber-300/15 !text-amber-200">Elo {t.elo}</span> : <span className="chip !bg-rose-500/20 !text-rose-200">nie można zagrać</span>}
                  {!t.canTeach && <span className="chip !bg-orange-500/20 !text-orange-200">nie umie uczyć</span>}
                  {user?.trainerId === t.id && <span className="chip !bg-emerald-500/20 !text-emerald-200">twój trener</span>}
                </div>
              </div>
            </div>
            <div className="text-sm text-slate-300">{t.about}</div>
            <div className="text-xs text-slate-500">Specjalność: <b className="text-slate-300">{t.specialty}</b></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
