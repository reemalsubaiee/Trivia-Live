"use client";

import type { ReactNode } from "react";
import { useSoloGame } from "@/lib/useSoloGame";
import { FinalScreen } from "./screens/FinalScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { QuestionScreen } from "./screens/QuestionScreen";
import { RevealScreen } from "./screens/RevealScreen";
import { PrimaryButton } from "./ui/Button";
import { FloatingBackground } from "./ui/FloatingBackground";

export function TriviaApp() {
  return (
    <>
      <FloatingBackground />
      {/* On laptops the game fills exactly one screen. */}
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-1 flex-col px-4 py-4 sm:px-6 lg:h-dvh lg:min-h-0 lg:px-8 lg:py-5">
        <CurrentScreen />
      </div>
    </>
  );
}

function CurrentScreen(): ReactNode {
  const game = useSoloGame();
  const snap = game.snapshot;

  if (!game.me) return <HomeScreen game={game} />;

  if (game.error) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 text-center text-white motion-safe:animate-pop-in">
        <span aria-hidden className="text-7xl">
          📡
        </span>
        <div>
          <h2 className="font-display text-4xl font-extrabold">Couldn&apos;t load questions</h2>
          <p className="mt-2 font-semibold text-white/85">{game.error}</p>
        </div>
        <PrimaryButton onClick={game.playAgain}>Try again 🔁</PrimaryButton>
        <button onClick={game.leave} className="font-bold text-white/80 underline-offset-4 hover:underline">
          Back to start
        </button>
      </div>
    );
  }

  if (!snap) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-white">
        <span aria-hidden className="text-7xl motion-safe:animate-bounce">
          📺
        </span>
        <p className="font-display text-2xl font-extrabold">Loading fresh questions…</p>
      </div>
    );
  }

  switch (snap.phase) {
    case "question":
      return <QuestionScreen key={snap.qIndex} room={game} snap={snap} />;
    case "reveal":
      return <RevealScreen key={`reveal-${snap.qIndex}`} room={game} snap={snap} />;
    case "final":
      return <FinalScreen room={game} snap={snap} />;
    default:
      return null;
  }
}
