"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadQuestions, type GameSettings } from "./questionSource";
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
  const [error, setError] = useState<string | null>(null);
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
    setError(null);
  };

  /** The settings of the last game, reused by Play again. */
  const settingsRef = useRef<GameSettings | null>(null);

  /** Gets new questions from the chosen source and starts question 1. */
  const load = useCallback(async (settings: GameSettings) => {
    settingsRef.current = settings;
    const run = ++runRef.current;
    clearRound();
    setLoading(true);
    try {
      const questions = buildQuestions(await loadQuestions(settings));
      if (run !== runRef.current) return;
      setGame({
        questions,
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
      if (run === runRef.current) setError((e as Error).message);
    } finally {
      if (run === runRef.current) setLoading(false);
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
    (name: string, settings: GameSettings) => {
      setMe({ id: "me", name: name.trim() });
      void load(settings);
    },
    [load],
  );

  const playAgain = useCallback(() => {
    if (settingsRef.current) void load(settingsRef.current);
  }, [load]);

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
      question: { text: q.text, options: q.options, category: q.category, difficulty: q.difficulty },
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
    error,
    myAnswer,
    fifty,
    deadline,
    start,
    playAgain,
    leave,
    answer,
    takeFiftyFifty,
    next,
  };
}

export type SoloGame = ReturnType<typeof useSoloGame>;
