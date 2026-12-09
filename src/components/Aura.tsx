/**
 * Decorative depth layer behind a view: two slow drifting blooms, a parallax
 * net and a handful of floating motes. Purely CSS — no canvas, no per-frame JS,
 * and `aria-hidden` because it carries no meaning.
 *
 * Three views had their own copy of this, identical but for the mote count.
 * The props keep each view's original feel: Achievements spaces its motes
 * further apart so the sparser field still fills the panel.
 */
export function Aura({ motes = 12, stagger = 1 }: { motes?: number; stagger?: number }) {
  return (
    <div className="aura" aria-hidden="true">
      <span className="aura__bloom aura__bloom--a" />
      <span className="aura__bloom aura__bloom--b" />
      <span className="aura__net" />
      <span className="aura__motes">
        {Array.from({ length: motes }, (_, i) => (
          <i key={i} style={{ '--i': i * stagger } as React.CSSProperties} />
        ))}
      </span>
    </div>
  )
}
