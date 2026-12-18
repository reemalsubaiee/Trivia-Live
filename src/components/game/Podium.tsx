import type { PlayerView } from "@/lib/trivia";
import { Avatar } from "../ui/Avatar";

const STEPS = [
  { place: 1, height: "h-36 lg:h-44", color: "from-yellow-200 to-amber-400", order: "order-2", delay: "[animation-delay:0.6s]", medal: "🥇" },
  { place: 2, height: "h-28 lg:h-32", color: "from-slate-100 to-slate-300", order: "order-1", delay: "[animation-delay:0.3s]", medal: "🥈" },
  { place: 3, height: "h-20 lg:h-24", color: "from-orange-200 to-orange-400", order: "order-3", delay: "[animation-delay:0s]", medal: "🥉" },
];

/** The top 3 players on a podium (2nd, 1st, 3rd from left to right), rising up one by one. */
export function Podium({ ranked }: { ranked: PlayerView[] }) {
  return (
    <div className="flex items-end justify-center gap-3">
      {STEPS.map(({ place, height, color, order, delay, medal }) => {
        const p = ranked[place - 1];
        if (!p) return null;
        return (
          <div key={place} className={`flex w-28 flex-col items-center gap-1.5 lg:w-36 ${order}`}>
            <div className={`relative motion-safe:animate-pop-in ${delay}`}>
              {place === 1 && (
                <span aria-hidden className="absolute -top-7 left-1/2 -translate-x-1/2 text-3xl motion-safe:animate-float">
                  👑
                </span>
              )}
              <Avatar name={p.name} size={place === 1 ? "lg" : "md"} />
            </div>
            <span className="w-full truncate text-center font-display text-lg font-extrabold text-white">
              {p.name}
            </span>
            <div
              className={`flex w-full origin-bottom flex-col items-center rounded-t-2xl bg-linear-to-b pt-2 shadow-xl motion-safe:animate-grow-up ${height} ${color} ${delay}`}
            >
              <span className="text-3xl">{medal}</span>
              <span className="font-display text-xl font-extrabold text-indigo-950 tabular-nums">{p.score}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
