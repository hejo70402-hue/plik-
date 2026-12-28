export type Category = "bullet" | "blitz" | "rapid";
export const CATEGORIES: { id: Category; name: string; icon: string }[] = [
  { id: "bullet", name: "Bullet", icon: "⚡" },
  { id: "blitz", name: "Błyskawiczne", icon: "🔥" },
  { id: "rapid", name: "Szybkie", icon: "⏱️" },
];

export type TimeControl = { id: string; label: string; minutes: number; inc: number; category: Category | "unrated" };
export const TIME_CONTROLS: TimeControl[] = [
  { id: "1+0", label: "1 min", minutes: 1, inc: 0, category: "bullet" },
  { id: "2+1", label: "2 | 1", minutes: 2, inc: 1, category: "bullet" },
  { id: "3+0", label: "3 min", minutes: 3, inc: 0, category: "blitz" },
  { id: "5+0", label: "5 min", minutes: 5, inc: 0, category: "blitz" },
  { id: "10+0", label: "10 min", minutes: 10, inc: 0, category: "rapid" },
  { id: "15+10", label: "15 | 10", minutes: 15, inc: 10, category: "rapid" },
];

export function categoryOf(tc: string): Category | "unrated" {
  return TIME_CONTROLS.find((t) => t.id === tc)?.category ?? "unrated";
}

export function expectedScore(a: number, b: number) {
  return 1 / (1 + Math.pow(10, (b - a) / 400));
}

export function newRating(rating: number, opp: number, score: number, k = 32) {
  const r = Math.round(rating + k * (score - expectedScore(rating, opp)));
  return Math.max(100, r);
}

export type League = { id: "diamond" | "gold" | "silver" | "bronze"; name: string; icon: string; min: number; color: string; gradient: string };
export const LEAGUES: League[] = [
  { id: "diamond", name: "Diamentowa", icon: "💎", min: 2000, color: "#67e8f9", gradient: "from-cyan-300 via-sky-400 to-indigo-500" },
  { id: "gold", name: "Złota", icon: "🥇", min: 1200, color: "#fbbf24", gradient: "from-yellow-200 via-amber-400 to-orange-500" },
  { id: "silver", name: "Srebrna", icon: "🥈", min: 600, color: "#cbd5e1", gradient: "from-slate-100 via-slate-300 to-slate-500" },
  { id: "bronze", name: "Brązowa", icon: "🥉", min: 0, color: "#d97706", gradient: "from-orange-300 via-amber-600 to-amber-800" },
];

export function leagueOf(rating: number): League {
  return LEAGUES.find((l) => rating >= l.min) ?? LEAGUES[LEAGUES.length - 1];
}

export type Title = "IM" | "GM" | "CH";
export function baseTitle(peak: number): "IM" | "GM" | null {
  if (peak >= 2700) return "GM";
  if (peak >= 2400) return "IM";
  return null;
}
export const TITLE_NAMES: Record<Title, string> = {
  IM: "Międzynarodowy Mistrz (IM)",
  GM: "Arcymistrz (GM)",
  CH: "Champion (CH) – jedyny na świecie",
};
export const CHAMPION_MIN = 2700;

export const AVATARS = [
  "♔", "♕", "♖", "♗", "♘", "♙", "♚", "♛", "♜", "♝", "♞", "♟",
  "👑", "🏆", "🦁", "🐺", "🦅", "🐉", "🦊", "🐼", "🐸", "🤖", "👾", "👽",
  "🔥", "⚡", "💎", "🌟", "🎯", "🧠", "🎲", "🗡️", "🛡️", "🏰", "🎩", "🕵️",
  "📁", "💾", "🖥️", "⌨️",
];
export const CLUB_EMBLEMS = [
  "♔", "♕", "♖", "♗", "♘", "♙", "♚", "♛", "♜", "♝", "♞", "♟", "🏰", "🛡️", "🗡️", "👑", "🏆", "🔥", "⚡", "💎",
  "🧠", "🦁", "🐉", "🦅", "📁", "💾", "🖥️", "⌨️", "🖱️", "🗂️", "💻", "🎯",
];
