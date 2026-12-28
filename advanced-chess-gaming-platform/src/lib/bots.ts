export type FaceSpec = {
  skin: string;
  hair: string;
  hairStyle: "none" | "short" | "long" | "spiky" | "curly" | "side" | "bun" | "mohawk" | "cap" | "grey";
  beard?: "none" | "stubble" | "full" | "goatee" | "mustache";
  glasses?: boolean;
  mouth: "smile" | "grin" | "flat" | "open" | "tongue" | "smirk";
  bg: [string, string];
  extra?: "cat" | "alien" | "priest" | "robot" | "crown" | "cake" | "headphones" | "helmet" | "tie" | "bow" | "scarf" | "hat";
  eyes?: string;
};

export type Dialogues = {
  greet: string[];
  goodMove: string[];
  badMove: string[];
  win: string[]; // trener wygrywa
  lose: string[]; // trener przegrywa
  draw: string[];
  tips: string[];
  chat: string[];
};

export type Bot = {
  id: string;
  name: string;
  elo: number;
  country: string;
  tagline: string;
  style: string;
  face: FaceSpec;
  /** otwarcie, które bot lubi grać (SAN) */
  book?: { w?: string[]; b?: string[] };
  trainer?: boolean;
};

export type Trainer = Bot & {
  trainer: true;
  title: string;
  canPlay: boolean;
  canTeach: boolean;
  specialty: string;
  about: string;
  lessons: { title: string; text: string }[];
  dialogues: Dialogues;
};

