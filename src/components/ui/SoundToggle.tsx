"use client";

import { useState } from "react";
import { setMuted, sfx } from "@/lib/sounds";

/** Small round 🔊 / 🔇 button that turns the game sounds on or off. */
export function SoundToggle() {
  const [muted, setMutedState] = useState(false);

  function toggle() {
    const next = !muted;
    setMutedState(next);
    setMuted(next);
    if (!next) sfx.pop();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={muted}
      aria-label={muted ? "Turn sound on" : "Turn sound off"}
      title={muted ? "Sound off" : "Sound on"}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-lg ring-1 ring-white/25 transition hover:scale-110 hover:bg-white/25 focus-visible:outline-3 focus-visible:outline-yellow-300"
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
