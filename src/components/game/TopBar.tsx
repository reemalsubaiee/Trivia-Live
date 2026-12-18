import type { ReactNode } from "react";
import { IconButton } from "../ui/Button";
import { Pill } from "../ui/Pill";
import { SoundToggle } from "../ui/SoundToggle";

/** The row at the top of every game screen: ✕ to leave and sound, something in the middle, a badge on the right. */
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
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <div className="flex items-center gap-2">
        <IconButton label="Leave game" onClick={onLeave}>
          ✕
        </IconButton>
        <SoundToggle />
      </div>
      <div className="flex justify-center">{center}</div>
      <div className="flex justify-end">
        <Pill>{right}</Pill>
      </div>
    </div>
  );
}

/** The "⭐ 1550" score shown in the top bar during a game. */
export function ScoreBadge({ score }: { score: number }) {
  return (
    <>
      <span aria-hidden>⭐</span>
      <span className="font-display text-lg tabular-nums">{score}</span>
    </>
  );
}
