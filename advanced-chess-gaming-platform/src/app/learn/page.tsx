"use client";
import { useState } from "react";
import { PageHeader } from "@/components/ui";
import { LEAGUES } from "@/lib/ratings";

const RULES: { t: string; icon: string; body: string[] }[] = [
  { t: "Cel gry", icon: "🎯", body: ["Celem jest zamatowanie króla przeciwnika – czyli zaatakowanie go tak, aby nie mógł uniknąć bicia.", "Partia może zakończyć się też remisem (pat, brak materiału, trzykrotne powtórzenie, 50 ruchów bez bicia i ruchu pionkiem)."] },
  { t: "Szachownica i ustawienie", icon: "♟️", body: ["Szachownica ma 8×8 pól. Białe pole musi być w prawym dolnym rogu każdego gracza.", "Hetman stoi na polu własnego koloru (biały hetman na białym, czarny na czarnym)."] },
  { t: "Jak ruszają się figury", icon: "♞", body: ["Król – o jedno pole w każdą stronę.", "Hetman – dowolnie daleko po linii, kolumnie i przekątnej.", "Wieża – po liniach i kolumnach.", "Goniec – po przekątnych.", "Skoczek – ruch w kształcie litery L; jako jedyny przeskakuje inne figury.", "Pionek – jedno pole do przodu (z pozycji startowej może dwa), bije po skosie o jedno pole."] },
  { t: "Ruchy specjalne", icon: "✨", body: ["Roszada: król przesuwa się o dwa pola w stronę wieży, a wieża przeskakuje za niego. Nie wolno, jeśli król albo wieża się ruszały, król jest pod szachem lub przechodzi przez atakowane pole.", "Bicie w przelocie (en passant): pionek może zbić pionek przeciwnika, który właśnie ruszył o dwa pola i stanął obok.", "Promocja: pionek, który dojdzie do ostatniego rzędu, zamienia się w hetmana, wieżę, gońca lub skoczka."] },
  { t: "Szach, mat i pat", icon: "👑", body: ["Szach – król jest atakowany. Musisz go obronić (ucieczka, zasłonięcie, zbicie atakującego).", "Mat – szach, z którego nie da się obronić. Partia skończona.", "Pat – gracz nie ma legalnego ruchu, ale nie jest szachowany. To remis."] },
  { t: "Wartość figur", icon: "⚖️", body: ["Pionek = 1, skoczek = 3, goniec = 3, wieża = 5, hetman = 9. Król jest bezcenny.", "Wymieniaj figury, gdy masz przewagę materialną."] },
  { t: "Tempo gry", icon: "⏱️", body: ["Bullet – poniżej 3 minut na gracza. Błyskawiczne (blitz) – 3 do 5 minut. Szybkie (rapid) – 10 minut i więcej.", "Jeśli skończy ci się czas, przegrywasz (chyba że rywal nie może dać mata)."] },
  { t: "Elo, ligi i tytuły", icon: "🏆", body: ["Na start masz 100 Elo w każdej kategorii. Za wygraną z silniejszym botem dostajesz więcej punktów.", ...LEAGUES.slice().reverse().map((l) => `${l.icon} Liga ${l.name} – od ${l.min} Elo.`), "Tytuł IM – za najlepsze Elo 2400+. Tytuł GM – za 2700+.", "Tytuł CH (Champion) może mieć tylko jeden gracz na świecie – ten z najwyższym Elo (minimum 2700)."] },
];

