"use client";

import type { ReactNode } from "react";
import { RATE_LIMIT_WAIT_MS } from "@/lib/opentdb";
import { useT } from "@/lib/i18n";
import { describeSettings, MY_CATEGORIES } from "@/lib/questionSource";
import type { SoloGame } from "@/lib/useSoloGame";
import { useTimeLeft } from "@/lib/useTimeLeft";
import { PrimaryButton } from "../ui/Button";

/*
 * The three faces the game shows while it asks for questions:
 * loading, error (with Try again) and empty.
 */

/** Loading: the questions are on the way. Shows a countdown while the server asks us to wait. */
export function LoadingFace({ game }: { game: SoloGame }) {
  const { t } = useT();
  // Capped: on the first render the clock can lag behind for a moment.
  const waitMs = Math.min(useTimeLeft(game.retryAt), RATE_LIMIT_WAIT_MS);
  const waiting = game.retryAt !== null && waitMs > 0;
  const s = game.settings;
  const live = s?.source === "live";
  const ai = s?.source === "ai";

  return (
    <Face
      emoji={waiting ? "⏳" : ai ? "🤖" : live ? "📡" : "📚"}
      spin={!waiting}
      title={
        waiting
          ? "The server is busy…"
          : ai
            ? t("aiWriting")
            : live
              ? "Loading fresh questions…"
              : "Shuffling your questions…"
      }
      body={
        waiting
          ? `Open Trivia DB needs a moment. Trying again by itself in ${Math.ceil(waitMs / 1000)}s.`
          : s
            ? ai
              ? t("aiLoadingBody", { amount: s.amount, choice: `${s.topic} · ${t(s.difficulty)}` })
              : `${s.amount} questions · ${describeSettings(s)}`
            : undefined
      }
    >
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-3 rounded-full bg-yellow-300 motion-safe:animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </Face>
  );
}

/** Error: something went wrong. Try again, or go back and change the settings. */
export function ErrorFace({ game, message }: { game: SoloGame; message: string }) {
  const { t } = useT();
  return (
    <Face emoji="😵" title={t("errorTitle")} body={message}>
      <PrimaryButton onClick={game.playAgain}>{t("tryAgain")}</PrimaryButton>
      {(game.settings?.source === "live" || game.settings?.source === "ai") && (
        <SecondaryButton onClick={() => {
            const id = game.settings?.categoryId ?? null;
            // Your bank has only some categories; otherwise use any of them.
            const keep = id !== null && MY_CATEGORIES.some((c) => c.id === id);
            game.retryWith({ source: "mine", categoryId: keep ? id : null });
          }}>{t("playMine")}</SecondaryButton>
      )}
      <BackLink onClick={game.leave}>{t("changeSettings")}</BackLink>
    </Face>
  );
}

/** Empty: the request worked but no questions came back. */
export function EmptyFace({ game, message }: { game: SoloGame; message: string }) {
  const { t } = useT();
  const s = game.settings;
  return (
    <Face
      emoji="🤷"
      title={t("emptyTitle")}
      body={
        s?.source === "ai"
          ? `${message} ${t("tryAnotherTopic")}`
          : `${message} ${s ? `(${describeSettings(s)})` : ""} Try another category or difficulty.`
      }
    >
      <PrimaryButton onClick={game.leave}>{t("changeSettings")} ⚙️</PrimaryButton>
      <BackLink onClick={game.playAgain}>Try the same again</BackLink>
    </Face>
  );
}

function Face({
  emoji,
  title,
  body,
  spin,
  children,
}: {
  emoji: string;
  title: string;
  body?: string;
  spin?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 text-center text-white motion-safe:animate-pop-in"
    >
      <span aria-hidden className={`text-7xl drop-shadow-xl ${spin ? "motion-safe:animate-bounce" : ""}`}>
        {emoji}
      </span>
      <div>
        <h2 className="font-display text-3xl font-extrabold lg:text-4xl">{title}</h2>
        {body && <p className="mt-2 text-lg font-semibold text-white/85">{body}</p>}
      </div>
      {children && <div className="flex w-full flex-col items-center gap-3">{children}</div>}
    </div>
  );
}

function BackLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className="font-bold text-white/85 underline-offset-4 hover:underline">
      {children}
    </button>
  );
}

const DIFFICULTY_LABELS = { easy: "😊 Easy", medium: "🤔 Medium", hard: "🔥 Hard" } as const;

/** Not enough questions: say so and offer another difficulty (or a shorter game). */
export function NotEnoughFace({ game, message }: { game: SoloGame; message: string }) {
  const alt = game.problem?.alternatives;
  const offers = alt?.difficulties ?? [];
  const smaller = alt?.amounts ?? [];
  return (
    <Face emoji="🧐" title="Not enough questions" body={message}>
      {offers.length > 0 && <p className="font-bold text-yellow-200">Try another difficulty instead:</p>}
      {offers.map(({ difficulty, available }, i) => {
        const label = `${DIFFICULTY_LABELS[difficulty]}${available === null ? "" : ` · ${alt?.exact ? "" : "about "}${available} questions`}`;
        return i === 0 ? (
          <PrimaryButton key={difficulty} onClick={() => game.retryWith({ difficulty })}>
            {label}
          </PrimaryButton>
        ) : (
          <SecondaryButton key={difficulty} onClick={() => game.retryWith({ difficulty })}>
            {label}
          </SecondaryButton>
        );
      })}
      {alt?.anyCategory && (
        <SecondaryButton onClick={() => game.retryWith({ categoryId: null })}>🎲 Any category instead</SecondaryButton>
      )}
      {smaller.map((n) => (
        <SecondaryButton key={n} onClick={() => game.retryWith({ amount: n })}>
          Or play just {n} questions
        </SecondaryButton>
      ))}
      {offers.length === 0 && smaller.length === 0 && !alt?.anyCategory && (
        <p className="font-bold text-yellow-200">Try another category instead.</p>
      )}
      <BackLink onClick={game.leave}>Change settings</BackLink>
    </Face>
  );
}

function SecondaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl bg-white/15 px-5 py-3 font-display text-lg font-extrabold text-white ring-2 ring-white/40 transition hover:bg-white/25"
    >
      {children}
    </button>
  );
}
