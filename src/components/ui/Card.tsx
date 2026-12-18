import type { ReactNode } from "react";

/**
 * The white rounded panel used for lists and leaderboards on the blue background.
 * Its content scrolls inside the card if there's more than fits.
 */
export function Card({
  title,
  children,
  className = "",
}: {
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex min-h-0 flex-col rounded-[2rem] bg-white p-4 text-indigo-950 shadow-2xl shadow-indigo-950/30 ${className}`}
    >
      {title && (
        <h3 className="mb-2 px-1 font-display text-xl font-extrabold text-rose-500">{title}</h3>
      )}
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  );
}
