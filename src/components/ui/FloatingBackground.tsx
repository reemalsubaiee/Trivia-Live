/** Soft colour blobs and floating emojis drifting behind every screen. */

const BLOBS = [
  "left-[-8%] top-[-10%] size-[28rem] bg-sky-300/30",
  "right-[-6%] top-[20%] size-[24rem] bg-fuchsia-400/30 [animation-delay:-6s]",
  "left-[30%] bottom-[-15%] size-[30rem] bg-amber-300/20 [animation-delay:-11s]",
];

const EMOJIS = [
  { e: "📺", pos: "left-[4%] top-[12%]", size: "text-5xl", delay: "[animation-delay:0s]" },
  { e: "🐪", pos: "right-[6%] top-[8%]", size: "text-5xl", delay: "[animation-delay:-2s]" },
  { e: "🎬", pos: "left-[8%] bottom-[14%]", size: "text-4xl", delay: "[animation-delay:-4s]" },
  { e: "⭐", pos: "right-[12%] bottom-[22%]", size: "text-4xl", delay: "[animation-delay:-1s]" },
  { e: "🍿", pos: "left-[46%] top-[4%]", size: "text-3xl", delay: "[animation-delay:-5s]" },
  { e: "🎭", pos: "right-[3%] top-[52%]", size: "text-4xl", delay: "[animation-delay:-3s]" },
  { e: "📡", pos: "left-[2%] top-[48%]", size: "text-3xl", delay: "[animation-delay:-7s]" },
  { e: "🌴", pos: "right-[30%] bottom-[4%]", size: "text-4xl", delay: "[animation-delay:-6s]" },
];

export function FloatingBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {BLOBS.map((cls) => (
        <span key={cls} className={`absolute rounded-full blur-3xl motion-safe:animate-drift ${cls}`} />
      ))}
      {EMOJIS.map(({ e, pos, size, delay }) => (
        <span
          key={pos}
          className={`absolute opacity-25 drop-shadow-lg select-none motion-safe:animate-float ${pos} ${size} ${delay} hidden sm:block`}
        >
          {e}
        </span>
      ))}
    </div>
  );
}
