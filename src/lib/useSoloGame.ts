"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoadError, type Alternatives, type LoadErrorKind } from "./errors";
import { loadQuestions, type GameSettings, type QuestionOrigin } from "./questionSource";
import {
  buildQuestions,
  pickFiftyRemovals,
  pointsFor,
  QUESTION_TIME_MS,
  type GameSnapshot,
  type Phase,
  type Question,
} from "./trivia";

/*
 * A single-player game that runs entirely in the browser: no server, no
 * accounts. Questions come from your own bank or live from Open Trivia DB.
 */

export type Me = { id: string; name: string };

type Game = {
  questions: Question[];
  /** A note for the player, e.g. that these are your own questions because the server is down. */
  notice: string | null;
  /** Where the questions came from: live, the Offline Bank, or your own bank. */
  origin: QuestionOrigin;
  phase: Exclude<Phase, "lobby">;
  qIndex: number;
  score: number;
  correctCount: number;
  lastGain: number;
  lastChoice: number | null;
  usedFifty: boolean;
};

/** Your pick, held for a moment so you see it highlighted before the result. */
type Pick = { qIndex: number; choice: number; timeLeftMs: number };

/** How long your highlighted pick shows before the answer is revealed. */
const PICK_PAUSE_MS = 700;
/** Small grace after the timer hits zero before revealing. */
const TIME_UP_GRACE_MS = 300;

