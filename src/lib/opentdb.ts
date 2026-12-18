/*
 * Live questions from Open Trivia DB (https://opentdb.com), category
 * "Entertainment: Television". The host's browser fetches a fresh set every
 * time a game starts and shares them with the players.
 *
 * - encode=url3986 makes the API percent-encode every field, which is easier to
 *   decode safely than the default HTML entities.
 * - A session token stops the API from repeating questions across rounds,
 *   until all of the category's questions have been used.
 * - The API allows one request every 5 seconds per IP, so a "too many
 *   requests" answer is retried after a short wait.
 */

const API = "https://opentdb.com";
export const CATEGORY_ID = 14;
export const CATEGORY_NAME = "Entertainment: Television";

import type { Difficulty, QuestionData } from "./trivia";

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

const RATE_LIMIT_WAIT_MS = 5200;
const MAX_ATTEMPTS = 4;

let token: string | null = null;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Open Trivia DB returned ${res.status}`);
  return (await res.json()) as T;
}

async function requestToken(): Promise<string | null> {
  try {
    const data = await getJson<{ response_code: number; token?: string }>(
      `${API}/api_token.php?command=request`,
    );
    return data.response_code === OK && data.token ? data.token : null;
  } catch {
    return null; // questions still work without a token, they may just repeat
  }
}

async function resetToken(current: string) {
  try {
    await getJson(`${API}/api_token.php?command=reset&token=${encodeURIComponent(current)}`);
  } catch {
    token = null;
  }
}

/** Fetches `amount` new multiple-choice Television questions. */
export async function fetchQuestions(amount: number): Promise<QuestionData[]> {
  token ??= await requestToken();

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const params = new URLSearchParams({
      amount: String(amount),
      category: String(CATEGORY_ID),
      type: "multiple",
      encode: "url3986",
    });
    if (token) params.set("token", token);

    let data: ApiResponse;
    try {
      data = await getJson<ApiResponse>(`${API}/api.php?${params}`);
    } catch {
      if (attempt === MAX_ATTEMPTS) break;
      await sleep(1500);
      continue;
    }

    switch (data.response_code) {
      case OK:
        return data.results.map((q) => ({
          question: decodeURIComponent(q.question),
          correctAnswer: decodeURIComponent(q.correct_answer),
          incorrectAnswers: q.incorrect_answers.map(decodeURIComponent),
          category: decodeURIComponent(q.category),
          difficulty: decodeURIComponent(q.difficulty) as Difficulty,
        }));
      case RATE_LIMIT:
        await sleep(RATE_LIMIT_WAIT_MS);
        continue;
      case TOKEN_EMPTY: // every question in the category was used: start over
        if (token) await resetToken(token);
        await sleep(RATE_LIMIT_WAIT_MS);
        continue;
      case TOKEN_NOT_FOUND: // token expired (after 6 hours unused)
        token = null;
        await sleep(RATE_LIMIT_WAIT_MS);
        token = await requestToken();
        continue;
      case NO_RESULTS:
      default:
        throw new Error("Open Trivia DB didn't have enough questions. Please try again.");
    }
  }

  throw new Error("Couldn't load questions from Open Trivia DB. Check your internet and try again.");
}
