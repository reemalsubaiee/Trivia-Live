import { HostAction } from "../game/HostAction";
import { Leaderboard } from "../game/Leaderboard";
import { Podium } from "../game/Podium";
import { TopBar } from "../game/TopBar";
import { Card } from "../ui/Card";
import type { ScreenProps } from "./types";

export function FinalScreen({ room, snap }: ScreenProps) {
  const ranked = [...snap.players].sort((a, b) => b.score - a.score);
  const myRank = ranked.findIndex((p) => p.id === room.me?.id);

  return (
    <div className="flex flex-1 flex-col gap-6">
      <TopBar onLeave={room.leave} right="Game over" />

      <div className="text-center text-white">
        <h2 className="text-4xl font-extrabold">🏆 Final results</h2>
        {myRank >= 0 && (
          <p className="mt-1 text-lg font-bold text-white/85">
            You finished #{myRank + 1} of {ranked.length}
          </p>
        )}
      </div>

      <Podium ranked={ranked} />

      <Card>
        <Leaderboard players={snap.players} meId={room.me?.id} />
      </Card>

      <HostAction
        isHost={room.role === "host"}
        onClick={room.backToLobby}
        label="Play again 🔁"
        waitingText="The host can start a new round. Stay here to play again!"
      />
    </div>
  );
}
