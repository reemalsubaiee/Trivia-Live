/**
 * A note above the question, e.g. that Open Trivia DB is down and these are
 * your own questions. The full note on the first question, a short one after.
 */
export function NoticeBanner({ notice, first }: { notice: string; first: boolean }) {
  return (
    <p
      role="status"
      className="mx-auto flex max-w-3xl items-start gap-2 rounded-2xl bg-amber-300 px-4 py-1.5 text-sm leading-snug font-bold text-amber-950 shadow-lg motion-safe:animate-pop-in"
    >
      <span aria-hidden className="text-lg leading-none">
        📴
      </span>
      <span>{first ? notice : "Open Trivia DB is offline, so these questions come from the backup."}</span>
    </p>
  );
}
