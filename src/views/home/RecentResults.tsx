import { ChevronRight } from '../../components/icons'
import { outcome, recentForm } from '../../data/form'
import { dayName } from './shared'
import type { GoTo } from './shared'

export function RecentResults({ go }: GoTo) {
  const form = recentForm(4)

  return (
    <article className="card">
      <header className="card__head">
        <h3>Recent results</h3>
        <button type="button" className="link-btn" onClick={() => go('fixtures')}>
          All results <ChevronRight size={14} />
        </button>
      </header>

      <ul className="result-list">
        {form.map((m) => {
          const r = outcome(m)
          return (
            <li key={m.id} className="result-row">
              <span className={`form-dot form-dot--${r}`}>{r.toUpperCase()}</span>
              <span className="result-row__teams">
                {m.home.abbr} <b>{m.score!.home}–{m.score!.away}</b> {m.away.abbr}
              </span>
              <span className="result-row__date">{dayName(m.date)}</span>
            </li>
          )
        })}
      </ul>
    </article>
  )
}

/* ------------------------------------------------------------- squad top */
