import { outcome, recentForm } from '../../data/form'
import { SOFA_CAPTURED, sofaForm } from '../../data/sofa'
import type { Player } from '../../data/squad'
import { useLang } from '../../i18n/context'
import { formatLong } from '../../i18n/dates'

const resultBand = (result: 'w' | 'd' | 'l') =>
  result === 'w' ? 'good' : result === 'd' ? 'mid' : 'bad'

// Module scope cannot know the language; computed per render instead.

/**
 * The club's last five results, each carrying this player's match rating.
 * The two sets are not the same five games — he may have sat one out — so the
 * rating is joined on by date and shows N/A when there is none.
 */
export function RecentFormPanel({ player }: { player: Player }) {
  const { lang, t } = useLang()
  const captured = formatLong(SOFA_CAPTURED, lang)
  const sofa = sofaForm(player.slug)
  const form = recentForm(5)
  const ratingByDate = new Map((sofa?.last5 ?? []).map((m) => [m.date, m.rating]))
  const anyUncaptured = form.some((m) => !ratingByDate.has(m.date) && m.date > SOFA_CAPTURED)

  return (
    <aside className="form-panel">
      {/*
        * "CPL · Recent form" told the reader nothing about whose form,
        * over how many games, or what the numbers in the rows are. Say
        * it plainly instead, and drop the decorative icon.
        */}
      <header className="form-panel__head">
        <h3>{t('sq.last5')}</h3>
        <p>
          {sofa
            ? 'The club’s result, and his rating for it'
            : 'The club’s last five results'}
        </p>
      </header>

      <ul className="form-panel__list">
        {form.map((match) => {
          const score = match.score!
          const result = outcome(match)
          const rating = ratingByDate.get(match.date)
          /*
           * Two different absences, and conflating them puts a falsehood on
           * the page. A match played AFTER the snapshot was taken has no
           * rating here because nobody has collected one yet — saying "he did
           * not play" about it would be wrong, and the fixtures refresh
           * automatically while this file does not.
           */
          const uncaptured = rating === undefined && match.date > SOFA_CAPTURED

          return (
            <li key={match.id} className="match-row">
              <div className="match-row__side">
                <img src={match.home.logo} alt="" width="28" height="28" />
                <span>{match.home.abbr}</span>
              </div>

              <div className="match-row__center">
                <span className={`rating rating--${resultBand(result)}`}>
                  {result.toUpperCase()}
                  <b
                    className={`rating__score${rating === undefined ? ' rating__score--na' : ''}`}
                    title={
                      uncaptured
                        ? `Played after the ratings snapshot of ${captured}`
                        : undefined
                    }
                  >
                    {rating !== undefined ? rating.toFixed(1) : uncaptured ? '–' : 'N/A'}
                  </b>
                </span>
                <span className="match-row__score">
                  {score.home} <i>:</i> {score.away}
                </span>
              </div>

              <div className="match-row__side">
                <img src={match.away.logo} alt="" width="28" height="28" />
                <span>{match.away.abbr}</span>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="form-panel__note">
        {sofa ? (
          <>
            <b>N/A</b> — he did not play, or came on too late to be rated.
            {anyUncaptured && (
              <>
                {' '}
                <b>–</b> — played after this snapshot was taken on {captured}.
              </>
            )}{' '}
            Ratings from{' '}
            <a href={sofa.url} target="_blank" rel="noreferrer">
              Sofascore
            </a>
            .
          </>
        ) : (
          'No per-match rating is published for this player, so every row reads N/A.'
        )}
      </p>
    </aside>
  )
}
