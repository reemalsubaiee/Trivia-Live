import { useT } from "@/lib/i18n";
import type { QuestionOrigin } from "@/lib/questionSource";
import type { Difficulty } from "@/lib/trivia";

const ORIGIN_STYLE: Record<QuestionOrigin, { label: string; className: string }> = {
  live: { label: "📡 Live", className: "bg-sky-400/90 text-sky-950" },
  "offline-bank": { label: "📦 Offline Bank", className: "bg-amber-300 text-amber-950" },
  mine: { label: "📚 My questions", className: "bg-fuchsia-300/90 text-fuchsia-950" },
  ai: { label: "🤖 AI", className: "bg-emerald-300 text-emerald-950" },
};

const DIFFICULTY_STYLE: Record<Difficulty, { label: string; className: string }> = {
  easy: { label: "😊 Easy", className: "bg-emerald-400/90 text-emerald-950" },
  medium: { label: "🤔 Medium", className: "bg-amber-300/90 text-amber-950" },
  hard: { label: "🔥 Hard", className: "bg-rose-500/90 text-white" },
};

/** Where the question came from, its category and its difficulty, as small chips. */
export function QuestionTags({
  category,
  difficulty,
  origin,
}: {
  category: string;
  difficulty: Difficulty;
  origin?: QuestionOrigin | null;
}) {
  const { t } = useT();
  const d = DIFFICULTY_STYLE[difficulty] ?? DIFFICULTY_STYLE.medium;
  const o = origin ? ORIGIN_STYLE[origin] : null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold tracking-wide uppercase">
      {o && (
        <span className={`rounded-full px-3 py-1 ${o.className}`}>{origin === "ai" ? t("aiLabel") : o.label}</span>
      )}
      <span className="rounded-full bg-white/20 px-3 py-1 text-white ring-1 ring-white/30">🗂️ {category}</span>
      <span className={`rounded-full px-3 py-1 ${d.className}`}>{t(difficulty)}</span>
    </div>
  );
}

/** "Question 2 of 5" with progress dots, the category and difficulty, and the question text. */
export function QuestionHeading({
  number,
  total,
  text,
  category,
  difficulty,
  origin,
}: {
  number: number;
  total: number;
  text: string;
  category: string;
  difficulty: Difficulty;
  origin?: QuestionOrigin | null;
}) {
  const { t } = useT();
  return (
    <div className="flex flex-col items-center gap-2 text-center text-white motion-safe:animate-rise">
      <div className="flex items-center justify-center gap-3">
        <span className="font-bold text-white/80">
          {t("questionOf", { n: number, total })}
        </span>
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${i < number ? "w-5 bg-yellow-300" : "w-2 bg-white/30"}`}
            />
          ))}
        </span>
      </div>
      <QuestionTags category={category} difficulty={difficulty} origin={origin} />
      <h2
        className="mx-auto max-w-4xl font-display text-2xl leading-tight font-extrabold drop-shadow-md sm:text-3xl lg:text-4xl"
        dir="auto"
      >
        {text}
      </h2>
    </div>
  );
}
