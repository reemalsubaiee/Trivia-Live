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
      className={`relative overflow-hidden rounded-3xl bg-linear-to-r p-5 text-white shadow-lg transition ${gradient} ${active ? "ring-4 ring-yellow-300" : "opacity-90 hover:opacity-100"}`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={active}
        className="flex w-full cursor-pointer items-start gap-3 text-left outline-none"
      >
        <span className="flex size-8 items-center justify-center rounded-lg border-2 border-white/70 text-sm font-extrabold">
          {active ? "✓" : ""}
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold text-white/85">{level}</span>
          <span className="block text-2xl font-extrabold">{title}</span>
          <span className="block text-sm font-semibold text-white/85">{subtitle}</span>
        </span>
        <span aria-hidden className="text-5xl drop-shadow-md">
          {emoji}
        </span>
      </button>
      {children}
    </div>
  );
}
