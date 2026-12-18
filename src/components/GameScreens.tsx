"use client";

import type { TriviaRoom } from "@/lib/useTriviaRoom";
import type { GameSnapshot } from "@/lib/trivia";
import { Avatar, IconButton, Leaderboard, Pill, PrimaryButton, TimerRing, useTimeLeft } from "./ui";

type ScreenProps = { room: TriviaRoom; snap: GameSnapshot };

function myScore(room: TriviaRoom, snap: GameSnapshot) {
  return snap.players.find((p) => p.id === room.me?.id)?.score ?? 0;
}

function TopBar({ room, snap, center }: ScreenProps & { center?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <IconButton label="Leave game" onClick={room.leave}>
        ✕
      </IconButton>
      {center}
      <Pill>
        <span aria-hidden>⭐</span>
        <span className="tabular-nums">{myScore(room, snap)}</span>
      </Pill>
    </div>
  );
}

// ---------- lobby ----------

export function LobbyScreen({ room, snap }: ScreenProps) {
  const isHost = room.role === "host";
  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <IconButton label="Leave game" onClick={room.leave}>
          ✕
        </IconButton>
        <Pill>{snap.players.length} joined</Pill>
      </div>

      <div className="text-center text-white">
        <p className="font-bold text-white/80">Game PIN</p>
        <p className="mt-1 text-6xl font-extrabold tracking-[0.15em] tabular-nums drop-shadow">
          {room.pin}
        </p>
        <p className="mt-2 font-semibold text-white/80">
          {isHost
            ? "Friends open this site, tap “Join a game” and enter the PIN."
            : "You're in! Waiting for the host to start…"}
        </p>
      </div>

      <ul className="flex flex-col gap-2 rounded-[2rem] bg-white p-4 shadow-2xl shadow-indigo-950/30">
        {snap.players.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-indigo-50 px-4 py-3">
            <Avatar name={p.name} />
            <span className="flex-1 truncate font-bold text-indigo-950">
              {p.name}
              {p.id === room.me?.id && (
                <span className="ml-1 text-sm font-semibold text-indigo-400">(you)</span>
              )}
            </span>
            {p.isHost && <span className="text-sm font-bold text-rose-500">👑 Host</span>}
          </li>
        ))}
      </ul>

      <div className="mt-auto">
        {isHost ? (
          <PrimaryButton onClick={room.startGame}>
            Start game{snap.players.length === 1 ? " (just you)" : ""} ▶
          </PrimaryButton>
        ) : (
          <p className="animate-pulse text-center font-bold text-white/80">Get ready…</p>
        )}
      </div>
    </div>
  );
}

// ---------- question ----------

