# Trivia-Live 🧠

A fast, colourful trivia game in the style of Kahoot. Pick where the questions come from, a category, a difficulty and how many questions, then race the clock. Single-player, nothing to sign up for, no backend.

**Play it:** https://trivia-live-mauve.vercel.app

## How to play

1. Type your name.
2. Choose the questions: **My questions** (your own bank) or **Live questions** (fresh from [Open Trivia DB](https://opentdb.com)).
3. Pick a **category** (Open Trivia DB's 24, or Any category), a **difficulty** (easy, medium or hard) and **5, 10 or 15 questions**.
4. Press **Start game**. After the last question you see your score; **Play again** gets new questions with the same settings.

## Rules

- **15 seconds per question.** Every question shows its category and difficulty.
- **Faster answers score more.** A correct answer is worth 500 to 1000 points, depending on how much time is left. A wrong answer, or no answer, scores 0.
- **50/50 lifeline.** Use it once per game to remove two wrong answers.
- **No repeats.** You never get the same question twice in a session (this browser tab, even after a refresh).
- The right answer is never in the same spot twice in a row.

## When things go wrong

While it gets the questions the game shows one of three faces:

- **Loading:** bouncing dots and what you picked. If Open Trivia DB says "too many requests", the game waits about 5 seconds and tries again by itself, with a countdown.
- **Error:** a friendly message with **Try again**, **Play my questions instead** and **Change settings**.
- **Empty:** a clear message when no questions come back.

If a category doesn't have enough questions at that difficulty, the game says so and offers the difficulties that do (or a shorter game, or Any category).

If Open Trivia DB **can't be reached** at all, the game plays your own questions instead and says so in a yellow banner.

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

Use one of Open Trivia DB's category names so the backup can match the category the player picked.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Open Trivia DB](https://opentdb.com) for live questions (free, no API key)
- Hosted on [Vercel](https://vercel.com). Every push to `main` deploys automatically.

The game runs entirely in your browser. There is no database and no environment variables to set.

## Run it locally

You need Node.js.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Project structure

```
src/
├── app/                   Next.js page, layout and global styles
├── data/myQuestions.ts    Your own question bank
├── lib/
│   ├── questionSource.ts  Gets a game's questions from the chosen source, with the backup
│   ├── opentdb.ts         Talks to Open Trivia DB: categories, questions, counts, retries
│   ├── seen.ts            Remembers questions you've had this session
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

To add another question source (like AI questions), add it to `SOURCES` in `src/lib/questionSource.ts` and handle it in `loadQuestions`.

## Scripts

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the local dev server       |
| `npm run build` | Build for production             |
| `npm run start` | Run the production build         |
| `npm run lint`  | Check the code with ESLint       |
