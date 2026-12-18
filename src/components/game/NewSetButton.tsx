/** For AI games: throw away these questions and ask the AI for a fresh set on the same topic. */
export function NewSetButton({ topic, onNewSet }: { topic: string; onNewSet: () => void }) {
  return (
    <button
      type="button"
      onClick={onNewSet}
      title={`Ask the AI for new questions about ${topic}. Your score starts again.`}
      className="flex cursor-pointer items-center gap-2 rounded-full bg-white/15 py-2 pr-5 pl-2 font-extrabold text-white ring-2 ring-white/40 transition hover:scale-105 hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300"
    >
      <span aria-hidden className="rounded-full bg-emerald-300 px-3 py-1 font-display text-lg text-emerald-950">
        🔄
      </span>
      New set
    </button>
  );
}
