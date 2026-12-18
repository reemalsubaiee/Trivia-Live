"use client";

import { useEffect, useRef } from "react";
import { sfx } from "@/lib/sounds";
import { HostAction } from "../game/HostAction";
import { TopBar } from "../game/TopBar";
import { Avatar } from "../ui/Avatar";
import { Card } from "../ui/Card";
import { ShowTicker } from "../ui/ShowTicker";
import type { ScreenProps } from "./types";

export function LobbyScreen({ room, snap }: ScreenProps) {
  const isHost = room.role === "host";
  const count = snap.players.length;

  // A little "ding" whenever someone new joins.
  const lastCount = useRef(count);
  useEffect(() => {
    if (count > lastCount.current) sfx.join();
    lastCount.current = count;
  }, [count]);

  return (
    <div className="flex flex-1 flex-col gap-4 lg:gap-5">
      <TopBar onLeave={room.leave} right={`👥 ${count} joined`} />

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        <section className="flex flex-col items-center justify-center gap-3 text-center text-white motion-safe:animate-rise">
          <p className="font-display text-2xl font-extrabold text-yellow-300" lang="ar" dir="rtl">
            {isHost ? "حياكم الله!" : "استعد!"}
          </p>
          <p className="font-bold text-white/80">Game PIN</p>
          <p className="rounded-3xl bg-white px-6 py-2 font-display text-6xl font-extrabold tracking-[0.12em] text-indigo-600 tabular-nums shadow-[0_8px_0_rgb(49_46_129/0.5)] lg:text-7xl">
            {room.pin}
          </p>
          <p className="max-w-sm font-semibold text-white/85">
            {isHost
              ? "Welcome! Friends open this site, tap “Join a game” and enter the PIN."
              : "You're in! Get ready, the host will start the game soon…"}
          </p>
          <div className="mt-2 hidden w-full max-w-md lg:block">
            <ShowTicker />
          </div>
        </section>

        <Card
          title={
            <span className="flex items-center justify-between">
              Players
              <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-base text-indigo-600">{count}</span>
            </span>
          }
          className="max-h-[50dvh] lg:max-h-none"
        >
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {snap.players.map((p) => (
              <li
                key={p.id}
                className={`flex flex-col items-center gap-1 rounded-2xl p-3 text-center motion-safe:animate-pop-in ${p.id === room.me?.id ? "bg-yellow-100 ring-2 ring-yellow-300" : "bg-indigo-50"}`}
              >
                <Avatar name={p.name} size="md" />
                <span className="w-full truncate font-bold">{p.name}</span>
                <span className="text-xs font-bold text-indigo-400">
                  {p.isHost ? "👑 Host" : p.id === room.me?.id ? "You" : "Ready"}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mx-auto w-full max-w-md">
        <HostAction
          isHost={isHost}
          onClick={() => void room.startGame()}
          disabled={room.loadingQuestions}
          error={room.startError}
          label={
            room.loadingQuestions
              ? "Loading fresh questions… 📡"
              : `${room.startError ? "Try again" : "Start game"}${count === 1 ? " (just you)" : ""} ▶`
          }
          waitingText="Waiting for the host to start…"
          pulse
        />
      </div>
    </div>
  );
}
