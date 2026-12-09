import { useMemo } from 'react'
import { ChevronRight } from '../../components/icons'
import { CURRENT_TABLE as SEASON, HOME_SLUG } from '../../data/standings'
import type { GoTo } from './shared'

export function MiniTable({ go }: GoTo) {
  // Three rows around Visakha — enough to show who's being chased.
  const window = useMemo(() => {
    const i = SEASON.rows.findIndex((r) => r.slug === HOME_SLUG)
    if (i < 0) return SEASON.rows.slice(0, 3)
    const start = Math.max(0, Math.min(i - 1, SEASON.rows.length - 3))
    return SEASON.rows.slice(start, start + 3)
  }, [])

  return (
    <article className="card">
      <header className="card__head">
        <h3>League position</h3>
        <button type="button" className="link-btn" onClick={() => go('table')}>
          Table <ChevronRight size={14} />
        </button>
      </header>

      <ul className="mini-table">
        {window.map((r) => (
          <li key={r.slug} className={`mini-row${r.slug === HOME_SLUG ? ' is-self' : ''}`}>
            <span className="mini-row__pos">{r.pos}</span>
            <img src={r.logo} alt="" width="24" height="24" />
            <span className="mini-row__name">{r.name}</span>
            <span className="mini-row__pl">{r.played}</span>
            <span className="mini-row__pts">{r.points}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

/* -------------------------------------------------------- recent results */
