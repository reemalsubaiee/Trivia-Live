"use client";

import { useEffect } from "react";
import { useT } from "@/lib/i18n";
import { MAX_POINTS } from "@/lib/trivia";
import { sfx } from "@/lib/sounds";
import { HostAction } from "../game/HostAction";
import { TopBar } from "../game/TopBar";
import { Confetti } from "../ui/Confetti";
import { findMe, type ScreenProps } from "./types";

/** A Kuwaiti one-liner for how you did. */
function cheerFor(correct: number, total: number) {
  if (correct >= total - 1) return { ar: "بطل!", line: "cheerChampion" as const };
  if (correct * 2 >= total) return { ar: "كفو!", line: "cheerGood" as const };
  return { ar: "شد حيلك!", line: "cheerKeepGoing" as const };
}

export function FinalScreen({ room, snap }: ScreenProps) {
  const { t } = useT();
  const me = findMe({ room, snap });
  const score = me?.score ?? 0;
  const correct = room.correctCount;
  const cheer = cheerFor(correct, snap.total);
  const best = snap.total * MAX_POINTS;

  useEffect(() => {
    sfx.fanfare();
  }, []);

  return (
    <div className="flex flex-1 flex-col gap-4 lg:gap-5">
      <Confetti pieces={correct * 2 >= snap.total ? 110 : 50} />

      <TopBar onLeave={room.leave} right={t("gameOver")} />

      <section className="flex flex-1 flex-col items-center justify-center gap-5 text-center text-white">
        <div className="motion-safe:animate-pop-in">
          <p className="font-display text-5xl font-extrabold text-yellow-300 drop-shadow lg:text-6xl" lang="ar" dir="rtl">
            {cheer.ar}
          </p>
          <h2 className="font-display text-3xl font-extrabold lg:text-4xl">{t("finalTitle", { name: me?.name ?? "" })}</h2>
          <p className="mt-1 text-lg font-bold text-white/90">{t(cheer.line)}</p>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-[2rem] bg-white px-10 py-6 shadow-2xl shadow-indigo-950/40 motion-safe:animate-rise">
          <p className="font-display text-7xl font-extrabold text-indigo-600 tabular-nums lg:text-8xl">
            {score.toLocaleString()}
          </p>
          <p className="font-bold text-indigo-900/70">{t("outOf", { best: best.toLocaleString() })}</p>
          <p className="mt-1 rounded-full bg-yellow-300 px-4 py-1 font-display text-lg font-extrabold text-indigo-950">
            {t("rightCount", { c: correct, total: snap.total })}
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-md">
        <HostAction isHost onClick={room.playAgain} label={t("playAgain")} waitingText="" />
      </div>
    </div>
  );
}
