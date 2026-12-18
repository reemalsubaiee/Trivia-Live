import { HostAction } from "../game/HostAction";
import { PlayerRow } from "../game/PlayerRow";
import { TopBar } from "../game/TopBar";
import { Card } from "../ui/Card";
import type { ScreenProps } from "./types";

export function LobbyScreen({ room, snap }: ScreenProps) {
  const isHost = room.role === "host";
  return (
    <div className="flex flex-1 flex-col gap-6">
      <TopBar onLeave={room.leave} right={`${snap.players.length} joined`} />

      <div className="text-center text-white">
        <p className="font-bold text-white/80">Game PIN</p>
        <p className="mt-1 text-6xl font-extrabold tracking-[0.15em] tabular-nums drop-shadow">
          {room.pin}
        </p>
        <p className="mt-2 font-semibold text-white/80">
          {isHost
            ? "Friends open this site, tap “Join a game” and enter the PIN."
            : "You're in! Waiting for the host to start…"}
        </p>
      </div>

      <Card>
        <ul className="flex flex-col gap-2">
          {snap.players.map((p) => (
            <PlayerRow
              key={p.id}
              name={p.name}
              isMe={p.id === room.me?.id}
              trailing={p.isHost && <span className="text-sm font-bold text-rose-500">👑 Host</span>}
            />
          ))}
        </ul>
      </Card>

      <HostAction
        isHost={isHost}
        onClick={room.startGame}
        label={`Start game${snap.players.length === 1 ? " (just you)" : ""} ▶`}
        waitingText="Get ready…"
        pulse
      />
    </div>
  );
}
