import type { PlayerView } from "@/lib/trivia";
import { Avatar } from "../ui/Avatar";

const STEPS = [
  { place: 1, height: "h-32", color: "from-yellow-300 to-amber-400", order: "order-2" },
  { place: 2, height: "h-24", color: "from-slate-200 to-slate-300", order: "order-1" },
  { place: 3, height: "h-16", color: "from-orange-300 to-orange-400", order: "order-3" },
];

/** The top 3 players on a podium (2nd, 1st, 3rd from left to right). */
export function Podium({ ranked }: { ranked: PlayerView[] }) {
  return (
    <div className="flex items-end justify-center gap-3">
      {STEPS.map(({ place, height, color, order }) => {
        const p = ranked[place - 1];
        if (!p) return null;
        return (
          <div key={place} className={`flex w-28 flex-col items-center gap-2 ${order}`}>
            <Avatar name={p.name} />
            <span className="w-full truncate text-center font-extrabold text-white">{p.name}</span>
            <div
              className={`flex w-full flex-col items-center justify-start rounded-t-2xl bg-linear-to-b pt-2 ${height} ${color}`}
            >
              <span className="text-2xl font-extrabold text-indigo-950">{place}</span>
              <span className="text-sm font-bold text-indigo-950/70 tabular-nums">{p.score}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
