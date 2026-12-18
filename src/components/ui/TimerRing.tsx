import { QUESTION_TIME_MS } from "@/lib/trivia";

/** Circular countdown showing the seconds left; turns pink and wiggles in the last 5 seconds. */
export function TimerRing({
  timeLeftMs,
  totalMs = QUESTION_TIME_MS,
}: {
  timeLeftMs: number;
  totalMs?: number;
}) {
  const seconds = Math.ceil(timeLeftMs / 1000);
  const fraction = timeLeftMs / totalMs;
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const urgent = seconds <= 5 && seconds > 0;

  return (
    <div
      className={`relative size-16 rounded-full bg-indigo-950/25 shadow-lg lg:size-20 ${urgent ? "motion-safe:animate-wiggle" : ""}`}
      role="timer"
      aria-label={`${seconds} seconds left`}
    >
      <svg viewBox="0 0 64 64" className="size-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={urgent ? "#fb7185" : "#fde047"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className="transition-[stroke-dashoffset] duration-100 ease-linear"
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center font-display text-2xl font-extrabold tabular-nums lg:text-3xl ${urgent ? "text-rose-200" : "text-white"}`}
      >
        {seconds}
      </span>
    </div>
  );
}
