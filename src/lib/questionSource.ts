import { MY_QUESTIONS } from "@/data/myQuestions";
import type { Lang } from "./i18n";
import { LoadError, type Alternatives } from "./errors";
import { loadBackup } from "./backup";
import { hasSeen, markSeen, recentSeen } from "./seen";
import { fetchCounts, fetchQuestions, OPENTDB_CATEGORIES, type Category } from "./opentdb";
import { DIFFICULTIES, shuffle, type Difficulty, type QuestionData } from "./trivia";

/** Where a game's questions come from. Add new sources here. */
export type Source = "mine" | "live" | "ai";

export const SOURCES: { id: Source; emoji: string; label: string; blurb: string }[] = [
  { id: "mine", emoji: "📚", label: "My questions", blurb: "From your own question bank" },
  { id: "live", emoji: "📡", label: "Live questions", blurb: "Fresh from Open Trivia DB" },
  { id: "ai", emoji: "🤖", label: "AI questions", blurb: "Any topic you type" },
];

/** How many questions a game can have. */
export const QUESTION_COUNTS = [5, 10, 15] as const;

/**
 * Everything the player picks on the start screen. A null category means any
 * category. `topic` is what the player typed for AI questions.
 */
export type GameSettings = {
  source: Source;
  categoryId: number | null;
  topic: string;
  /** The language AI questions are written in (and the game screens shown in). */
  language: Lang;
  difficulty: Difficulty;
  amount: number;
};

export const DEFAULT_SETTINGS: GameSettings = {
  source: "live",
  categoryId: 14,
  topic: "",
  language: "en",
  difficulty: "easy",
  amount: 5,
};

export function categoryName(id: number | null): string {
  if (id === null) return "Any category";
  return OPENTDB_CATEGORIES.find((c) => c.id === id)?.name ?? `Category ${id}`;
}

/** The categories that have questions in your own bank. */
export const MY_CATEGORIES: Category[] = OPENTDB_CATEGORIES.filter((c) =>
  MY_QUESTIONS.some((q) => q.category === c.name),
);

/**
 * Your own questions that match the category and difficulty (null = any), leaving
 * out ones already played this session unless `includeSeen` is set.
 */
function myMatches(
  categoryId: number | null,
  difficulty: Difficulty | null,
  { includeSeen = false } = {},
): QuestionData[] {
  const name = categoryId === null ? null : categoryName(categoryId);
  return MY_QUESTIONS.filter(
    (q) =>
      (name === null || q.category === name) &&
      (difficulty === null || q.difficulty === difficulty) &&
      (includeSeen || !hasSeen(q.question)),
  );
}

/** "Geography · Hard", for messages. */
export function describeChoice(categoryId: number | null, difficulty: Difficulty): string {
  return `${categoryName(categoryId)} · ${difficulty[0].toUpperCase()}${difficulty.slice(1)}`;
}

/** "Geography · Hard", or for AI questions "Kuwaiti history · Hard". */
export function describeSettings(s: GameSettings): string {
  if (s.source === "ai") return `${s.topic} · ${s.difficulty[0].toUpperCase()}${s.difficulty.slice(1)}`;
  return describeChoice(s.categoryId, s.difficulty);
}

/** Choices that would work instead, given how many questions each difficulty has. */
function alternativesFrom(
  counts: Record<Difficulty, number> | null,
  settings: GameSettings,
  anyCategory: boolean,
  exact: boolean,
): Alternatives {
  const { difficulty, amount } = settings;
  const difficulties = DIFFICULTIES.filter((d) => d !== difficulty)
    .map((d) => ({ difficulty: d, available: counts ? counts[d] : null }))
    .filter((a) => a.available === null || a.available >= amount);
  const here = counts?.[difficulty];
  const amounts = here == null ? [] : QUESTION_COUNTS.filter((n) => n < amount && n <= here);
  return { difficulties, amounts, anyCategory, exact };
}

