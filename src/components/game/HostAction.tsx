import type { ReactNode } from "react";
import { PrimaryButton } from "../ui/Button";

/**
 * The bottom of a screen: the host gets a button (Start, Next, Play again),
 * everyone else sees a waiting message.
 */
export function HostAction({
  isHost,
  label,
  onClick,
  waitingText,
  pulse,
}: {
  isHost: boolean;
  label: ReactNode;
  onClick: () => void;
  waitingText: string;
  /** Gently pulse the waiting message. */
  pulse?: boolean;
}) {
  return (
    <div className="mt-auto">
      {isHost ? (
        <PrimaryButton onClick={onClick}>{label}</PrimaryButton>
      ) : (
        <p className={`text-center font-bold text-white/80 ${pulse ? "animate-pulse" : ""}`}>
          {waitingText}
        </p>
      )}
    </div>
  );
}
