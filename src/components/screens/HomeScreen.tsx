"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { preloadBackup } from "@/lib/backup";
import { fetchCategories, OPENTDB_CATEGORIES, type Category } from "@/lib/opentdb";
import {
  DEFAULT_SETTINGS,
  MY_CATEGORIES,
  QUESTION_COUNTS,
  SOURCES,
  type GameSettings,
} from "@/lib/questionSource";
import { DIFFICULTIES } from "@/lib/trivia";
import type { SoloGame } from "@/lib/useSoloGame";
import { sfx } from "@/lib/sounds";
import { PrimaryButton } from "../ui/Button";
import { KuwaitFlag, UKFlag } from "../ui/Flag";
import { ShowTicker } from "../ui/ShowTicker";

const RULES = [
  { emoji: "⏱️", text: "15 seconds a question" },
  { emoji: "⚡", text: "Faster = more points" },
  { emoji: "🎯", text: "One 50/50 lifeline" },
  { emoji: "🗂️", text: "24 categories" },
];

/** One-tap topics for AI questions. The player can still type anything. */
const QUICK_TOPICS = [
  { emoji: "⚽", en: "Sports", ar: "رياضة" },
  { emoji: "🏛️", en: "History", ar: "تاريخ" },
  { emoji: "🎬", en: "Movies", ar: "أفلام" },
  { emoji: <KuwaitFlag />, en: "Kuwait", ar: "الكويت" },
  { emoji: "🔬", en: "Science", ar: "علوم" },
  { emoji: "🎵", en: "Music", ar: "موسيقى" },
  { emoji: "🌍", en: "Geography", ar: "جغرافيا" },
  { emoji: "🐾", en: "Animals", ar: "حيوانات" },
];

const LANGUAGES = [
  { id: "en", label: <><UKFlag /> English</> },
  { id: "ar", label: <><KuwaitFlag /> العربية</> },
] as const;

const DIFFICULTY_LABELS = { easy: "😊 Easy", medium: "🤔 Medium", hard: "🔥 Hard" } as const;

