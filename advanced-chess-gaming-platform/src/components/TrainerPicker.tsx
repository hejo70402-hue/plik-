"use client";
import { useState } from "react";
import { TRAINERS, TRAINER_ORDER, trainerById } from "@/lib/bots";
import { Face } from "@/components/Face";
import { api } from "@/lib/client/api";
import { useAuth } from "@/components/AuthProvider";
import type { PublicUser } from "@/components/ui";

export function TrainerPicker({ initial, onDone, title }: { initial?: string | null; onDone?: () => void; title?: string }) {
  const { setUser } = useAuth();
  const [sel, setSel] = useState<string>(initial ?? "ojciec-mateusz");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const list = TRAINER_ORDER.map((id) => trainerById(id)!).filter(Boolean);
  const cur = trainerById(sel) ?? TRAINERS[0];

  async function confirm() {
    setSaving(true);
    setErr("");
    try {
      const r = await api<{ user: PublicUser }>("/api/me", { method: "PATCH", body: { trainerId: sel } });
      setUser(r.user);
      onDone?.();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Błąd");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 text-center">
        <h2 className="h-title text-3xl sm:text-4xl">{title ?? "Wybierz swojego trenera"}</h2>
        <p className="mt-2 text-sm text-slate-400">Każdy trener ma własny charakter, dialogi i styl nauki. Możesz go zmienić w każdej chwili.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {list.map((t) => {
          const active = t.id === sel;
          return (
            <button
              key={t.id}
              onClick={() => setSel(t.id)}
              className={`card card-hover relative flex flex-col items-center gap-2 p-4 text-center ${active ? "!border-amber-300 !bg-amber-300/10 shadow-[0_0_30px_rgba(245,196,81,0.25)]" : ""}`}
            >
              <Face spec={t.face} size={84} />
              <div className="font-bold leading-tight">{t.name}</div>
              <div className="text-[11px] text-slate-400">{t.title}</div>
              <div className="flex flex-wrap justify-center gap-1">
                {t.canPlay ? <span className="chip">Elo {t.elo}</span> : <span className="chip !bg-rose-500/20 !text-rose-200">nie gra</span>}
                {!t.canTeach && <span className="chip !bg-orange-500/20 !text-orange-200">nie uczy</span>}
              </div>
              {active && <div className="absolute right-2 top-2 text-lg">✅</div>}
            </button>
          );
        })}
      </div>
      <div className="card mx-auto mt-6 flex max-w-3xl flex-col items-center gap-4 p-5 sm:flex-row">
        <Face spec={cur.face} size={72} />
        <div className="flex-1 text-center sm:text-left">
          <div className="font-bold">{cur.name} <span className="text-xs font-normal text-slate-400">• {cur.specialty}</span></div>
          <p className="mt-1 text-sm italic text-amber-100/90">„{cur.dialogues.greet[0]}”</p>
          <p className="mt-1 text-xs text-slate-400">{cur.about}</p>
        </div>
        <button className="btn-gold min-w-44" disabled={saving} onClick={confirm}>
          {saving ? "Zapisuję..." : `Wybieram: ${cur.name}`}
        </button>
      </div>
      {err && <p className="mt-3 text-center text-sm text-rose-300">{err}</p>}
    </div>
  );
}
