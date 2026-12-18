import { MY_QUESTIONS } from "@/data/myQuestions";
import { LoadError, type Alternatives } from "./errors";
import { fetchCounts, fetchQuestions, OPENTDB_CATEGORIES, type Category } from "./opentdb";
import { DIFFICULTIES, shuffle, type Difficulty, type QuestionData } from "./trivia";

/** Where a game's questions come from. Add new sources (like AI questions) here. */
export type Source = "mine" | "live";

export const SOURCES: { id: Source; emoji: string; label: string; blurb: string }[] = [
  { id: "mine", emoji: "📚", label: "My questions", blurb: "From your own question bank" },
  { id: "live", emoji: "📡", label: "Live questions", blurb: "Fresh from Open Trivia DB" },
];

/** How many questions a game can have. */
export const QUESTION_COUNTS = [5, 10, 15] as const;

/** Everything the player picks on the start screen. A null category means any category. */
export type GameSettings = {
  source: Source;
  categoryId: number | null;
  difficulty: Difficulty;
  amount: number;
};

export const DEFAULT_SETTINGS: GameSettings = {
  source: "live",
  categoryId: 14,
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

/** Your own questions that match the category and difficulty. */
function myMatches(categoryId: number | null, difficulty: Difficulty): QuestionData[] {
  const name = categoryId === null ? null : categoryName(categoryId);
  return MY_QUESTIONS.filter((q) => (name === null || q.category === name) && q.difficulty === difficulty);
}

/** "Geography · Hard", for messages. */
export function describeChoice(categoryId: number | null, difficulty: Difficulty): string {
  return `${categoryName(categoryId)} · ${difficulty[0].toUpperCase()}${difficulty.slice(1)}`;
}

/** Choices that would work instead, given how many questions each difficulty has. */
function alternativesFrom(
  counts: Record<Difficulty, number> | null,
  settings: GameSettings,
  anyCategory: boolean,
): Alternatives {
  const { difficulty, amount, source } = settings;
  const difficulties = DIFFICULTIES.filter((d) => d !== difficulty)
    .map((d) => ({ difficulty: d, available: counts ? counts[d] : null }))
    .filter((a) => a.available === null || a.available >= amount);
  const here = counts?.[difficulty];
  const amounts = here == null ? [] : QUESTION_COUNTS.filter((n) => n < amount && n <= here);
  return { difficulties, amounts, anyCategory, exact: source === "mine" };
}

function notEnough(
  lead: string,
  settings: GameSettings,
  counts: Record<Difficulty, number> | null,
  anyCategory: boolean,
) {
  const { categoryId, difficulty, amount, source } = settings;
  const here = counts?.[difficulty];
  const about = source === "mine" ? "" : "about ";
  const hint = here == null ? "" : here === 0 ? " (there are none)" : ` (there are ${about}${here})`;
  return new LoadError(
    "not-enough",
    `${lead} for ${amount} questions of ${describeChoice(categoryId, difficulty)}${hint}.`,
    alternativesFrom(counts, settings, anyCategory),
  );
}

/**
 * Gets the questions for one game from the chosen source. `onWait` is told when
 * the server is busy and the game is waiting to try again. Throws a LoadError
 * when there are no questions, or not enough, to play.
 */
export async function loadQuestions(
  settings: GameSettings,
  onWait?: (waitMs: number) => void,
): Promise<QuestionData[]> {
  const { source, categoryId, difficulty, amount } = settings;

  if (source === "mine") {
    const matches = myMatches(categoryId, difficulty);
    if (matches.length >= amount) return shuffle(matches).slice(0, amount);
    const counts = Object.fromEntries(
      DIFFICULTIES.map((d) => [d, myMatches(categoryId, d).length]),
    ) as Record<Difficulty, number>;
    if (DIFFICULTIES.every((d) => counts[d] === 0)) {
      throw new LoadError("empty", `Your question bank has no questions in ${categoryName(categoryId)}.`);
    }
    const anyFits = categoryId !== null && myMatches(null, difficulty).length >= amount;
    throw notEnough("Your question bank doesn't have enough questions", settings, counts, anyFits);
  }

  try {
    return await fetchQuestions({ amount, categoryId, difficulty }, onWait);
  } catch (e) {
    if (e instanceof LoadError && e.kind === "not-enough") {
      const counts = categoryId === null ? null : await fetchCounts(categoryId);
      // If the category simply has too few, say that; otherwise this session has used them up.
      const tooFew = counts !== null && counts[difficulty] < amount;
      throw notEnough(tooFew ? "Open Trivia DB doesn't have enough questions" : e.message, settings, counts, categoryId !== null);
    }
    throw e;
  }
}
