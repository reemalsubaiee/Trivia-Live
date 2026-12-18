# Kuwaiti TV Trivia 📺

A live multiplayer quiz about Kuwaiti TV shows, in the style of Kahoot. One person hosts a game, friends join from their own phones or laptops with a 6-digit PIN, and everyone races the clock.

**Play it:** https://class-5-trivia.vercel.app

## How to play

1. Open the site, type your name and choose **Create a game**. You get a 6-digit PIN.
2. Friends open the same site, choose **Join a game** and enter the PIN. They show up in your lobby.
3. Press **Start game**. You can also play alone if no one joins.

## Rules

- **5 questions per game**, picked at random from a bank of 10. The answer choices are shuffled every game.
- **15 seconds per question.**
- **Faster answers score more.** A correct answer is worth 500 to 1000 points, depending on how much time is left. A wrong answer, or no answer, scores 0.
- **Wait for everyone.** Once you answer, your choice is locked in. The question ends when every player has answered or time runs out.
- **50/50 lifeline.** Each player can use it once per game to remove two wrong answers.
- After each question you see the correct answer, your points and the leaderboard. The final screen shows a podium for the top 3.

## Built with

- [Next.js](https://nextjs.org) (App Router), React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Supabase Realtime](https://supabase.com/docs/guides/realtime) for live multiplayer. The game stores nothing in a database: it only uses Realtime messages to send game updates between players and to track who is connected.
- Hosted on [Vercel](https://vercel.com). Every push to `main` deploys automatically.

## How multiplayer works

Every game has its own Realtime channel, named after its PIN. The host's browser runs the game: it keeps the questions, the timer and the scores, and sends an update to all players whenever something changes. Players send their answers (and 50/50 requests) to the host, which checks and scores them. If the host leaves, the game ends for everyone.

## Run it locally

You need Node.js and a free [Supabase](https://supabase.com) project.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your Supabase project's URL and publishable key. You'll find both in the Supabase dashboard under **Project Settings → API**.

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. Start the dev server and open http://localhost:3000:

   ```bash
   npm run dev
   ```

   To test multiplayer on one computer, open the site in two browser tabs: create a game in one and join it from the other.

## Project structure

```
src/
├── app/                  Next.js page, layout and global styles
├── data/questions.ts     The question bank: edit this to change the questions
├── lib/
│   ├── trivia.ts         Game rules: scoring, question picking, 50/50
│   ├── useTriviaRoom.ts  Multiplayer logic: rooms, host engine, answers
│   ├── useTimeLeft.ts    Countdown hook for the timer
│   └── supabase.ts       Supabase client
└── components/
    ├── TriviaApp.tsx     Shows the right screen for each stage of the game
    ├── screens/          One screen per stage: Home, Lobby, Question, Reveal, Final
    ├── game/             Trivia pieces: answers, leaderboard, podium, 50/50 button…
    └── ui/               General building blocks: buttons, cards, avatar, timer ring
```

## Adding questions

Questions live in [`src/data/questions.ts`](src/data/questions.ts). Each one has the question, the right answer and three wrong answers:

```ts
{
  question: "In which year did \"Darb Al Zalag\" first air?",
  correctAnswer: "1977",
  incorrectAnswers: ["1965", "1986", "1994"],
},
```

Add as many as you like. Each game picks 5 at random (set by `QUESTIONS_PER_GAME` in `src/lib/trivia.ts`).

## Scripts

| Command         | What it does                     |
| --------------- | -------------------------------- |
| `npm run dev`   | Start the local dev server       |
| `npm run build` | Build for production             |
| `npm run start` | Run the production build         |
| `npm run lint`  | Check the code with ESLint       |
