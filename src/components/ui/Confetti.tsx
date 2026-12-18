import type { CSSProperties } from "react";

const COLORS = ["#facc15", "#f472b6", "#38bdf8", "#4ade80", "#fb923c", "#a78bfa", "#ffffff"];

/** Spread-out but repeatable numbers, so every render places the confetti the same way. */
function spread(i: number, seed: number) {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** A burst of falling confetti over the whole screen. Plays once. */
export function Confetti({ pieces = 70 }: { pieces?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: pieces }, (_, i) => {
        const style = {
          left: `${spread(i, 1) * 100}%`,
          width: `${6 + spread(i, 2) * 8}px`,
          height: `${10 + spread(i, 3) * 10}px`,
          background: COLORS[i % COLORS.length],
          borderRadius: i % 3 === 0 ? "9999px" : "2px",
          animationDelay: `${spread(i, 4) * 0.7}s`,
          animationDuration: `${2 + spread(i, 5) * 1.8}s`,
          "--confetti-x": `${(spread(i, 6) - 0.5) * 300}px`,
          "--confetti-r": `${360 + spread(i, 7) * 900}deg`,
        } as CSSProperties;
        return <span key={i} className="absolute top-0 animate-confetti" style={style} />;
      })}
    </div>
  );
}
