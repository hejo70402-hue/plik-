export type Stats = {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  checkmates: number;
  maxBotBeaten: number;
  winStreak: number;
  puzzlesSolved: number;
  mate1: number;
  mate2: number;
  mate3: number;
  dailySolved: number;
  analyses: number;
  openings: number;
  lessons: number;
  checkersWins: number;
  fourpWins: number;
  dummiesWins: number;
  friends: number;
  clubs: number;
  peak: number;
  bullet: number;
  blitz: number;
  rapid: number;
  customGames: number;
};

export const emptyStats = (): Stats => ({
  games: 0, wins: 0, losses: 0, draws: 0, checkmates: 0, maxBotBeaten: 0, winStreak: 0, puzzlesSolved: 0,
  mate1: 0, mate2: 0, mate3: 0, dailySolved: 0, analyses: 0, openings: 0, lessons: 0, checkersWins: 0,
  fourpWins: 0, dummiesWins: 0, friends: 0, clubs: 0, peak: 100, bullet: 100, blitz: 100, rapid: 100, customGames: 0,
});

export type Achievement = { id: string; icon: string; name: string; desc: string; test: (s: Stats) => boolean; progress?: (s: Stats) => [number, number] };

const cnt = (get: (s: Stats) => number, goal: number) => (s: Stats): [number, number] => [Math.min(get(s), goal), goal];

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-game", icon: "♟️", name: "Pierwszy ruch", desc: "Zagraj swoją pierwszą partię.", test: (s) => s.games >= 1, progress: cnt((s) => s.games, 1) },
  { id: "games-10", icon: "🎮", name: "Weteran szachownicy", desc: "Zagraj 10 partii.", test: (s) => s.games >= 10, progress: cnt((s) => s.games, 10) },
  { id: "games-50", icon: "🏟️", name: "Maratończyk", desc: "Zagraj 50 partii.", test: (s) => s.games >= 50, progress: cnt((s) => s.games, 50) },
  { id: "first-win", icon: "🏅", name: "Pierwsze zwycięstwo", desc: "Wygraj partię z botem.", test: (s) => s.wins >= 1, progress: cnt((s) => s.wins, 1) },
  { id: "wins-10", icon: "🥇", name: "Seria zwycięzcy", desc: "Wygraj 10 partii.", test: (s) => s.wins >= 10, progress: cnt((s) => s.wins, 10) },
  { id: "streak-3", icon: "🔥", name: "Gorąca passa", desc: "Wygraj 3 partie z rzędu.", test: (s) => s.winStreak >= 3, progress: cnt((s) => s.winStreak, 3) },
  { id: "mate", icon: "👑", name: "Szach i mat!", desc: "Zamatuj bota.", test: (s) => s.checkmates >= 1, progress: cnt((s) => s.checkmates, 1) },
  { id: "draw", icon: "🤝", name: "Pokojowy", desc: "Zremisuj partię.", test: (s) => s.draws >= 1, progress: cnt((s) => s.draws, 1) },
  { id: "beat-1000", icon: "🎯", name: "Powyżej tysiąca", desc: "Pokonaj bota 1000+ Elo.", test: (s) => s.maxBotBeaten >= 1000, progress: cnt((s) => s.maxBotBeaten, 1000) },
  { id: "beat-2000", icon: "⚔️", name: "Pogromca mistrzów", desc: "Pokonaj bota 2000+ Elo.", test: (s) => s.maxBotBeaten >= 2000, progress: cnt((s) => s.maxBotBeaten, 2000) },
  { id: "beat-3000", icon: "🌌", name: "Niemożliwe", desc: "Pokonaj bota 3000+ Elo.", test: (s) => s.maxBotBeaten >= 3000, progress: cnt((s) => s.maxBotBeaten, 3000) },
  { id: "elo-500", icon: "📈", name: "500 Elo", desc: "Osiągnij 500 Elo.", test: (s) => s.peak >= 500, progress: cnt((s) => s.peak, 500) },
  { id: "elo-1000", icon: "🚀", name: "1000 Elo", desc: "Osiągnij 1000 Elo.", test: (s) => s.peak >= 1000, progress: cnt((s) => s.peak, 1000) },
  { id: "elo-1500", icon: "💫", name: "1500 Elo", desc: "Osiągnij 1500 Elo.", test: (s) => s.peak >= 1500, progress: cnt((s) => s.peak, 1500) },
  { id: "elo-2000", icon: "💎", name: "Liga Diamentowa", desc: "Osiągnij 2000 Elo.", test: (s) => s.peak >= 2000, progress: cnt((s) => s.peak, 2000) },
  { id: "title-im", icon: "🎖️", name: "Tytuł IM", desc: "Osiągnij 2400 Elo i zdobądź tytuł IM.", test: (s) => s.peak >= 2400, progress: cnt((s) => s.peak, 2400) },
  { id: "title-gm", icon: "🏆", name: "Tytuł GM", desc: "Osiągnij 2700 Elo i zdobądź tytuł GM.", test: (s) => s.peak >= 2700, progress: cnt((s) => s.peak, 2700) },
  { id: "puzzle-1", icon: "🧩", name: "Łamigłówka", desc: "Rozwiąż pierwsze zadanie.", test: (s) => s.puzzlesSolved >= 1, progress: cnt((s) => s.puzzlesSolved, 1) },
  { id: "puzzle-10", icon: "🧠", name: "Taktyk", desc: "Rozwiąż 10 zadań.", test: (s) => s.puzzlesSolved >= 10, progress: cnt((s) => s.puzzlesSolved, 10) },
  { id: "puzzle-30", icon: "🔮", name: "Mistrz zadań", desc: "Rozwiąż 30 zadań.", test: (s) => s.puzzlesSolved >= 30, progress: cnt((s) => s.puzzlesSolved, 30) },
  { id: "daily", icon: "📅", name: "Zagadka dnia", desc: "Rozwiąż turbo trudną zagadkę dnia.", test: (s) => s.dailySolved >= 1, progress: cnt((s) => s.dailySolved, 1) },
  { id: "analysis", icon: "🔍", name: "Analityk", desc: "Przeanalizuj swoją pierwszą partię.", test: (s) => s.analyses >= 1, progress: cnt((s) => s.analyses, 1) },
  { id: "opening-1", icon: "📖", name: "Uczeń debiutów", desc: "Wytrenuj swoje pierwsze otwarcie.", test: (s) => s.openings >= 1, progress: cnt((s) => s.openings, 1) },
  { id: "opening-5", icon: "📚", name: "Biblioteka debiutów", desc: "Wytrenuj 5 różnych otwarć.", test: (s) => s.openings >= 5, progress: cnt((s) => s.openings, 5) },
  { id: "lesson", icon: "🎓", name: "Pilny uczeń", desc: "Przeczytaj 3 lekcje u trenerów.", test: (s) => s.lessons >= 3, progress: cnt((s) => s.lessons, 3) },
  { id: "checkers", icon: "⚫", name: "Warcabista", desc: "Wygraj w warcaby.", test: (s) => s.checkersWins >= 1, progress: cnt((s) => s.checkersWins, 1) },
  { id: "fourp", icon: "🎪", name: "Szachy w czwórkę", desc: "Wygraj w szachy dla 4 osób.", test: (s) => s.fourpWins >= 1, progress: cnt((s) => s.fourpWins, 1) },
  { id: "dummies", icon: "🤪", name: "Debil pro", desc: "Wygraj w szachy dla debili.", test: (s) => s.dummiesWins >= 1, progress: cnt((s) => s.dummiesWins, 1) },
  { id: "custom", icon: "🧪", name: "Szalony naukowiec", desc: "Zagraj partię z własnym ustawieniem figur.", test: (s) => s.customGames >= 1, progress: cnt((s) => s.customGames, 1) },
  { id: "friend", icon: "🫂", name: "Mam znajomego", desc: "Dodaj pierwszego znajomego.", test: (s) => s.friends >= 1, progress: cnt((s) => s.friends, 1) },
  { id: "club", icon: "🏰", name: "Klubowicz", desc: "Dołącz do klubu lub załóż własny.", test: (s) => s.clubs >= 1, progress: cnt((s) => s.clubs, 1) },
];

