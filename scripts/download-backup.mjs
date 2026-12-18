#!/usr/bin/env node
/*
 * Builds the Offline Bank: downloads Open Trivia DB's multiple-choice questions for every category and
 * difficulty into public/backup/, so the game can still stay within the
 * player's choice when the server can't be reached.
 *
 *   node scripts/download-backup.mjs
 *
 * - One file per category and difficulty: public/backup/<categoryId>-<difficulty>.json
 * - public/backup/index.json lists how many questions each file has.
 * - Waits 5.5 s between requests (the server allows one every 5 s).
 * - If the server is down it keeps waiting and trying again.
 * - Files that already exist are skipped, so a stopped run can be resumed.
 *   Delete public/backup/ first for a completely fresh download.
 */

import { mkdir, readFile, writeFile, access } from "node:fs/promises";

const API = "https://opentdb.com";
const OUT_DIR = new URL("../public/backup/", import.meta.url);
const DIFFICULTIES = ["easy", "medium", "hard"];
const GAP_MS = 5500;
const DOWN_WAIT_MS = 30_000;
const MAX_DOWN_WAITS = 60; // give up after about 30 minutes of the server being down
const BATCH = 50; // the most the API returns per request

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastRequest = 0;
let downWaits = 0;

/** GET a JSON URL, spaced out for the rate limit, waiting out downtime and "too many requests". */
async function getJson(url) {
  for (;;) {
    const gap = lastRequest + GAP_MS - Date.now();
    if (gap > 0) await sleep(gap);
    lastRequest = Date.now();
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (res.status === 429) {
        log("  too many requests, waiting…");
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.response_code === 5) {
        log("  too many requests, waiting…");
        continue;
      }
      downWaits = 0;
      return data;
    } catch (e) {
      if (++downWaits > MAX_DOWN_WAITS) throw new Error(`Open Trivia DB stayed unreachable: ${e.message}`);
      log(`  can't reach Open Trivia DB (${e.message}), trying again in ${DOWN_WAIT_MS / 1000}s…`);
      await sleep(DOWN_WAIT_MS);
    }
  }
}

function log(msg) {
  console.log(`[${new Date().toLocaleTimeString()}] ${msg}`);
}

const exists = (url) =>
  access(url).then(
    () => true,
    () => false,
  );

function decode(q) {
  return {
    question: decodeURIComponent(q.question),
    correctAnswer: decodeURIComponent(q.correct_answer),
    incorrectAnswers: q.incorrect_answers.map(decodeURIComponent),
    category: decodeURIComponent(q.category),
    difficulty: decodeURIComponent(q.difficulty),
  };
}

async function newToken() {
  const data = await getJson(`${API}/api_token.php?command=request`);
  return data.token;
}

/** All multiple-choice questions for one category and difficulty. */
async function downloadCombo(categoryId, difficulty, total, token) {
  const seen = new Set();
  const multiple = [];
  let remaining = total;
  let amount = Math.min(BATCH, remaining);
  while (remaining > 0 && amount > 0) {
    // No type filter: the server's counts include true/false questions, so asking for
    // exactly the remaining count of any type always fits. We keep the multiple-choice ones.
    const params = new URLSearchParams({
      amount: String(amount),
      category: String(categoryId),
      difficulty,
      encode: "url3986",
      token,
    });
    const data = await getJson(`${API}/api.php?${params}`);
    if (data.response_code === 0) {
      for (const q of data.results) {
        if (q.type !== "multiple") continue;
        const d = decode(q);
        if (seen.has(d.question)) continue;
        seen.add(d.question);
        multiple.push(d);
      }
      remaining -= data.results.length;
      amount = Math.min(BATCH, remaining);
    } else if (data.response_code === 1 || data.response_code === 4) {
      // Fewer left than the count said: ask for less.
      amount = Math.floor(amount / 2);
    } else if (data.response_code === 3) {
      token = await newToken();
    } else {
      throw new Error(`Unexpected response code ${data.response_code}`);
    }
  }
  return multiple;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const indexUrl = new URL("index.json", OUT_DIR);
  const index = (await exists(indexUrl)) ? JSON.parse(await readFile(indexUrl, "utf8")) : { counts: {} };

  log("Getting categories…");
  const { trivia_categories: categories } = await getJson(`${API}/api_category.php`);
  log(`${categories.length} categories`);
  const token = await newToken();

  for (const cat of categories) {
    const todo = [];
    for (const d of DIFFICULTIES) {
      if (!(await exists(new URL(`${cat.id}-${d}.json`, OUT_DIR)))) todo.push(d);
    }
    if (todo.length === 0) {
      log(`${cat.name}: already downloaded`);
      continue;
    }
    const { category_question_count: c } = await getJson(`${API}/api_count.php?category=${cat.id}`);
    for (const d of todo) {
      const total = c[`total_${d}_question_count`];
      const questions = await downloadCombo(cat.id, d, total, token);
      await writeFile(new URL(`${cat.id}-${d}.json`, OUT_DIR), JSON.stringify(questions));
      index.counts[`${cat.id}-${d}`] = questions.length;
      await writeFile(indexUrl, JSON.stringify({ ...index, generatedAt: new Date().toISOString() }, null, 1));
      log(`${cat.name} · ${d}: ${questions.length} multiple-choice questions`);
    }
  }

  const total = Object.values(index.counts).reduce((a, b) => a + b, 0);
  log(`Done: ${total} questions in ${Object.keys(index.counts).length} files.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
