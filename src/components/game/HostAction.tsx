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
  disabled,
  error,
}: {
  isHost: boolean;
  label: ReactNode;
  onClick: () => void;
  waitingText: string;
  /** Gently pulse the waiting message. */
  pulse?: boolean;
  /** Grey out the host's button (e.g. while questions are loading). */
  disabled?: boolean;
  /** A problem to show the host above the button. */
  error?: string | null;
}) {
  return (
    <div className="mt-auto flex flex-col gap-2">
      {isHost && error && (
        <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-2 text-center text-sm font-bold text-rose-600">
          {error}
        </p>
      )}
      {isHost ? (
        <PrimaryButton onClick={onClick} disabled={disabled}>
          {label}
        </PrimaryButton>
      ) : (
        <p className={`text-center font-bold text-white/80 ${pulse ? "animate-pulse" : ""}`}>
          {waitingText}
        </p>
      )}
    </div>
  );
}
