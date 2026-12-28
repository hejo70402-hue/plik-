"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { Empty, PageHeader, Spinner, UserLink, type PublicUser } from "@/components/ui";

type F = { friends: PublicUser[]; incoming: { id: number; user: PublicUser }[]; outgoing: { id: number; user: PublicUser }[] };

export default function FriendsPage() {
  const [data, setData] = useState<F | null>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<PublicUser[]>([]);
  const [msg, setMsg] = useState("");
  const load = useCallback(() => api<F>("/api/friends").then(setData).catch(() => {}), []);
  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => api<{ users: PublicUser[] }>(`/api/users/search?q=${encodeURIComponent(q)}`).then((r) => setResults(r.users)).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);

  async function add(username: string) {
    setMsg("");
    try {
      await api("/api/friends", { body: { username } });
      setMsg(`Wysłano zaproszenie do ${username}.`);
      load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Błąd");
    }
  }
  async function respond(id: number, accept: boolean) {
    await api("/api/friends", { method: "PATCH", body: { id, accept } });
    load();
  }
  async function remove(uid: number) {
    await api(`/api/friends?userId=${uid}`, { method: "DELETE" });
    load();
  }

  if (!data) return <Spinner />;
  const knownIds = new Set([...data.friends.map((f) => f.id), ...data.outgoing.map((o) => o.user.id), ...data.incoming.map((o) => o.user.id)]);
  return (
    <div>
      <PageHeader title="Znajomi" icon="🫂" subtitle="Szukaj graczy po nazwie, dodawaj znajomych i podglądaj ich profile." />
      <div className="card mb-6 p-4">
        <input className="input" placeholder="🔎 Szukaj gracza po nazwie…" value={q} onChange={(e) => setQ(e.target.value)} />
        {msg && <div className="mt-2 text-sm text-amber-200">{msg}</div>}
        {q.trim() && (
          <div className="mt-3 space-y-2">
            {results.length === 0 && <div className="text-sm text-slate-400">Nie znaleziono graczy.</div>}
            {results.map((u) => (
              <div key={u.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] p-2">
                <UserLink user={u} showElo />
                {knownIds.has(u.id) ? <span className="chip">już w kontaktach</span> : <button className="btn-gold !py-1.5" onClick={() => add(u.username)}>➕ Dodaj</button>}
              </div>
            ))}
          </div>
        )}
      </div>

      {data.incoming.length > 0 && (
        <div className="card mb-6 p-4">
          <h2 className="mb-3 font-bold">📨 Zaproszenia do ciebie</h2>
          <div className="space-y-2">
            {data.incoming.map((i) => (
              <div key={i.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] p-2">
                <UserLink user={i.user} showElo />
                <div className="flex gap-2"><button className="btn-gold !py-1.5" onClick={() => respond(i.id, true)}>Akceptuj</button><button className="btn-ghost !py-1.5" onClick={() => respond(i.id, false)}>Odrzuć</button></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card mb-6 p-4">
        <h2 className="mb-3 font-bold">👥 Twoi znajomi ({data.friends.length})</h2>
        {data.friends.length === 0 ? (
          <Empty icon="🫂" title="Nie masz jeszcze znajomych" text="Wyszukaj gracza powyżej i wyślij zaproszenie." />
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {data.friends.map((f) => (
              <div key={f.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] p-2">
                <UserLink user={f} showElo />
                <button className="btn-ghost !py-1 !text-xs" onClick={() => remove(f.id)}>Usuń</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {data.outgoing.length > 0 && (
        <div className="card p-4">
          <h2 className="mb-3 font-bold">⏳ Wysłane zaproszenia</h2>
          <div className="space-y-2">
            {data.outgoing.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] p-2">
                <UserLink user={o.user} />
                <button className="btn-ghost !py-1 !text-xs" onClick={() => remove(o.user.id)}>Anuluj</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