export function HomeScreen({ game }: { game: SoloGame }) {
  const [name, setName] = useState(game.lastName);
  const [settings, setSettings] = useState<GameSettings>(game.settings ?? DEFAULT_SETTINGS);
  const [liveCategories, setLiveCategories] = useState<Category[]>(OPENTDB_CATEGORIES);
  const nameOk = name.trim().length > 0;
  const topicOk = settings.source !== "ai" || settings.topic.trim().length >= 2;
  const ready = nameOk && topicOk;

  // Ask the server for its category list (the built-in copy is used until then, or if it fails).
  useEffect(() => {
    let cancelled = false;
    void fetchCategories().then((list) => {
      if (!cancelled) setLiveCategories(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Preload the saved copy for this choice, so it's ready if Open Trivia DB (or the internet) drops.
  useEffect(() => {
    if (settings.source === "live") preloadBackup(settings.categoryId, settings.difficulty);
  }, [settings.source, settings.categoryId, settings.difficulty]);

  const categories = settings.source === "mine" ? MY_CATEGORIES : liveCategories;

  function update(change: Partial<GameSettings>) {
    sfx.pop();
    setSettings((s) => {
      const next = { ...s, ...change };
      // A category that the new source doesn't have becomes "Any category".
      const list = next.source === "mine" ? MY_CATEGORIES : liveCategories;
      if (next.categoryId !== null && !list.some((c) => c.id === next.categoryId)) next.categoryId = null;
      return next;
    });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    sfx.pop();
    game.start(name, { ...settings, topic: settings.topic.trim() });
  }

  return (
    <div className="grid flex-1 content-center items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
      {/* Welcome */}
      <section className="flex flex-col gap-4 text-center text-white motion-safe:animate-rise lg:gap-5 lg:text-left">
        <div className="flex items-center justify-center gap-3 lg:justify-start">
          <span aria-hidden className="text-6xl drop-shadow-xl motion-safe:animate-float lg:text-7xl">
            🧠
          </span>
          <p className="font-display text-3xl font-extrabold text-yellow-300 drop-shadow lg:text-4xl" lang="ar" dir="rtl">
            يلا نلعب!
          </p>
        </div>
        <h1 className="font-display text-5xl leading-[0.95] font-extrabold drop-shadow-lg sm:text-6xl lg:text-7xl">
          Trivia
          <span className="block bg-linear-to-r from-yellow-200 via-pink-200 to-sky-200 bg-clip-text text-transparent">
            Live
          </span>
        </h1>
        <p className="mx-auto max-w-md text-lg font-semibold text-white/85 lg:mx-0">
          Pick a topic and a level, then race the clock. How high can you score?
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

      {/* Game setup */}
      <form
        onSubmit={submit}
        className="flex flex-col gap-3 rounded-[2rem] bg-white p-5 shadow-2xl shadow-indigo-950/40 motion-safe:animate-pop-in sm:p-6 lg:max-h-full lg:overflow-y-auto"
      >
        <label className="flex flex-col gap-1">
          <span className="text-sm font-bold text-indigo-950">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 20))}
            placeholder="e.g. Hussain"
            autoComplete="nickname"
            autoFocus
            className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-2 text-lg font-bold text-indigo-950 outline-none placeholder:font-semibold placeholder:text-indigo-300 focus:border-indigo-400"
          />
        </label>

        <OptionGroup label="Questions">
          {SOURCES.map((s) => (
            <Choice
              key={s.id}
              active={settings.source === s.id}
              onSelect={() => update({ source: s.id })}
              title={`${s.emoji} ${s.label}`}
              subtitle={s.blurb}
            />
          ))}
        </OptionGroup>

        {settings.source === "ai" ? (
          <div className="flex flex-col gap-1.5">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-bold text-indigo-950">Topic (anything you like)</span>
              <input
                value={settings.topic}
                onChange={(e) => setSettings((s) => ({ ...s, topic: e.target.value.slice(0, 80) }))}
                placeholder="e.g. Kuwaiti history, Formula 1, Harry Potter"
                dir="auto"
                className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-2 font-bold text-indigo-950 outline-none placeholder:font-semibold placeholder:text-indigo-300 focus:border-indigo-400"
              />
            </label>
            <div role="group" aria-label="Quick topics" className="flex flex-wrap gap-1.5">
              {QUICK_TOPICS.map((qt) => {
                const t = { emoji: qt.emoji, topic: qt[settings.language] };
                const active = settings.topic.trim().toLowerCase() === t.topic.toLowerCase();
                return (
                  <button
                    key={t.topic}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      sfx.pop();
                      setSettings((s) => ({ ...s, topic: t.topic }));
                    }}
                    className={`rounded-full px-2.5 py-1 text-xs font-extrabold transition ${
                      active
                        ? "bg-indigo-500 text-white shadow"
                        : "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-100 hover:bg-indigo-100"
                    }`}
                  >
                    {t.emoji} {t.topic}
                  </button>
                );
              })}
            </div>
            <OptionGroup label="Language">
              {LANGUAGES.map((l) => (
                <Choice
                  key={l.id}
                  active={settings.language === l.id}
                  onSelect={() => {
                    sfx.pop();
                    // Swap a one-tap topic into the new language too.
                    setSettings((s) => {
                      const quick = QUICK_TOPICS.find((q) => q[s.language] === s.topic.trim());
                      return { ...s, language: l.id, topic: quick ? quick[l.id] : s.topic };
                    });
                  }}
                  title={l.label}
                />
              ))}
            </OptionGroup>
          </div>
        ) : (
          <label className="flex flex-col gap-1">
            <span className="text-sm font-bold text-indigo-950">Category</span>
            <select
              value={settings.categoryId ?? ""}
              onChange={(e) => update({ categoryId: e.target.value === "" ? null : Number(e.target.value) })}
              className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-3 py-2 font-bold text-indigo-950 outline-none focus:border-indigo-400"
            >
              <option value="">🎲 Any category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <OptionGroup label="Difficulty">
          {DIFFICULTIES.map((d) => (
            <Choice
              key={d}
              active={settings.difficulty === d}
              onSelect={() => update({ difficulty: d })}
              title={DIFFICULTY_LABELS[d]}
            />
          ))}
        </OptionGroup>

        <OptionGroup label="How many questions">
          {QUESTION_COUNTS.map((n) => (
            <Choice key={n} active={settings.amount === n} onSelect={() => update({ amount: n })} title={String(n)} />
          ))}
        </OptionGroup>

        <div className="mt-1">
          <PrimaryButton type="submit" disabled={!ready}>
            {!nameOk ? "Type your name to start" : !topicOk ? "Type a topic to start" : "Start game ▶"}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}

/** A labelled row of choices (radio-style buttons). */
function OptionGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-bold text-indigo-950">{label}</legend>
      <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-2">
        {children}
      </div>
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
  title: ReactNode;
  subtitle?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-1.5 text-center transition ${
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
