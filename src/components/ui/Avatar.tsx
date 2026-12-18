const AVATAR_COLORS = [
  "from-rose-400 to-orange-300",
  "from-sky-400 to-indigo-400",
  "from-violet-400 to-fuchsia-300",
  "from-emerald-400 to-teal-300",
  "from-amber-400 to-yellow-300",
];

/** A coloured circle with the player's first letter. The colour is picked from the name. */
export function Avatar({ name }: { name: string }) {
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      className={`flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br text-sm font-extrabold text-white ${AVATAR_COLORS[hash % AVATAR_COLORS.length]}`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
