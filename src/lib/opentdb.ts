/*
 * Live questions from Open Trivia DB (https://opentdb.com), in the category
 * and difficulty the player picks. The browser fetches a fresh set every
 * time a game starts.
 *
 * - encode=url3986 makes the API percent-encode every field, which is easier to
 *   decode safely than the default HTML entities.
 * - A session token stops the API from sending a question this player has
 *   already seen. When too few new ones are left, the game says so.
 * - The API allows one request every 5 seconds per IP, so a "too many
 *   requests" answer is retried after a short wait.
 */

import { LoadError } from "./errors";
import { loadToken, saveToken } from "./seen";
import type { Difficulty, QuestionData } from "./trivia";

const API = "https://opentdb.com";

export type Category = { id: number; name: string };

/** The server's 24 categories, built in so the picker works even when the server is down. */
export const OPENTDB_CATEGORIES: Category[] = [
  { id: 9, name: "General Knowledge" },
  { id: 10, name: "Entertainment: Books" },
  { id: 11, name: "Entertainment: Film" },
  { id: 12, name: "Entertainment: Music" },
  { id: 13, name: "Entertainment: Musicals & Theatres" },
  { id: 14, name: "Entertainment: Television" },
  { id: 15, name: "Entertainment: Video Games" },
  { id: 16, name: "Entertainment: Board Games" },
  { id: 17, name: "Science & Nature" },
  { id: 18, name: "Science: Computers" },
  { id: 19, name: "Science: Mathematics" },
  { id: 20, name: "Mythology" },
  { id: 21, name: "Sports" },
  { id: 22, name: "Geography" },
  { id: 23, name: "History" },
  { id: 24, name: "Politics" },
  { id: 25, name: "Art" },
  { id: 26, name: "Celebrities" },
  { id: 27, name: "Animals" },
  { id: 28, name: "Vehicles" },
  { id: 29, name: "Entertainment: Comics" },
  { id: 30, name: "Science: Gadgets" },
  { id: 31, name: "Entertainment: Japanese Anime & Manga" },
  { id: 32, name: "Entertainment: Cartoon & Animations" },
];

/** Gets the category list from the server, or the built-in copy if it can't be reached. */
export async function fetchCategories(): Promise<Category[]> {
  try {
    const data = await getJson<{ trivia_categories: Category[] }>(`${API}/api_category.php`, QUICK_TIMEOUT_MS);
    return data.trivia_categories.length > 0 ? data.trivia_categories : OPENTDB_CATEGORIES;
  } catch {
    return OPENTDB_CATEGORIES;
  }
}

/** What to ask the server for. A null category means any category. */
export type LiveQuery = { amount: number; categoryId: number | null; difficulty: Difficulty };

type ApiQuestion = {
  category: string;
  difficulty: Difficulty;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

type ApiResponse = { response_code: number; results: ApiQuestion[] };

// Open Trivia DB response codes.
const OK = 0;
const NO_RESULTS = 1;
const TOKEN_NOT_FOUND = 3;
const TOKEN_EMPTY = 4;
const RATE_LIMIT = 5;

/** The server allows one request every 5 seconds per player, so wait a bit longer than that. */
export const RATE_LIMIT_WAIT_MS = 5500;
/** How many times to wait and retry when the server says "too many requests". */
const MAX_BUSY_RETRIES = 3;
/** Of those, how many may be replies the browser hid from us (see NoAnswer). */
const MAX_HIDDEN_RETRIES = 1;
/** Give up on a questions request that takes longer than this. */
const FETCH_TIMEOUT_MS = 8_000;
/** Small extras (category list, token, counts) give up sooner. */
const QUICK_TIMEOUT_MS = 4_000;

let token: string | null = null;
let tokenLoaded = false;

/** The session token: from memory, else from this tab's storage, else a new one from the server. */
async function getToken(): Promise<string | null> {
  if (!tokenLoaded) {
    token = loadToken();
    tokenLoaded = true;
  }
  if (!token) {
    token = await requestToken();
    saveToken(token);
  }
  return token;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The server said "too many requests" with an HTTP 429 we could read. */
class RateLimited extends Error {}

/**
 * No reply we could read. Open Trivia DB sends its HTTP 429 "too many requests"
 * without CORS headers, so the browser hides it and it looks like a network
 * error. When we seem to be online, treat it as "busy" and retry a couple of
 * times before deciding the server can't be reached.
 */
class NoAnswer extends Error {}

async function getJson<T>(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs) });
  } catch (e) {
    const timedOut = e instanceof DOMException && e.name === "TimeoutError";
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    if (timedOut || offline) throw new LoadError("unreachable", "Couldn't reach Open Trivia DB.");
    throw new NoAnswer();
  }
  if (res.status === 429) throw new RateLimited();
  if (!res.ok) throw new LoadError("server", `Open Trivia DB had a problem on its side (error ${res.status}).`);
  try {
    return (await res.json()) as T;
  } catch {
    throw new LoadError("server", "Open Trivia DB sent a reply we couldn't read.");
  }
}

