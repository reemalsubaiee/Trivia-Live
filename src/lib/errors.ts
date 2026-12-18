import type { Difficulty } from "./trivia";

/**
 * Why a game's questions couldn't be loaded.
 * - unreachable: no answer from the server at all (offline, blocked, timed out)
 * - server: the server answered with an error, or stayed busy
 * - empty: no questions came back
 * - not-enough: there are questions, but too few for this category and difficulty
 */
export type LoadErrorKind = "unreachable" | "server" | "empty" | "not-enough";

/** Other choices that would work, offered when there aren't enough questions. */
export type Alternatives = {
  /** Other difficulties, with roughly how many questions each has (null if unknown). */
  difficulties: { difficulty: Difficulty; available: number | null }[];
  /** Smaller games that would fit at the chosen difficulty. */
  amounts: number[];
  /** Whether "Any category" at the same difficulty would have enough. */
  anyCategory: boolean;
  /** Whether the numbers are exact (your own bank) or rough (the server's totals). */
  exact: boolean;
};

export class LoadError extends Error {
  readonly kind: LoadErrorKind;
  alternatives?: Alternatives;

  constructor(kind: LoadErrorKind, message: string, alternatives?: Alternatives) {
    super(message);
    this.name = "LoadError";
    this.kind = kind;
    this.alternatives = alternatives;
  }
}
