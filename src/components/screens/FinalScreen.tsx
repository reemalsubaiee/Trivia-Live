"use client";

import { useEffect } from "react";
import { sfx } from "@/lib/sounds";
import { HostAction } from "../game/HostAction";
import { Leaderboard } from "../game/Leaderboard";
import { Podium } from "../game/Podium";
import { TopBar } from "../game/TopBar";
import { Card } from "../ui/Card";
import { Confetti } from "../ui/Confetti";
import type { ScreenProps } from "./types";

/** A Kuwaiti one-liner for where you finished. */
function cheerFor(rank: number) {
  if (rank === 0) return { ar: "بطل!", en: "Champion! You know your Kuwaiti TV." };
  if (rank <= 2) return { ar: "كفو!", en: "Well played, you made the podium!" };
  return { ar: "شد حيلك!", en: "Keep going, next round is yours!" };
}

export function FinalScreen({ room, snap }: ScreenProps) {
  const ranked = [...snap.players].sort((a, b) => b.score - a.score);
  const myRank = ranked.findIndex((p) => p.id === room.me?.id);
  const cheer = cheerFor(myRank);

  useEffect(() => {
    sfx.fanfare();
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-4 lg:gap-5">
      <Confetti pieces={myRank === 0 ? 110 : 60} />

      <TopBar onLeave={room.leave} right="🏁 Game over" />

      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-8">
        <section className="flex flex-col items-center justify-center gap-4 text-center text-white">
          <div className="motion-safe:animate-pop-in">
            <p className="font-display text-4xl font-extrabold text-yellow-300 drop-shadow lg:text-5xl" lang="ar" dir="rtl">
              {cheer.ar}
            </p>
            <h2 className="font-display text-3xl font-extrabold lg:text-4xl">🏆 Final results</h2>
            {myRank >= 0 && (
              <p className="mt-1 text-lg font-bold text-white/90">
                You finished #{myRank + 1} of {ranked.length} · {cheer.en}
              </p>
            )}
          </div>
          <div className="pt-6">
            <Podium ranked={ranked} />
          </div>
        </section>

        <Card title="Everyone" className="max-h-[45dvh] lg:max-h-full lg:self-center">
          <Leaderboard players={snap.players} meId={room.me?.id} />
        </Card>
      </div>

      <div className="mx-auto w-full max-w-md">
        <HostAction
          isHost={room.role === "host"}
          onClick={room.backToLobby}
          label="Play again 🔁"
          waitingText="The host can start a new round. Stay here to play again!"
        />
      </div>
    </div>
  );
}
