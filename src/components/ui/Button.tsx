import type { ReactNode } from "react";

/** The big white call-to-action button (Start game, Next question, Play again…). */
export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="w-full cursor-pointer rounded-2xl bg-white px-6 py-4 text-lg font-extrabold text-indigo-600 shadow-lg shadow-indigo-900/20 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
    >
      {children}
    </button>
  );
}

/** A small round see-through button with an icon, like the ✕ to leave a game. */
export function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-lg font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300"
    >
      {children}
    </button>
  );
}
