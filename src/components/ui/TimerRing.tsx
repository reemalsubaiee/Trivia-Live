import { QUESTION_TIME_MS } from "@/lib/trivia";

/** Circular countdown showing the seconds left; turns pink in the last 5 seconds. */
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
  const urgent = seconds <= 5;

  return (
    <div className="relative size-16" role="timer" aria-label={`${seconds} seconds left`}>
      <svg viewBox="0 0 64 64" className="size-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgb(255 255 255 / 0.2)" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={urgent ? "#fda4af" : "white"}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className="transition-[stroke-dashoffset] duration-100 ease-linear"
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center text-xl font-extrabold tabular-nums ${urgent ? "text-rose-200" : "text-white"}`}
      >
        {String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}
