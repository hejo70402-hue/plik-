"use client";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { AVATARS } from "@/lib/ratings";
import { useAuth } from "@/components/AuthProvider";
import { Avatar, type PublicUser } from "@/components/ui";
import { BOTS } from "@/lib/bots";
import { Face } from "@/components/Face";

export function AuthScreen() {
  const { authed } = useAuth();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState("♞");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr("");
    try {
      const r = await api<{ token: string; user: PublicUser }>(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        body: { username, password, avatar },
      });
      authed(r.token, r.user);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Błąd");
      setBusy(false);
    }
  }

  const showcase = [BOTS[0], BOTS[3], BOTS.find((b) => b.id === "witty-alien")!, BOTS.find((b) => b.id === "hikaru")!, BOTS.find((b) => b.id === "magnus")!, BOTS[BOTS.length - 1]];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center gap-10 px-4 py-10 lg:flex-row">
      <div className="max-w-md text-center lg:text-left">
        <div className="mb-3 text-6xl anim-float">♛</div>
        <h1 className="h-title text-5xl sm:text-6xl">Szachowa Arena</h1>
        <p className="mt-4 text-lg text-slate-300">
          Zagraj z botami od <b className="text-amber-200">100</b> do <b className="text-amber-200">3200</b> Elo, ucz się od 10 trenerów, rozwiązuj zadania i wspinaj się po ligach.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
          {showcase.map((b) => (
            <Face key={b.id} spec={b.face} size={56} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs text-slate-400 lg:justify-start">
          <span className="chip">💎 4 ligi</span>
          <span className="chip">🧩 Zagadka dnia</span>
          <span className="chip">🔍 Przegląd partii</span>
          <span className="chip">🏰 Kluby</span>
        </div>
      </div>

      <form onSubmit={submit} className="card w-full max-w-md p-6">
        <div className="mb-5 grid grid-cols-2 rounded-xl bg-black/30 p-1 text-sm font-semibold">
          {(["register", "login"] as const).map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => {
                setMode(m);
                setErr("");
              }}
              className={`rounded-lg py-2 transition ${mode === m ? "bg-gradient-to-b from-amber-200 to-amber-400 text-slate-900" : "text-slate-300 hover:text-white"}`}
            >
              {m === "register" ? "Załóż konto" : "Zaloguj się"}
            </button>
          ))}
        </div>

        {mode === "register" && (
          <div className="mb-4">
            <div className="mb-2 flex items-center gap-3">
              <Avatar emoji={avatar} size={52} ring="#f5c451" />
              <div>
                <div className="text-sm font-semibold">Zdjęcie profilowe</div>
                <div className="text-xs text-slate-400">Wybierz figurę, emotkę lub ikonę plików</div>
              </div>
            </div>
            <div className="grid max-h-32 grid-cols-8 gap-1.5 overflow-auto rounded-xl bg-black/25 p-2">
              {AVATARS.map((a) => (
                <button type="button" key={a} onClick={() => setAvatar(a)} className={`rounded-lg p-1 transition hover:bg-white/10 ${avatar === a ? "bg-amber-300/25 ring-1 ring-amber-300" : ""}`}>
                  <Avatar emoji={a} size={30} />
                </button>
              ))}
            </div>
          </div>
        )}

        <label className="mb-1 block text-xs font-semibold text-slate-400">Nazwa gracza</label>
        <input className="input mb-3" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="np. SzachistaPL" autoComplete="username" maxLength={20} />
        <label className="mb-1 block text-xs font-semibold text-slate-400">Hasło</label>
        <input className="input mb-1" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="min. 4 znaki" autoComplete={mode === "register" ? "new-password" : "current-password"} />
        <p className="mb-4 text-[11px] text-slate-500">
          {mode === "register" ? "Zapamiętaj hasło – będzie potrzebne, gdy zalogujesz się na innym urządzeniu lub w innej przeglądarce." : "Na nowym urządzeniu zaloguj się nazwą i hasłem swojego konta."}
        </p>

        {err && <div className="mb-3 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{err}</div>}
        <button className="btn-gold w-full py-3" disabled={busy || !username.trim() || !password}>
          {busy ? "Chwileczkę..." : mode === "register" ? "Utwórz konto i zagraj ♟️" : "Zaloguj się"}
        </button>
        <p className="mt-4 text-center text-xs text-slate-400">
          {mode === "register" ? (
            <>Masz już konto? <button type="button" className="font-semibold text-amber-200 underline" onClick={() => setMode("login")}>Zaloguj się</button></>
          ) : (
            <>Nie masz konta? <button type="button" className="font-semibold text-amber-200 underline" onClick={() => setMode("register")}>Załóż je</button></>
          )}
        </p>
        <p className="mt-3 text-center text-xs text-slate-500">Na start masz 100 Elo w każdej kategorii.</p>
      </form>
    </div>
  );
}
