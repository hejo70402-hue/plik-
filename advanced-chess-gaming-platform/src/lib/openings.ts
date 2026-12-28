import { Chess } from "chess.js";

export type Opening = {
  id: string;
  name: string;
  eco: string;
  color: "w" | "b"; // którą stroną się uczysz
  difficulty: 1 | 2 | 3;
  moves: string[];
  summary: string;
  ideas: string[];
  trap?: string;
};

const O = (id: string, name: string, eco: string, color: "w" | "b", difficulty: 1 | 2 | 3, line: string, summary: string, ideas: string[], trap?: string): Opening => ({
  id, name, eco, color, difficulty, moves: line.split(" "), summary, ideas, trap,
});

export const OPENINGS: Opening[] = [
  O("gambit-krolewski", "Gambit Królewski", "C30", "w", 2,
    "e4 e5 f4 exf4 Nf3 g5 Bc4 g4 O-O gxf3 Qxf3 Qf6 e5 Qxe5 Bxf7+ Kxf7 d4",
    "Romantyczny gambit: biały poświęca pionka f4 za szybki atak i kontrolę nad centrum.",
    ["Po 2.f4 otwierasz linię f dla wieży.", "Rozwijaj Sf3 i Gc4 z presją na f7.", "Nie bój się poświęceń – przewaga w rozwoju jest ważniejsza niż pionek."],
    "Po 3…g5 4.Gc4 g4 5.O-O – biały poświęca skoczka za potężny atak (Gambit Muzio)."),
  O("london", "System Londyński", "D02", "w", 1,
    "d4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3",
    "Solidny schemat dla białych – zawsze te same ruchy, niezależnie od odpowiedzi rywala.",
    ["Wyprowadź gońca na f4 zanim zagrasz e3.", "Pionki c3, d4, e3 tworzą solidną piramidę.", "Plan: Sbd2, Gd3, roszada, a potem Se5 lub Sg5."]),
  O("karo-kann", "Obrona Karo-Kann", "B12", "b", 1,
    "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 e6",
    "Bardzo solidna obrona: pionek c6 podpiera d5, a goniec hetmański wychodzi poza łańcuch pionów.",
    ["Najpierw c6, potem d5 – centrum jest twoje.", "Gońca c8 wyprowadź przed zagraniem e6.", "Po wymianie pionków w centrum goniec na f5 jest świetnie ustawiony."]),
  O("alien-gambit", "Alien Gambit", "B17", "w", 3,
    "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7 Kxf7 Bc4+ e6",
    "Odważny gambit przeciw Karo-Kann stworzony przez Witty Aliena: skoczek za pionka i atak na króla na f7.",
    ["Po 5.Sg5 h6 6.Sxf7! król musi wyjść na f7.", "Biały zyskuje inicjatywę: szachy gońcem c4 i skoczkiem e5.", "Czarny może najlepiej odpowiedzieć 7…c5 po 6…Kxf7 – ale w praktyce łatwo się pogubić."],
    "Zagraj 5.Sg5 – jeśli rywal odpowie h6, poświęć skoczka na f7!"),
  O("slowianska", "Obrona Słowiańska", "D10", "b", 2,
    "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O",
    "Klasyczna i bardzo solidna obrona przeciw Gambitowi Hetmańskiemu.",
    ["Podpieraj d5 pionkiem c6.", "Zbij na c4 i wyprowadź gońca c8 na f5.", "Pamiętaj o rozwoju: Sf6, e6, Gb4 i roszada."]),
  O("wloska", "Partia Włoska", "C50", "w", 1,
    "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+",
    "Jedno z najstarszych otwarć. Prosty plan: centrum, rozwój i celowanie w f7.",
    ["Goniec na c4 celuje w pole f7.", "Plan c3 i d4 – zbudowanie centrum pionowego.", "Roszada szybko – nim rywal zacznie się kontrować."]),
  O("hiszpanska", "Partia Hiszpańska (Ruy Lopez)", "C60", "w", 2,
    "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O",
    "Elegancki klasyk: goniec atakuje skoczka, który broni pionka e5.",
    ["Presja na Sc6 oznacza presję na e5.", "Po 3…a6 4.Ga4 utrzymujesz napięcie.", "Później zagraj c3 i d4 – zbuduj silne centrum."]),
  O("sycylijska", "Obrona Sycylijska – Najdorf", "B90", "b", 3,
    "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6",
    "Najostrzejsza i najpopularniejsza odpowiedź na 1.e4. Czarne walczą o przewagę.",
    ["1…c5 – asymetria już od pierwszego ruchu.", "a6 zabiera polu b5 skoczkowi i gońcowi.", "Czarne grają na kontratak na skrzydle hetmańskim."]),
  O("francuska", "Obrona Francuska", "C11", "b", 2,
    "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O",
    "Solidna, strategiczna obrona z pionkiem na e6 i kontrgrą na skrzydle hetmańskim.",
    ["Pionki e6-d5 budują twierdzę.", "Czarne atakują centrum pionkiem c5.", "Problemem bywa goniec c8 – szukaj dla niego aktywności."]),
  O("hetmanski", "Gambit Hetmański", "D30", "w", 2,
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6",
    "Klasyka dla białych: oferta pionka c4 w celu przejęcia centrum.",
    ["Po 2.c4 rywal nie powinien się rozpraszać.", "Rozwijaj figury i dąż do e4.", "Pionek c4 zwykle łatwo odzyskasz."]),
  O("krolewsko-indyjska", "Obrona Królewsko-Indyjska", "E60", "b", 3,
    "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6",
    "Hipernowoczesna: czarne oddają centrum, by potem je zaatakować.",
    ["Goniec g7 to potężna figura na długiej przekątnej.", "Po roszadzie zagraj e5 lub c5.", "Plan: atak pionkami na skrzydle królewskim."]),
  O("skandynawska", "Obrona Skandynawska", "B01", "b", 1,
    "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5",
    "Prosta w nauce: natychmiast uderzasz w pionka e4.",
    ["Po 2.exd5 odzyskaj pionka hetmanem.", "Hetman ucieka na a5 po Sc3.", "Rozwijaj figury i zrób roszadę."]),
  O("alechin", "Obrona Alechina", "B02", "b", 3,
    "e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6",
    "Czarne prowokują białe pionki do marszu, by potem je atakować.",
    ["Skoczek ucieka na d5 i wciąga pionki do przodu.", "Białe tracą czasy, ale zyskują przestrzeń.", "Czarne czekają na swoje kontruderzenie."]),
  O("angielska", "Partia Angielska", "A20", "w", 2,
    "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7",
    "Elastyczne otwarcie flankowe – białe kontrolują pole d5 pionkiem c4.",
    ["Fianchetto gońca na g2.", "Pionek c4 kontroluje d5.", "Pozycja przypomina Sycylijską z odwróconymi kolorami."]),
  O("holenderska", "Obrona Holenderska", "A80", "b", 2,
    "d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8",
    "Agresywna odpowiedź na 1.d4 – pionek f5 przejmuje kontrolę nad polem e4.",
    ["Kontroluj pole e4 pionkiem f5.", "Plan: Sf6, g6, Gg7, roszada, potem d6 i Qe8.", "Króla zabezpiecz przed ostrym atakiem."]),
  O("legal", "Pułapka Legala", "C41", "w", 2,
    "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
    "Słynna pułapka – poświęcasz hetmana i zamatowujesz trzema figurami.",
    ["Czarne pozwalają na Sxe5?, myśląc, że wygrają hetmana.", "Gxf7+ i Sd5# to elegancki mat.", "Rywal musi zbić hetmana – wtedy pułapka zamyka się."],
    "Jeśli czarne zagrają 5…Gxd1?? – wymuszony mat w 3."),
  O("szewc", "Mat Szewca (4 ruchy)", "C20", "w", 1,
    "e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#",
    "Najkrótsza pułapka dla początkujących: hetman i goniec uderzają w f7.",
    ["Hetman na h5 i goniec na c4 – dwa atakujące na f7.", "Rywal musi zagrać g6 lub Hf6 – obrona.", "Nie graj tak, jeśli rywal wie, jak się bronić!"],
    "4…Sf6?? 5.Hxf7#"),
  O("pirc", "Obrona Pirca", "B07", "b", 2,
    "e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6",
    "Elastyczna hipernowoczesna obrona z fianchetto gońca na g7.",
    ["Pozwól białym zająć centrum – potem je zaatakuj.", "Goniec g7 + skoczek f6 – kontrola nad centrum.", "Plan: c5 lub e5."]),
  O("budapeszt", "Gambit Budapesztański", "A52", "b", 3,
    "d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5",
    "Czarne poświęcają pionka e5 za szybki rozwój i inicjatywę.",
    ["Skoczek g4 atakuje pionka e5.", "Białe gońcem f4 bronią, czarne dowiązują atak.", "Pułapki: pionek e5 odzyskujemy z przewagą."]),
  O("philidor", "Obrona Philidora", "C41", "b", 1,
    "e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O",
    "Solidna obrona z pionkiem d6 – prosta do nauki, choć nieco bierna.",
    ["Pionek d6 broni e5.", "Rozwiń Sbd7 i Ge7, potem roszada.", "Nie spiesz się z wymianą pionków w centrum."]),
];

