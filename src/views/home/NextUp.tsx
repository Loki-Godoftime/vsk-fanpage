import { ChevronRight } from '../../components/icons'
import { nextMatch, opponentOf } from '../../data/form'
import { Countdown } from '../../components/Countdown'
import { useLang } from '../../i18n/context'
import { dayName } from './shared'
import type { GoTo } from './shared'

export function NextUp({ go }: GoTo) {
  const { lang, t, n } = useLang()
  const match = nextMatch()
  if (!match) return null

  const opponent = opponentOf(match)

  return (
    <article className="nextup">
      <header className="nextup__head">
        <span className="nextup__tag">{t('next.title')}</span>
        <span className="nextup__when">
          {dayName(match.date, lang)} · {match.kickOff}
        </span>
      </header>

      <div className="nextup__teams">
        <div className="nextup__side">
          <img src={match.home.logo} alt="" width="58" height="58" />
          <strong>{n(match.home.name, match.home.nameKm)}</strong>
        </div>

        <div className="nextup__mid">
          <span className="nextup__vs">{t('next.vs')}</span>
          <span className="nextup__week">
            {t('next.week')} {match.week}
          </span>
        </div>

        <div className="nextup__side">
          <img src={match.away.logo} alt="" width="58" height="58" />
          <strong>{n(match.away.name, match.away.nameKm)}</strong>
        </div>
      </div>

      <Countdown date={match.date} kickOff={match.kickOff} />

      <footer className="nextup__foot">
        <span className="nextup__venue">
          {match.venue} ·{' '}
          {match.home.isVisakha
            ? t('next.homeTo', { o: opponent.abbr })
            : t('next.awayTo', { o: opponent.abbr })}
        </span>
        <button type="button" className="link-btn" onClick={() => go('fixtures')}>
          {t('next.allFixtures')} <ChevronRight size={14} />
        </button>
      </footer>
    </article>
  )
}

/* ----------------------------------------------------------- mini table */
