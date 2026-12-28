"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client/api";
import { Emblem, Spinner, UserLink, type PublicUser } from "@/components/ui";
import { useAuth } from "@/components/AuthProvider";

type D = {
  club: { id: number; name: string; emblem: string; description: string; isPrivate: boolean; members: number; isMember: boolean; invited: boolean; isOwner: boolean; hidden?: boolean };
  members: (PublicUser & { role: string })[];
  pending?: string[];
};

export default function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [d, setD] = useState<D | null>(null);
  const [err, setErr] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [invite, setInvite] = useState("");
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api<D>(`/api/clubs/${id}`).then(setD).catch(() => setNotFound(true)), [id]);
  useEffect(() => {
    load();
  }, [load]);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setErr("");
    setMsg("");
    try {
      await api(`/api/clubs/${id}`, { body: { action, ...extra } });
      if (action === "leave" || action === "delete") router.push("/clubs");
      else {
        if (action === "invite") {
          setMsg("Zaproszenie wysłane!");
          setInvite("");
        }
        load();
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Błąd");
    }
  }

  if (notFound) return <div className="card p-8 text-center">Nie znaleziono klubu. <Link href="/clubs" className="text-amber-200 underline">Wróć</Link></div>;
  if (!d) return <Spinner />;
  const c = d.club;
  const canInvite = c.isMember && (!c.isPrivate || c.isOwner);
  return (
    <div>
      <Link href="/clubs" className="text-sm text-slate-400 hover:text-white">← Kluby</Link>
      <div className="card mt-3 flex flex-wrap items-center gap-5 p-6">
        <Emblem e={c.emblem} size={96} />
        <div className="min-w-0 flex-1">
          <h1 className="h-title text-3xl">{c.name}</h1>
          <p className="text-sm text-slate-400">{c.hidden ? "Ten klub jest prywatny." : c.description || "Brak opisu."}</p>
          <div className="mt-2 flex gap-2"><span className="chip">{c.isPrivate ? "🔒 prywatny" : "🌍 publiczny"}</span><span className="chip">👥 {c.members} członków</span></div>
        </div>
        <div className="flex flex-col gap-2">
          {!c.isMember && !c.isPrivate && <button className="btn-gold" onClick={() => act("join")}>Dołącz do klubu</button>}
          {!c.isMember && c.isPrivate && c.invited && (<><button className="btn-gold" onClick={() => act("join")}>Przyjmij zaproszenie</button><button className="btn-ghost" onClick={() => act("decline")}>Odrzuć</button></>)}
          {!c.isMember && c.isPrivate && !c.invited && <div className="max-w-52 rounded-xl border border-white/10 bg-white/5 p-3 text-center text-xs text-slate-400">Dołączyć można tylko na zaproszenie właściciela.</div>}
          {c.isMember && <button className="btn-ghost" onClick={() => act("leave")}>Opuść klub</button>}
          {c.isOwner && <button className="btn-danger" onClick={() => confirm("Na pewno usunąć klub?") && act("delete")}>Usuń klub</button>}
        </div>
      </div>
      {err && <div className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">{err}</div>}

      {canInvite && (
        <div className="card mt-5 p-4">
          <h2 className="mb-2 font-bold">✉️ Zaproś gracza</h2>
          <div className="flex gap-2"><input className="input" placeholder="Nazwa gracza" value={invite} onChange={(e) => setInvite(e.target.value)} /><button className="btn-gold" disabled={!invite.trim()} onClick={() => act("invite", { username: invite })}>Zaproś</button></div>
          {msg && <div className="mt-2 text-sm text-emerald-300">{msg}</div>}
          {d.pending && d.pending.length > 0 && <div className="mt-2 text-xs text-slate-400">Oczekujące zaproszenia: {d.pending.join(", ")}</div>}
        </div>
      )}
      {c.isMember && c.isPrivate && !c.isOwner && <div className="mt-3 text-xs text-slate-500">W klubie prywatnym zapraszać może tylko właściciel.</div>}

      {!c.hidden && (
        <div className="card mt-5 p-4">
          <h2 className="mb-3 font-bold">Członkowie ({d.members.length})</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {d.members.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] p-2">
                <UserLink user={m} showElo />
                <div className="flex items-center gap-2">
                  {m.role === "owner" && <span className="chip !bg-amber-300/20 !text-amber-200">👑 właściciel</span>}
                  {c.isOwner && m.id !== user?.id && <button className="btn-ghost !px-2 !py-1 !text-xs" onClick={() => act("kick", { userId: m.id })}>Usuń</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
