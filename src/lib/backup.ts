import type { Difficulty, QuestionData } from "./trivia";

/*
 * The Offline Bank: Open Trivia DB's questions downloaded ahead of time and
 * served by this site from public/backup/ (made by scripts/download-backup.mjs).
 * Used when Open Trivia DB itself fails, so the game can still stay in the
 * player's category and difficulty.
 *
 * Files are loaded on demand and kept in memory. The start screen preloads
 * the file for the current choice, so it's ready even if the connection drops.
 */

type BackupIndex = { generatedAt?: string; counts: Record<string, number> };

const TIMEOUT_MS = 6_000;
const files = new Map<string, Promise<QuestionData[]>>();
let indexPromise: Promise<BackupIndex> | null = null;

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Backup file ${path} returned ${res.status}`);
  return (await res.json()) as T;
}

/** Remembers a load, but forgets it if it fails so it can be tried again. */
function remember<T>(load: () => Promise<T>, forget: () => void): Promise<T> {
  const p = load();
  p.catch(forget);
  return p;
}

function backupIndex(): Promise<BackupIndex> {
  indexPromise ??= remember(
    () => getJson<BackupIndex>("/backup/index.json"),
    () => {
      indexPromise = null;
    },
  );
  return indexPromise;
}

function backupFile(categoryId: number, difficulty: Difficulty): Promise<QuestionData[]> {
  const key = `${categoryId}-${difficulty}`;
  let p = files.get(key);
  if (!p) {
    p = remember(
      () => getJson<QuestionData[]>(`/backup/${key}.json`),
      () => files.delete(key),
    );
    files.set(key, p);
  }
  return p;
}

/** The categories that have saved questions at this difficulty. */
async function categoriesWith(difficulty: Difficulty): Promise<number[]> {
  const index = await backupIndex();
  return Object.entries(index.counts)
    .filter(([key, n]) => key.endsWith(`-${difficulty}`) && n > 0)
    .map(([key]) => Number(key.split("-")[0]));
}

/**
 * All saved questions for a category (null = every category) and difficulty.
 * Throws if the backup can't be loaded.
 */
export async function loadBackup(categoryId: number | null, difficulty: Difficulty): Promise<QuestionData[]> {
  if (categoryId !== null) return backupFile(categoryId, difficulty);
  const ids = await categoriesWith(difficulty);
  const lists = await Promise.all(ids.map((id) => backupFile(id, difficulty)));
  return lists.flat();
}

/** Starts loading the backup for this choice in the background, ignoring failures. */
export function preloadBackup(categoryId: number | null, difficulty: Difficulty) {
  loadBackup(categoryId, difficulty).catch(() => {});
}
