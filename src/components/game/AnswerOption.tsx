/**
 * How an answer choice looks:
 * - idle:    white and clickable
 * - picked:  your answer, yellow-green with ✓
 * - locked:  can't be picked any more (you answered or time ran out)
 * - removed: crossed out by the 50/50
 * - correct: the right answer, green with ✓ (results)
 * - wrong:   your wrong answer, red with ✗ (results)
 * - faded:   any other choice on the results screen
 */
export type AnswerState = "idle" | "picked" | "locked" | "removed" | "correct" | "wrong" | "faded";

const STYLES: Record<AnswerState, string> = {
  idle: "bg-white text-indigo-700 shadow-lg shadow-indigo-950/15 hover:-translate-y-0.5 hover:shadow-xl",
  picked: "bg-linear-to-r from-yellow-300 to-lime-300 text-indigo-950 shadow-lg shadow-indigo-950/15",
  locked: "bg-white/50 text-indigo-700/60 shadow-lg shadow-indigo-950/15",
  removed: "border-2 border-dashed border-white/30 text-white/35 line-through",
  correct: "bg-emerald-400 text-white",
  wrong: "bg-rose-400 text-white",
  faded: "bg-white/40 text-indigo-900/50",
};

const ICONS: Partial<Record<AnswerState, string>> = { picked: "✓", correct: "✓", wrong: "✗" };

const LABELS: Partial<Record<AnswerState, string>> = {
  removed: "removed by 50/50",
  correct: "correct answer",
  wrong: "your answer, wrong",
};

export function AnswerOption({
  label,
  state,
  onSelect,
  compact,
}: {
  label: string;
  state: AnswerState;
  /** Makes it a button that can be clicked while `state` is "idle". */
  onSelect?: () => void;
  /** Smaller, for the results screen. */
  compact?: boolean;
}) {
  const icon = ICONS[state];
  const srLabel = LABELS[state];
  const className = `relative rounded-2xl px-12 text-center font-extrabold transition ${compact ? "py-3" : "py-4 text-lg"} ${STYLES[state]}`;
  const content = (
    <>
      {label}
      {icon && (
        <span aria-hidden className="absolute top-1/2 right-5 -translate-y-1/2">
          {icon}
        </span>
      )}
      {srLabel && <span className="sr-only"> ({srLabel})</span>}
    </>
  );

  if (!onSelect || state === "removed") return <div className={className}>{content}</div>;

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={state !== "idle"}
      className={`${className} cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-default`}
    >
      {content}
    </button>
  );
}
