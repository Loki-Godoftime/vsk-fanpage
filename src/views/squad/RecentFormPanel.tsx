import { outcome, recentForm } from '../../data/form'
import { sofaForm } from '../../data/sofa'
import type { Player } from '../../data/squad'

const resultBand = (result: 'w' | 'd' | 'l') =>
  result === 'w' ? 'good' : result === 'd' ? 'mid' : 'bad'

/**
 * The club's last five results, each carrying this player's match rating.
 * The two sets are not the same five games — he may have sat one out — so the
 * rating is joined on by date and shows N/A when there is none.
 */
export function RecentFormPanel({ player }: { player: Player }) {
  const sofa = sofaForm(player.slug)
  const form = recentForm(5)
  const ratingByDate = new Map((sofa?.last5 ?? []).map((m) => [m.date, m.rating]))

  return (
    <aside className="form-panel">
      {/*
        * "CPL · Recent form" told the reader nothing about whose form,
        * over how many games, or what the numbers in the rows are. Say
        * it plainly instead, and drop the decorative icon.
        */}
      <header className="form-panel__head">
        <h3>Last 5 matches</h3>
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

          return (
            <li key={match.id} className="match-row">
              <div className="match-row__side">
                <img src={match.home.logo} alt="" width="28" height="28" />
                <span>{match.home.abbr}</span>
              </div>

              <div className="match-row__center">
                <span className={`rating rating--${resultBand(result)}`}>
                  {result.toUpperCase()}
                  <b className={`rating__score${rating === undefined ? ' rating__score--na' : ''}`}>
                    {rating === undefined ? 'N/A' : rating.toFixed(1)}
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
            <b>N/A</b> — he did not play, or came on too late to be rated. Ratings from{' '}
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
