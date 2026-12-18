"use client";

import { useState, type FormEvent } from "react";
import { QUESTIONS_PER_GAME } from "@/lib/trivia";
import type { TriviaRoom } from "@/lib/useTriviaRoom";
import { sfx } from "@/lib/sounds";
import { ModeCard } from "../game/ModeCard";
import { PrimaryButton } from "../ui/Button";
import { ShowTicker } from "../ui/ShowTicker";

const RULES = [
  { emoji: "⏱️", text: "15 seconds a question" },
  { emoji: "⚡", text: "Faster = more points" },
  { emoji: "🎯", text: "One 50/50 lifeline" },
  { emoji: "👥", text: "Play with friends live" },
];

export function HomeScreen({ room }: { room: TriviaRoom }) {
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [mode, setMode] = useState<"host" | "join" | null>(null);

  const nameOk = name.trim().length > 0;
  const pinOk = /^\d{6}$/.test(pin);

  function choose(next: "host" | "join") {
    sfx.pop();
    setMode(next);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!nameOk) return;
    if (mode === "host") room.createRoom(name);
    if (mode === "join" && pinOk) room.joinRoom(pin, name);
  }

  return (
    <div className="grid flex-1 content-center items-center gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
      {/* Welcome */}
      <section className="flex flex-col gap-4 text-center text-white motion-safe:animate-rise lg:gap-5 lg:text-left">
        <div className="flex items-center justify-center gap-3 lg:justify-start">
          <span aria-hidden className="text-6xl drop-shadow-xl motion-safe:animate-float lg:text-7xl">
            📺
          </span>
          <p className="font-display text-3xl font-extrabold text-yellow-300 drop-shadow lg:text-4xl" lang="ar" dir="rtl">
            يلا نلعب!
          </p>
        </div>
        <h1 className="font-display text-5xl leading-[0.95] font-extrabold drop-shadow-lg sm:text-6xl lg:text-7xl">
          Kuwaiti TV
          <span className="block bg-linear-to-r from-yellow-200 via-pink-200 to-sky-200 bg-clip-text text-transparent">
            Trivia
          </span>
        </h1>
        <p className="mx-auto max-w-md text-lg font-semibold text-white/85 lg:mx-0">
          From <em>Darb Al Zalag</em> to <em>Iftah Ya Simsim</em>: how well do you know the shows we grew up
          with? {QUESTIONS_PER_GAME} questions, one winner.
        </p>
        <ul className="mx-auto flex max-w-lg flex-wrap justify-center gap-2 lg:mx-0 lg:justify-start">
          {RULES.map((r) => (
            <li
              key={r.text}
              className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold ring-1 ring-white/25"
            >
              <span aria-hidden>{r.emoji}</span>
              {r.text}
            </li>
          ))}
        </ul>
        <div className="hidden lg:block">
          <ShowTicker />
        </div>
      </section>

      {/* Form */}
      <form
        onSubmit={submit}
        className="flex flex-col gap-3 rounded-[2rem] bg-white p-5 shadow-2xl shadow-indigo-950/40 motion-safe:animate-pop-in sm:p-6"
      >
        <h2 className="font-display text-3xl font-extrabold text-rose-500">Let&apos;s Play</h2>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-bold text-indigo-950">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            placeholder="e.g. Hussain"
            autoComplete="nickname"
            className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-2.5 text-lg font-bold text-indigo-950 outline-none placeholder:font-semibold placeholder:text-indigo-300 focus:border-indigo-400"
          />
        </label>

        <ModeCard
          active={mode === "host"}
          onSelect={() => choose("host")}
          gradient="from-rose-400 to-orange-300"
          emoji="👑"
          level="Host"
          title="Create a game"
          subtitle="Get a PIN and invite your friends"
        />

        <ModeCard
          active={mode === "join"}
          onSelect={() => choose("join")}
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
              className="mt-3 w-full rounded-xl bg-white/95 px-4 py-2.5 text-center font-display text-2xl font-extrabold tracking-[0.3em] text-indigo-700 outline-none placeholder:tracking-normal placeholder:text-indigo-300 focus:ring-3 focus:ring-yellow-300"
            />
          )}
        </ModeCard>

        {room.error && (
          <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">
            {room.error}
          </p>
        )}

        <div className="mt-1">
          <PrimaryButton type="submit" disabled={!mode || !nameOk || (mode === "join" && !pinOk)}>
            {mode === "join" ? "Join game 🎮" : mode === "host" ? "Create game 👑" : "Choose an option above"}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}
