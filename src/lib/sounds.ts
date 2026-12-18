"use client";

/*
 * Little game sounds made on the fly with the Web Audio API (no audio files).
 * Browsers only allow sound after the player has clicked something, which
 * always happens before a game starts.
 */

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, duration: number, type: OscillatorType = "sine", delay = 0, volume = 0.08) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  /** A soft click when you pick something. */
  pop: () => tone(660, 0.08, "triangle", 0, 0.1),
  /** Clock tick in the last 5 seconds. */
  tick: () => tone(1100, 0.04, "square", 0, 0.035),
  /** Rising "ding-ding-ding" for a correct answer. */
  correct: () => {
    tone(523, 0.14, "triangle");
    tone(659, 0.14, "triangle", 0.11);
    tone(784, 0.28, "triangle", 0.22);
  },
  /** Falling "wah-wah" for a wrong answer. */
  wrong: () => {
    tone(330, 0.22, "sawtooth", 0, 0.05);
    tone(262, 0.35, "sawtooth", 0.2, 0.05);
  },
  /** Little fanfare for the final results. */
  fanfare: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", i * 0.12));
    tone(1047, 0.6, "triangle", 0.5);
  },
  /** Someone joined the lobby. */
  join: () => {
    tone(784, 0.08, "sine");
    tone(1047, 0.12, "sine", 0.07);
  },
};
