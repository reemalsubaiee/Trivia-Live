"use client";

import { useState, type FormEvent } from "react";
import type { TriviaRoom } from "@/lib/useTriviaRoom";

export function HomeScreen({ room }: { room: TriviaRoom }) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [mode, setMode] = useState<"host" | "join" | null>(null);

  const nameOk = name.trim().length > 0;
  const pinOk = /^\d{6}$/.test(pin);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!nameOk) return;
    if (mode === "host") room.createRoom(name);
    if (mode === "join" && pinOk) room.joinRoom(pin, name);
  }

  return (
    <div className="flex flex-1 flex-col rounded-[2rem] bg-white p-6 shadow-2xl shadow-indigo-950/30 sm:p-8">
      <header className="mb-6">
        <p className="text-sm font-bold uppercase tracking-widest text-indigo-400">
          Kuwaiti TV Shows 📺
        </p>
        <h1 className="mt-1 text-4xl font-extrabold text-rose-500">Let&apos;s Play</h1>
        <p className="mt-1 font-semibold text-slate-400">
          5 questions · 15 seconds each · answer fast to score more
        </p>
      </header>

      <form onSubmit={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-bold text-indigo-950">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            placeholder="e.g. Hussain"
            autoComplete="nickname"
            className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/50 px-4 py-3 text-lg font-bold text-indigo-950 outline-none placeholder:font-semibold placeholder:text-indigo-300 focus:border-indigo-400"
          />
        </label>

        <ModeCard
          active={mode === "host"}
          onSelect={() => setMode("host")}
          gradient="from-rose-400 to-orange-300"
          emoji="👑"
          level="Host"
          title="Create a game"
          subtitle="Get a PIN and invite your friends"
        />

        <ModeCard
          active={mode === "join"}
          onSelect={() => setMode("join")}
          gradient="from-indigo-500 to-sky-400"
          emoji="🎮"
          level="Player"
          title="Join a game"
          subtitle="Enter the 6-digit PIN from your host"
        >
          {mode === "join" && (
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              placeholder="Game PIN"
              aria-label="Game PIN"
              autoFocus
              className="mt-3 w-full rounded-xl bg-white/95 px-4 py-3 text-center text-2xl font-extrabold tracking-[0.3em] text-indigo-700 outline-none placeholder:tracking-normal placeholder:text-indigo-300 focus:ring-3 focus:ring-yellow-300"
            />
          )}
        </ModeCard>

        {room.error && (
          <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">
            {room.error}
          </p>
        )}

        <button
          type="submit"
          disabled={!mode || !nameOk || (mode === "join" && !pinOk)}
          className="mt-2 cursor-pointer rounded-2xl bg-linear-to-r from-violet-500 to-indigo-500 px-6 py-4 text-lg font-extrabold text-white shadow-lg shadow-indigo-500/30 transition hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
        >
          {mode === "join" ? "Join game" : mode === "host" ? "Create game" : "Choose an option"}
        </button>
      </form>
    </div>
  );
}

function ModeCard({
  active,
  onSelect,
  gradient,
  emoji,
  level,
  title,
  subtitle,
  children,
}: {
  active: boolean;
  onSelect: () => void;
  gradient: string;
  emoji: string;
  level: string;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-linear-to-r p-5 text-white shadow-lg transition ${gradient} ${active ? "ring-4 ring-yellow-300" : "opacity-90 hover:opacity-100"}`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex w-full cursor-pointer items-start gap-3 text-left outline-none"
      >
        <span className="flex size-8 items-center justify-center rounded-lg border-2 border-white/70 text-sm font-extrabold">
          {active ? "✓" : ""}
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold text-white/85">{level}</span>
          <span className="block text-2xl font-extrabold">{title}</span>
          <span className="block text-sm font-semibold text-white/85">{subtitle}</span>
        </span>
        <span aria-hidden className="text-5xl drop-shadow-md">
          {emoji}
        </span>
      </button>
      {children}
    </div>
  );
}
