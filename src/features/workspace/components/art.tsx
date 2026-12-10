/** Readiness dial: green arc for the score, a short orange marker at its tip. */
export function ReadinessDial({
  score,
  label,
  className = 'size-36',
  dark = false,
}: {
  score: number
  label: string
  className?: string
  /** For the dark hero card: light track, lighter green and white numbers. */
  dark?: boolean
}) {
  const c = 2 * Math.PI * 42
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={label}>
      <circle cx="50" cy="50" r="42" fill="none" stroke={dark ? 'rgba(255,255,255,.12)' : '#e7ebe5'} strokeWidth="8" />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke={dark ? '#9cc4b1' : 'var(--color-ws-green)'}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${(c * score) / 100} ${c}`}
        transform="rotate(-90 50 50)"
      />
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke="var(--color-ws-accent)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${c * 0.12} ${c}`}
        strokeDashoffset={-(c * (score - 12)) / 100}
        transform="rotate(-90 50 50)"
      />
      <text
        x="50"
        y="53"
        textAnchor="middle"
        className={`${dark ? 'fill-white' : 'fill-ws-text'} font-heading text-[28px] font-extrabold`}
      >
        {score}
      </text>
      <text
        x="50"
        y="67"
        textAnchor="middle"
        className={`${dark ? 'fill-white/60' : 'fill-ws-text-muted'} font-mono text-[6px]`}
      >
        / 100
      </text>
    </svg>
  )
}

/** Decorative route on stacked isometric tiles for the coach card. */
export function RouteArt() {
  return (
    <svg viewBox="0 0 150 180" fill="none" aria-hidden="true" className="hidden w-[130px] shrink-0 sm:block">
      <path
        d="M4 62 65 27l79 45-62 35Zm0 35 62-36 78 45-63 36ZM4 130 66 94l78 45-62 36Z"
        stroke="#647568"
        strokeWidth=".8"
      />
      <path d="m65 27 1 67M144 72v67M4 62v68" stroke="#647568" strokeWidth=".7" />
      <path
        d="M30 102c17-35 74-58 88-32 17 31-66 26-62 54 3 20 43 0 52 12"
        stroke="var(--color-ws-accent)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="30" cy="102" r="5" fill="var(--color-ws-accent)" stroke="#191e1b" strokeWidth="2" />
      <circle cx="108" cy="136" r="5" fill="#fff" stroke="#191e1b" strokeWidth="2" />
    </svg>
  )
}
