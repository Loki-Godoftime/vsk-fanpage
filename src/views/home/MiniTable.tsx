import { useMemo } from 'react'
import { ChevronRight } from '../../components/icons'
import { CURRENT_TABLE as SEASON, HOME_SLUG } from '../../data/standings'
import { useLang } from '../../i18n/context'
import type { GoTo } from './shared'

export function MiniTable({ go }: GoTo) {
  const { t, n } = useLang()
  /*
   * Five rows centred on Visakha — enough to show both who is being chased and
   * who is chasing. The window slides rather than shrinks at the ends of the
   * table, so a side sitting 1st or last still gets five rows of context.
   */
  const window = useMemo(() => {
    const SIZE = 5
    const rows = SEASON.rows
    if (rows.length <= SIZE) return rows
    const i = rows.findIndex((r) => r.slug === HOME_SLUG)
    if (i < 0) return rows.slice(0, SIZE)
    const start = Math.max(0, Math.min(i - 2, rows.length - SIZE))
    return rows.slice(start, start + SIZE)
  }, [])

  return (
    <article className="card">
      <header className="card__head">
        <h3>{t('home.position')}</h3>
        <button type="button" className="link-btn" onClick={() => go('table')}>
          {t('home.table')} <ChevronRight size={14} />
        </button>
      </header>

      <ul className="mini-table">
        {window.map((r) => (
          <li key={r.slug} className={`mini-row${r.slug === HOME_SLUG ? ' is-self' : ''}`}>
            <span className="mini-row__pos">{r.pos}</span>
            <img src={r.logo} alt="" width="24" height="24" />
            <span className="mini-row__name">{n(r.name, r.nameKm)}</span>
            <span className="mini-row__pl">{r.played}</span>
            <span className="mini-row__pts">{r.points}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

/* -------------------------------------------------------- recent results */
