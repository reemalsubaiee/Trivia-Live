"use client";

import { useEffect } from "react";
import { sfx } from "@/lib/sounds";
import { AnswerOption, type AnswerState } from "../game/AnswerOption";
import { HostAction } from "../game/HostAction";
import { Leaderboard } from "../game/Leaderboard";
import { ResultBanner } from "../game/ResultBanner";
import { ScoreBadge, TopBar } from "../game/TopBar";
import { Card } from "../ui/Card";
import { Confetti } from "../ui/Confetti";
import { findMe, type ScreenProps } from "./types";

export function RevealScreen({ room, snap }: ScreenProps) {
  const me = findMe({ room, snap });
  const correct = snap.correctIndex!;
  const myChoice = me?.lastChoice ?? null;
  const gotIt = myChoice === correct;
  const isLast = snap.qIndex + 1 >= snap.total;

  useEffect(() => {
    if (gotIt) sfx.correct();
    else sfx.wrong();
  }, [gotIt]);

  function stateFor(i: number): AnswerState {
    if (i === correct) return "correct";
    return i === myChoice ? "wrong" : "faded";
  }

  return (
    <div className="flex flex-1 flex-col gap-4 lg:gap-5">
      {gotIt && <Confetti pieces={50} />}

      <TopBar
        onLeave={room.leave}
        center={
          <span className="font-display text-lg font-bold text-white/85">
            Question {snap.qIndex + 1} of {snap.total}
          </span>
        }
        right={<ScoreBadge score={me?.score ?? 0} />}
      />

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-6">
        <div className="flex flex-col justify-center gap-3">
          <ResultBanner answered={myChoice !== null} correct={gotIt} points={me?.lastGain ?? 0} />
          <p className="text-center font-display text-lg font-bold text-white/90 lg:text-left" dir="auto">
            {snap.question!.text}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {snap.question!.options.map((option, i) => (
              <AnswerOption key={option} index={i} label={option} state={stateFor(i)} compact />
            ))}
          </div>
        </div>

        <Card title="🏆 Leaderboard" className="max-h-[45dvh] motion-safe:animate-rise lg:max-h-full lg:self-center">
          <Leaderboard players={snap.players} meId={room.me?.id} showGain limit={5} />
        </Card>
      </div>

      <div className="mx-auto w-full max-w-md">
        <HostAction
          isHost={room.role === "host"}
          onClick={room.next}
          label={isLast ? "See final results 🏆" : "Next question ▶"}
          waitingText="Waiting for the host…"
        />
      </div>
    </div>
  );
}