const fenKey = (g: Chess) => g.fen().split(" ").slice(0, 4).join(" ");

let bookCache: Map<string, string> | null = null;
function book(): Map<string, string> {
  if (bookCache) return bookCache;
  const m = new Map<string, string>();
  for (const o of OPENINGS) {
    const g = new Chess();
    for (const san of o.moves) {
      try {
        g.move(san);
      } catch {
        break;
      }
      const k = fenKey(g);
      if (!m.has(k)) m.set(k, o.name);
    }
  }
  bookCache = m;
  return m;
}

/** Czy pozycja po ruchu jest w księdze otwarć? Zwraca nazwę otwarcia. */
export function bookName(fen: string): string | null {
  const k = fen.split(" ").slice(0, 4).join(" ");
  return book().get(k) ?? null;
}

/** Wybiera następny ruch z księgi (losowy wśród pasujących linii) */
export function openingNext(history: string[]): string | null {
  const cands: string[] = [];
  for (const o of OPENINGS) {
    if (o.moves.length <= history.length) continue;
    let ok = true;
    for (let i = 0; i < history.length; i++) if (o.moves[i] !== history[i].replace(/[+#]/g, "") && o.moves[i].replace(/[+#]/g, "") !== history[i].replace(/[+#]/g, "")) { ok = false; break; }
    if (ok) {
      // tylko linie, w których bot gra "właściwą" stroną
      const myTurn = history.length % 2 === 0 ? "w" : "b";
      if (o.color === myTurn || history.length >= 2) cands.push(o.moves[history.length]);
    }
  }
  if (!cands.length) return null;
  return cands[Math.floor(Math.random() * cands.length)];
}

export function detectOpening(moves: string[]): string | null {
  const g = new Chess();
  let name: string | null = null;
  for (let i = 0; i < Math.min(moves.length, 24); i++) {
    try {
      g.move(moves[i]);
    } catch {
      break;
    }
    const n = book().get(fenKey(g));
    if (n) name = n;
  }
  return name;
}
