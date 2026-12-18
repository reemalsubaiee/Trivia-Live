import type { GameSnapshot } from "@/lib/trivia";
import { Avatar } from "../ui/Avatar";

/** Shown after you answer (or time runs out) while the others are still answering. */
export function WaitingCard({ snap, answered }: { snap: GameSnapshot; answered: boolean }) {
  const others = snap.players.filter((p) => !p.answered);
  return (
    <div className="mx-auto flex max-w-xl items-center gap-4 rounded-3xl bg-white/15 px-5 py-3 text-white ring-1 ring-white/25 backdrop-blur motion-safe:animate-pop-in">
      <span aria-hidden className="text-4xl">
        {answered ? "🔒" : "⏰"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl font-extrabold">
          {answered ? "Answer locked in!" : "Time's up!"}
        </p>
        <p className="flex items-center gap-1 font-semibold text-white/85">
          Waiting for everyone {snap.answeredCount}/{snap.expectedCount}
          <span aria-hidden className="inline-flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1.5 rounded-full bg-white motion-safe:animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </span>
        </p>
      </div>
      {others.length > 0 && (
        <div className="flex -space-x-2" title={`Still thinking: ${others.map((p) => p.name).join(", ")}`}>
          {others.slice(0, 5).map((p) => (
            <Avatar key={p.id} name={p.name} />
          ))}
        </div>
      )}
    </div>
  );
}
