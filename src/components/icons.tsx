type IconProps = { size?: number }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

export function VideoIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="2.5" y="5.5" width="13" height="13" rx="3" />
      <path d="M15.5 10.2l4.3-2.5a.6.6 0 0 1 .9.5v7.6a.6.6 0 0 1-.9.5l-4.3-2.5z" />
    </svg>
  )
}

export function TableIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9.5h18M3 15h18M9 9.5V20" />
    </svg>
  )
}

export function PlayerIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  )
}

export function TrophyIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M7 5.5H4.5v1A3.5 3.5 0 0 0 8 10M17 5.5h2.5v1A3.5 3.5 0 0 1 16 10" />
      <path d="M12 14v3M9 20h6M10 17h4" />
    </svg>
  )
}

export function CalendarIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <circle cx="8.5" cy="14.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="14.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ChevronLeft({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M14.5 5.5L8 12l6.5 6.5" />
    </svg>
  )
}

export function ChevronRight({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M9.5 5.5L16 12l-6.5 6.5" />
    </svg>
  )
}

export function BarsIcon({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M5 19v-6M12 19V6M19 19v-9" />
    </svg>
  )
}

export function PlayIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8.5 5.6a.8.8 0 0 1 1.22-.68l8.1 5.4a.8.8 0 0 1 0 1.36l-8.1 5.4a.8.8 0 0 1-1.22-.68z" />
    </svg>
  )
}

export function StarIcon({ size = 10 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.35 6.2 20.4l1.1-6.47L2.6 9.35l6.5-.95z" />
    </svg>
  )
}


export function HomeIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V20h13V9.5" />
      <path d="M9.5 20v-5.5h5V20" />
    </svg>
  )
}

export function SunIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </svg>
  )
}

export function MoonIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2Z" />
    </svg>
  )
}

/* ------------------------------------------------- match timeline icons */

/**
 * A ball. Deliberately a plain circle with two interior strokes rather than a
 * drawn panel pattern: at 16px the detail of a real ball turns to mud, and the
 * silhouette alone reads as "goal" beside a minute and a scorer.
 */
export function BallIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 6.4l3.4 2.5-1.3 4h-4.2l-1.3-4z" />
      <path d="M12 3.5v2.9M5.1 10.2l2.8 1M18.9 10.2l-2.8 1M8.6 19.1l1.3-2.2M15.4 19.1l-1.3-2.2" />
    </svg>
  )
}

/** A booking. The fill is set by the caller's colour, not baked in. */
export function CardIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)} fill="currentColor" stroke="none">
      <rect x="7.5" y="4" width="9.5" height="13.5" rx="1.6" transform="rotate(-9 12 11)" />
    </svg>
  )
}

/** A substitution: one player off, one on. */
export function SubIcon({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M6 8.5h9.5M12.5 5.2l3.2 3.3-3.2 3.3" />
      <path d="M18 15.5H8.5M11.5 12.2l-3.2 3.3 3.2 3.3" />
    </svg>
  )
}

export function CloseIcon({ size = 20 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}
