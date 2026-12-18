"use client";

import { useTimeLeft } from "@/lib/useTimeLeft";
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
  const mine = room.myAnswer?.qIndex === snap.qIndex ? room.myAnswer.choice : null;
  const locked = mine !== null || timeLeftMs <= 0;
  const q = snap.question!;
  const removed = room.fifty?.qIndex === snap.qIndex ? (room.fifty.removed ?? []) : [];
  const fiftyUsed = room.fifty !== null || me?.usedFifty === true;

  function stateFor(i: number): AnswerState {
    if (removed.includes(i)) return "removed";
    if (mine === i) return "picked";
    return locked ? "locked" : "idle";
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <TopBar
        onLeave={room.leave}
        center={<TimerRing timeLeftMs={timeLeftMs} />}
        right={<ScoreBadge score={me?.score ?? 0} />}
      />

      <QuestionHeading number={snap.qIndex + 1} total={snap.total} text={q.text} />

      <div className="flex flex-col gap-3">
        {q.options.map((option, i) => (
          <AnswerOption
            key={option}
            label={option}
            state={stateFor(i)}
            onSelect={() => room.answer(i)}
          />
        ))}
      </div>

      <div aria-live="polite" className="mt-auto min-h-24">
        {locked ? (
          <WaitingCard snap={snap} answered={mine !== null} />
        ) : (
          <FiftyFiftyButton used={fiftyUsed} onUse={room.takeFiftyFifty} />
        )}
      </div>
    </div>
  );
}
