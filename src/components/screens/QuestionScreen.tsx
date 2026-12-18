"use client";

import { useEffect } from "react";
import { useTimeLeft } from "@/lib/useTimeLeft";
import { sfx } from "@/lib/sounds";
import { AnswerOption, type AnswerState } from "../game/AnswerOption";
import { FiftyFiftyButton } from "../game/FiftyFiftyButton";
import { QuestionHeading } from "../game/QuestionHeading";
import { ScoreBadge, TopBar } from "../game/TopBar";
import { WaitingCard } from "../game/WaitingCard";
import { TimerRing } from "../ui/TimerRing";
import { findMe, type ScreenProps } from "./types";

export function QuestionScreen({ room, snap }: ScreenProps) {
  const me = findMe({ room, snap });
  const timeLeftMs = useTimeLeft(room.deadline);
  const seconds = Math.ceil(timeLeftMs / 1000);
  const mine = room.myAnswer?.qIndex === snap.qIndex ? room.myAnswer.choice : null;
  const locked = mine !== null || timeLeftMs <= 0;
  const q = snap.question!;
  const removed = room.fifty?.qIndex === snap.qIndex ? (room.fifty.removed ?? []) : [];
  const fiftyUsed = room.fifty !== null || me?.usedFifty === true;

  // Tick-tock in the last 5 seconds, until you answer.
  useEffect(() => {
    if (!locked && seconds > 0 && seconds <= 5) sfx.tick();
  }, [seconds, locked]);

  function stateFor(i: number): AnswerState {
    if (removed.includes(i)) return "removed";
    if (mine === i) return "picked";
    return locked ? "locked" : "idle";
  }

  function pick(i: number) {
    sfx.pop();
    room.answer(i);
  }

  return (
    <div className="flex flex-1 flex-col gap-4 lg:gap-6">
      <TopBar
        onLeave={room.leave}
        center={<TimerRing timeLeftMs={timeLeftMs} />}
        right={<ScoreBadge score={me?.score ?? 0} />}
      />

      <div className="flex flex-1 flex-col justify-center gap-4 lg:gap-8">
        <QuestionHeading number={snap.qIndex + 1} total={snap.total} text={q.text} />

        <div className="mx-auto grid w-full max-w-5xl gap-3 sm:grid-cols-2 lg:gap-4">
          {q.options.map((option, i) => (
            <div key={option} className="motion-safe:animate-pop-in" style={{ animationDelay: `${i * 70}ms` }}>
              <AnswerOption index={i} label={option} state={stateFor(i)} onSelect={() => pick(i)} />
            </div>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="flex min-h-16 items-end justify-center">
        {locked ? (
          <WaitingCard snap={snap} answered={mine !== null} />
        ) : (
          <FiftyFiftyButton
            used={fiftyUsed}
            onUse={() => {
              sfx.pop();
              room.takeFiftyFifty();
            }}
          />
        )}
      </div>
    </div>
  );
}
