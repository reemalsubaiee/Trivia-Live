import type { ReactNode } from "react";

/** A big gradient card you tap to choose an option (Create a game / Join a game). */
export function ModeCard({
  active,
  onSelect,
  gradient,
  emoji,
  level,
  title,
  subtitle,
  children,
}: {
  active: boolean;
  onSelect: () => void;
  gradient: string;
  emoji: string;
  level: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-linear-to-br p-4 text-white shadow-lg transition duration-200 ${gradient} ${active ? "scale-[1.02] ring-4 ring-yellow-300" : "opacity-90 hover:-translate-y-1 hover:opacity-100"}`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex w-full cursor-pointer items-center gap-3 text-left outline-none"
      >
        <span className="flex-1">
          <span className="block text-xs font-bold tracking-wider text-white/85 uppercase">{level}</span>
          <span className="block font-display text-2xl leading-tight font-extrabold">{title}</span>
          <span className="block text-sm font-semibold text-white/85">{subtitle}</span>
        </span>
        <span
          aria-hidden
          className="text-5xl drop-shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12"
        >
          {emoji}
        </span>
        {active && (
          <span
            aria-hidden
            className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-yellow-300 text-xs font-extrabold text-indigo-950"
          >
            ✓
          </span>
        )}
      </button>
      {children}
    </div>
  );
}
