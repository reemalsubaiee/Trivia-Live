import type { ReactNode } from "react";

/** The white rounded panel used for lists and leaderboards on the blue background. */
export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-white p-4 shadow-2xl shadow-indigo-950/30">
      {title && <h3 className="mb-3 px-1 text-lg font-extrabold text-rose-500">{title}</h3>}
      {children}
    </section>
  );
}
