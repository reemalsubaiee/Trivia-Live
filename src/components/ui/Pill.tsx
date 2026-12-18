import type { ReactNode } from "react";

/** A see-through rounded badge for short info, like "3 joined" or the score. */
export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-10 items-center gap-1.5 rounded-full bg-white/15 px-4 text-sm font-bold text-white ring-1 ring-white/25">
      {children}
    </span>
  );
}
