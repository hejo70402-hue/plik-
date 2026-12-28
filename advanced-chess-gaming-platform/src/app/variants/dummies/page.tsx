"use client";
import Link from "next/link";
import { PLAYABLE_BOTS } from "@/lib/bots";
import { Face } from "@/components/Face";
import { PageHeader } from "@/components/ui";

export default function Dummies() {
  const bots = PLAYABLE_BOTS.filter((b) => b.elo <= 1300);
  return (
    <div>
      <Link href="/variants" className="text-sm text-slate-400 hover:text-white">← Warianty</Link>
      <div className="mt-3" />
      <PageHeader title="Szachy dla debili 🤪" subtitle="Bez zegara, bez stresu. Masz podpowiedzi, cofanie ruchów i ostrzeżenia przed niebronionymi figurami. Partie nie zmieniają rankingu." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {bots.map((b) => (
          <Link key={b.id} href={`/game?bot=${b.id}&mode=dummies&color=w&tc=10+0`} className="card card-hover flex items-center gap-4 p-4">
            <Face spec={b.face} size={64} />
            <div><div className="font-bold">{b.name}</div><div className="text-xs text-slate-400">Elo {b.elo}</div><div className="text-xs italic text-slate-500">„{b.tagline}”</div></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
