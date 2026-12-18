import { useT, type TextKey } from "@/lib/i18n";

/** Kuwaiti reactions for how you did, with a line in the game's language under each. */
const REACTIONS: Record<"correct" | "wrong" | "slow", { ar: string; line: TextKey; emoji: string; bg: string }> = {
  correct: { ar: "عفية عليك!", line: "correctLine", emoji: "🎉", bg: "from-emerald-400 to-teal-500" },
  wrong: { ar: "أفا!", line: "wrongLine", emoji: "😬", bg: "from-rose-500 to-pink-500" },
  slow: { ar: "وينك؟!", line: "slowLine", emoji: "⏰", bg: "from-orange-400 to-rose-500" },
};

/** The banner on the results screen saying how you did on the question. */
export function ResultBanner({
  answered,
  correct,
  points,
}: {
  answered: boolean;
  correct: boolean;
  points: number;
}) {
  const { lang, t } = useT();
  const r = correct ? REACTIONS.correct : answered ? REACTIONS.wrong : REACTIONS.slow;
  return (
    <div
      aria-live="polite"
      className={`flex items-center gap-4 rounded-3xl bg-linear-to-r p-4 text-white shadow-xl motion-safe:animate-pop-in lg:p-5 ${r.bg}`}
    >
      <span aria-hidden className="text-5xl motion-safe:animate-tada lg:text-6xl">
        {r.emoji}
      </span>
      <div className="flex-1">
        <p className={`${lang === "ar" ? "text-right" : "text-left"} font-display text-3xl leading-none font-extrabold lg:text-4xl`} lang="ar" dir="rtl">
          {r.ar}
        </p>
        <p className="mt-1 font-bold text-white/90">{t(r.line)}</p>
      </div>
      <span className="rounded-2xl bg-white/25 px-3 py-2 font-display text-2xl font-extrabold tabular-nums">
        +{correct ? points : 0}
      </span>
    </div>
  );
}
