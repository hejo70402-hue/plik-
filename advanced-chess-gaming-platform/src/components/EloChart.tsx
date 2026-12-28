"use client";

export function EloChart({ points, color = "#f5c451" }: { points: { rating: number; at: string }[]; color?: string }) {
  if (points.length === 0) return <div className="py-10 text-center text-sm text-slate-500">Brak danych.</div>;
  const W = 600, H = 200, PX = 38, PY = 18;
  const vals = points.map((p) => p.rating);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (max - min < 40) {
    min -= 20;
    max += 20;
  }
  const pad = (max - min) * 0.1;
  min -= pad;
  max += pad;
  const x = (i: number) => PX + (points.length === 1 ? (W - PX - 10) / 2 : (i / (points.length - 1)) * (W - PX - 10));
  const y = (v: number) => PY + (1 - (v - min) / (max - min)) * (H - PY * 2);
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.rating)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${H - PY} L${x(0)},${H - PY}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(min + (max - min) * t));
  const gid = `g${color.replace("#", "")}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.45" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PX} x2={W - 6} y1={y(t)} y2={y(t)} stroke="#fff" strokeOpacity="0.08" />
          <text x={PX - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">{t}</text>
        </g>
      ))}
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} stroke={color} strokeWidth="2.5" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.rating)} r={i === points.length - 1 ? 5 : 3} fill={i === points.length - 1 ? "#fff" : color}>
          <title>{`${p.rating} Elo • ${new Date(p.at).toLocaleDateString("pl-PL")}`}</title>
        </circle>
      ))}
    </svg>
  );
}
