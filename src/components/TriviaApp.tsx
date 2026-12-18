"use client";

import { useTriviaRoom } from "@/lib/useTriviaRoom";
import { FinalScreen } from "./screens/FinalScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { LobbyScreen } from "./screens/LobbyScreen";
import { QuestionScreen } from "./screens/QuestionScreen";
import { RevealScreen } from "./screens/RevealScreen";
import { PrimaryButton } from "./ui/Button";

export function TriviaApp() {
  const room = useTriviaRoom();
  const snap = room.snapshot;

  if (!room.role) return <HomeScreen room={room} />;

  if (room.error) {
    return (
      <Notice title="Connection problem" body={room.error} action="Back to start" onAction={room.leave} />
    );
  }

  if (room.hostGone) {
    return (
      <Notice
        title="The host left 😢"
        body="This game has ended because the host disconnected."
        action="Back to start"
        onAction={room.leave}
      />
    );
  }

  if (!snap) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-white">
        <span className="size-12 animate-spin rounded-full border-4 border-white/30 border-t-white" />
        <p className="text-lg font-bold">
          {room.role === "host" ? "Creating your game…" : `Joining game ${room.pin}…`}
        </p>
      </div>
    );
  }

  switch (snap.phase) {
    case "lobby":
      return <LobbyScreen room={room} snap={snap} />;
    case "question":
      return <QuestionScreen key={snap.qIndex} room={room} snap={snap} />;
    case "reveal":
      return <RevealScreen room={room} snap={snap} />;
    case "final":
      return <FinalScreen room={room} snap={snap} />;
  }
}

function Notice({
  title,
  body,
  action,
  onAction,
}: {
  title: string;
  body: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-6 text-center text-white">
      <div>
        <h2 className="text-3xl font-extrabold">{title}</h2>
        <p className="mt-2 font-semibold text-white/85">{body}</p>
      </div>
      <PrimaryButton onClick={onAction}>{action}</PrimaryButton>
    </div>
  );
}