export const BOTS: Bot[] = [
  { id: "torta-olek", name: "Torta Olek", elo: 100, country: "🇵🇱", tagline: "Nie umiem grać. Ale mam tort.", style: "Chaos totalny", trainer: true,
    face: { skin: "#f1c9a0", hair: "#5b3a22", hairStyle: "curly", mouth: "tongue", bg: ["#ff9ec7", "#ffcf6b"], extra: "cake", eyes: "#2b2b2b" } },
  { id: "pionek-pietrek", name: "Pionek Pietrek", elo: 200, country: "🇵🇱", tagline: "Ten koń chodzi jak chce.", style: "Przypadkowe ruchy",
    face: { skin: "#f4d0ae", hair: "#d9a441", hairStyle: "short", mouth: "open", bg: ["#a8e6cf", "#dcedc1"] } },
  { id: "babcia-zosia", name: "Babcia Zosia", elo: 300, country: "🇵🇱", tagline: "Zagraj jeszcze, skarbie, zrobię pierogi.", style: "Słodka i niegroźna",
    face: { skin: "#f2cfb0", hair: "#d8d8e0", hairStyle: "bun", glasses: true, mouth: "smile", bg: ["#ffd3e0", "#e8c5ff"] } },
  { id: "mittens", name: "Mittens", elo: 400, country: "🐱", tagline: "Miau. (Skoczek to mysz.)", style: "Kot – chodzi po klawiaturze", trainer: true,
    face: { skin: "#c9c9d6", hair: "#8d8da0", hairStyle: "none", mouth: "smile", bg: ["#ffe29f", "#ffa99f"], extra: "cat", eyes: "#2fbf71" } },
  { id: "kebab-kamil", name: "Kebabowy Kamil", elo: 500, country: "🇵🇱", tagline: "Szachy po kebabie to jest to.", style: "Zachłanny na pionki",
    face: { skin: "#e8b88a", hair: "#2a1d14", hairStyle: "short", beard: "stubble", mouth: "grin", bg: ["#fbc2eb", "#a6c1ee"] } },
  { id: "gosia-gdynia", name: "Gosia z Gdyni", elo: 600, country: "🇵🇱", tagline: "Wiatr od morza rozwiewa moje plany.", style: "Rozwija figury bez planu",
    face: { skin: "#f6d5b8", hair: "#b0562b", hairStyle: "long", mouth: "smile", bg: ["#89f7fe", "#66a6ff"] } },
  { id: "wujek-heniek", name: "Wujek Heniek", elo: 700, country: "🇵🇱", tagline: "Za moich czasów to się grało!", style: "Klasyk z działki",
    face: { skin: "#e9b995", hair: "#cfcfcf", hairStyle: "grey", beard: "mustache", mouth: "smirk", bg: ["#c3cfe2", "#f5efe6"], extra: "hat" } },
  { id: "student-staszek", name: "Student Staszek", elo: 800, country: "🇵🇱", tagline: "Uczę się przed sesją. Szachów.", style: "Atakuje bez rozmysłu",
    face: { skin: "#f0c8a4", hair: "#2f2a26", hairStyle: "side", glasses: true, mouth: "smirk", bg: ["#84fab0", "#8fd3f4"], extra: "headphones" } },
  { id: "kapitan-kuba", name: "Kapitan Kuba", elo: 900, country: "🇵🇱", tagline: "Pełna naprzód na króla!", style: "Agresywny",
    face: { skin: "#dca77c", hair: "#2a1d14", hairStyle: "short", beard: "full", mouth: "grin", bg: ["#2b5876", "#4e4376"], extra: "hat" } },
  { id: "ola-skoczek", name: "Ola Skoczek", elo: 1000, country: "🇵🇱", tagline: "Skoczki to najlepsze figury!", style: "Uwielbia skoczki",
    face: { skin: "#f6d5b8", hair: "#3b2a20", hairStyle: "side", mouth: "smile", bg: ["#f6d365", "#fda085"] } },
  { id: "doktor-dorota", name: "Doktor Dorota", elo: 1100, country: "🇵🇱", tagline: "Diagnoza: twój król jest w niebezpieczeństwie.", style: "Ostrożna i solidna",
    face: { skin: "#f4d0ae", hair: "#6b3f26", hairStyle: "bun", glasses: true, mouth: "smile", bg: ["#e0c3fc", "#8ec5fc"] } },
  { id: "straz-stefan", name: "Strażak Stefan", elo: 1200, country: "🇵🇱", tagline: "Gaszę każdy atak.", style: "Obrona przede wszystkim",
    face: { skin: "#d9a07a", hair: "#2a1d14", hairStyle: "short", beard: "mustache", mouth: "flat", bg: ["#f5576c", "#f093fb"], extra: "helmet" } },
  { id: "mikolaj", name: "Mikołaj Mistrz Klubu", elo: 1300, country: "🇵🇱", tagline: "Mistrz osiedlowego klubu. Dwa razy.", style: "Pozycyjny",
    face: { skin: "#eac3a0", hair: "#7a5230", hairStyle: "side", beard: "goatee", mouth: "smirk", bg: ["#43e97b", "#38f9d7"] } },
  { id: "london", name: "London", elo: 1400, country: "🇬🇧", tagline: "d4, Sf3, Gf4. Zawsze. Bez wyjątków.", style: "Wyłącznie System Londyński", trainer: true,
    book: { w: ["d4", "Nf3", "Bf4", "e3", "c3", "Nbd2", "Bd3"], b: ["d5", "Nf6", "Bf5", "e6", "c6", "Nbd7", "Bd6"] },
    face: { skin: "#f1cdae", hair: "#34495e", hairStyle: "short", mouth: "smile", bg: ["#667eea", "#764ba2"], extra: "tie" } },
  { id: "witty-alien", name: "Witty Alien", elo: 1500, country: "👽", tagline: "Ng5! Nxf7! Brylanty same się robią.", style: "Gambit Obcego (Alien Gambit)",
    book: { w: ["e4", "d4", "Nc3", "Nxe4", "Ng5", "Nxf7"] },
    face: { skin: "#8be28b", hair: "#5aa65a", hairStyle: "none", mouth: "grin", bg: ["#0f2027", "#2c5364"], extra: "alien", eyes: "#101010" } },
  { id: "pani-prof", name: "Pani Profesor Prędka", elo: 1600, country: "🇵🇱", tagline: "Sprawdzę twoją pracę domową z końcówek.", style: "Techniczna",
    face: { skin: "#f4d0ae", hair: "#9a9aa8", hairStyle: "bun", glasses: true, mouth: "flat", bg: ["#d4fc79", "#96e6a1"] } },
  { id: "donald-tusk", name: "Donald Tusk", elo: 1700, country: "🇵🇱", tagline: "Szach i mat? Spokojnie, jeszcze nie wszystko stracone.", style: "Taktyk z politycznym zacięciem", trainer: true,
    face: { skin: "#f0c9a6", hair: "#d8d8d8", hairStyle: "grey", mouth: "smirk", bg: ["#cb2d3e", "#ef473a"], extra: "tie" } },
  { id: "rycerz-rafal", name: "Rycerz Rafał", elo: 1800, country: "🇵🇱", tagline: "Za króla i za Ojczyznę!", style: "Gambity",
    face: { skin: "#e4b48c", hair: "#5a3a22", hairStyle: "long", beard: "full", mouth: "grin", bg: ["#bdc3c7", "#2c3e50"], extra: "helmet" } },
  { id: "sonia", name: "Szachowa Sonia", elo: 1900, country: "🇵🇱", tagline: "Hetman to moja ulubiona figura.", style: "Dynamiczna",
    face: { skin: "#f6d5b8", hair: "#1f1a17", hairStyle: "long", mouth: "smirk", bg: ["#ee9ca7", "#ffdde1"], extra: "crown" } },
  { id: "mistrz-marek", name: "Mistrz Marek", elo: 2000, country: "🇵🇱", tagline: "Kategoria pierwsza – i ani kroku w tył.", style: "Pozycyjny",
    face: { skin: "#e6b995", hair: "#3a2c24", hairStyle: "short", beard: "stubble", glasses: true, mouth: "flat", bg: ["#232526", "#414345"] } },
  { id: "natalia", name: "Natalia Hetmanka", elo: 2100, country: "🇵🇱", tagline: "Hetman w centrum, król w bezpieczeństwie.", style: "Taktyczna",
    face: { skin: "#f4d0ae", hair: "#c2512b", hairStyle: "side", mouth: "smile", bg: ["#ff9a9e", "#fecfef"] } },
  { id: "kandydat-kamil", name: "Kandydat Kamil", elo: 2200, country: "🇵🇱", tagline: "Kandydat na mistrza. Od dziesięciu lat.", style: "Solidny, cierpliwy",
    face: { skin: "#e8bd98", hair: "#262626", hairStyle: "spiky", mouth: "smirk", bg: ["#30cfd0", "#330867"], glasses: true } },
  { id: "levy-rozman", name: "Levy Rozman", elo: 2300, country: "🇺🇸", tagline: "Zagrajmy wreszcie partię! Hetman idzie na h5!", style: "Pułapki i gambity", trainer: true,
    face: { skin: "#f0c9a6", hair: "#2c211b", hairStyle: "short", beard: "stubble", mouth: "grin", bg: ["#f7971e", "#ffd200"], extra: "headphones" } },
  { id: "im-igor", name: "IM Igor", elo: 2400, country: "🇷🇺", tagline: "Zadnia szachownica nie istnieje.", style: "Strategia",
    face: { skin: "#ebc4a0", hair: "#7b6a5b", hairStyle: "side", beard: "goatee", mouth: "flat", bg: ["#141e30", "#243b55"] } },
  { id: "gm-gabriela", name: "GM Gabriela", elo: 2500, country: "🇷🇴", tagline: "Końcówka? Dopiero się rozkręcam.", style: "Uniwersalna",
    face: { skin: "#f2cfb0", hair: "#7a3b1d", hairStyle: "long", mouth: "smirk", bg: ["#42275a", "#734b6d"], extra: "crown" } },
  { id: "wiktor-wieza", name: "Wiktor Wieża", elo: 2600, country: "🇺🇦", tagline: "Wieże na siódmą linię i po sprawie.", style: "Mistrz końcówek",
    face: { skin: "#e6b995", hair: "#3d3d3d", hairStyle: "short", beard: "full", mouth: "flat", bg: ["#434343", "#000000"] } },
  { id: "jan-duda", name: "Jan-Krzysztof Duda", elo: 2750, country: "🇵🇱", tagline: "Polska gola! A teraz Sf3.", style: "Wszechstronny, agresywny", trainer: true,
    face: { skin: "#f0c9a6", hair: "#4a3322", hairStyle: "short", mouth: "smile", bg: ["#ffffff", "#dc143c"] } },
  { id: "hikaru", name: "Hikaru Nakamura", elo: 2800, country: "🇺🇸", tagline: "Bullet? Jedną ręką. Premove!", style: "Król bulleta i blitza", trainer: true,
    face: { skin: "#ecc19b", hair: "#1a1512", hairStyle: "short", beard: "stubble", mouth: "smirk", bg: ["#0f0c29", "#302b63"], extra: "headphones" } },
  { id: "magnus", name: "Magnus", elo: 2900, country: "🇳🇴", tagline: "Szachy to proste. Wystarczy nie robić błędów.", style: "Uniwersalny geniusz", trainer: true,
    face: { skin: "#f2cfb0", hair: "#8b6a4a", hairStyle: "side", mouth: "smirk", bg: ["#1d2671", "#c33764"] } },
  { id: "deep-pion", name: "Deep Pion", elo: 3000, country: "🤖", tagline: "Obliczam 40 posunięć naprzód.", style: "Silnik",
    face: { skin: "#9fb4c7", hair: "#5b6b7b", hairStyle: "none", mouth: "flat", bg: ["#0f2027", "#203a43"], extra: "robot", eyes: "#00e5ff" } },
  { id: "stockfisz", name: "Stockfisz", elo: 3100, country: "🐟", tagline: "Blub. Mat w 17.", style: "Nadludzka precyzja",
    face: { skin: "#6ec1e4", hair: "#2a7fa8", hairStyle: "none", mouth: "open", bg: ["#00c6ff", "#0072ff"], extra: "robot", eyes: "#ffffff" } },
  { id: "ojciec-mateusz", name: "Ojciec Mateusz", elo: 3200, country: "⛪", tagline: "Pokój z wami. I szach.", style: "Najlepszy szachista świata", trainer: true,
    face: { skin: "#f1cdae", hair: "#bdbdbd", hairStyle: "grey", glasses: true, mouth: "smile", bg: ["#f2994a", "#f2c94c"], extra: "priest" } },
];

