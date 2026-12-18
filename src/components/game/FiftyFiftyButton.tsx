/** The once-per-game 50/50 lifeline button. */
export function FiftyFiftyButton({ used, onUse }: { used: boolean; onUse: () => void }) {
  return (
    <button
      type="button"
      onClick={onUse}
      disabled={used}
      className="mx-auto flex cursor-pointer items-center gap-2 rounded-full bg-white/15 px-5 py-3 font-extrabold text-white ring-2 ring-white/40 transition hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span className="rounded-full bg-yellow-300 px-2 py-0.5 text-sm text-indigo-950">50/50</span>
      {used ? "50/50 used" : "Remove 2 wrong answers (once per game)"}
    </button>
  );
}
