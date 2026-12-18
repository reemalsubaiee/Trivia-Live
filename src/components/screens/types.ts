import type { GameSnapshot } from "@/lib/trivia";
import type { TriviaRoom } from "@/lib/useTriviaRoom";

export type ScreenProps = { room: TriviaRoom; snap: GameSnapshot };

/** This player's own entry in the snapshot. */
export function findMe({ room, snap }: ScreenProps) {
  return snap.players.find((p) => p.id === room.me?.id);
}