export type Quest = { id: string; icon: string; name: string; desc: string; goal: number; get: (s: Stats) => number; reward: string };
export const QUESTS: Quest[] = [
  { id: "q-play", icon: "🎮", name: "Rozgrzewka", desc: "Zagraj 3 partie z botami.", goal: 3, get: (s) => s.games, reward: "+50 XP" },
  { id: "q-win", icon: "🏅", name: "Pierwsza krew", desc: "Wygraj 3 partie.", goal: 3, get: (s) => s.wins, reward: "+100 XP" },
  { id: "q-mate1", icon: "🎯", name: "Mat w 1 ruchu", desc: "Rozwiąż 5 zadań: mat w 1.", goal: 5, get: (s) => s.mate1, reward: "+80 XP" },
  { id: "q-mate2", icon: "🧩", name: "Mat w 2 ruchach", desc: "Rozwiąż 5 zadań: mat w 2.", goal: 5, get: (s) => s.mate2, reward: "+150 XP" },
  { id: "q-mate3", icon: "🧠", name: "Mat w 3+ ruchach", desc: "Rozwiąż 3 zadania: mat w 3 lub więcej.", goal: 3, get: (s) => s.mate3, reward: "+300 XP" },
  { id: "q-analyse", icon: "🔍", name: "Detektyw szachowy", desc: "Przeanalizuj 2 partie.", goal: 2, get: (s) => s.analyses, reward: "+60 XP" },
  { id: "q-opening", icon: "📖", name: "Debiutant", desc: "Wytrenuj 3 różne otwarcia.", goal: 3, get: (s) => s.openings, reward: "+120 XP" },
  { id: "q-lesson", icon: "🎓", name: "Lekcje trenerów", desc: "Przeczytaj 5 lekcji.", goal: 5, get: (s) => s.lessons, reward: "+60 XP" },
  { id: "q-strong", icon: "⚔️", name: "Pokonaj silniejszego", desc: "Pokonaj bota z 1500+ Elo.", goal: 1500, get: (s) => s.maxBotBeaten, reward: "+400 XP" },
  { id: "q-variants", icon: "🎪", name: "Szachowy dziwak", desc: "Wygraj w warcaby, szachy 4-osobowe i szachy dla debili (3).", goal: 3, get: (s) => Math.min(1, s.checkersWins) + Math.min(1, s.fourpWins) + Math.min(1, s.dummiesWins), reward: "+200 XP" },
];
