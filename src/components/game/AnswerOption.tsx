/**
 * How an answer choice looks:
 * - idle:    full colour and clickable
 * - picked:  your answer, with a white ring and ✓
 * - locked:  can't be picked any more (you answered or time ran out)
 * - removed: crossed out by the 50/50
 * - correct: the right answer, with ✓ (results)
 * - wrong:   your wrong answer, with ✗ (results)
 * - faded:   any other choice on the results screen
 */
export type AnswerState = "idle" | "picked" | "locked" | "removed" | "correct" | "wrong" | "faded";

/** Each of the 4 answer slots has its own colour and shape, so they're easy to tell apart. */
const SLOTS = [
  { shape: "▲", color: "bg-rose-500", shadow: "shadow-[0_6px_0_#9f1239]", text: "text-white" },
  { shape: "◆", color: "bg-sky-500", shadow: "shadow-[0_6px_0_#075985]", text: "text-white" },
  { shape: "●", color: "bg-amber-400", shadow: "shadow-[0_6px_0_#b45309]", text: "text-indigo-950" },
  { shape: "■", color: "bg-emerald-500", shadow: "shadow-[0_6px_0_#065f46]", text: "text-white" },
];

const ICONS: Partial<Record<AnswerState, string>> = { picked: "✓", correct: "✓", wrong: "✗" };

const LABELS: Partial<Record<AnswerState, string>> = {
  removed: "removed by 50/50",
  correct: "correct answer",
  wrong: "your answer, wrong",
};

export function AnswerOption({
  index,
  label,
  state,
  onSelect,
  compact,
}: {
  /** Position 0–3, which sets the colour and shape. */
  index: number;
  label: string;
  state: AnswerState;
  /** Makes it a button that can be clicked while `state` is "idle". */
  onSelect?: () => void;
  /** Smaller, for the results screen. */
  compact?: boolean;
}) {
  const slot = SLOTS[index % SLOTS.length];
  const icon = ICONS[state];
  const srLabel = LABELS[state];

  const look =
    state === "removed"
      ? "border-2 border-dashed border-white/35 text-white/40 line-through"
      : `${slot.color} ${slot.text} ${
          state === "idle"
            ? `${slot.shadow} hover:-translate-y-1 hover:brightness-110 active:translate-y-1 active:shadow-none`
            : state === "picked"
              ? `${slot.shadow} ring-4 ring-white scale-[1.02]`
              : state === "correct"
                ? `${slot.shadow} ring-4 ring-white motion-safe:animate-tada`
                : state === "wrong"
                  ? "opacity-70 ring-4 ring-rose-200"
                  : state === "locked"
                    ? "opacity-45 saturate-50"
                    : "opacity-35 saturate-50"
        }`;

  const className = `relative flex w-full items-center gap-3 rounded-2xl px-4 text-left font-extrabold transition duration-150 ${
    compact ? "min-h-14 py-2 text-base" : "min-h-16 py-3 text-lg lg:min-h-24 lg:text-xl"
  } ${look}`;

  const content = (
    <>
      <span
        aria-hidden
        className={`flex shrink-0 items-center justify-center rounded-xl bg-black/15 ${compact ? "size-8 text-base" : "size-10 text-xl lg:size-12 lg:text-2xl"}`}
      >
        {slot.shape}
      </span>
      <span className="flex-1 leading-tight" dir="auto">
        {label}
      </span>
      {icon && (
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-base text-indigo-950"
        >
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
