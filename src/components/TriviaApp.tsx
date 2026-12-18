"use client";

import type { ReactNode } from "react";
import { LangContext, type Lang } from "@/lib/i18n";
import { useSoloGame, type SoloGame } from "@/lib/useSoloGame";
import { FinalScreen } from "./screens/FinalScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { EmptyFace, ErrorFace, LoadingFace, NotEnoughFace } from "./screens/LoadStates";
import { QuestionScreen } from "./screens/QuestionScreen";
import { RevealScreen } from "./screens/RevealScreen";
import { FloatingBackground } from "./ui/FloatingBackground";

export function TriviaApp() {
  return (
    <>
      <FloatingBackground />
      {/* On laptops the game fills exactly one screen. */}
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-1 flex-col px-4 py-4 sm:px-6 lg:h-dvh lg:min-h-0 lg:px-8 lg:py-5">
        <CurrentScreen />
      </div>
    </>
  );
}

function CurrentScreen(): ReactNode {
  const game = useSoloGame();
  // Arabic AI games are shown in Arabic, right to left; everything else in English.
  const lang: Lang = game.me && game.settings?.source === "ai" && game.settings.language === "ar" ? "ar" : "en";
  return (
    <LangContext.Provider value={lang}>
      <div dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} className="contents">
        <Screen game={game} />
      </div>
    </LangContext.Provider>
  );
}

function Screen({ game }: { game: SoloGame }): ReactNode {
  const snap = game.snapshot;

  if (!game.me) return <HomeScreen game={game} />;

  if (game.problem?.kind === "empty") return <EmptyFace game={game} message={game.problem.message} />;
  if (game.problem?.kind === "not-enough") return <NotEnoughFace game={game} message={game.problem.message} />;
  if (game.problem) return <ErrorFace game={game} message={game.problem.message} />;
  if (!snap) return <LoadingFace game={game} />;

  switch (snap.phase) {
    case "question":
      return <QuestionScreen key={snap.qIndex} room={game} snap={snap} />;
    case "reveal":
      return <RevealScreen key={`reveal-${snap.qIndex}`} room={game} snap={snap} />;
    case "final":
      return <FinalScreen room={game} snap={snap} />;
    default:
      return null;
  }
}