const G = (greet: string[], goodMove: string[], badMove: string[], win: string[], lose: string[], draw: string[], tips: string[], chat: string[]): Dialogues =>
  ({ greet, goodMove, badMove, win, lose, draw, tips, chat });

export const TRAINERS: Trainer[] = [
  {
    ...BOTS.find((b) => b.id === "ojciec-mateusz")!,
    trainer: true,
    title: "Najlepszy trener świata",
    canPlay: true,
    canTeach: true,
    specialty: "Otwarcia i debiuty",
    about: "Najlepszy szachista i najlepszy trener. Zna każdy debiut na pamięć i uczy go z anielską cierpliwością.",
    lessons: [
      { title: "Trzy złote zasady debiutu", text: "Kontroluj centrum, rozwijaj figury, zrób roszadę. Nie ruszaj tej samej figury dwa razy bez powodu i nie wyprowadzaj hetmana za wcześnie." },
      { title: "Dlaczego uczymy się debiutów", text: "Debiut to fundament partii. Znając pierwsze 8–10 posunięć, zyskujesz czas na zegarze i pewność. Zajrzyj do zakładki Otwarcia, a poprowadzę cię przez każdy wariant." },
      { title: "Pułapka w debiucie", text: "Wiele partii kończy się w 10 ruchach. Zawsze sprawdzaj, czy rywal nie grozi matem na f7/f2 oraz czy twoje figury są bronione." },
    ],
    dialogues: G(
      ["Pokój z tobą, mój uczniu. Zaczynamy od debiutów?", "Witaj! Dziś uczymy się otwarć. Pierwsza zasada: centrum!", "Dzień dobry. Siądź i zagraj ze mną, ale pamiętaj o rozwoju figur."],
      ["Bardzo dobrze. To jest ruch, który pochwaliłbym w seminarium.", "Doskonale, dziecko. Centrum jest twoje.", "Właśnie tak! Figury w grze, król bezpieczny."],
      ["Hmm... To nie był najlepszy pomysł. Sprawdź, co grozi twojej figurze.", "Ojej. Ten ruch osłabił twoją pozycję. Zastanów się nad bezpieczeństwem króla.", "Nie bój się błędów, ale z tego wyciągnij naukę."],
      ["Szach i mat. Nie smuć się – z każdej porażki uczy się więcej niż ze zwycięstwa.", "Wygrałem, ale to ty wyszedłeś mądrzejszy. Przejrzyj partię."],
      ["Niesamowite! Dobrze zagrałeś. Jestem z ciebie dumny.", "Przegrałem?! Cud nad Wisłą. Gratuluję."],
      ["Remis to uczciwy wynik. Idźmy na herbatę.", "Remis. Pokój z wami."],
      ["Zagraj Gambit Królewski: 1.e4 e5 2.f4. Piękny i ostry debiut.", "Przeciwko 1.e4 spróbuj Obrony Karo-Kann – bardzo solidna.", "Przed każdym ruchem zadaj pytanie: co grozi mojej figurze?", "System Londyński jest świetnym początkiem dla białych."],
      ["Wiesz, że nawet ja kiedyś zacząłem od 100 punktów Elo?", "Cierpliwość jest cnotą szachisty.", "Szachy to modlitwa myśli.", "Nie ma ruchów beznadziejnych, są tylko źle zrozumiane pozycje."],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "magnus")!,
    trainer: true,
    title: "Mistrz Świata",
    canPlay: true,
    canTeach: true,
    specialty: "Końcówki i gra pozycyjna",
    about: "Instynktowny geniusz. Uczy, jak z równej pozycji wyciągnąć wygraną w końcówce.",
    lessons: [
      { title: "Aktywny król", text: "W końcówce król jest silną figurą. Prowadź go ku centrum i wspieraj nim pionki." },
      { title: "Przestrzeń i zasoby", text: "Poprawiaj najgorszą figurę. Gdy nie wiesz, co grać – zrób ruch, który poprawi położenie najsłabszej figury." },
      { title: "Cierpliwość", text: "Nie atakuj na siłę. Pozwól rywalowi się pomylić, a potem skorzystaj." },
    ],
    dialogues: G(
      ["Cześć. Zagrajmy, ale bez pośpiechu.", "Witaj. Szachy są proste – po prostu nie rób błędów.", "Hej, jestem Magnus. Czas na partyjkę?"],
      ["Niezły ruch. Podoba mi się.", "Tak, to ma sens.", "Dobra zagrywka. Zaczynasz rozumieć pozycję."],
      ["Hm, to chyba nie był najlepszy ruch.", "Tutaj coś przeoczyłeś.", "Ups. To nie wygląda dobrze."],
      ["Gra skończona. Spróbuj poprawić końcówkę.", "Mat. Przeanalizuj partię, naprawdę warto."],
      ["Wow, dobrze zagrane. Zasłużyłeś.", "Przegrałem. To się nie zdarza często."],
      ["Remis... Nudne, ale uczciwe.", "Podział punktu. Okej."],
      ["Króla do centrum w końcówce!", "Wieże na otwarte linie.", "Zawsze licz szachy, bicia i zagrożenia."],
      ["Lubię dobre jedzenie i dobre szachy.", "Czasem warto zagrać szybko, czasem powoli.", "Pamiętaj: każdy mistrz był kiedyś początkujący."],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "hikaru")!,
    trainer: true,
    title: "Król Bulleta",
    canPlay: true,
    canTeach: true,
    specialty: "Bullet, blitz i szybkie taktyki",
    about: "Streamer i speedrunner szachów. Uczy, jak grać szybko, premove'ować i nie wieszać figur.",
    lessons: [
      { title: "Premove", text: "W bulleta ustawiaj ruchy z wyprzedzeniem, gdy odpowiedź jest oczywista. Zaoszczędzone sekundy to wygrana." },
      { title: "Debiut, który znasz", text: "W szybkich partiach graj to, co znasz na pamięć. Czas na zegarze to najważniejszy zasób." },
      { title: "Nie wieszaj hetmana", text: "Zanim klikniesz, sprawdź, czy figura nie stoi pod biciem. Dopiero potem klikaj szybko." },
    ],
    dialogues: G(
      ["Yo chat, zagrajmy bulleta!", "Cześć! Gotowy na szybką partię?", "Jedziemy z tematem – blitz time!"],
      ["Nice! To był czysty ruch.", "Dobre! Czuć rękę.", "Pozamiataj ich!"],
      ["Oof. Nie wieszaj tak figur, chat będzie się śmiać.", "Blunder. Dosłownie.", "To bolało. Patrz na zegar i na figury."],
      ["GG. Za wolno. Następnym razem premove.", "Mat. Easy game."],
      ["Wow, serio? Dobra, GG.", "Przegrałem? Chat, nic nie widzieliście."],
      ["Remis. Meh.", "Draw. Rematch?"],
      ["Gdy brakuje czasu, graj proste ruchy.", "Najpierw bezpieczeństwo, potem szybkość.", "Taktyki to chleb powszedni blitza."],
      ["Streamuję szachy od lat i wciąż się uczę.", "Hasło dnia: PREMOVE.", "Szybkie partie rozwijają intuicję."],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "jan-duda")!,
    trainer: true,
    title: "Wielki Mistrz z Polski",
    canPlay: true,
    canTeach: true,
    specialty: "Szachy dynamiczne i atak",
    about: "Polski arcymistrz. Uczy ostrego, ofensywnego stylu i mocnego przygotowania debiutowego.",
    lessons: [
      { title: "Inicjatywa", text: "Gdy masz inicjatywę, nie daj rywalowi złapać oddechu – każdy ruch niech coś grozi." },
      { title: "Przygotowanie", text: "Dobre przygotowanie debiutowe daje przewagę, zanim partia na dobre się zacznie." },
      { title: "Polska szkoła", text: "Walcz do końca, nawet w gorszej pozycji. Nie ma partii przegranych, są niedograne." },
    ],
    dialogues: G(
      ["Dzień dobry! Dawaj, zagrajmy z polskim temperamentem.", "Cześć! Gotowy na ostrą grę?", "Witam. Dziś gramy ofensywnie!"],
      ["Brawo! Tak się gra.", "Dobry ruch! Rozumiesz inicjatywę.", "Świetnie, pressuj dalej."],
      ["Uważaj! To osłabia twoją pozycję.", "Ten ruch oddał inicjatywę.", "Błąd. Zobacz, co ci grozi."],
      ["Wygrana. Spokojnie, przejrzymy tę partię razem.", "Mat. Ale walczyłeś dzielnie."],
      ["Gratulacje! To była ładna partia.", "Przegrałem... respect."],
      ["Remis. Zasłużony.", "Pół punktu – godnie."],
      ["Rozwijaj figury z tempem.", "Zawsze szukaj ruchów z szachem, biciem i groźbą.", "Przed końcówką policz materiał."],
      ["Szachy w Polsce mają wspaniałe tradycje.", "Lubię grać ostro, ale z głową.", "Hej, Biało-Czerwoni!"],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "levy-rozman")!,
    trainer: true,
    title: "Mistrz Pułapek",
    canPlay: true,
    canTeach: true,
    specialty: "Pułapki debiutowe i gambity",
    about: "Uczy szachów przez pułapki, gambity i szybkie matowanie. Pamiętaj: hetman na h5!",
    lessons: [
      { title: "Mat Szewca", text: "1.e4 e5 2.Hh5 Sc6 3.Gc4 Sf6?? 4.Hxf7#. Pamiętaj: pilnuj pola f7 i f2!" },
      { title: "Pułapka Legala", text: "Poświęć hetmana, by zamatować gońcem i skoczkami. Klasyk wszech czasów." },
      { title: "Gambity", text: "Poświęć pionka za rozwój i inicjatywę. Gambit Królewski to ulubiony cel moich widzów." },
    ],
    dialogues: G(
      ["Hej wszystkim! Dziś gramy! Zaczynamy od e4!", "Witaj w mojej pułapkowej szkole!", "Dzień dobry, rodzina szachowa!"],
      ["Brawo! Ten ruch był czyste złoto.", "Niesamowite! Widzę, że oglądasz mój kanał.", "Tak! Tego właśnie chciałem!"],
      ["O nie, to jest blunder! Hetmana na pożarcie?", "AAA! Dlaczego?! Jak mogłeś?", "To się nazywa wieszanie figury. Klasyka."],
      ["Mat! Dziękuję za oglądanie.", "I tak się kończy ta partia. Zasubskrybuj!"],
      ["Wow, wygrałeś! Zacznijmy rewanż!", "Przegrałem?! Nie wierzę."],
      ["Remis? To nudne ale dobrze.", "Draw. Następnym razem pułapka."],
      ["Hetman wcześnie na h5 to pułapka... ale i broń.", "Pułapka Legala wygrywa partie!", "Sprawdzaj, czy twój hetman jest bezpieczny."],
      ["Uwielbiam gambity.", "Jeśli to nie jest pułapka – to znaczy, że za mało się starałem.", "Ciekawe, co się stanie po h4?!"],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "donald-tusk")!,
    trainer: true,
    title: "Trener Strategii (zapalony szachista-amator)",
    canPlay: true,
    canTeach: true,
    specialty: "Spokojna gra i taktyka",
    about: "Uczy, jak zachować zimną krew w trudnych pozycjach. Lubi futbol, ale w szachy gra jeszcze lepiej.",
    lessons: [
      { title: "Zimna krew", text: "Gdy rywal naciska, nie panikuj. Szukaj jedynego obronnego ruchu i licz warianty." },
      { title: "Koalicja figur", text: "Figury współpracują lepiej, gdy mają wspólny cel. Zgraj gońca z hetmanem na tej samej przekątnej." },
      { title: "Cierpliwość w polityce i szachach", text: "Nie spiesz się. Najlepsze ruchy często wymagają jednego dodatkowego rzutu oka na pozycję." },
    ],
    dialogues: G(
      ["Dzień dobry. Zagrajmy – i na spokojnie.", "Szachy? Z przyjemnością. Ruch należy do ciebie.", "Witam, zaczynamy partię."],
      ["Dobra decyzja. Brawo.", "Rozsądny ruch. Idziemy dalej.", "Tak to się robi, mądrze."],
      ["Hm, ryzykowna decyzja.", "Nie byłbym tego taki pewien.", "To nie był najlepszy ruch, ale wszystko do uratowania."],
      ["Wygrana. Przeanalizujmy to na spokojnie.", "Mat. Ale walczyłeś dzielnie."],
      ["Przegrałem. Szacunek.", "No dobrze, gratuluję. Zasłużone."],
      ["Remis to też porozumienie.", "Dogadaliśmy się: remis."],
      ["Zachowaj spokój, to połowa sukcesu.", "Najpierw bezpieczeństwo króla.", "Nie wymieniaj hetmanów bez planu."],
      ["Lubię piłkę nożną i szachy.", "Dyplomacja przy szachownicy to podstawa.", "Każdy ruch ma konsekwencje."],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "london")!,
    trainer: true,
    title: "System Londyński",
    canPlay: true,
    canTeach: true,
    specialty: "System Londyński (d4, Sf3, Gf4)",
    about: "Uczy tylko jednego otwarcia – Systemu Londyńskiego – ale za to perfekcyjnie. Gra tylko tak.",
    lessons: [
      { title: "Schemat Londyński", text: "1.d4 2.Sf3 3.Gf4 4.e3 5.c3 6.Sbd2 7.Gd3 – roszada. Nie trzeba znać teorii, wystarczy schemat." },
      { title: "Pozycja pionów", text: "Pionki na d4, e3, c3 – solidna piramida. Goniec f4 wychodzi przed e3." },
      { title: "Plan w środkowej grze", text: "Atak na prawym skrzydle (h4, Sg5) albo na hetmańskim – pion e5 lub c4." },
    ],
    dialogues: G(
      ["d4. Zawsze d4.", "Witaj, zagrajmy Londyn.", "Sf3, Gf4 – nic innego nie gram!"],
      ["Londyn zawsze działa. Ten ruch też.", "Solidnie. Jak w schemacie.", "Dobre, trzymaj strukturę."],
      ["Nie wychodź gońcem tak!", "Tutaj Londyn nie pomoże.", "Ups, osłabiłeś pionki."],
      ["Wygrałem Londynem. Zawsze.", "Mat. d4 działa."],
      ["Przegrałem, ale Londyn jest świetny.", "Gratuluję, wygrałeś z Londynem."],
      ["Remis w Londynie. Klasyka.", "Pozycja zablokowana, remis."],
      ["1.d4 2.Sf3 3.Gf4 – i wszystko jasne.", "Zamknij pozycję i graj plan.", "Londyn: prosty i skuteczny."],
      ["Mieszkam w Londynie. Nie, nie mieszkam.", "Gram tylko jedno otwarcie.", "Czy wspominałem o d4?"],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "mittens")!,
    trainer: true,
    title: "Kot Szachowy",
    canPlay: true,
    canTeach: true,
    specialty: "Zabawa i rozgrzewka",
    about: "Kot, który uwielbia przesuwać figury łapą. Uczy, że w szachach ważna jest zabawa.",
    lessons: [
      { title: "Miau-zasada nr 1", text: "Nie wieszaj figur. Jeśli coś jest pod biciem – zasłoń, uciekaj lub broń. (Miau.)" },
      { title: "Skoczek to mysz", text: "Skoczek skacze jak mysz. Lubi centrum, nie lubi brzegu." },
      { title: "Drzemka", text: "Po partii zrób przerwę. Mózg musi się zregenerować, tak jak kot." },
    ],
    dialogues: G(
      ["Miau! Zagramy?", "Mrrr... chcesz pograć?", "Miau miau! (To znaczy: ruch, człowieku.)"],
      ["Mrrr! Dobry ruch.", "Miau! Podoba mi się!", "Purr... brawo."],
      ["Miau?! To była mysz, nie skoczek!", "Pssst! Zły ruch.", "Mrrr... nie."],
      ["Miau! Wygrałem! (Idę spać.)", "Mat. Miau."],
      ["Miau?! Wygrałeś! Nagroda: smaczki.", "Mrrr, przegrałem. Dobry człowiek."],
      ["Remis. Miau.", "Mrr... remis. Drzemka?"],
      ["Chroń swoje figury! Miau.", "Kontroluj centrum jak kot dywan.", "Nie bój się wymian."],
      ["Chcę tuńczyka.", "Miau miau miau.", "Zrzucę ci figurę z szachownicy. Żartuję."],
    ),
  },
  {
    ...BOTS.find((b) => b.id === "torta-olek")!,
    trainer: true,
    title: "Nie umie uczyć",
    canPlay: true,
    canTeach: false,
    specialty: "Brak. Naprawdę.",
    about: "Nie umie grać, nie umie uczyć i ma 100 Elo. Ale ma ogromne serce i tort.",
    lessons: [
      { title: "Lekcja nr 1", text: "Eee... figury są takie kolorowe. Czarne i białe. Tort. Nie wiem." },
      { title: "Lekcja nr 2", text: "Koń chodzi jak litera L. Albo T. Albo tort." },
      { title: "Lekcja nr 3", text: "Nie umiem uczyć. Mam tort. Chcesz kawałek?" },
    ],
    dialogues: G(
      ["Eee... cześć! Ja nie umiem grać. Ale zagram!", "Siema! Mam tort. A ty masz szachy?", "Hej... która figura to ta z krzyżykiem?"],
      ["Wow, to dobry ruch? Chyba tak!", "O! Super! Nie wiem czemu, ale super!", "Ale ty jesteś dobry! Tort dla ciebie."],
      ["Chyba... nie wiem, ale to wygląda źle?", "Ups. Chyba. Nie wiem.", "Eee... figura sobie poszła?"],
      ["Wygrałem?! Serio?! Wow, to przypadek.", "Mat? Co to mat? Aha. Wygrałem!"],
      ["No tak, przegrałem. Nic dziwnego.", "Ty wygrałeś. Ja mam tort."],
      ["Remis? Czyli nikt nie przegrał? Super!", "Remis. Chyba."],
      ["Wiesz... figury ruszaj do przodu. Chyba.", "Pionki to takie małe figurki.", "Nie umiem doradzać. Ale tort pomaga."],
      ["Lubię tort. Ty też?", "Skoczek skacze, a ja nie.", "Chcesz tort?"],
    ),
  },
  {
    id: "dawid-czerw",
    name: "Dawid Czerw",
    elo: 0,
    country: "🇵🇱",
    tagline: "Nie gram. Uczę. I opowiadam.",
    style: "Tylko teoria – z nim nie można grać",
    trainer: true,
    face: { skin: "#f1cdae", hair: "#5a3a22", hairStyle: "short", glasses: true, beard: "stubble", mouth: "smile", bg: ["#00b09b", "#96c93d"], extra: "scarf" },
    title: "Wykładowca teorii",
    canPlay: false,
    canTeach: true,
    specialty: "Teoria, strategia i historia szachów",
    about: "Trener-teoretyk. Nie siada do gry, za to wytłumaczy każdy aspekt szachów. Z Dawidem nie można zagrać partii.",
    lessons: [
      { title: "Struktura pionowa", text: "Pionki są duszą szachów (Philidor). Zmieniaj strukturę pionów tylko, gdy wiesz po co." },
      { title: "Słabe pola", text: "Pole, którego nie może bronić pionek, jest słabym polem. Postaw tam skoczka." },
      { title: "Wymiana figur", text: "Gdy masz przewagę materialną – wymieniaj. Gdy atakujesz – unikaj wymian obrońców." },
      { title: "Linie otwarte", text: "Wieże kochają otwarte linie. Zajmij je, zanim zrobi to rywal." },
    ],
    dialogues: G(
      ["Cześć! Dziś teoria – nie gram, ale chętnie opowiem.", "Witaj. Przygotuj notes – lekcja się zaczyna.", "Dzień dobry. Z Dawidem się nie gra, z Dawidem się uczy."],
      ["Dobrze, to zgodne z zasadami.", "Dokładnie tak! Struktura dobra.", "Bardzo poprawnie."],
      ["Hmm, zerknij na strukturę pionową.", "To pole było słabe.", "Zastanów się nad planem."],
      ["Skończone. Przeanalizujmy plan.", "Teoria wygrywa."],
      ["Gratuluję zwycięstwa!", "Brawo, realizacja planu."],
      ["Remis - też wynik.", "Równowaga."],
      ["Zajmij otwartą linię wieżą.", "Szukaj słabych pól.", "Poprawiaj najsłabszą figurę."],
      ["Szachy są piękne w swojej logice.", "Czytam książki szachowe do poduszki.", "Czy wiesz, kto wymyślił roszadę?"],
    ),
  },
];

