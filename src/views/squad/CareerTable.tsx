import { isKeeper, seasonCount, type Player } from '../../data/squad'
import { useT } from '../../i18n/context'

/**
 * One row per competition, which is why a five-season player can show seven
 * rows — the subtitle says so, because the mismatch otherwise looks like a bug.
 */
export function CareerTable({ player }: { player: Player }) {
  const t = useT()
  const seasons = seasonCount(player.career)
  // Keepers get a clean-sheet column; outfielders would only ever show zeros.
  const keeper = isKeeper(player)

  return (
    <section className="section">
      <header className="section__title">
        <h3>{t('sq.career')}</h3>
        {player.career.length > 0 && (
          /*
           * This line earns its place: the table has more rows than the
           * season count, and without saying "one row per competition"
           * that looks like a bug rather than a cup run.
           */
          <p>
            {seasons} {seasons === 1 ? 'season' : 'seasons'} · one row per competition
          </p>
        )}
      </header>

      {player.career.length === 0 ? (
        <p className="empty">
          No career record. {player.name} is in the current squad on the club roster, but
          cpl-cambodia.com has no profile for him — so there are no appearances to show, rather
          than nought appearances.
        </p>
      ) : (
      <div className="panel table-panel">
        <div className="table-scroll">
          <table className="league">
            <thead>
              <tr>
                <th className="col-team">Season</th>
                <th>Club</th>
                <th title="Appearances">Apps</th>
                {keeper && <th title="Clean sheets">CS</th>}
                <th>Goals</th>
                <th>Assists</th>
                <th title="Substitute appearances">Sub</th>
                <th>MVP</th>
                <th title="Yellow cards">YC</th>
                <th title="Red cards">RC</th>
              </tr>
            </thead>
            <tbody>
              {player.career.map((row, i) => (
                <tr key={`${row.season}-${i}`}>
                  <td className="col-team">
                    <span className="team-cell__name">{row.season}</span>
                  </td>
                  <td>{row.club}</td>
                  <td className="col-pts">{row.apps}</td>
                  {keeper && <td>{row.cleanSheets}</td>}
                  <td>{row.goals}</td>
                  <td>{row.assists}</td>
                  <td>{row.subs}</td>
                  <td>{row.mvp}</td>
                  <td>{row.yellow}</td>
                  <td>{row.red}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </section>
  )
}
