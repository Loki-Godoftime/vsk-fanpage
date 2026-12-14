import { ChevronRight, TrophyIcon } from '../../components/icons'
import { HONOURS } from '../../data/honours'
import { useT } from '../../i18n/context'
import type { GoTo } from './shared'

export function HonoursStrip({ go }: GoTo) {
  const t = useT()
  return (
    <article className="card">
      <header className="card__head">
        <h3>{t('home.honours')}</h3>
        <button type="button" className="link-btn" onClick={() => go('achievements')}>
          {t('home.cabinet')} <ChevronRight size={14} />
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
