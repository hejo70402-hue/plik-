"use client";
import Link from "next/link";
import { PageHeader } from "@/components/ui";

const V = [
  { href: "/variants/dummies", icon: "🤪", t: "Szachy dla debili", d: "Podpowiedzi, cofanie ruchów i czerwone pola ostrzegające przed zagrożeniem. Idealne na pierwszą naukę.", g: "from-fuchsia-500/30 to-pink-500/10" },
  { href: "/variants/fourplayer", icon: "🎪", t: "Szachy dla 4 osób", d: "Cztery armie na krzyżowej planszy. Ty grasz czerwonymi, trzy boty walczą o wasze króle.", g: "from-sky-500/30 to-emerald-500/10" },
  { href: "/variants/checkers", icon: "⚫", t: "Warcaby", d: "Klasyczne warcaby z przymusem bicia i damkami. Pięć poziomów botów.", g: "from-amber-500/30 to-red-500/10" },
];

export default function Variants() {
  return (
    <div>
      <PageHeader title="Warianty gier" icon="🎪" subtitle="Szachy w innej odsłonie oraz warcaby – dla odmiany i zabawy." />
      <div className="grid gap-5 md:grid-cols-3">
        {V.map((v) => (
          <Link key={v.href} href={v.href} className={`card card-hover bg-gradient-to-br ${v.g} p-6`}>
            <div className="text-6xl">{v.icon}</div>
            <div className="mt-4 text-xl font-black">{v.t}</div>
            <p className="mt-2 text-sm text-slate-300">{v.d}</p>
            <div className="btn-gold mt-5 w-full">Zagraj</div>
          </Link>
        ))}
      </div>
      <div className="card mt-6 p-5 text-sm text-slate-300">🧪 Chcesz własne ustawienie figur (np. same hetmany)? Przejdź do <Link className="text-amber-200 underline" href="/setup">edytora pozycji</Link>.</div>
    </div>
  );
}
