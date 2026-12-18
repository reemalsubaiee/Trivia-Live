import type { GameSnapshot } from "@/lib/trivia";
import type { SoloGame } from "@/lib/useSoloGame";

export type ScreenProps = { room: SoloGame; snap: GameSnapshot };

/** Your own entry in the snapshot. */
export function findMe({ room, snap }: ScreenProps) {
  return snap.players.find((p) => p.id === room.me?.id);
}
