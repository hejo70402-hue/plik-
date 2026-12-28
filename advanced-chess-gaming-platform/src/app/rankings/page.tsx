"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { Avatar, Empty, LeagueBadge, PageHeader, Spinner, TitleBadge, type PublicUser } from "@/components/ui";
import { LEAGUES, CATEGORIES, type Category } from "@/lib/ratings";
import Link from "next/link";

type R = {
  total: number;
  top10: PublicUser[];
  categories: Record<Category, PublicUser[]>;
  leagues: { id: string; players: PublicUser[]; count: number }[];
  champion: PublicUser | null;
};

function Row({ p, rank, value }: { p: PublicUser; rank: number; value: number }) {
  return (
    <Link href={`/profile/${encodeURIComponent(p.username)}`} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3 py-2 transition hover:bg-white/[0.09]">
      <div className={`w-8 text-center text-lg font-black ${rank === 1 ? "text-amber-300" : rank === 2 ? "text-slate-200" : rank === 3 ? "text-orange-400" : "text-slate-500"}`}>{rank <= 3 ? ["🥇", "🥈", "🥉"][rank - 1] : rank}</div>
      <Avatar emoji={p.avatar} size={38} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5"><TitleBadge title={p.title} /><span className="truncate font-semibold">{p.username}</span></div>
        <LeagueBadge id={p.league} size="sm" />
      </div>
      <div className="text-xl font-black text-amber-200">{value}</div>
    </Link>
  );
}

export default function Rankings() {
  const [data, setData] = useState<R | null>(null);
  const [tab, setTab] = useState<"top" | "leagues">("top");
  const [league, setLeague] = useState("diamond");
  const [cat, setCat] = useState<"best" | Category>("best");
  useEffect(() => {
    api<R>("/api/rankings").then(setData).catch(() => {});
  }, []);
  if (!data) return <Spinner />;
  const lg = data.leagues.find((l) => l.id === league)!;
  const topList = cat === "best" ? data.top10 : data.categories[cat];
  return (
    <div>
      <PageHeader title="Rankingi i ligi" icon="🏆" subtitle={`Zarejestrowani gracze: ${data.total}. Tabele zawierają wyłącznie prawdziwych graczy.`} />
      {data.champion && (
        <Link href={`/profile/${encodeURIComponent(data.champion.username)}`} className="card card-hover mb-5 flex items-center gap-4 !border-amber-300/50 bg-gradient-to-r from-amber-300/15 to-transparent p-4">
          <div className="text-5xl">👑</div>
          <Avatar emoji={data.champion.avatar} size={56} ring="#f5c451" />
          <div><div className="text-xs font-bold uppercase tracking-widest text-amber-200">Champion (CH) – jedyny na świecie</div><div className="text-2xl font-black">{data.champion.username}</div><div className="text-sm text-slate-400">Najlepsze Elo: {data.champion.peak}</div></div>
        </Link>
      )}
      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("top")} className={`btn ${tab === "top" ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>🏅 Top 10</button>
        <button onClick={() => setTab("leagues")} className={`btn ${tab === "leagues" ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>💎 Ligi</button>
      </div>

      {tab === "top" && (
        <div className="card p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            <button onClick={() => setCat("best")} className={`chip cursor-pointer ${cat === "best" ? "!bg-amber-300 !text-slate-900" : ""}`}>Najlepsze Elo</button>
            {CATEGORIES.map((c) => <button key={c.id} onClick={() => setCat(c.id)} className={`chip cursor-pointer ${cat === c.id ? "!bg-amber-300 !text-slate-900" : ""}`}>{c.icon} {c.name}</button>)}
          </div>
          {topList.length === 0 ? <Empty icon="🏆" title="Lista jest pusta" text="Nie ma jeszcze żadnych graczy." /> : (
            <div className="space-y-2">{topList.map((p, i) => <Row key={p.id} p={p} rank={i + 1} value={cat === "best" ? p.best : p[cat]} />)}</div>
          )}
        </div>
      )}

      {tab === "leagues" && (
        <div>
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {LEAGUES.map((l) => {
              const c = data.leagues.find((x) => x.id === l.id)!;
              return (
                <button key={l.id} onClick={() => setLeague(l.id)} className={`card card-hover p-4 text-left ${league === l.id ? "!border-amber-300/60" : ""}`}>
                  <div className={`inline-block rounded-full bg-gradient-to-r ${l.gradient} px-3 py-1 text-sm font-black text-slate-900`}>{l.icon} {l.name}</div>
                  <div className="mt-2 text-xs text-slate-400">{l.min === 0 ? "poniżej 600 Elo" : l.id === "diamond" ? "2000+ Elo" : `od ${l.min} Elo`}</div>
                  <div className="text-sm font-bold">{c.count} graczy</div>
                </button>
              );
            })}
          </div>
          <div className="card p-4">
            {lg.players.length === 0 ? <Empty icon="💎" title="Pusta liga" text="Nikt jeszcze nie osiągnął tej ligi." /> : (
              <div className="space-y-2">{lg.players.map((p, i) => <Row key={p.id} p={p} rank={i + 1} value={p.best} />)}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
