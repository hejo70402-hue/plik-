"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { GameClient } from "@/components/GameClient";
import { botById } from "@/lib/bots";
import { Spinner } from "@/components/ui";

function Inner() {
  const sp = useSearchParams();
  const botId = sp.get("bot") ?? "";
  const tc = sp.get("tc") ?? "10+0";
  const c = sp.get("color") ?? "w";
  const fen = sp.get("fen");
  const mode = sp.get("mode") === "dummies" ? "dummies" : "normal";
  const [color] = useState<"w" | "b">(() => (c === "r" ? (Math.random() < 0.5 ? "w" : "b") : c === "b" ? "b" : "w"));
  const bot = botById(botId);
  if (!bot || bot.elo <= 0) {
    return (
      <div className="card p-8 text-center">
        <div className="text-4xl">🤷</div>
        <p className="mt-2">Ten przeciwnik nie istnieje albo nie gra w szachy (np. Dawid Czerw tylko uczy).</p>
        <Link href="/play" className="btn-gold mt-4">Wybierz bota</Link>
      </div>
    );
  }
  return <GameClient key={`${botId}-${tc}-${color}-${fen}`} botId={botId} tc={tc} color={color} startFen={fen} mode={mode} />;
}

export default function GamePage() {
  return (
    <Suspense fallback={<Spinner label="Przygotowuję szachownicę…" />}>
      <Inner />
    </Suspense>
  );
}
