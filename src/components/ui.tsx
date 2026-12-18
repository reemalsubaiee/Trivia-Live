"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QUESTION_TIME_MS, type PlayerView } from "@/lib/trivia";

/** Milliseconds left until `deadline`, refreshed ~10 times a second. */
export function useTimeLeft(deadline: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (deadline === null) return;
    const tick = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(tick);
  }, [deadline]);
  return deadline === null ? 0 : Math.max(0, deadline - now);
}

export function TimerRing({ timeLeftMs }: { timeLeftMs: number }) {
  const seconds = Math.ceil(timeLeftMs / 1000);
  const fraction = timeLeftMs / QUESTION_TIME_MS;
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const urgent = seconds <= 5;

  return (
    <div
      className="relative size-16"
      role="timer"
      aria-label={`${seconds} seconds left`}
    >
      <svg viewBox="0 0 64 64" className="size-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={urgent ? "#fda4af" : "white"}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className="transition-[stroke-dashoffset] duration-100 ease-linear"
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center text-xl font-extrabold tabular-nums ${urgent ? "text-rose-200" : "text-white"}`}
      >
        {String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="w-full cursor-pointer rounded-2xl bg-white px-6 py-4 text-lg font-extrabold text-indigo-600 shadow-lg shadow-indigo-900/20 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
    >
      {children}
    </button>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-sm font-bold text-white ring-1 ring-white/25">
      {children}
    </span>
  );
}

export function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-lg font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300"
    >
      {children}
    </button>
  );
}

const MEDALS = ["🥇", "🥈", "🥉"];

export function Leaderboard({
  players,
  meId,
  showGain,
  limit,
}: {
  players: PlayerView[];
  meId: string | undefined;
  showGain?: boolean;
  limit?: number;
}) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const shown = limit ? ranked.slice(0, limit) : ranked;
  const myRank = ranked.findIndex((p) => p.id === meId);

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">
        {shown.map((p, i) => (
          <LeaderRow key={p.id} player={p} rank={i} isMe={p.id === meId} showGain={showGain} />
        ))}
      </ol>
      {limit && myRank >= limit && (
        <ol start={myRank + 1} className="mt-1 border-t border-indigo-100 pt-3">
          <LeaderRow player={ranked[myRank]} rank={myRank} isMe showGain={showGain} />
        </ol>
      )}
    </div>
  );
}

function LeaderRow({
  player,
  rank,
  isMe,
  showGain,
}: {
  player: PlayerView;
  rank: number;
  isMe: boolean;
  showGain?: boolean;
}) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${isMe ? "bg-yellow-100 ring-2 ring-yellow-300" : "bg-indigo-50"}`}
    >
      <span className="w-7 text-center text-lg font-extrabold text-indigo-400">
        {MEDALS[rank] ?? rank + 1}
      </span>
      <Avatar name={player.name} />
      <span className="flex-1 truncate font-bold text-indigo-950">
        {player.name}
        {isMe && <span className="ml-1 text-sm font-semibold text-indigo-400">(you)</span>}
        {player.isHost && <span className="ml-1 text-sm" title="Host">👑</span>}
      </span>
      {showGain && player.lastGain > 0 && (
        <span className="text-sm font-bold text-emerald-500">+{player.lastGain}</span>
      )}
      <span className="font-extrabold tabular-nums text-indigo-600">{player.score}</span>
    </li>
  );
}

const AVATAR_COLORS = [
  "from-rose-400 to-orange-300",
  "from-sky-400 to-indigo-400",
  "from-violet-400 to-fuchsia-300",
  "from-emerald-400 to-teal-300",
  "from-amber-400 to-yellow-300",
];

export function Avatar({ name }: { name: string }) {
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br text-sm font-extrabold text-white ${AVATAR_COLORS[hash % AVATAR_COLORS.length]}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
