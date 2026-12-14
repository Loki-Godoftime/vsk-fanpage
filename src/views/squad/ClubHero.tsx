import { useMemo } from 'react'
import { CLUB, SQUAD } from '../../data/squad'
import { useLang } from '../../i18n/context'

export function ClubHero() {
  const { t, n } = useLang()
  const totals = useMemo(
    () =>
      SQUAD.reduce(
        (acc, p) => {
          acc.apps += p.totals.appearances
          acc.goals += p.totals.goals
          const age = Number(p.age)
          if (age) {
            acc.ageSum += age
            acc.ageCount += 1
          }
          return acc
        },
        { apps: 0, goals: 0, ageSum: 0, ageCount: 0 },
      ),
    [],
  )

  const avgAge = totals.ageCount ? Math.round(totals.ageSum / totals.ageCount) : null

  return (
    <section className="club-hero">
      <div className="club-hero__id">
        <img className="club-hero__crest" src={CLUB.crest} alt="" width="76" height="76" />
        <div>
          <span className="eyebrow">{t('hero.league')}</span>
          <h2>{n(CLUB.name, CLUB.nameKm)}</h2>
          <span className="club-hero__nick">“{n(CLUB.nickname, CLUB.nicknameKm)}”</span>
          <br />
          <a className="club-hero__link" href={CLUB.url} target="_blank" rel="noreferrer">
            cpl-cambodia.com
          </a>
        </div>
      </div>

      <dl className="club-hero__facts">
        <div>
          <dt>{t('hero.founded')}</dt>
          <dd>{CLUB.founded}</dd>
        </div>
        <div>
          <dt>{t('club.location')}</dt>
          <dd>{CLUB.location}</dd>
        </div>
        <div>
          <dt>{t('club.squad')}</dt>
          <dd>{SQUAD.length}</dd>
        </div>
        {avgAge && (
          <div>
            <dt>{t('club.avgAge')}</dt>
            <dd>{avgAge}</dd>
          </div>
        )}
        <div>
          <dt>{t('club.careerApps')}</dt>
          <dd>{totals.apps.toLocaleString('en-US')}</dd>
        </div>
        <div>
          <dt>{t('club.careerGoals')}</dt>
          <dd>{totals.goals.toLocaleString('en-US')}</dd>
        </div>
      </dl>
    </section>
  )
}
