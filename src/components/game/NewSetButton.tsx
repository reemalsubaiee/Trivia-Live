import { useT } from "@/lib/i18n";

/** For AI games: throw away these questions and ask the AI for a fresh set on the same topic. */
export function NewSetButton({ topic, onNewSet }: { topic: string; onNewSet: () => void }) {
  const { t } = useT();
  return (
    <button
      type="button"
      onClick={onNewSet}
      title={t("newSetTitle", { topic })}
      className="flex cursor-pointer items-center gap-2 rounded-full bg-white/15 py-2 ps-2 pe-5 font-extrabold text-white ring-2 ring-white/40 transition hover:scale-105 hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300"
    >
      <span aria-hidden className="rounded-full bg-emerald-300 px-3 py-1 font-display text-lg text-emerald-950">
        🔄
      </span>
      {t("newSet")}
    </button>
  );
}
