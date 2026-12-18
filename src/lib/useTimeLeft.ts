"use client";

import { useEffect, useState } from "react";

/** Milliseconds left until `deadline`, refreshed ~10 times a second. */
export function useTimeLeft(deadline: number | null): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (deadline === null) return;
    const tick = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(tick);
  }, [deadline]);
  return deadline === null ? 0 : Math.max(0, deadline - now);
}
