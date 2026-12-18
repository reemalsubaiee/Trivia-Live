import type { GameSnapshot } from "@/lib/trivia";

/** Shown after you answer (or time runs out) while the others are still answering. */
export function WaitingCard({ snap, answered }: { snap: GameSnapshot; answered: boolean }) {
  const others = snap.players.filter((p) => !p.answered);
  return (
    <div className="rounded-3xl bg-white/15 p-4 text-center text-white ring-1 ring-white/25 backdrop-blur">
      <p className="text-lg font-extrabold">{answered ? "Answer locked in! 🔒" : "Time's up! ⏰"}</p>
      <p className="font-semibold text-white/85">
        Waiting for everyone… {snap.answeredCount} of {snap.expectedCount} answered
      </p>
      {others.length > 0 && others.length <= 6 && (
        <p className="mt-1 truncate text-sm text-white/70">
          Still thinking: {others.map((p) => p.name).join(", ")}
        </p>
      )}
    </div>
  );
}
