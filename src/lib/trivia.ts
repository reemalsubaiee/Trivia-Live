import { KUWAITI_TV_QUESTIONS } from "@/data/questions";

/** How many questions from the bank each game uses. */
export const QUESTIONS_PER_GAME = 5;
/** How long players get for each question. */
export const QUESTION_TIME_MS = 15_000;
/** Points for a correct answer given instantly; a correct answer at the buzzer gets half. */
export const MAX_POINTS = 1000;

export type Question = {
  text: string;
  options: string[];
  correctIndex: number;
};

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** 5 random questions from the bank, each with its answer choices in a random order. */
export function buildQuestions(): Question[] {
  return shuffle(KUWAITI_TV_QUESTIONS).slice(0, QUESTIONS_PER_GAME).map((q) => {
    const options = shuffle([q.correctAnswer, ...q.incorrectAnswers]);
    return { text: q.question, options, correctIndex: options.indexOf(q.correctAnswer) };
  });
}

/**
 * Kahoot-style scoring: wrong or no answer = 0. A correct answer scores between
 * 500 (at the last moment) and 1000 (instantly), depending on the time left.
 */
export function pointsFor(correct: boolean, timeLeftMs: number): number {
  if (!correct) return 0;
  const fraction = Math.min(Math.max(timeLeftMs / QUESTION_TIME_MS, 0), 1);
  return Math.round(MAX_POINTS * (0.5 + 0.5 * fraction));
}

export type Phase = "lobby" | "question" | "reveal" | "final";

export type PlayerView = {
  id: string;
  name: string;
  isHost: boolean;
  score: number;
  /** Answered the current question (question phase). */
  answered: boolean;
  /** Result of the last finished question (reveal/final phases). */
  lastGain: number;
  lastChoice: number | null;
  /** Has used their one 50/50 this game. */
  usedFifty: boolean;
};

/** Picks 2 wrong answers to remove for a 50/50. */
export function pickFiftyRemovals(q: Question): number[] {
  const wrong = q.options.map((_, i) => i).filter((i) => i !== q.correctIndex);
  return shuffle(wrong).slice(0, 2).sort();
}

/** What the host sends to every player whenever anything changes. */
export type GameSnapshot = {
  phase: Phase;
  qIndex: number;
  total: number;
  players: PlayerView[];
  /** The current question, without the correct answer while it's being answered. */
  question: { text: string; options: string[] } | null;
  correctIndex: number | null;
  /** Time left on the clock when the host sent this snapshot. */
  timeLeftMs: number;
  /** How many players this question waits for, and how many have answered. */
  expectedCount: number;
  answeredCount: number;
};

export function makePin(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function makeId(): string {
  return crypto.randomUUID();
}
