"use client";

import type { ReactNode } from "react";
import { useTriviaRoom } from "@/lib/useTriviaRoom";
import { FinalScreen } from "./screens/FinalScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { LobbyScreen } from "./screens/LobbyScreen";
import { QuestionScreen } from "./screens/QuestionScreen";
import { RevealScreen } from "./screens/RevealScreen";
import { PrimaryButton } from "./ui/Button";
import { FloatingBackground } from "./ui/FloatingBackground";

export function TriviaApp() {
  return (
    <>
      <FloatingBackground />
      {/* On laptops the game fills exactly one screen; long lists scroll inside their cards. */}
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-1 flex-col px-4 py-4 sm:px-6 lg:h-dvh lg:min-h-0 lg:px-8 lg:py-5">
        <CurrentScreen />
      </div>
    </>
  );
}

function CurrentScreen(): ReactNode {
  const room = useTriviaRoom();
  const snap = room.snapshot;

  if (!room.role) return <HomeScreen room={room} />;

  if (room.error) {
    return (
      <Notice
        emoji="📡"
        title="Connection problem"
        body={room.error}
        action="Back to start"
        onAction={room.leave}
      />
    );
  }

  if (room.hostGone) {
    return (
      <Notice
        emoji="😢"
        title="The host left"
        body="This game has ended because the host disconnected."
        action="Back to start"
        onAction={room.leave}
      />
    );
  }

  if (!snap) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-white">
        <span aria-hidden className="text-7xl motion-safe:animate-bounce">
          📺
        </span>
        <p className="font-display text-2xl font-extrabold">
          {room.role === "host" ? "Setting up the studio…" : `Tuning in to game ${room.pin}…`}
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
      return <RevealScreen key={`reveal-${snap.qIndex}`} room={room} snap={snap} />;
    case "final":
      return <FinalScreen room={room} snap={snap} />;
  }
}

function Notice({
  emoji,
  title,
  body,
  action,
  onAction,
}: {
  emoji: string;
  title: string;
  body: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 text-center text-white motion-safe:animate-pop-in">
      <span aria-hidden className="text-7xl">
        {emoji}
      </span>
      <div>
        <h2 className="font-display text-4xl font-extrabold">{title}</h2>
        <p className="mt-2 font-semibold text-white/85">{body}</p>
      </div>
      <PrimaryButton onClick={onAction}>{action}</PrimaryButton>
    </div>
  );
}
