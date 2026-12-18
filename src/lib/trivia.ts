export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

/** One question as it comes in: the question, the right answer, the wrong answers, its category and difficulty. */
export type QuestionData = {
  question: string;
  correctAnswer: string;
  incorrectAnswers: string[];
  category: string;
  difficulty: Difficulty;
  /** One short line on why the right answer is right (AI questions only). */
  explanation?: string;
};

/** How long players get for each question. */
export const QUESTION_TIME_MS = 15_000;
/** Points for a correct answer given instantly; a correct answer at the buzzer gets half. */
export const MAX_POINTS = 1000;

export type Question = {
  text: string;
  options: string[];
  correctIndex: number;
  category: string;
  difficulty: Difficulty;
  explanation?: string;
};

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Turns fetched questions into game questions. The wrong answers are shuffled,
 * and the right answer goes in a random spot that is never the same spot as
 * on the question before, so its position can't be guessed.
 */
export function buildQuestions(data: QuestionData[]): Question[] {
  let previous = -1;
  return data.map((q) => {
    const slotCount = q.incorrectAnswers.length + 1;
    const slots = Array.from({ length: slotCount }, (_, i) => i).filter((i) => i !== previous);
    const correctIndex = slots[Math.floor(Math.random() * slots.length)];
    const options = shuffle(q.incorrectAnswers);
    options.splice(correctIndex, 0, q.correctAnswer);
    previous = correctIndex;
    return {
      text: q.question,
      options,
      correctIndex,
      category: q.category,
      difficulty: q.difficulty,
      explanation: q.explanation,
    };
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
  question: {
    text: string;
    options: string[];
    category: string;
    difficulty: Difficulty;
    /** Only sent once the answer is revealed. */
    explanation?: string;
  } | null;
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
