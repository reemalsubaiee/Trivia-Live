import { AnswerOption, type AnswerState } from "../game/AnswerOption";
import { HostAction } from "../game/HostAction";
import { Leaderboard } from "../game/Leaderboard";
import { ResultBanner } from "../game/ResultBanner";
import { ScoreBadge, TopBar } from "../game/TopBar";
import { Card } from "../ui/Card";
import { findMe, type ScreenProps } from "./types";

export function RevealScreen({ room, snap }: ScreenProps) {
  const me = findMe({ room, snap });
  const correct = snap.correctIndex!;
  const myChoice = me?.lastChoice ?? null;
  const isLast = snap.qIndex + 1 >= snap.total;

  function stateFor(i: number): AnswerState {
    if (i === correct) return "correct";
    return i === myChoice ? "wrong" : "faded";
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <TopBar
        onLeave={room.leave}
        center={
          <span className="font-bold text-white/80">
            Question {snap.qIndex + 1} of {snap.total}
          </span>
        }
        right={<ScoreBadge score={me?.score ?? 0} />}
      />

      <ResultBanner
        answered={myChoice !== null}
        correct={myChoice === correct}
        points={me?.lastGain ?? 0}
      />

      <div className="flex flex-col gap-2">
        {snap.question!.options.map((option, i) => (
          <AnswerOption key={option} label={option} state={stateFor(i)} compact />
        ))}
      </div>

      <Card title="Leaderboard">
        <Leaderboard players={snap.players} meId={room.me?.id} showGain limit={5} />
      </Card>

      <HostAction
        isHost={room.role === "host"}
        onClick={room.next}
        label={isLast ? "See final results 🏆" : "Next question ▶"}
        waitingText="Waiting for the host…"
      />
    </div>
  );
}
