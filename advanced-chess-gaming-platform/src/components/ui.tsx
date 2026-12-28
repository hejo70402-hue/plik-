"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { leagueOf, LEAGUES } from "@/lib/ratings";

export type PublicUser = {
  id: number;
  username: string;
  avatar: string;
  bio: string;
  trainerId: string | null;
  bullet: number;
  blitz: number;
  rapid: number;
  peak: number;
  best: number;
  league: string;
  title: "IM" | "GM" | "CH" | null;
  createdAt: string;
};

export function Avatar({ emoji, size = 44, ring }: { emoji: string; size?: number; ring?: string }) {
  const isPiece = /^[\u2654-\u265F]$/.test(emoji);
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 shadow-inner"
      style={{ width: size, height: size, fontSize: size * 0.55, boxShadow: ring ? `0 0 0 2px ${ring}` : "inset 0 0 0 1px rgba(255,255,255,0.12)" }}
    >
      <span className={isPiece ? "piece-sm text-amber-200" : ""} style={{ lineHeight: 1 }}>
        {isPiece ? emoji + "\uFE0E" : emoji}
      </span>
    </div>
  );
}

export function Emblem({ e, size = 56 }: { e: string; size?: number }) {
  const isPiece = /^[\u2654-\u265F]$/.test(e);
  return (
    <div className="flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/40 to-amber-400/30 ring-1 ring-white/15" style={{ width: size, height: size, fontSize: size * 0.58 }}>
      <span className={isPiece ? "piece-sm text-amber-100" : ""}>{isPiece ? e + "\uFE0E" : e}</span>
    </div>
  );
}

const TITLE_STYLE: Record<string, string> = {
  CH: "bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-900 shadow-[0_0_14px_rgba(251,191,36,0.7)]",
  GM: "bg-gradient-to-r from-rose-500 to-red-600 text-white",
  IM: "bg-gradient-to-r from-sky-500 to-indigo-600 text-white",
};
export function TitleBadge({ title }: { title: "IM" | "GM" | "CH" | null | undefined }) {
  if (!title) return null;
  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-[1px] text-[10px] font-black tracking-wider ${TITLE_STYLE[title]}`} title={title === "CH" ? "Champion – tylko jedna osoba" : title}>
      {title === "CH" ? "👑 CH" : title}
    </span>
  );
}

export function LeagueBadge({ id, size = "md" }: { id: string; size?: "sm" | "md" }) {
  const l = LEAGUES.find((x) => x.id === id) ?? leagueOf(0);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${l.gradient} font-bold text-slate-900 ${size === "sm" ? "px-2 py-[1px] text-[10px]" : "px-3 py-1 text-xs"}`}>
      {l.icon} {l.name}
    </span>
  );
}

export function UserLink({ user, showElo, size = 36 }: { user: PublicUser; showElo?: boolean; size?: number }) {
  return (
    <Link href={`/profile/${encodeURIComponent(user.username)}`} className="group flex items-center gap-3">
      <Avatar emoji={user.avatar} size={size} />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <TitleBadge title={user.title} />
          <span className="truncate font-semibold group-hover:text-amber-200">{user.username}</span>
        </div>
        {showElo && <div className="text-xs text-slate-400">Elo: {user.best}</div>}
      </div>
    </Link>
  );
}

export function PageHeader({ title, subtitle, icon, right }: { title: string; subtitle?: string; icon?: string; right?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="h-title text-3xl sm:text-4xl">
          {icon && <span className="mr-2 not-italic">{icon}</span>}
          {title}
        </h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-slate-400">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

export function Empty({ icon = "♟️", title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center">
      <div className="mb-2 text-4xl opacity-80">{icon}</div>
      <div className="font-semibold text-slate-200">{title}</div>
      {text && <div className="mt-1 max-w-sm text-sm text-slate-400">{text}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-slate-400">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-300 border-t-transparent" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}

export function ProgressBar({ value, max, color = "from-amber-300 to-amber-500" }: { value: number; max: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full bg-gradient-to-r ${color} transition-all`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Modal({ children, onClose }: { children: ReactNode; onClose?: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="anim-pop max-h-[92vh] w-full max-w-lg overflow-auto rounded-3xl border border-white/15 bg-[#0e1430] p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function timeAgo(d: string | Date) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "przed chwilą";
  if (s < 3600) return `${Math.floor(s / 60)} min temu`;
  if (s < 86400) return `${Math.floor(s / 3600)} godz. temu`;
  return `${Math.floor(s / 86400)} dn. temu`;
}
