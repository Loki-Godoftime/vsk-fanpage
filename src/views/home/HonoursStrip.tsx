import { ChevronRight, TrophyIcon } from '../../components/icons'
import { HONOURS } from '../../data/honours'
import type { GoTo } from './shared'

export function HonoursStrip({ go }: GoTo) {
  return (
    <article className="card">
      <header className="card__head">
        <h3>Honours</h3>
        <button type="button" className="link-btn" onClick={() => go('achievements')}>
          Trophy cabinet <ChevronRight size={14} />
        </button>
      </header>

      <ul className="honour-strip">
        {HONOURS.map((h) => (
          <li key={`${h.year}-${h.competition}`} className={`honour honour--${h.tier}`}>
            <TrophyIcon size={18} />
            <b>{h.year}</b>
            <span>{h.competition}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

/* ------------------------------------------------------------------ view */
