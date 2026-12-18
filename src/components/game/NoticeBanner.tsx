/**
 * A note above the question when Open Trivia DB didn't work, saying where the
 * questions come from instead (the Offline Bank, or your own bank). The full
 * note on the first question, a short reminder after that.
 */
export function NoticeBanner({ notice, first }: { notice: string; first: boolean }) {
  const offlineBank = notice.includes("Offline Bank couldn't") ? false : notice.includes("Offline Bank");
  const short = offlineBank
    ? "Open Trivia DB isn't available, so these questions come from the Offline Bank."
    : "Open Trivia DB isn't available, so these questions come from your own question bank.";
  return (
    <p
      role="status"
      className="mx-auto flex max-w-3xl items-start gap-2 rounded-2xl bg-amber-300 px-4 py-1.5 text-sm leading-snug font-bold text-amber-950 shadow-lg motion-safe:animate-pop-in"
    >
      <span aria-hidden className="text-lg leading-none">
        {offlineBank ? "📦" : "📚"}
      </span>
      <span>{first ? notice : short}</span>
    </p>
  );
}
