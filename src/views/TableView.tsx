import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import { HOME_SLUG, SEASONS } from '../data/standings'
import { useLang } from '../i18n/context'


export function TableView() {
  const { lang, t, n } = useLang()
  const [seasonId, setSeasonId] = useState(SEASONS[0].id)
  const season = SEASONS.find((s) => s.id === seasonId) ?? SEASONS[0]

  return (
    <div className="view view--scroll">
      <TopBar title={t('tbl.title')} nextLabel={t('tbl.clubs', { n: season.rows.length })}>
        <div className="segmented" role="tablist" aria-label={t('misc.seasonPicker')}>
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
          {/* season.name arrives from CPL in English only ("Cambodian Premier
              League 2026/27"); in Khmer it is composed from the translated
              league name and the season label, which carries the same two
              pieces of information. */}
          <h2>{lang === 'km' ? `${t('hero.league')} ${season.label}` : season.name}</h2>
          <span>{t('tbl.clubs', { n: season.rows.length })}</span>
        </header>

        <div className="table-scroll">
          <table className="league">
            <thead>
              <tr>
                <th className="col-pos">#</th>
                <th className="col-team">{t('tbl.club')}</th>
                <th title={t('tbl.played')}>P</th>
                <th title={t('tbl.won')}>W</th>
                <th title={t('tbl.drawn')}>D</th>
                <th title={t('tbl.lost')}>L</th>
                <th title={t('tbl.gf')}>GF</th>
                <th title={t('tbl.ga')}>GA</th>
                <th title={t('tbl.gd')}>GD</th>
                <th className="col-pts" title={t('tbl.points')}>
                  Pts
                </th>
                <th className="col-form" title={t('tbl.last5')}>
                  {t('tbl.form')}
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
                      <span className="team-cell__name">{n(row.name, row.nameKm)}</span>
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
            <i className="legend__swatch legend__swatch--championship" /> {t('tbl.top6')}
          </span>
          <span>
            <i className="legend__swatch legend__swatch--relegation" /> {t('tbl.relegation')}
          </span>
          {/* The column letters stay Latin in both languages: CPL's own Khmer
              table uses them, and they key back to the <th> abbreviations. */}
          <span className="legend__key">
            P {t('tbl.played')} · W {t('tbl.won')} · D {t('tbl.drawn')} · L {t('tbl.lost')} · GD{' '}
            {t('tbl.gd')} · Pts {t('tbl.points')}
          </span>
        </footer>
      </div>

      <p className="source-note">
        {t('tbl.liveFrom')}{' '}
        <a href="https://www.cpl-cambodia.com/standing" target="_blank" rel="noreferrer">
          cpl-cambodia.com
        </a>{' '}
        · {t('tbl.refreshWith')} <code>npm run sync:standings</code>
      </p>
    </div>
  )
}
