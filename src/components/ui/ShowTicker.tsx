/** A "LIVE" news-style ticker with a few lines about the game. */

const ITEMS = [
  "5 new questions every game",
  "Live from Open Trivia DB",
  "Sitcoms · Cartoons · Dramas · Game shows",
  "Faster answers score more ⚡",
  "One 50/50 lifeline per game 🎯",
  "Play anytime, no sign-up 🎮",
];

export function ShowTicker() {
  const items = [...ITEMS, ...ITEMS];
  return (
    <div className="flex min-w-0 items-center overflow-hidden rounded-full bg-indigo-950/30 ring-1 ring-white/15 backdrop-blur">
      <span className="z-10 flex shrink-0 items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-extrabold tracking-wider text-white">
        <span className="size-2 rounded-full bg-white motion-safe:animate-pulse" />
        LIVE
      </span>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className="flex w-max gap-8 py-1.5 pl-4 text-sm font-bold whitespace-nowrap text-white/85 motion-safe:animate-marquee">
          {items.map((s, i) => (
            <span key={i} aria-hidden={i >= ITEMS.length}>
              📺 {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
