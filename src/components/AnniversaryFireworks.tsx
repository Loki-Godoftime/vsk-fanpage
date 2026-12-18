import type { CSSProperties } from 'react'

/**
 * Animated firework bursts for the anniversary hero, placed on top of the
 * photograph that backs it.
 *
 * The coordinates are not decorative choices — each one sits on a burst that
 * is already in the picture, so the still fireworks in the photo appear to
 * fire rather than hang there.
 *
 * That alignment is why this element carries the photo itself, at the photo's
 * own aspect ratio, instead of letting the hero paint it as a `cover`
 * background. `cover` crops, and a crop moves every percentage off its
 * target — on a wide hero the bursts drifted ~40px outward from the painted
 * ones. Sized to the picture, a percentage means the same point in the
 * picture at every width, and the hero clips the overflow.
 *
 * Decorative only, so `aria-hidden` — the anniversary is stated in text by
 * the gold mark in front of this.
 *
 * Everything is CSS animation over static DOM. No canvas and no per-frame JS,
 * which keeps it on the compositor and lets `prefers-reduced-motion` switch
 * the whole thing off in a single rule.
 *
 * Nothing is random. A `Math.random()` field would re-roll on every parent
 * re-render, so the bursts would visibly jump each time the countdown ticked.
 */

/* x/y are percentages of the stage; r is the burst radius in px; n is sparks. */
const BURSTS = [
  /* left cluster */
  { x: 34.8, y: 16.5, r: 58, n: 16, tone: 'gold', delay: 0, dur: 3.6 },
  { x: 28.5, y: 27.5, r: 32, n: 10, tone: 'pink', delay: 1.5, dur: 3.2 },
  { x: 41.5, y: 23, r: 28, n: 10, tone: 'pink', delay: 2.4, dur: 3.4 },
  /* right cluster */
  { x: 62.5, y: 13, r: 52, n: 16, tone: 'pink', delay: 0.9, dur: 4 },
  { x: 60, y: 26, r: 38, n: 12, tone: 'white', delay: 2, dur: 3.5 },
  { x: 67.5, y: 21.5, r: 22, n: 8, tone: 'gold', delay: 3, dur: 3 },
] as const

export function AnniversaryFireworks() {
  return (
    <div className="anniv-stage" aria-hidden="true">
      {BURSTS.map((b, i) => (
        <span
          key={i}
          className={`fw fw--${b.tone}`}
          style={
            {
              left: `${b.x}%`,
              top: `${b.y}%`,
              '--dur': `${b.dur}s`,
              '--delay': `${b.delay}s`,
            } as CSSProperties
          }
        >
          <i className="fw__bloom" />
          <i className="fw__flash" />
          {Array.from({ length: b.n }, (_, s) => (
            <i
              key={s}
              className="fw__spark"
              style={
                {
                  /*
                    Evenly spaced angles and one shared radius draw a
                    cartwheel, not a firework.

                    The throw has to scatter, not sweep: a radius that varies
                    smoothly with the angle just draws the same ring
                    off-centre. Stepping 4/11 of the way round the cycle per
                    spark puts a long throw next to a short one, and the short
                    ones fill the hollow middle.
                  */
                  '--a': `${(360 / b.n) * s + ((s * 7) % 9) - 4}deg`,
                  '--r': `${Math.round(b.r * (0.3 + ((s * 37) % 11) / 14))}px`,
                  '--sd': `${((s * 13) % 7) * 0.02}s`,
                } as CSSProperties
              }
            />
          ))}
        </span>
      ))}
    </div>
  )
}
