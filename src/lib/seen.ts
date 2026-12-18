/*
 * Remembers which questions the player has already had in this session, so
 * they never get the same question twice. "Session" means this browser tab:
 * it survives a refresh and is forgotten when the tab is closed.
 */

const SEEN_KEY = "trivia-live:seen";
const TOKEN_KEY = "trivia-live:token";

let seen: Set<string> | null = null;

const keyOf = (question: string) => question.trim().toLowerCase();

function seenSet(): Set<string> {
  if (seen) return seen;
  try {
    seen = new Set(JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? "[]") as string[]);
  } catch {
    seen = new Set(); // storage blocked or unreadable: remember in memory only
  }
  return seen;
}

export function hasSeen(question: string): boolean {
  return seenSet().has(keyOf(question));
}

export function markSeen(questions: string[]) {
  const s = seenSet();
  for (const q of questions) s.add(keyOf(q));
  try {
    sessionStorage.setItem(SEEN_KEY, JSON.stringify([...s]));
  } catch {
    // storage blocked: still remembered until the page is reloaded
  }
}

/** The Open Trivia DB session token, kept for the session so the server doesn't repeat questions either. */
export function loadToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage blocked: the token lasts until the page is reloaded
  }
}

/** The last few questions you've had (lowercased), so the AI can avoid repeating them. */
export function recentSeen(count: number): string[] {
  return [...seenSet()].slice(-count);
}
