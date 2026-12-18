import { MY_QUESTIONS } from "@/data/myQuestions";
import { LoadError } from "./errors";
import { fetchQuestions, OPENTDB_CATEGORIES, type Category } from "./opentdb";
import { shuffle, type Difficulty, type QuestionData } from "./trivia";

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

/**
 * Gets the questions for one game from the chosen source. `onWait` is told when
 * the server is busy and the game is waiting to try again. Throws a LoadError
 * when there are no questions to play.
 */
export async function loadQuestions(
  settings: GameSettings,
  onWait?: (waitMs: number) => void,
): Promise<QuestionData[]> {
  const { source, categoryId, difficulty, amount } = settings;
  if (source === "mine") {
    const matches = myMatches(categoryId, difficulty);
    if (matches.length === 0) {
      throw new LoadError("empty", `Your question bank has no questions for ${describeChoice(categoryId, difficulty)}.`);
    }
    return shuffle(matches).slice(0, amount);
  }
  return fetchQuestions({ amount, categoryId, difficulty }, onWait);
}
