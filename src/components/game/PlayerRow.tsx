import type { ReactNode } from "react";
import { Avatar } from "../ui/Avatar";

/**
 * One player in a list: avatar, name, "(you)" tag, plus optional bits on the
 * left (a rank or medal) and right (host badge, points…).
 * Used by the lobby's player list and the leaderboard.
 */
export function PlayerRow({
  name,
  isMe,
  highlight,
  leading,
  nameExtra,
  trailing,
}: {
  name: string;
  isMe: boolean;
  /** Yellow highlight (the leaderboard marks your own row). */
  highlight?: boolean;
  leading?: ReactNode;
  nameExtra?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl px-3 py-2 motion-safe:animate-rise ${highlight ? "bg-yellow-100 ring-2 ring-yellow-300" : "bg-indigo-50"}`}
    >
      {leading}
      <Avatar name={name} />
      <span className="flex-1 truncate font-bold text-indigo-950">
        {name}
        {isMe && <span className="ml-1 text-sm font-semibold text-indigo-400">(you)</span>}
        {nameExtra}
      </span>
      {trailing}
    </li>
  );
}