export function useSoloGame() {
  const [me, setMe] = useState<Me | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(false);
  /** Why the last load failed, if it did. */
  const [problem, setProblem] = useState<{
    kind: LoadErrorKind;
    message: string;
    alternatives?: Alternatives;
  } | null>(null);
  /** While the server is busy: when the game will try again. */
  const [retryAt, setRetryAt] = useState<number | null>(null);
  /** The settings and name of the last game, so the start screen can show them again. */
  const [settings, setSettings] = useState<GameSettings | null>(null);
  const [lastName, setLastName] = useState("");
  const [myAnswer, setMyAnswer] = useState<Pick | null>(null);
  const [fifty, setFifty] = useState<{ qIndex: number; removed: number[] | null } | null>(null);
  /** When the current question's time runs out. */
  const [deadline, setDeadline] = useState<number | null>(null);
  /** Bumped on every new game or leave, so a slow fetch from an old game is ignored. */
  const runRef = useRef(0);

  const clearRound = () => {
    setGame(null);
    setMyAnswer(null);
    setFifty(null);
    setDeadline(null);
    setProblem(null);
    setRetryAt(null);
  };

  /** Gets new questions from the chosen source and starts question 1. */
  const load = useCallback(async (chosen: GameSettings) => {
    setSettings(chosen);
    const run = ++runRef.current;
    clearRound();
    setLoading(true);
    const onWait = (waitMs: number) => {
      if (run === runRef.current) setRetryAt(waitMs > 0 ? Date.now() + waitMs : null);
    };
    try {
      const loaded = await loadQuestions(chosen, onWait);
      const questions = buildQuestions(loaded.questions);
      if (run !== runRef.current) return;
      setGame({
        questions,
        notice: loaded.notice,
        origin: loaded.origin,
        phase: "question",
        qIndex: 0,
        score: 0,
        correctCount: 0,
        lastGain: 0,
        lastChoice: null,
        usedFifty: false,
      });
      setDeadline(Date.now() + QUESTION_TIME_MS);
    } catch (e) {
      if (run !== runRef.current) return;
      setProblem(
        e instanceof LoadError
          ? { kind: e.kind, message: e.message, alternatives: e.alternatives }
          : { kind: "server", message: "Something went wrong while getting the questions." },
      );
    } finally {
      if (run === runRef.current) {
        setLoading(false);
        setRetryAt(null);
      }
    }
  }, []);

  const reveal = useCallback((choice: number | null, timeLeftMs: number) => {
    setGame((g) => {
      if (!g || g.phase !== "question") return g;
      const right = choice !== null && choice === g.questions[g.qIndex].correctIndex;
      const gain = choice === null ? 0 : pointsFor(right, timeLeftMs);
      return {
        ...g,
        phase: "reveal",
        lastChoice: choice,
        lastGain: gain,
        score: g.score + gain,
        correctCount: g.correctCount + (right ? 1 : 0),
      };
    });
  }, []);

  // Reveal the answer shortly after you pick, or when time runs out.
  const phase = game?.phase;
  const qIndex = game?.qIndex;
  useEffect(() => {
    if (phase !== "question" || deadline === null || qIndex === undefined) return;
    const pick = myAnswer?.qIndex === qIndex ? myAnswer : null;
    const timer = pick
      ? setTimeout(() => reveal(pick.choice, pick.timeLeftMs), PICK_PAUSE_MS)
      : setTimeout(() => reveal(null, 0), Math.max(0, deadline - Date.now()) + TIME_UP_GRACE_MS);
    return () => clearTimeout(timer);
  }, [deadline, myAnswer, phase, qIndex, reveal]);

  const start = useCallback(
    (name: string, chosen: GameSettings) => {
      setMe({ id: "me", name: name.trim() });
      setLastName(name.trim());
      void load(chosen);
    },
    [load],
  );

  /** Same settings, new questions. Also used by Try again. */
  const playAgain = useCallback(() => {
    if (settings) void load(settings);
  }, [load, settings]);

  /** Try again with something changed, e.g. another difficulty. */
  const retryWith = useCallback(
    (change: Partial<GameSettings>) => {
      if (settings) void load({ ...settings, ...change });
    },
    [load, settings],
  );

  const leave = useCallback(() => {
    runRef.current++;
    clearRound();
    setLoading(false);
    setMe(null);
  }, []);

  const answer = useCallback(
    (choice: number) => {
      if (!game || game.phase !== "question" || deadline === null) return;
      if (myAnswer?.qIndex === game.qIndex) return;
      const timeLeftMs = deadline - Date.now();
      if (timeLeftMs <= 0) return;
      setMyAnswer({ qIndex: game.qIndex, choice, timeLeftMs });
    },
    [deadline, game, myAnswer],
  );

  const takeFiftyFifty = useCallback(() => {
    if (!game || game.phase !== "question" || game.usedFifty) return;
    if (myAnswer?.qIndex === game.qIndex) return;
    setFifty({ qIndex: game.qIndex, removed: pickFiftyRemovals(game.questions[game.qIndex]) });
    setGame({ ...game, usedFifty: true });
  }, [game, myAnswer]);

  const next = useCallback(() => {
    if (!game || game.phase !== "reveal") return;
    if (game.qIndex + 1 < game.questions.length) {
      setGame({ ...game, phase: "question", qIndex: game.qIndex + 1 });
      setDeadline(Date.now() + QUESTION_TIME_MS);
    } else {
      setGame({ ...game, phase: "final" });
    }
  }, [game]);

  // The screens read the game as a snapshot with one player: you.
  let snapshot: GameSnapshot | null = null;
  if (game && me) {
    const q = game.questions[game.qIndex];
    const answered = myAnswer?.qIndex === game.qIndex;
    snapshot = {
      phase: game.phase,
      qIndex: game.qIndex,
      total: game.questions.length,
      players: [
        {
          id: me.id,
          name: me.name,
          isHost: true,
          score: game.score,
          answered,
          lastGain: game.lastGain,
          lastChoice: game.lastChoice,
          usedFifty: game.usedFifty,
        },
      ],
      question: {
        text: q.text,
        options: q.options,
        category: q.category,
        difficulty: q.difficulty,
        explanation: game.phase === "question" ? undefined : q.explanation,
      },
      correctIndex: game.phase === "question" ? null : q.correctIndex,
      timeLeftMs: 0,
      expectedCount: 1,
      answeredCount: answered ? 1 : 0,
    };
  }

  return {
    me,
    /** Always "host" once playing: you control Next and Play again. */
    role: me ? ("host" as const) : null,
    snapshot,
    correctCount: game?.correctCount ?? 0,
    loading,
    problem,
    retryAt,
    notice: game?.notice ?? null,
    origin: game?.origin ?? null,
    settings,
    lastName,
    myAnswer,
    fifty,
    deadline,
    start,
    playAgain,
    retryWith,
    leave,
    answer,
    takeFiftyFifty,
    next,
  };
}

export type SoloGame = ReturnType<typeof useSoloGame>;