async function requestToken(): Promise<string | null> {
  try {
    const data = await getJson<{ response_code: number; token?: string }>(
      `${API}/api_token.php?command=request`,
      QUICK_TIMEOUT_MS,
    );
    return data.response_code === OK && data.token ? data.token : null;
  } catch {
    return null; // questions still work without a token, they may just repeat
  }
}

function decode(q: ApiQuestion): QuestionData {
  return {
    question: decodeURIComponent(q.question),
    correctAnswer: decodeURIComponent(q.correct_answer),
    incorrectAnswers: q.incorrect_answers.map(decodeURIComponent),
    category: decodeURIComponent(q.category),
    difficulty: decodeURIComponent(q.difficulty) as Difficulty,
  };
}

/**
 * Fetches new multiple-choice questions for the query. If the server says
 * "too many requests", it waits a few seconds and tries again by itself,
 * calling `onWait` with how long it is waiting (and 0 when it tries again).
 * Throws a LoadError when it can't get questions.
 */
export async function fetchQuestions(
  { amount, categoryId, difficulty }: LiveQuery,
  onWait?: (waitMs: number) => void,
): Promise<QuestionData[]> {
  await getToken();

  let busyRetries = 0;
  let hiddenRetries = 0;
  const waitAndRetry = async () => {
    if (busyRetries++ >= MAX_BUSY_RETRIES) {
      throw new LoadError("server", "Open Trivia DB is busy right now. Give it a moment and try again.");
    }
    onWait?.(RATE_LIMIT_WAIT_MS);
    await sleep(RATE_LIMIT_WAIT_MS);
    onWait?.(0);
  };

  for (;;) {
    const params = new URLSearchParams({
      amount: String(amount),
      difficulty,
      type: "multiple",
      encode: "url3986",
    });
    if (categoryId !== null) params.set("category", String(categoryId));
    if (token) params.set("token", token);

    let data: ApiResponse;
    try {
      data = await getJson<ApiResponse>(`${API}/api.php?${params}`);
    } catch (e) {
      if (e instanceof RateLimited) {
        await waitAndRetry();
        continue;
      }
      if (e instanceof NoAnswer) {
        if (hiddenRetries++ >= MAX_HIDDEN_RETRIES) throw new LoadError("unreachable", "Couldn't reach Open Trivia DB.");
        await waitAndRetry();
        continue;
      }
      throw e;
    }

    switch (data.response_code) {
      case OK:
        if (!data.results?.length) throw new LoadError("empty", "Open Trivia DB didn't send any questions.");
        return data.results.map(decode);
      case RATE_LIMIT:
        await waitAndRetry();
        continue;
      case TOKEN_EMPTY: // not enough questions left that this session hasn't seen
        throw new LoadError("not-enough", "There aren't enough new questions left");
      case TOKEN_NOT_FOUND: // token expired (after 6 hours unused)
        token = null;
        saveToken(null);
        await waitAndRetry();
        await getToken();
        continue;
      case NO_RESULTS:
        throw new LoadError("not-enough", "There aren't enough questions");
      default:
        throw new LoadError("server", "Open Trivia DB couldn't answer that request.");
    }
  }
}

/**
 * How many questions a category has at each difficulty, or null if the server
 * can't tell us. These totals include true/false questions, which the game
 * doesn't use, so treat them as "about".
 */
export async function fetchCounts(categoryId: number): Promise<Record<Difficulty, number> | null> {
  try {
    const data = await getJson<{
      category_question_count?: {
        total_easy_question_count: number;
        total_medium_question_count: number;
        total_hard_question_count: number;
      };
    }>(`${API}/api_count.php?category=${categoryId}`, QUICK_TIMEOUT_MS);
    const c = data.category_question_count;
    if (!c) return null;
    return {
      easy: c.total_easy_question_count,
      medium: c.total_medium_question_count,
      hard: c.total_hard_question_count,
    };
  } catch {
    return null;
  }
}
