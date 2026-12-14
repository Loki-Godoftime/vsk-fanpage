import { ChevronRight } from '../../components/icons'
import { nextMatch, opponentOf } from '../../data/form'
import { Countdown } from '../../components/Countdown'
import { dayName } from './shared'
import type { GoTo } from './shared'

export function NextUp({ go }: GoTo) {
  const match = nextMatch()
  if (!match) return null

  const opponent = opponentOf(match)

  return (
    <article className="nextup">
      <header className="nextup__head">
        <span className="nextup__tag">Next match</span>
        <span className="nextup__when">
          {dayName(match.date)} · {match.kickOff}
        </span>
      </header>

      <div className="nextup__teams">
        <div className="nextup__side">
          <img src={match.home.logo} alt="" width="58" height="58" />
          <strong>{match.home.name}</strong>
        </div>

        <div className="nextup__mid">
          <span className="nextup__vs">vs</span>
          <span className="nextup__week">Week {match.week}</span>
        </div>

        <div className="nextup__side">
          <img src={match.away.logo} alt="" width="58" height="58" />
          <strong>{match.away.name}</strong>
        </div>
      </div>

      <Countdown date={match.date} kickOff={match.kickOff} />

      <footer className="nextup__foot">
        <span className="nextup__venue">
          {match.venue} · {match.home.isVisakha ? 'Home' : 'Away'} to {opponent.abbr}
        </span>
        <button type="button" className="link-btn" onClick={() => go('fixtures')}>
          All fixtures <ChevronRight size={14} />
        </button>
      </footer>
    </article>
  )
}

/* ----------------------------------------------------------- mini table */
