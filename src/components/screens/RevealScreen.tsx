"use client";

import { useEffect } from "react";
import { useT } from "@/lib/i18n";
import { MAX_POINTS } from "@/lib/trivia";
import { sfx } from "@/lib/sounds";
import { AnswerOption, type AnswerState } from "../game/AnswerOption";
import { QuestionTags } from "../game/QuestionHeading";
import { HostAction } from "../game/HostAction";
import { ResultBanner } from "../game/ResultBanner";
import { ScoreBadge, TopBar } from "../game/TopBar";
import { Card } from "../ui/Card";
import { Confetti } from "../ui/Confetti";
import { findMe, type ScreenProps } from "./types";

export function RevealScreen({ room, snap }: ScreenProps) {
  const { t } = useT();
  const me = findMe({ room, snap });
  const correct = snap.correctIndex!;
  const myChoice = me?.lastChoice ?? null;
  const gotIt = myChoice === correct;
  const isLast = snap.qIndex + 1 >= snap.total;
  const done = snap.qIndex + 1;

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
            {t("questionOf", { n: done, total: snap.total })}
          </span>
        }
        right={<ScoreBadge score={me?.score ?? 0} />}
      />

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-6">
        <div className="flex flex-col justify-center gap-3">
          <ResultBanner answered={myChoice !== null} correct={gotIt} points={me?.lastGain ?? 0} />
          <div className="lg:[&>div]:justify-start">
            <QuestionTags
              category={snap.question!.category}
              difficulty={snap.question!.difficulty}
              origin={room.origin}
            />
          </div>
          <p className="text-center font-display text-lg font-bold text-white/90 lg:text-start" dir="auto">
            {snap.question!.text}
          </p>
          {snap.question!.explanation && (
            <p
              dir="auto"
              className="flex items-start gap-2 rounded-2xl bg-white/90 px-4 py-2 text-sm font-bold text-indigo-950 shadow-lg motion-safe:animate-pop-in lg:text-base"
            >
              <span aria-hidden>💡</span>
              <span>{snap.question!.explanation}</span>
            </p>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {snap.question!.options.map((option, i) => (
              <AnswerOption key={option} index={i} label={option} state={stateFor(i)} compact />
            ))}
          </div>
        </div>

        <Card title={t("yourScore")} className="motion-safe:animate-rise lg:self-center">
          <div className="flex flex-col items-center gap-3 py-2 text-center">
            <p className="font-display text-6xl font-extrabold text-indigo-600 tabular-nums">
              {(me?.score ?? 0).toLocaleString()}
            </p>
            <p className="font-bold text-indigo-900/70">
              {t("soFar", { c: room.correctCount, done, best: (done * MAX_POINTS).toLocaleString() })}
            </p>
            <div className="flex gap-1.5" aria-hidden>
              {Array.from({ length: snap.total }, (_, i) => (
                <span
                  key={i}
                  className={`h-2.5 w-8 rounded-full ${i < done ? "bg-yellow-400" : "bg-indigo-100"}`}
                />
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mx-auto w-full max-w-md">
        <HostAction
          isHost
          onClick={room.next}
          label={isLast ? t("seeFinal") : t("nextQuestion")}
          waitingText=""
        />
      </div>
    </div>
  );
}
