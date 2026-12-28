"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client/api";
import { CLUB_EMBLEMS } from "@/lib/ratings";
import { Emblem, Empty, Modal, PageHeader, Spinner } from "@/components/ui";

type Club = { id: number; name: string; emblem: string; description: string; isPrivate: boolean; members: number; isMember: boolean };
type D = { publicClubs: Club[]; myClubs: Club[]; invites: { id: number; club: Club; invitedBy: string }[] };

function ClubCard({ c }: { c: Club }) {
  return (
    <Link href={`/clubs/${c.id}`} className="card card-hover flex items-center gap-4 p-4">
      <Emblem e={c.emblem} />
      <div className="min-w-0 flex-1">
        <div className="truncate font-bold">{c.name}</div>
        <div className="truncate text-xs text-slate-400">{c.description || "Brak opisu"}</div>
        <div className="mt-1 flex gap-1.5"><span className="chip">{c.isPrivate ? "🔒 prywatny" : "🌍 publiczny"}</span><span className="chip">👥 {c.members}</span></div>
      </div>
    </Link>
  );
}

export default function ClubsPage() {
  const router = useRouter();
  const [d, setD] = useState<D | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [emblem, setEmblem] = useState("♛");
  const [desc, setDesc] = useState("");
  const [priv, setPriv] = useState(false);
  const [err, setErr] = useState("");
  const load = useCallback(() => api<D>("/api/clubs").then(setD).catch(() => {}), []);
  useEffect(() => {
    load();
  }, [load]);

  async function create() {
    setErr("");
    try {
      const r = await api<{ id: number }>("/api/clubs", { body: { name, emblem, description: desc, isPrivate: priv } });
      router.push(`/clubs/${r.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Błąd");
    }
  }
  async function inviteAct(clubId: number, action: "join" | "decline") {
    await api(`/api/clubs/${clubId}`, { body: { action } });
    load();
  }

  if (!d) return <Spinner />;
  const others = d.publicClubs.filter((c) => !c.isMember);
  return (
    <div>
      <PageHeader title="Kluby szachowe" icon="🏰" subtitle="Załóż własny klub – publiczny albo prywatny – wybierz emblemat i zapraszaj znajomych." right={<button className="btn-gold" onClick={() => setCreating(true)}>➕ Załóż klub</button>} />

      {d.invites.length > 0 && (
        <div className="card mb-6 p-4">
          <h2 className="mb-3 font-bold">📨 Zaproszenia do klubów</h2>
          <div className="space-y-2">
            {d.invites.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.04] p-2">
                <Emblem e={i.club.emblem} size={44} />
                <div className="flex-1"><b>{i.club.name}</b><div className="text-xs text-slate-400">zaprasza: {i.invitedBy}</div></div>
                <button className="btn-gold !py-1.5" onClick={() => inviteAct(i.club.id, "join")}>Dołącz</button>
                <button className="btn-ghost !py-1.5" onClick={() => inviteAct(i.club.id, "decline")}>Odrzuć</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="mb-3 text-lg font-bold">Moje kluby</h2>
      {d.myClubs.length === 0 ? (
        <Empty icon="🏰" title="Nie należysz do żadnego klubu" text="Załóż własny klub albo dołącz do publicznego." action={<button className="btn-gold" onClick={() => setCreating(true)}>Załóż pierwszy klub</button>} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">{d.myClubs.map((c) => <ClubCard key={c.id} c={c} />)}</div>
      )}

      <h2 className="mb-3 mt-8 text-lg font-bold">Publiczne kluby</h2>
      {others.length === 0 ? (
        <Empty icon="🌍" title="Brak publicznych klubów do dołączenia" text="Gdy gracze założą publiczne kluby, pojawią się tutaj." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">{others.map((c) => <ClubCard key={c.id} c={c} />)}</div>
      )}

      {creating && (
        <Modal onClose={() => setCreating(false)}>
          <h2 className="h-title mb-4 text-2xl">Nowy klub</h2>
          <div className="mb-3 flex items-center gap-3"><Emblem e={emblem} size={60} /><div className="text-sm text-slate-400">Wybierz emblemat klubu: figury, emotki lub ikony komputerowe.</div></div>
          <div className="mb-4 grid max-h-32 grid-cols-8 gap-1.5 overflow-auto rounded-xl bg-black/25 p-2">
            {CLUB_EMBLEMS.map((e) => <button key={e} onClick={() => setEmblem(e)} className={`rounded-lg p-1 hover:bg-white/10 ${emblem === e ? "bg-amber-300/25 ring-1 ring-amber-300" : ""}`}><Emblem e={e} size={30} /></button>)}
          </div>
          <label className="mb-1 block text-xs font-semibold text-slate-400">Nazwa klubu</label>
          <input className="input mb-3" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="np. Szachowi Smoczkowie" />
          <label className="mb-1 block text-xs font-semibold text-slate-400">Opis (opcjonalnie)</label>
          <textarea className="input mb-3" rows={2} maxLength={200} value={desc} onChange={(e) => setDesc(e.target.value)} />
          <div className="mb-4 grid grid-cols-2 gap-2">
            <button onClick={() => setPriv(false)} className={`rounded-xl border p-3 text-left text-sm ${!priv ? "border-amber-300 bg-amber-300/10" : "border-white/10 bg-white/5"}`}><b>🌍 Publiczny</b><div className="text-xs text-slate-400">Każdy może dołączyć</div></button>
            <button onClick={() => setPriv(true)} className={`rounded-xl border p-3 text-left text-sm ${priv ? "border-amber-300 bg-amber-300/10" : "border-white/10 bg-white/5"}`}><b>🔒 Prywatny</b><div className="text-xs text-slate-400">Tylko zaproszeni</div></button>
          </div>
          {err && <div className="mb-3 text-sm text-rose-300">{err}</div>}
          <div className="flex gap-2"><button className="btn-gold flex-1" onClick={create} disabled={name.trim().length < 3}>Utwórz klub</button><button className="btn-ghost" onClick={() => setCreating(false)}>Anuluj</button></div>
        </Modal>
      )}
    </div>
  );
}
