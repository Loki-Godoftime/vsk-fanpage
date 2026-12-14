import { useMemo, useState } from 'react'
import { Countdown } from '../components/Countdown'
import { TopBar } from '../components/TopBar'
import { SEASONS, outcomeOf as outcome, type Match, type Side } from '../data/form'

const MODES = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'results', label: 'Results' },
] as const

type Mode = (typeof MODES)[number]['id']

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

function TeamSide({ side, align }: { side: Side; align: 'home' | 'away' }) {
  return (
    <span className={`mrow__team mrow__team--${align}${side.isVisakha ? ' is-self' : ''}`}>
      {align === 'away' && <img src={side.logo} alt="" width="30" height="30" loading="lazy" />}
      <span className="mrow__name">{side.name}</span>
      <span className="mrow__abbr">{side.abbr}</span>
      {align === 'home' && <img src={side.logo} alt="" width="30" height="30" loading="lazy" />}
    </span>
  )
}

function MatchRow({ match }: { match: Match }) {
  const result = outcome(match)

  return (
    <li>
      <a className="mrow" href={match.url} target="_blank" rel="noreferrer">
        <span className="mrow__when">
          <span className="mrow__date">{fmtDate(match.date)}</span>
          <span className="mrow__sub">{match.score ? 'Full time' : match.kickOff}</span>
        </span>

        <TeamSide side={match.home} align="home" />

        <span className={`mrow__pill${match.score ? ' is-score' : ''}`}>
          {match.score ? `${match.score.home} : ${match.score.away}` : 'vs'}
        </span>

        <TeamSide side={match.away} align="away" />

        <span className="mrow__meta">
          {match.week && <span className="chip">Week {match.week}</span>}
          <span className="mrow__venue">{match.venue}</span>
          {result && <span className={`form-dot form-dot--${result}`}>{result.toUpperCase()}</span>}
        </span>
      </a>
    </li>
  )
}

/** Headline card for the very next match. */
function NextMatch({ match }: { match: Match }) {
  return (
    <article className="next-match">
      <span className="eyebrow">Next match{match.week ? ` · Week ${match.week}` : ''}</span>

      <div className="next-match__teams">
        <div className="next-match__side">
          <img src={match.home.logo} alt="" width="64" height="64" />
          <strong>{match.home.name}</strong>
        </div>

        <div className="next-match__kick">
          <span className="next-match__time">{match.kickOff}</span>
          <span className="next-match__date">{fmtDate(match.date)}</span>
        </div>

        <div className="next-match__side">
          <img src={match.away.logo} alt="" width="64" height="64" />
          <strong>{match.away.name}</strong>
        </div>
      </div>

      {/*
        * The same countdown the home page runs. It only appears for a season
        * with matches left to play, so picking an old season from the season
        * bar cannot leave a clock ticking towards a game played years ago.
        */}
      <Countdown date={match.date} kickOff={match.kickOff} />

      <p className="next-match__venue">{match.venue}</p>

      <a className="btn-ghost" href={match.url} target="_blank" rel="noreferrer">
        Match details
      </a>
    </article>
  )
}

export function Fixtures() {
  const [mode, setMode] = useState<Mode>('upcoming')
  const [seasonId, setSeasonId] = useState(SEASONS[0].id)

  const season = SEASONS.find((s) => s.id === seasonId) ?? SEASONS[0]

  const { upcoming, results } = useMemo(() => {
    const up = season.matches.filter((m) => !m.score)
    const done = season.matches.filter((m) => m.score)
    return { upcoming: up, results: [...done].reverse() }
  }, [season])

  const list = mode === 'upcoming' ? upcoming : results
  const next = upcoming[0]

  const record = useMemo(() => {
    const tally = { w: 0, d: 0, l: 0 }
    for (const m of results) {
      const o = outcome(m)
      if (o) tally[o] += 1
    }
    return tally
  }, [results])

  return (
    <div className="view view--scroll">
      <TopBar title="Fixtures & Results" nextLabel={season.label}>
        <div className="segmented" role="tablist" aria-label="Upcoming or results">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              className={`segmented__btn${mode === m.id ? ' is-active' : ''}`}
              onClick={() => setMode(m.id)}
            >
              {m.label}
              <span className="segmented__count">
                {m.id === 'upcoming' ? upcoming.length : results.length}
              </span>
            </button>
          ))}
        </div>
      </TopBar>

      <div className="season-bar">
        <div className="segmented" role="tablist" aria-label="Season">
          {SEASONS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === season.id}
              className={`segmented__btn${s.id === season.id ? ' is-active' : ''}`}
              onClick={() => setSeasonId(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>

        {mode === 'results' && results.length > 0 && (
          <span className="record">
            <b>{record.w}</b>W · <b>{record.d}</b>D · <b>{record.l}</b>L
          </span>
        )}
      </div>

      {mode === 'upcoming' && next && <NextMatch match={next} />}

      {list.length === 0 ? (
        <p className="empty">
          {mode === 'upcoming'
            ? `No matches left to play in ${season.label}.`
            : `No results recorded for ${season.label}.`}
        </p>
      ) : (
        <section className="section">
          <h3 className="section__head">
            {mode === 'upcoming'
              ? `Then ${list.length - 1} more`
              : `${results.length} matches · newest first`}
          </h3>
          <ul className="fixture-list">
            {(mode === 'upcoming' ? list.slice(1) : list).map((match) => (
              <MatchRow key={match.id} match={match} />
            ))}
          </ul>
        </section>
      )}

      <p className="source-note">
        Fixtures and results from{' '}
        <a href="https://www.cpl-cambodia.com/club/visakha-fc" target="_blank" rel="noreferrer">
          cpl-cambodia.com
        </a>{' '}
        · refresh with <code>npm run sync:club</code>
      </p>
    </div>
  )
}
