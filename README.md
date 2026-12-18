# Trivia-Live 🧠

A fast, colourful trivia game in the style of Kahoot. Pick where the questions come from (your own bank, live from Open Trivia DB, or written by AI about **any topic you type**), a difficulty and how many questions, then race the clock. Single-player, nothing to sign up for.

**Play it:** https://trivia-live-mauve.vercel.app

**AI mode (this `ai-mode` branch):** https://trivia-live-ai.vercel.app

## How to play

1. Type your name.
2. Choose the questions: **My questions** (your own bank), **Live questions** (fresh from [Open Trivia DB](https://opentdb.com)) or **AI questions** (written for you about any topic).
3. For My or Live questions pick a **category** (Open Trivia DB's 24, or Any category). For AI questions type a **topic** or tap one (Sports, History, Movies, Kuwait…), and pick **English or العربية**.
4. Pick a **difficulty** (easy, medium or hard) and **5, 10 or 15 questions**.
5. Press **Start game**. After the last question you see your score; **Play again** gets new questions with the same settings.

## Rules

- **15 seconds per question.** Every question shows where it came from (📡 Live, 📦 Offline Bank, 📚 My questions or 🤖 AI), its category or topic, and its difficulty.
- **Faster answers score more.** A correct answer is worth 500 to 1000 points, depending on how much time is left. A wrong answer, or no answer, scores 0.
- **50/50 lifeline.** Use it once per game to remove two wrong answers.
- **No repeats.** You never get the same question twice in a session (this browser tab, even after a refresh).
- The right answer is never in the same spot twice in a row.

## Where the questions come from

| Label | Source | When |
| --- | --- | --- |
| 📡 **Live** | [Open Trivia DB](https://opentdb.com), fetched fresh every game | You pick **Live questions** and the server works |
| 📦 **Offline Bank** | Open Trivia DB's questions, downloaded ahead of time into `public/backup/` | You pick **Live questions** but Open Trivia DB fails |
| 📚 **My questions** | Your own question bank in `src/data/` | You pick **My questions**, or as a last resort |
| 🤖 **AI** | Written on the spot by an AI model through [OpenRouter](https://openrouter.ai) | You pick **AI questions** and type a topic |

With **Live questions** the game always asks Open Trivia DB first. If it can't be reached, answers with an error, or stays busy after the automatic retries, the game switches to the **Offline Bank** for exactly the same category and difficulty. A yellow 📦 banner says so on the first question, and every question carries the 📦 Offline Bank label.

If the Offline Bank can't be loaded either (for example you're completely offline), the game uses your own questions, again only for the same category and difficulty. It never quietly swaps in a different category or difficulty. The start screen also preloads the Offline Bank file for your current choice, so it's ready if your connection drops.

## AI questions 🤖

Type **any topic**, even an odd one like your own street or your family's favourite team, and an AI writes the questions for you.

- **One-tap topics:** ⚽ Sports, 🏛️ History, 🎬 Movies, 🇰🇼 Kuwait, 🔬 Science, 🎵 Music, 🌍 Geography and 🐾 Animals, or type your own.
- **Odd topics still work:** if the AI doesn't know enough about the exact thing, it widens to the closest facts it knows well (a street's city, a team's league and history) without making things up. It only refuses unsuitable topics, private individuals and random letters.
- **Difficulty that matches:** easy = famous facts with clearly wrong alternatives; medium = what fans know; hard = exact years, names and records with very close wrong answers.
- **💡 Why it's right:** after each answer, one short line explains the right answer.
- **🔄 New set:** a button next to 50/50 throws away the current questions and asks for a fresh set on the same topic.
- **English or العربية:** in Arabic, the AI writes the questions, answers and explanations in Arabic, and the game screens read right to left with Arabic words throughout.
- **Smart defaults:** facts that stay true over time (no "currently"), and ambiguous names default to the Kuwaiti or Gulf one (e.g. Kuwait's Al Qadsia SC).
- **No repeats:** the AI is told which questions you've already had this session, and any repeats are filtered out.

AI games take about 5–30 seconds to load (longer for 15 hard questions). The AI can still get a fact wrong now and then, especially for small local topics.

### How it works

The browser never talks to OpenRouter directly. It calls this site's server route, [`src/app/api/ai-questions/route.ts`](src/app/api/ai-questions/route.ts), which:

1. checks the topic, difficulty, size and language,
2. asks the model for questions in a strict JSON format,
3. checks every question (one right answer, three different wrong ones, no repeats) and returns them.

The default model is `anthropic/claude-sonnet-5.5` (accurate facts matter most for trivia; a 15-question game costs a few cents). There's also a small limit of 8 AI games per minute per visitor, so one person can't run up the bill.

### Setting up the OpenRouter key

The key is a secret: it lives only in environment variables on the server and is **never** committed to git.

- **On your computer:** add this line to `.env.local` (already ignored by git):
  ```
  OPENROUTER_API_KEY=your-openrouter-key
  ```
- **On Vercel:** project → Settings → Environment Variables → add `OPENROUTER_API_KEY`, then redeploy.
- **Optional:** set `OPENROUTER_MODEL` to use another model, e.g. `anthropic/claude-haiku-5.5` (much cheaper and faster, a little less accurate).

Without a key, choosing AI questions shows "AI questions aren't set up yet". Everything else works as before.

## When things go wrong

While it gets the questions the game shows one of three faces:

- **Loading:** bouncing dots and what you picked. If Open Trivia DB says "too many requests", the game waits about 5 seconds and tries again by itself, with a countdown.
- **Error:** a friendly message with **Try again**, **Play my questions instead** and **Change settings**.
- **Empty:** a clear message when no questions come back.

If a category doesn't have enough questions at that difficulty, the game says so and offers the difficulties that do (or a shorter game, or Any category).

## The Offline Bank

The Offline Bank is a copy of Open Trivia DB's multiple-choice questions: one file per category and difficulty (`public/backup/<categoryId>-<difficulty>.json`) plus `public/backup/index.json` with the counts. This site serves the files itself, so they work even when Open Trivia DB is down.

To refresh it, delete `public/backup/` and run:

```bash
node scripts/download-backup.mjs
```

It waits 5.5 seconds between requests (Open Trivia DB allows one every 5), waits out downtime and "too many requests", and skips files that already exist, so a stopped run can be resumed. A full download takes about 15–20 minutes.

## Your own questions

Your question bank has 361 questions covering all 24 categories, with at least 5 at each difficulty, so any choice can fill a 5-question game. The first 45, including Kuwaiti TV, are in [`src/data/myQuestions.ts`](src/data/myQuestions.ts) and the rest in [`src/data/moreQuestions.ts`](src/data/moreQuestions.ts), one line per question. Each one has the question, the right answer, three wrong answers, a category and a difficulty:

```ts
{
  category: "Entertainment: Television",
  difficulty: "hard",
  question: 'In which year did "Darb Al Zalag" first air?',
  correctAnswer: "1977",
  incorrectAnswers: ["1965", "1986", "1994"],
},
```

In `moreQuestions.ts` the same question is one line: `["hard", "question", "right answer", "wrong 1", "wrong 2", "wrong 3"]`, grouped under its category. Use one of Open Trivia DB's category names so the last-resort fallback can match the category the player picked.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Open Trivia DB](https://opentdb.com) for live questions (free, no API key)
- [OpenRouter](https://openrouter.ai) for AI questions (default model: Claude Sonnet 5.5)
- Hosted on [Vercel](https://vercel.com). Pushes to `main` deploy the main site; pushes to `ai-mode` deploy the AI site.

The game runs in your browser, with one small server route for AI questions. There is no database; the Offline Bank is plain files served with the site, and the only setting is `OPENROUTER_API_KEY` (for AI questions).

## Run it locally

You need Node.js.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Project structure

```
public/backup/             The Offline Bank: one JSON file per category and difficulty
scripts/
└── download-backup.mjs    Downloads the Offline Bank from Open Trivia DB
src/
├── app/                   Next.js page, layout and global styles
│   └── api/ai-questions/  Server route that asks the AI (via OpenRouter) for questions
├── data/
│   ├── myQuestions.ts     Your first 45 questions (incl. Kuwaiti TV) and the full bank
│   └── moreQuestions.ts   316 more, so every category has 5+ per difficulty
├── lib/
│   ├── questionSource.ts  Gets a game's questions: AI, or Live → Offline Bank → your own
│   ├── opentdb.ts         Talks to Open Trivia DB: categories, questions, counts, retries
│   ├── backup.ts          Loads (and preloads) the Offline Bank files
│   ├── seen.ts            Remembers questions you've had this session
│   ├── i18n.ts            The game's words in English and Arabic
│   ├── errors.ts          Why loading failed: unreachable, server, empty, not enough
│   ├── trivia.ts          Game rules: scoring, answer order, 50/50
│   ├── useSoloGame.ts     The game: questions, timer, score
│   ├── useTimeLeft.ts     Countdown hook
│   └── sounds.ts          Sound effects (with a mute toggle)
└── components/
    ├── TriviaApp.tsx      Shows the right screen for each stage of the game
    ├── screens/           Home, loading/error/empty faces, Question, Reveal, Final
    ├── game/              Trivia pieces: answers, result banner, 50/50 button…
    └── ui/                General building blocks: buttons, cards, timer ring, confetti
```

To add another question source, add it to `SOURCES` in `src/lib/questionSource.ts` and handle it in `loadQuestions`.

## Scripts

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the local dev server       |
| `npm run build` | Build for production             |
| `npm run start` | Run the production build         |
| `npm run lint`  | Check the code with ESLint       |