function notEnough(
  lead: string,
  settings: GameSettings,
  counts: Record<Difficulty, number> | null,
  anyCategory: boolean,
  /** Whether the counts are exact (your bank, the Offline Bank) or the server's rough totals. */
  exact = settings.source === "mine",
) {
  const { categoryId, difficulty, amount } = settings;
  const here = counts?.[difficulty];
  const about = exact ? "" : "about ";
  const hint = here == null ? "" : here === 0 ? " (there are none)" : ` (there are ${about}${here})`;
  return new LoadError(
    "not-enough",
    `${lead} for ${amount} questions of ${describeChoice(categoryId, difficulty)}${hint}.`,
    alternativesFrom(counts, settings, anyCategory, exact),
  );
}

/** Where a game's questions actually came from (shown on every question). */
export type QuestionOrigin = "live" | "offline-bank" | "mine" | "ai";

/** A game's questions, plus a note for the player if they aren't what was asked for. */

export type LoadedQuestions = { questions: QuestionData[]; notice: string | null; origin: QuestionOrigin };

/**
 * Gets the questions for one game from the chosen source, never ones the
 * player has already had this session. `onWait` is told when the server is
 * busy and the game is waiting to try again. If Open Trivia DB can't be
 * reached or fails, it uses the Offline Bank (or your own questions) for the same
 * category and difficulty, and says so in `notice`.
 * Throws a LoadError when there are no questions, or not enough, to play.
 */
export async function loadQuestions(
  settings: GameSettings,
  onWait?: (waitMs: number) => void,
): Promise<LoadedQuestions> {
  let result: LoadedQuestions;
  if (settings.source === "mine") {
    result = { questions: pickMine(settings), notice: null, origin: "mine" };
  } else if (settings.source === "ai") {
    result = { questions: await fetchAi(settings), notice: null, origin: "ai" };
  } else {
    try {
      result = { questions: await fetchLive(settings, onWait), notice: null, origin: "live" };
    } catch (e) {
      // Open Trivia DB failed (can't be reached, an error, or still busy): use the Offline Bank.
      // Not enough or empty means the category itself is short, so the Offline Bank would be too.
      if (!(e instanceof LoadError && (e.kind === "unreachable" || e.kind === "server"))) throw e;
      result = await pickBackup(settings, e.kind === "unreachable" ? "Couldn't reach Open Trivia DB" : "Open Trivia DB isn't working right now");
    }
  }
  markSeen(result.questions.map((q) => q.question));
  return result;
}

/** How many unplayed questions a list has at each difficulty. */
function unseenCounts(list: QuestionData[]): Record<Difficulty, number> {
  const counts = { easy: 0, medium: 0, hard: 0 };
  for (const q of list) if (!hasSeen(q.question)) counts[q.difficulty]++;
  return counts;
}

/**
 * Open Trivia DB can't be reached. Stay in the chosen category and difficulty:
 * 1. the Offline Bank: Open Trivia DB's questions downloaded ahead of time (public/backup), else
 * 2. your own questions, if the Offline Bank can't be loaded either (e.g. the player is offline).
 * If there aren't enough, say so and offer the difficulties that do have enough.
 */
async function pickBackup(settings: GameSettings, why: string): Promise<LoadedQuestions> {
  const { categoryId, difficulty, amount } = settings;
  const choice = describeChoice(categoryId, difficulty);

  // 1. The Offline Bank.
  let saved: QuestionData[] | null = null;
  try {
    saved = await loadBackup(categoryId, difficulty);
  } catch {
    saved = null;
  }
  if (saved) {
    const fresh = saved.filter((q) => !hasSeen(q.question));
    if (fresh.length >= amount) {
      return {
        questions: shuffle(fresh).slice(0, amount),
        notice: `${why}, so these ${choice} questions come from the Offline Bank.`,
        origin: "offline-bank",
      };
    }
    // Not enough: count what the Offline Bank has at the other difficulties.
    let counts: Record<Difficulty, number> | null = null;
    try {
      const all = await Promise.all(DIFFICULTIES.map((d) => loadBackup(categoryId, d)));
      counts = unseenCounts(all.flat());
    } catch {
      counts = null;
    }
    throw notEnough(`${why}, and the Offline Bank doesn't have enough new questions`, settings, counts, false, true);
  }

  // 2. Your own questions, same category and difficulty only.
  const mine = myMatches(categoryId, difficulty);
  if (mine.length >= amount) {
    return {
      questions: shuffle(mine).slice(0, amount),
      notice: `${why} and the Offline Bank couldn't be loaded, so these ${choice} questions come from your own question bank.`,
      origin: "mine",
    };
  }
  throw new LoadError(
    "unreachable",
    `${why}, the Offline Bank couldn't be loaded, and your own bank doesn't have ${amount} new questions for ${choice}. Check your internet and try again.`,
  );
}

