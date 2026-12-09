import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import { HOME_SLUG, SEASONS } from '../data/standings'


export function TableView() {
  const [seasonId, setSeasonId] = useState(SEASONS[0].id)
  const season = SEASONS.find((s) => s.id === seasonId) ?? SEASONS[0]

  return (
    <div className="view view--scroll">
      <TopBar title="Table" nextLabel={`${season.rows.length} clubs`}>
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
      </TopBar>

      <div className="panel table-panel">
        <header className="table-panel__head">
          <h2>{season.name}</h2>
          <span>{season.rows.length} clubs</span>
        </header>

        <div className="table-scroll">
          <table className="league">
            <thead>
              <tr>
                <th className="col-pos">#</th>
                <th className="col-team">Club</th>
                <th title="Played">P</th>
                <th title="Won">W</th>
                <th title="Drawn">D</th>
                <th title="Lost">L</th>
                <th title="Goals for">GF</th>
                <th title="Goals against">GA</th>
                <th title="Goal difference">GD</th>
                <th className="col-pts" title="Points">
                  Pts
                </th>
                <th className="col-form" title="Last five matches">
                  Form
                </th>
              </tr>
            </thead>
            <tbody>
              {season.rows.map((row) => (
                <tr key={row.slug || row.abbr} className={row.slug === HOME_SLUG ? 'is-highlight' : undefined}>
                  <td className="col-pos">
                    <span className={`pos${row.zone ? ` pos--${row.zone}` : ''}`}>{row.pos}</span>
                  </td>
                  <td className="col-team">
                    <div className="team-cell">
                      <img className="team-cell__logo" src={row.logo} alt="" loading="lazy" width="26" height="26" />
                      <span className="team-cell__name">{row.name}</span>
                      <span className="team-cell__abbr">{row.abbr}</span>
                    </div>
                  </td>
                  <td>{row.played}</td>
                  <td>{row.won}</td>
                  <td>{row.drawn}</td>
                  <td>{row.lost}</td>
                  <td>{row.gf}</td>
                  <td>{row.ga}</td>
                  <td>{row.gd > 0 ? `+${row.gd}` : row.gd}</td>
                  <td className="col-pts">{row.points}</td>
                  <td className="col-form">
                    <div className="form-run">
                      {row.form.length === 0 && <span className="form-dot form-dot--none">–</span>}
                      {row.form.map((result, i) => (
                        <span key={i} className={`form-dot form-dot--${result.toLowerCase()}`}>
                          {result}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="legend">
          <span>
            <i className="legend__swatch legend__swatch--championship" /> Top 6: Championship round
          </span>
          <span>
            <i className="legend__swatch legend__swatch--relegation" /> Relegation
          </span>
          <span className="legend__key">P Played · W Won · D Drawn · L Lost · GD Goal difference · Pts Points</span>
        </footer>
      </div>

      <p className="source-note">
        Live standings from{' '}
        <a href="https://www.cpl-cambodia.com/standing" target="_blank" rel="noreferrer">
          cpl-cambodia.com
        </a>{' '}
        · refresh with <code>npm run sync:standings</code>
      </p>
    </div>
  )
}