const TERMS: [string, string][] = [
  ["Debiut", "Pierwsza faza partii (zwykle 8–12 ruchów), w której rozwijasz figury."], ["Gra środkowa", "Faza po debiucie, pełna planów i taktyk."], ["Końcówka", "Faza z małą ilością figur, gdzie liczy się aktywność króla i pionki."],
  ["Szach", "Atak na króla."], ["Mat", "Szach bez obrony – koniec partii."], ["Pat", "Brak legalnego ruchu bez szacha – remis."], ["Roszada", "Ruch króla i wieży jednocześnie."],
  ["Gambit", "Poświęcenie materiału (zwykle pionka) w debiucie dla przewagi w rozwoju."], ["Widełki", "Jeden ruch atakuje dwie figury naraz (np. skoczkiem)."], ["Związanie", "Figura nie może się ruszyć, bo odsłoni cenniejszą."],
  ["Odsłonięty atak", "Ruch figury odsłania atak innej figury."], ["Dwuszach", "Szach z dwóch figur jednocześnie."], ["Poświęcenie", "Dobrowolna utrata materiału dla zdobycia przewagi."], ["Wymiana", "Zbicie figury za figurę."],
  ["Jakość", "Przewaga wieży nad gońcem lub skoczkiem."], ["Tempo", "Jeden ruch w wyścigu rozwoju lub ataku."], ["Inicjatywa", "Pozycja, w której ty stawiasz groźby, a rywal się broni."], ["Centrum", "Cztery pola d4, e4, d5, e5 – kluczowe w debiucie."],
  ["Pionek wolny", "Pionek bez przeciwnych pionków na swojej i sąsiednich kolumnach."], ["Pionek izolowany", "Pionek bez pionków sąsiednich kolumn – często słabość."], ["Podwojone pionki", "Dwa pionki tego samego koloru w jednej kolumnie."],
  ["Linia otwarta", "Kolumna bez pionków – idealna dla wież."], ["Opozycja", "Ustawienie królów naprzeciw siebie w końcówce."], ["Zugzwang", "Sytuacja, w której każdy ruch pogarsza pozycję."], ["Zwrot materiału", "Oddanie materiału po wcześniejszej przewadze."],
  ["Elo", "System oceny siły gracza, nazwany od Arpada Elo."], ["Premove", "Ruch ustawiony z wyprzedzeniem, zanim przeciwnik zagra."], ["Blitz", "Partie z czasem 3–5 minut na gracza."], ["Bullet", "Partie z czasem poniżej 3 minut."],
  ["FEN", "Zapis pozycji na szachownicy tekstem."], ["PGN", "Zapis całej partii w formie listy ruchów."], ["IM", "Międzynarodowy Mistrz – tytuł szachowy (w tej grze 2400+ Elo)."], ["GM", "Arcymistrz – najwyższy tytuł (w tej grze 2700+ Elo)."],
  ["CH", "Champion – jedyny tytuł, który może mieć tylko jeden gracz."],
];

export default function LearnPage() {
  const [tab, setTab] = useState<"rules" | "terms">("rules");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const terms = TERMS.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase())).sort((a, b) => a[0].localeCompare(b[0], "pl"));
  return (
    <div>
      <PageHeader title="Zasady i terminy" icon="📚" subtitle="Wszystko, co musisz wiedzieć, aby zacząć grać – oraz słownik szachowych pojęć." />
      <div className="mb-5 flex gap-2">
        <button onClick={() => setTab("rules")} className={`btn ${tab === "rules" ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>📜 Zasady</button>
        <button onClick={() => setTab("terms")} className={`btn ${tab === "terms" ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "border border-white/15 bg-white/5"}`}>🔤 Terminy szachowe</button>
      </div>
      {tab === "rules" ? (
        <div className="space-y-3">
          {RULES.map((r, i) => (
            <div key={r.t} className="card">
              <button className="flex w-full items-center justify-between p-4 text-left font-bold" onClick={() => setOpen(open === i ? null : i)}><span>{r.icon} {r.t}</span><span>{open === i ? "▲" : "▼"}</span></button>
              {open === i && <ul className="space-y-2 px-5 pb-5 text-sm text-slate-300">{r.body.map((b, k) => <li key={k}>• {b}</li>)}</ul>}
            </div>
          ))}
        </div>
      ) : (
        <div>
          <input className="input mb-4" placeholder="🔎 Szukaj terminu…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            {terms.map(([a, b]) => <div key={a} className="card p-4"><div className="font-bold text-amber-200">{a}</div><div className="text-sm text-slate-300">{b}</div></div>)}
            {terms.length === 0 && <div className="text-slate-400">Brak wyników.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