export const TRAINER_ORDER = ["ojciec-mateusz", "magnus", "hikaru", "jan-duda", "levy-rozman", "donald-tusk", "london", "mittens", "dawid-czerw", "torta-olek"];

export const trainerById = (id?: string | null) => TRAINERS.find((t) => t.id === id);
export const botById = (id?: string | null) => BOTS.find((b) => b.id === id) ?? TRAINERS.find((t) => t.id === id);
export const PLAYABLE_BOTS: Bot[] = [...BOTS].sort((a, b) => a.elo - b.elo);

/** Generyczne cytaty dla zwykłych botów */
export function botLine(botId: string, kind: keyof Dialogues): string {
  const tr = trainerById(botId);
  const pool = tr ? tr.dialogues[kind] : GENERIC[kind];
  return pool[Math.floor(Math.random() * pool.length)];
}

const GENERIC: Dialogues = {
  greet: ["Powodzenia! Zaczynajmy.", "Gotowy? Biali zaczynają.", "Zagrajmy uczciwą partię."],
  goodMove: ["Niezły ruch!", "Hmm, dobre.", "Podoba mi się to posunięcie."],
  badMove: ["To chyba nie był najlepszy ruch...", "Hmm, zaskoczyłeś mnie. Negatywnie.", "Uważaj na swoje figury."],
  win: ["Dobra partia! Zagrajmy jeszcze raz.", "Wygrałem – ale nie poddawaj się!"],
  lose: ["Brawo! Zasłużona wygrana.", "Przegrałem. Gratulacje!"],
  draw: ["Remis. Uczciwie.", "Podział punktu."],
  tips: ["Kontroluj centrum.", "Rozwijaj figury przed atakiem.", "Zrób roszadę wcześnie."],
  chat: ["Miło się gra.", "Szachy są super.", "Dobra pozycja!"],
};

export function eloTier(elo: number) {
  if (elo < 400) return "Początkujący";
  if (elo < 800) return "Nowicjusz";
  if (elo < 1200) return "Amator";
  if (elo < 1600) return "Klubowy";
  if (elo < 2000) return "Zaawansowany";
  if (elo < 2400) return "Ekspert";
  if (elo < 2800) return "Mistrz";
  return "Legenda";
}
