/** A "LIVE" news-style ticker scrolling the names of the shows in the quiz. */

const SHOWS = [
  "درب الزلق · Darb Al Zalag",
  "افتح يا سمسم · Iftah Ya Simsim",
  "ساق البامبو · Saq Al Bamboo",
  "حسين بن عاقول · Hussain bin Aqool",
  "نعمان · Noman the camel 🐪",
];

export function ShowTicker() {
  const items = [...SHOWS, ...SHOWS];
  return (
    <div className="flex min-w-0 items-center overflow-hidden rounded-full bg-indigo-950/30 ring-1 ring-white/15 backdrop-blur">
      <span className="z-10 flex shrink-0 items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-extrabold tracking-wider text-white">
        <span className="size-2 rounded-full bg-white motion-safe:animate-pulse" />
        LIVE
      </span>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div className="flex w-max gap-8 py-1.5 pl-4 text-sm font-bold whitespace-nowrap text-white/85 motion-safe:animate-marquee">
          {items.map((s, i) => (
            <span key={i} aria-hidden={i >= SHOWS.length}>
              📺 {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
