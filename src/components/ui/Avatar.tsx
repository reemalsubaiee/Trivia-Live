const AVATAR_COLORS = [
  "from-rose-400 to-orange-300",
  "from-sky-400 to-indigo-400",
  "from-violet-400 to-fuchsia-300",
  "from-emerald-400 to-teal-300",
  "from-amber-400 to-yellow-300",
  "from-pink-400 to-rose-300",
];

const ANIMALS = ["🐪", "🦅", "🐠", "🦩", "🐢", "🦊", "🐱", "🐼", "🦁", "🐸", "🐙", "🦄", "🐬", "🦜"];

function hashName(name: string) {
  return [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
}

const SIZES = { sm: "size-9 text-lg", md: "size-12 text-2xl", lg: "size-16 text-4xl" };

/** A coloured circle with a fun animal. Both are picked from the name, so each player keeps theirs. */
export function Avatar({ name, size = "sm" }: { name: string; size?: keyof typeof SIZES }) {
  const hash = hashName(name);
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-linear-to-br shadow-md ring-2 ring-white ${SIZES[size]} ${AVATAR_COLORS[hash % AVATAR_COLORS.length]}`}
    >
      {ANIMALS[(hash >> 3) % ANIMALS.length]}
    </span>
  );
}
