import { useId } from "react";

/*
 * Small drawn flags. Flag emoji (🇰🇼, 🇬🇧) show up as plain letters ("KW",
 * "GB") on Windows, so the game draws them itself.
 */

const BOX = "inline-block h-[0.8em] w-[1.25em] shrink-0 rounded-[2px] align-[-0.08em] shadow-sm ring-1 ring-black/10";

/** The flag of Kuwait: green, white and red stripes with a black trapezoid. */
export function KuwaitFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 6" role="img" aria-label="Kuwait flag" className={`${BOX} ${className}`}>
      <rect width="12" height="2" fill="#007A3D" />
      <rect y="2" width="12" height="2" fill="#FFFFFF" />
      <rect y="4" width="12" height="2" fill="#CE1126" />
      <polygon points="0,0 3,2 3,4 0,6" fill="#000000" />
    </svg>
  );
}

/** The flag of the United Kingdom (the Union Jack). */
export function UKFlag({ className = "" }: { className?: string }) {
  const id = useId();
  const clip = `uk-clip-${id}`;
  const diag = `uk-diag-${id}`;
  return (
    <svg viewBox="0 0 60 30" role="img" aria-label="UK flag" className={`${BOX} ${className}`}>
      <clipPath id={clip}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={diag}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${diag})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}
