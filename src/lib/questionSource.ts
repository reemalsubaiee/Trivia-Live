import { MY_QUESTIONS } from "@/data/myQuestions";
import { LoadError, type Alternatives } from "./errors";
import { hasSeen, markSeen } from "./seen";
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

/** A game's questions, plus a note for the player if they aren't what was asked for. */
export type LoadedQuestions = { questions: QuestionData[]; notice: string | null };

/**
 * Gets the questions for one game from the chosen source, never ones the
 * player has already had this session. `onWait` is told when the server is
 * busy and the game is waiting to try again. If Open Trivia DB can't be
 * reached, it plays your own questions instead and says so in `notice`.
 * Throws a LoadError when there are no questions, or not enough, to play.
 */
export async function loadQuestions(
  settings: GameSettings,
  onWait?: (waitMs: number) => void,
): Promise<LoadedQuestions> {
  let result: LoadedQuestions;
  if (settings.source === "mine") {
    result = { questions: pickMine(settings), notice: null };
  } else {
    try {
      result = { questions: await fetchLive(settings, onWait), notice: null };
    } catch (e) {
      if (!(e instanceof LoadError && e.kind === "unreachable")) throw e;
      result = pickBackup(settings);
    }
  }
  markSeen(result.questions.map((q) => q.question));
  return result;
}

/**
 * Open Trivia DB can't be reached: use your own unplayed questions, as close to
 * the choice as possible. Same category and difficulty first, then the same
 * category, then the same difficulty, then anything.
 */
function pickBackup(settings: GameSettings): LoadedQuestions {
  const { categoryId, difficulty, amount } = settings;
  const tiers = [
    myMatches(categoryId, difficulty),
    myMatches(categoryId, null),
    myMatches(null, difficulty),
    myMatches(null, null),
  ];
  const picked: QuestionData[] = [];
  for (const tier of tiers) {
    for (const q of shuffle(tier)) {
      if (picked.length >= amount) break;
      if (!picked.includes(q)) picked.push(q);
    }
  }
  if (picked.length === 0) {
    throw new LoadError(
      "unreachable",
      "Couldn't reach Open Trivia DB, and you've already played all of your own questions this session.",
    );
  }

  const exact = picked.every(
    (q) => q.difficulty === difficulty && (categoryId === null || q.category === categoryName(categoryId)),
  );
  const parts = ["Couldn't reach Open Trivia DB, so you're playing your own questions instead."];
  if (!exact) parts.push(`Some are from other categories or difficulties than ${describeChoice(categoryId, difficulty)}.`);
  if (picked.length < amount) parts.push(`You have ${picked.length} left, so this game is ${picked.length} questions.`);
  return { questions: shuffle(picked), notice: parts.join(" ") };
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