function pickMine(settings: GameSettings): QuestionData[] {
  const { categoryId, difficulty, amount } = settings;
  const matches = myMatches(categoryId, difficulty);
  if (matches.length >= amount) return shuffle(matches).slice(0, amount);

  const counts = Object.fromEntries(DIFFICULTIES.map((d) => [d, myMatches(categoryId, d).length])) as Record<
    Difficulty,
    number
  >;
  const playedSome = myMatches(categoryId, difficulty, { includeSeen: true }).length > matches.length;
  if (DIFFICULTIES.every((d) => counts[d] === 0)) {
    throw new LoadError(
      "empty",
      playedSome || myMatches(categoryId, null, { includeSeen: true }).length > 0
        ? `You've already played all your own questions in ${categoryName(categoryId)} this session.`
        : `Your question bank has no questions in ${categoryName(categoryId)}.`,
    );
  }
  const anyFits = categoryId !== null && myMatches(null, difficulty).length >= amount;
  const lead = playedSome
    ? "Your question bank doesn't have enough questions you haven't played yet"
    : "Your question bank doesn't have enough questions";
  throw notEnough(lead, settings, counts, anyFits);
}

async function fetchLive(settings: GameSettings, onWait?: (waitMs: number) => void): Promise<QuestionData[]> {
  const { categoryId, difficulty, amount } = settings;
  let questions: QuestionData[];
  try {
    questions = await fetchQuestions({ amount, categoryId, difficulty }, onWait);
  } catch (e) {
    if (e instanceof LoadError && e.kind === "not-enough") {
      const counts = categoryId === null ? null : await fetchCounts(categoryId);
      // If the category simply has too few, say that; otherwise this session has used them up.
      const tooFew = counts !== null && counts[difficulty] < amount;
      const lead = tooFew ? "Open Trivia DB doesn't have enough questions" : e.message;
      throw notEnough(lead, settings, counts, categoryId !== null);
    }
    throw e;
  }
  // The server's token already skips questions you've had; this also catches any it missed.
  const fresh = questions.filter((q) => !hasSeen(q.question));
  if (fresh.length < amount) {
    throw notEnough("There aren't enough new questions left", settings, null, categoryId !== null);
  }
  return fresh;
}

/**
 * Asks this site's /api/ai-questions route to have an AI write questions about
 * the player's topic. The OpenRouter key never leaves the server.
 */
async function fetchAi(settings: GameSettings): Promise<QuestionData[]> {
  const { topic, difficulty, amount, language } = settings;
  let res: Response;
  try {
    res = await fetch("/api/ai-questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, difficulty, amount, language, avoid: recentSeen(40) }),
      signal: AbortSignal.timeout(95_000),
    });
  } catch {
    throw new LoadError("unreachable", "Couldn't reach the AI. Check your internet and try again.");
  }
  let data: { questions?: QuestionData[]; error?: string };
  try {
    data = await res.json();
  } catch {
    throw new LoadError("server", "The AI's answer couldn't be read. Try again.");
  }
  if (!res.ok || !data.questions) {
    throw new LoadError("server", data.error ?? `The AI had a problem (error ${res.status}).`);
  }
  // The AI was told which questions to avoid; this catches any it repeated anyway.
  const fresh = data.questions.filter((q) => !hasSeen(q.question));
  if (fresh.length === 0) {
    throw new LoadError("empty", "The AI only came up with questions you've already had. Try again, or a new topic.");
  }
  return fresh;
}
