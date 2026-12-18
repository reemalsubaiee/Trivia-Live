import type { ReactNode } from "react";

/** The big call-to-action button (Start game, Next question, Play again…), with a moving shine. */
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
      className="group relative w-full cursor-pointer overflow-hidden rounded-2xl bg-linear-to-r from-yellow-300 via-amber-300 to-orange-300 px-6 py-3.5 font-display text-xl font-extrabold text-indigo-950 shadow-[0_6px_0_#b45309] transition active:translate-y-1 active:shadow-[0_2px_0_#b45309] hover:brightness-105 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-1/3 bg-white/40 blur-sm motion-safe:animate-shine"
      />
      <span className="relative">{children}</span>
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
      title={label}
      onClick={onClick}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-lg font-bold text-white ring-1 ring-white/25 transition hover:scale-110 hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300"
    >
      {children}
    </button>
  );
}