export function QuestionScreen({ room, snap }: ScreenProps) {
  const timeLeftMs = useTimeLeft(room.deadline);
  const mine = room.myAnswer?.qIndex === snap.qIndex ? room.myAnswer.choice : null;
  const locked = mine !== null || timeLeftMs <= 0;
  const q = snap.question!;
  const removed = room.fifty?.qIndex === snap.qIndex ? (room.fifty.removed ?? []) : [];
  const fiftyUsed =
    room.fifty !== null || snap.players.find((p) => p.id === room.me?.id)?.usedFifty === true;

  return (
    <div className="flex flex-1 flex-col gap-6">
      <TopBar room={room} snap={snap} center={<TimerRing timeLeftMs={timeLeftMs} />} />

      <div className="text-white">
        <p className="font-bold text-white/75">
          Question {snap.qIndex + 1} of {snap.total}
        </p>
        <h2 className="mt-2 text-2xl leading-snug font-extrabold sm:text-3xl" dir="auto">
          {q.text}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {q.options.map((option, i) => {
          const picked = mine === i;
          if (removed.includes(i)) {
            return (
              <div
                key={option}
                aria-label={`${option} (removed by 50/50)`}
                className="rounded-2xl border-2 border-dashed border-white/30 px-12 py-4 text-center text-lg font-extrabold text-white/35 line-through"
              >
                {option}
              </div>
            );
          }
          return (
            <button
              key={option}
              type="button"
              disabled={locked}
              onClick={() => room.answer(i)}
              className={`relative cursor-pointer rounded-2xl px-12 py-4 text-center text-lg font-extrabold shadow-lg shadow-indigo-950/15 transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-default ${
                picked
                  ? "bg-linear-to-r from-yellow-300 to-lime-300 text-indigo-950"
                  : locked
                    ? "bg-white/50 text-indigo-700/60"
                    : "bg-white text-indigo-700 hover:-translate-y-0.5 hover:shadow-xl"
              }`}
            >
              {option}
              {picked && <span className="absolute top-1/2 right-5 -translate-y-1/2">✓</span>}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-auto min-h-24">
        {locked ? (
          <WaitingCard snap={snap} answered={mine !== null} />
        ) : (
          <button
            type="button"
            onClick={room.takeFiftyFifty}
            disabled={fiftyUsed}
            className="mx-auto flex cursor-pointer items-center gap-2 rounded-full bg-white/15 px-5 py-3 font-extrabold text-white ring-2 ring-white/40 transition hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="rounded-full bg-yellow-300 px-2 py-0.5 text-sm text-indigo-950">50/50</span>
            {fiftyUsed ? "50/50 used" : "Remove 2 wrong answers (once per game)"}
          </button>
        )}
      </div>
    </div>
  );
}

function WaitingCard({ snap, answered }: { snap: GameSnapshot; answered: boolean }) {
  const others = snap.players.filter((p) => !p.answered);
  return (
    <div className="rounded-3xl bg-white/15 p-4 text-center text-white ring-1 ring-white/25 backdrop-blur">
      <p className="text-lg font-extrabold">{answered ? "Answer locked in! 🔒" : "Time's up! ⏰"}</p>
      <p className="font-semibold text-white/85">
        Waiting for everyone… {snap.answeredCount} of {snap.expectedCount} answered
      </p>
      {others.length > 0 && others.length <= 6 && (
        <p className="mt-1 truncate text-sm text-white/70">
          Still thinking: {others.map((p) => p.name).join(", ")}
        </p>
      )}
    </div>
  );
}

// ---------- reveal ----------

export function RevealScreen({ room, snap }: ScreenProps) {
  const me = snap.players.find((p) => p.id === room.me?.id);
  const correct = snap.correctIndex!;
  const q = snap.question!;
  const answered = me?.lastChoice !== null && me?.lastChoice !== undefined;
  const right = answered && me?.lastChoice === correct;
  const isLast = snap.qIndex + 1 >= snap.total;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <TopBar
        room={room}
        snap={snap}
        center={
          <span className="font-bold text-white/80">
            Question {snap.qIndex + 1} of {snap.total}
          </span>
        }
      />

      <div
        className={`rounded-3xl p-5 text-center text-white shadow-lg ${right ? "bg-emerald-500" : "bg-rose-500"}`}
        aria-live="polite"
      >
        <p className="text-3xl font-extrabold">
          {right ? "Correct! 🎉" : answered ? "Wrong answer 😬" : "Too slow! ⏰"}
        </p>
        <p className="mt-1 text-lg font-bold text-white/90">
          {right ? `+${me?.lastGain} points` : "+0 points"}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {q.options.map((option, i) => {
          const isCorrect = i === correct;
          const isMine = me?.lastChoice === i;
          return (
            <div
              key={option}
              className={`relative rounded-2xl px-12 py-3 text-center font-extrabold ${
                isCorrect
                  ? "bg-emerald-400 text-white"
                  : isMine
                    ? "bg-rose-400 text-white"
                    : "bg-white/40 text-indigo-900/50"
              }`}
            >
              {option}
              {(isCorrect || isMine) && (
                <span className="absolute top-1/2 right-5 -translate-y-1/2">{isCorrect ? "✓" : "✗"}</span>
              )}
            </div>
          );
        })}
      </div>

      <section className="rounded-[2rem] bg-white p-4 shadow-2xl shadow-indigo-950/30">
        <h3 className="mb-3 px-1 text-lg font-extrabold text-rose-500">Leaderboard</h3>
        <Leaderboard players={snap.players} meId={room.me?.id} showGain limit={5} />
      </section>

      <div className="mt-auto">
        {room.role === "host" ? (
          <PrimaryButton onClick={room.next}>
            {isLast ? "See final results 🏆" : "Next question ▶"}
          </PrimaryButton>
        ) : (
          <p className="text-center font-bold text-white/80">Waiting for the host…</p>
        )}
      </div>
    </div>
  );
}

// ---------- final ----------

const PODIUM = [
  { place: 1, height: "h-32", color: "from-yellow-300 to-amber-400", order: "order-2" },
  { place: 2, height: "h-24", color: "from-slate-200 to-slate-300", order: "order-1" },
  { place: 3, height: "h-16", color: "from-orange-300 to-orange-400", order: "order-3" },
];

export function FinalScreen({ room, snap }: ScreenProps) {
  const ranked = [...snap.players].sort((a, b) => b.score - a.score);
  const myRank = ranked.findIndex((p) => p.id === room.me?.id);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <IconButton label="Leave game" onClick={room.leave}>
          ✕
        </IconButton>
        <Pill>Game over</Pill>
      </div>

      <div className="text-center text-white">
        <h2 className="text-4xl font-extrabold">🏆 Final results</h2>
        {myRank >= 0 && (
          <p className="mt-1 text-lg font-bold text-white/85">
            You finished #{myRank + 1} of {ranked.length}
          </p>
        )}
      </div>

      <div className="flex items-end justify-center gap-3">
        {PODIUM.map(({ place, height, color, order }) => {
          const p = ranked[place - 1];
          if (!p) return null;
          return (
            <div key={place} className={`flex w-28 flex-col items-center gap-2 ${order}`}>
              <Avatar name={p.name} />
              <span className="w-full truncate text-center font-extrabold text-white">{p.name}</span>
              <div
                className={`flex w-full flex-col items-center justify-start rounded-t-2xl bg-linear-to-b pt-2 ${height} ${color}`}
              >
                <span className="text-2xl font-extrabold text-indigo-950">{place}</span>
                <span className="text-sm font-bold text-indigo-950/70 tabular-nums">{p.score}</span>
              </div>
            </div>
          );
        })}
      </div>

      <section className="rounded-[2rem] bg-white p-4 shadow-2xl shadow-indigo-950/30">
        <Leaderboard players={snap.players} meId={room.me?.id} />
      </section>

      <div className="mt-auto flex flex-col gap-3">
        {room.role === "host" ? (
          <PrimaryButton onClick={room.backToLobby}>Play again 🔁</PrimaryButton>
        ) : (
          <p className="text-center font-bold text-white/80">
            The host can start a new round. Stay here to play again!
          </p>
        )}
      </div>
    </div>
  );
}
