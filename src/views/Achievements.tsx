import { TopBar } from '../components/TopBar'
import { Aura } from '../components/Aura'
import { TrophyIcon } from '../components/icons'
import { CABINET, HONOURS, SOURCE_URL, TIMELINE } from '../data/honours'
import club from '../data/generated/club.json'
import { useLang } from '../i18n/context'

const SUMMARY = [
  { label: 'Trophies won', value: HONOURS.length },
  { label: 'Hun Sen Cups', value: HONOURS.filter((h) => h.competition === 'Hun Sen Cup').length },
  { label: 'First honour', value: Math.min(...HONOURS.map((h) => h.year)) },
  { label: 'Latest honour', value: Math.max(...HONOURS.map((h) => h.year)) },
]

export function Achievements() {
  const { t, n } = useLang()
  return (
    <div className="view view--scroll has-aura">
      <Aura motes={10} stagger={1.4} />

      <TopBar title={t('ach.title')} nextLabel={t('ach.trophies', { n: HONOURS.length })} />

      {/* --- cabinet hero --- */}
      <section className="cabinet">
        <div className="cabinet__crest">
          <img src={club.crest} alt="" width="68" height="68" />
          <span className="cabinet__count">{HONOURS.length}</span>
        </div>

        <div className="cabinet__lede">
          <span className="eyebrow">{t('home.cabinet')}</span>
          <h2>{n(club.name, club.nameKm)}</h2>
          <p>
            Founded {club.founded} in {club.location}. Promoted as second-tier champions, then three
            straight national cups.
          </p>
        </div>

        <dl className="cabinet__stats">
          {SUMMARY.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* --- one card per competition --- */}
      <section className="section">
        <h3 className="section__head">{t('ach.byCompetition')}</h3>

        <div className="comp-grid">
          {CABINET.map((comp) => (
            <article key={comp.competition} className={`comp-card comp-card--${comp.tier}`}>
              <span className="comp-card__glow" aria-hidden="true" />

              <div className="comp-card__top">
                <span className="comp-card__badge">
                  <TrophyIcon size={20} />
                </span>
                <span className="comp-card__times">
                  ×{comp.years.length}
                  <small>{comp.years.length === 1 ? 'title' : 'titles'}</small>
                </span>
              </div>

              <h4 className="comp-card__name">{comp.competition}</h4>
              <span className="comp-card__kind">{comp.tier === 'cup' ? 'National cup' : 'League'}</span>

              <ul className="comp-card__years">
                {comp.years.map((y) => (
                  <li key={y}>{y}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* --- year-by-year --- */}
      <section className="section">
        <h3 className="section__head">{t('ach.yearByYear')}</h3>

        <ol className="timeline">
          {TIMELINE.map((h, i) => (
            <li
              key={`${h.year}-${h.competition}`}
              className={`timeline__item timeline__item--${h.tier}`}
              style={{ '--i': i } as React.CSSProperties}
            >
              <span className="timeline__node" aria-hidden="true">
                <TrophyIcon size={14} />
              </span>
              <span className="timeline__year">{h.year}</span>
              <div className="timeline__body">
                <strong>{h.competition}</strong>
                <small>{h.note}</small>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <p className="source-note">
        Honours as listed on{' '}
        <a href={SOURCE_URL} target="_blank" rel="noreferrer">
          the club’s Wikipedia entry
        </a>
        . No Cambodian Premier League title is claimed — the club has not won one.
      </p>
    </div>
  )
}
