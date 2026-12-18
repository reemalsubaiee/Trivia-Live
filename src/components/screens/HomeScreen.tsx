"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { QUESTIONS_PER_GAME } from "@/lib/trivia";
import { SOURCES, type Source } from "@/lib/questionSource";
import type { SoloGame } from "@/lib/useSoloGame";
import { sfx } from "@/lib/sounds";
import { PrimaryButton } from "../ui/Button";
import { ShowTicker } from "../ui/ShowTicker";

const RULES = [
  { emoji: "⏱️", text: "15 seconds a question" },
  { emoji: "⚡", text: "Faster = more points" },
  { emoji: "🎯", text: "One 50/50 lifeline" },
  { emoji: "📡", text: "New questions every game" },
];

export function HomeScreen({ game }: { game: SoloGame }) {
  const [name, setName] = useState("");
  const [source, setSource] = useState<Source>("live");
  const nameOk = name.trim().length > 0;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!nameOk) return;
    sfx.pop();
    game.start(name, source);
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
          TV
          <span className="block bg-linear-to-r from-yellow-200 via-pink-200 to-sky-200 bg-clip-text text-transparent">
            Trivia
          </span>
        </h1>
        <p className="mx-auto max-w-md text-lg font-semibold text-white/85 lg:mx-0">
          Sitcoms, cartoons, dramas and game shows: how well do you know your TV? {QUESTIONS_PER_GAME} brand-new
          questions every game. How high can you score?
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
        className="flex flex-col gap-4 rounded-[2rem] bg-white p-5 shadow-2xl shadow-indigo-950/40 motion-safe:animate-pop-in sm:p-6"
      >
        <h2 className="font-display text-3xl font-extrabold text-rose-500">Let&apos;s Play</h2>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-bold text-indigo-950">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            placeholder="e.g. Hussain"
            autoComplete="nickname"
            autoFocus
            className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-2.5 text-lg font-bold text-indigo-950 outline-none placeholder:font-semibold placeholder:text-indigo-300 focus:border-indigo-400"
          />
        </label>

        <OptionGroup label="Questions">
          {SOURCES.map((s) => (
            <Choice
              key={s.id}
              active={source === s.id}
              onSelect={() => {
                sfx.pop();
                setSource(s.id);
              }}
              title={`${s.emoji} ${s.label}`}
              subtitle={s.blurb}
            />
          ))}
        </OptionGroup>

        <PrimaryButton type="submit" disabled={!nameOk}>
          {nameOk ? "Start game ▶" : "Type your name to start"}
        </PrimaryButton>
      </form>
    </div>
  );
}

/** A labelled row of choices (radio-style buttons). */
function OptionGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-bold text-indigo-950">{label}</legend>
      <div className="grid auto-cols-fr grid-flow-col gap-2">{children}</div>
    </fieldset>
  );
}

/** One choice in an OptionGroup. */
function Choice({
  active,
  onSelect,
  title,
  subtitle,
}: {
  active: boolean;
  onSelect: () => void;
  title: string;
  subtitle?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 text-center transition ${
        active
          ? "border-indigo-500 bg-indigo-500 text-white shadow-lg shadow-indigo-500/30"
          : "border-indigo-100 bg-indigo-50/60 text-indigo-950 hover:border-indigo-300"
      }`}
    >
      <span className="font-display text-base leading-tight font-extrabold">{title}</span>
      {subtitle && (
        <span className={`text-xs font-semibold ${active ? "text-white/85" : "text-indigo-900/60"}`}>{subtitle}</span>
      )}
    </button>
  );
}
