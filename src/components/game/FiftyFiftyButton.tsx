import { useT } from "@/lib/i18n";

/** The once-per-game 50/50 lifeline button. */
export function FiftyFiftyButton({ used, onUse }: { used: boolean; onUse: () => void }) {
  const { t } = useT();
  return (
    <button
      type="button"
      onClick={onUse}
      disabled={used}
      className="flex cursor-pointer items-center gap-2 rounded-full bg-white/15 py-2 ps-2 pe-5 font-extrabold text-white ring-2 ring-white/40 transition hover:scale-105 hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
    >
      <span className="rounded-full bg-yellow-300 px-3 py-1 font-display text-lg text-indigo-950">50/50</span>
      {used ? t("fiftyUsed") : t("fiftyHint")}
    </button>
  );
}
