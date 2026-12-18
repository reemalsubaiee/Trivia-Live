import type { PlayerView } from "@/lib/trivia";
import { PlayerRow } from "./PlayerRow";

const MEDALS = ["🥇", "🥈", "🥉"];

/** Players ranked by score. With `limit`, shows the top N plus your own row if you're lower. */
export function Leaderboard({
  players,
  meId,
  showGain,
  limit,
}: {
  players: PlayerView[];
  meId: string | undefined;
  /** Show "+points" from the last question next to each score. */
  showGain?: boolean;
  limit?: number;
}) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const shown = limit ? ranked.slice(0, limit) : ranked;
  const myRank = ranked.findIndex((p) => p.id === meId);

  const row = (p: PlayerView, rank: number) => (
    <PlayerRow
      key={p.id}
      name={p.name}
      isMe={p.id === meId}
      highlight={p.id === meId}
      leading={
        <span className="w-7 text-center text-lg font-extrabold text-indigo-400">
          {MEDALS[rank] ?? rank + 1}
        </span>
      }
      nameExtra={
        p.isHost && (
          <span className="ml-1 text-sm" title="Host">
            👑
          </span>
        )
      }
      trailing={
        <>
          {showGain && p.lastGain > 0 && (
            <span className="text-sm font-bold text-emerald-500">+{p.lastGain}</span>
          )}
          <span className="font-extrabold tabular-nums text-indigo-600">{p.score}</span>
        </>
      }
    />
  );

  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-col gap-2">{shown.map((p, i) => row(p, i))}</ol>
      {limit && myRank >= limit && (
        <ol start={myRank + 1} className="mt-1 border-t border-indigo-100 pt-3">
          {row(ranked[myRank], myRank)}
        </ol>
      )}
    </div>
  );
}
