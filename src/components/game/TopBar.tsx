import type { ReactNode } from "react";
import { IconButton } from "../ui/Button";
import { Pill } from "../ui/Pill";

/** The row at the top of every game screen: ✕ to leave, something in the middle, a badge on the right. */
export function TopBar({
  onLeave,
  center,
  right,
}: {
  onLeave: () => void;
  center?: ReactNode;
  right: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <IconButton label="Leave game" onClick={onLeave}>
        ✕
      </IconButton>
      {center}
      <Pill>{right}</Pill>
    </div>
  );
}

/** The "⭐ 1550" score shown in the top bar during a game. */
export function ScoreBadge({ score }: { score: number }) {
  return (
    <>
      <span aria-hidden>⭐</span>
      <span className="tabular-nums">{score}</span>
    </>
  );
}
