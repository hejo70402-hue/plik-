"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import { AuthScreen } from "@/components/AuthScreen";
import { TrainerPicker } from "@/components/TrainerPicker";
import { Avatar, TitleBadge, LeagueBadge } from "@/components/ui";
import { trainerById } from "@/lib/bots";
import { Face } from "@/components/Face";

const NAV: { href: string; label: string; icon: string; group?: string }[] = [
  { href: "/", label: "Start", icon: "🏠", group: "Graj" },
  { href: "/play", label: "Zagraj z botem", icon: "♟️" },
  { href: "/setup", label: "Własne ustawienie", icon: "🧪" },
  { href: "/variants", label: "Warianty gier", icon: "🎪" },
  { href: "/trainers", label: "Trenerzy", icon: "🎓", group: "Nauka" },
  { href: "/openings", label: "Otwarcia", icon: "📖" },
  { href: "/puzzles", label: "Zadania i zagadka", icon: "🧩" },
  { href: "/quests", label: "Questy", icon: "🗺️" },
  { href: "/review", label: "Przegląd partii", icon: "🔍" },
  { href: "/learn", label: "Zasady i terminy", icon: "📚" },
  { href: "/rankings", label: "Rankingi i ligi", icon: "🏆", group: "Społeczność" },
  { href: "/friends", label: "Znajomi", icon: "🫂" },
  { href: "/clubs", label: "Kluby", icon: "🏰" },
  { href: "/stats", label: "Statystyki i osiągnięcia", icon: "📊" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <div className="text-6xl anim-float">♛</div>
        <div className="h-title text-2xl">Szachowa Arena</div>
        <div className="h-1 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="shimmer h-full w-full" />
        </div>
      </div>
    );
  }
  if (!user) return <AuthScreen />;
  if (!user.trainerId) {
    return (
      <div className="min-h-screen px-4 py-10">
        <div className="mx-auto mb-4 flex max-w-6xl items-center justify-between text-sm text-slate-400">
          <span>Zalogowano jako <b className="text-amber-200">{user.username}</b></span>
          <button onClick={logout} className="btn-ghost !py-1.5 text-xs">Wyloguj się</button>
        </div>
        <TrainerPicker />
      </div>
    );
  }

  const trainer = trainerById(user.trainerId);
  let lastGroup = "";

  const nav = (
    <nav className="flex flex-col gap-0.5">
      {NAV.map((n) => {
        const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
        const head = n.group && n.group !== lastGroup ? n.group : null;
        if (n.group) lastGroup = n.group;
        return (
          <div key={n.href}>
            {head && <div className="px-3 pb-1 pt-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">{head}</div>}
            <Link
              href={n.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${active ? "bg-gradient-to-r from-amber-300/25 to-transparent text-amber-100 shadow-[inset_2px_0_0_#f5c451]" : "text-slate-300 hover:bg-white/5 hover:text-white"}`}
            >
              <span className="w-5 text-center">{n.icon}</span>
              {n.label}
            </Link>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-r border-white/10 bg-black/20 p-4 backdrop-blur-xl lg:flex">
        <Link href="/" className="mb-3 flex items-center gap-2 px-2">
          <span className="text-3xl">♛</span>
          <span className="h-title text-xl leading-none">Szachowa<br />Arena</span>
        </Link>
        <Link href={`/profile/${encodeURIComponent(user.username)}`} className="card card-hover my-3 flex items-center gap-3 p-3">
          <Avatar emoji={user.avatar} size={44} ring="#f5c451" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5"><TitleBadge title={user.title} /><span className="truncate text-sm font-bold">{user.username}</span></div>
            <div className="mt-0.5 flex items-center gap-2"><LeagueBadge id={user.league} size="sm" /></div>
          </div>
        </Link>
        {nav}
        <div className="mt-auto pt-4">
          {trainer && (
            <Link href={`/trainers/${trainer.id}`} className="card card-hover mb-3 flex items-center gap-3 p-2.5">
              <Face spec={trainer.face} size={40} />
              <div className="min-w-0 text-xs">
                <div className="text-slate-400">Twój trener</div>
                <div className="truncate font-semibold">{trainer.name}</div>
              </div>
            </Link>
          )}
          <button onClick={logout} className="btn-ghost w-full !py-2 text-xs">Wyloguj się</button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0b0f20]/80 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">♛</span>
            <span className="h-title text-lg">Szachowa Arena</span>
          </Link>
          <button onClick={() => setOpen(!open)} className="btn-ghost !px-3 !py-2" aria-label="Menu">{open ? "✕" : "☰"}</button>
        </header>
        {open && (
          <div className="fixed inset-x-0 top-[57px] z-20 max-h-[calc(100vh-57px)] overflow-auto border-b border-white/10 bg-[#0b0f20]/95 p-4 backdrop-blur-xl lg:hidden">
            <Link href={`/profile/${encodeURIComponent(user.username)}`} onClick={() => setOpen(false)} className="mb-2 flex items-center gap-3">
              <Avatar emoji={user.avatar} size={40} />
              <span className="font-bold">{user.username}</span>
              <TitleBadge title={user.title} />
            </Link>
            {nav}
            <button onClick={logout} className="btn-ghost mt-4 w-full text-xs">Wyloguj się</button>
          </div>
        )}
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
