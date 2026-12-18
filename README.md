# Trivia-Live 📺

A fast, colourful TV quiz in the style of Kahoot, with **5 fresh questions from [Open Trivia DB](https://opentdb.com) every game**. Single-player, nothing to sign up for, no backend.

**Play it:** https://trivia-live-mauve.vercel.app

## How to play

1. Type your name and press **Start game**.
2. Answer 5 questions about TV shows, 15 seconds each.
3. See your final score, then press **Play again** for 5 brand-new questions.

## Rules

- **5 new questions every game**, fetched live from Open Trivia DB's *Entertainment: Television* category. The right answer is never in the same spot twice in a row.
- **15 seconds per question.**
- **Faster answers score more.** A correct answer is worth 500 to 1000 points, depending on how much time is left. A wrong answer, or no answer, scores 0.
- **50/50 lifeline.** Use it once per game to remove two wrong answers.
- After each tap you see whether you were right, the correct answer, and your score so far. The final screen shows your total and how many you got right.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Open Trivia DB](https://opentdb.com) for the questions (free, no API key)
- Hosted on [Vercel](https://vercel.com). Every push to `main` deploys automatically.

The game runs entirely in your browser: it fetches the questions straight from Open Trivia DB and keeps the score locally. There is no database and no environment variables to set.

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
├── app/                  Next.js page, layout and global styles
├── lib/
│   ├── opentdb.ts        Fetches live questions from Open Trivia DB
│   ├── trivia.ts         Game rules: scoring, answer order, 50/50
│   ├── useSoloGame.ts    The game: questions, timer, score
│   ├── useTimeLeft.ts    Countdown hook for the timer
│   └── sounds.ts         Sound effects (with a mute toggle)
└── components/
    ├── TriviaApp.tsx     Shows the right screen for each stage of the game
    ├── screens/          Home, Question, Reveal, Final
    ├── game/             Trivia pieces: answers, result banner, 50/50 button…
    └── ui/               General building blocks: buttons, cards, timer ring, confetti
```

## Questions

Questions come from Open Trivia DB, category *Entertainment: Television* (ID 14). To use another category, change `CATEGORY_ID` in [`src/lib/opentdb.ts`](src/lib/opentdb.ts); the category IDs are listed on the [API page](https://opentdb.com/api_config.php). The number of questions per game is `QUESTIONS_PER_GAME` in `src/lib/trivia.ts`.

The game uses a session token so questions don't repeat between rounds, and waits and retries if it hits the API's limit of one request every 5 seconds.

## Scripts

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the local dev server       |
| `npm run build` | Build for production             |
| `npm run start` | Run the production build         |
| `npm run lint`  | Check the code with ESLint       |
