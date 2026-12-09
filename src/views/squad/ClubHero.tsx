import { useMemo } from 'react'
import { CLUB, SQUAD } from '../../data/squad'

export function ClubHero() {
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
          <span className="eyebrow">Cambodian Premier League</span>
          <h2>{CLUB.name}</h2>
          <span className="club-hero__nick">“{CLUB.nickname}”</span>
          <br />
          <a className="club-hero__link" href={CLUB.url} target="_blank" rel="noreferrer">
            cpl-cambodia.com
          </a>
        </div>
      </div>

      <dl className="club-hero__facts">
        <div>
          <dt>Founded</dt>
          <dd>{CLUB.founded}</dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{CLUB.location}</dd>
        </div>
        <div>
          <dt>Squad</dt>
          <dd>{SQUAD.length}</dd>
        </div>
        {avgAge && (
          <div>
            <dt>Average age</dt>
            <dd>{avgAge}</dd>
          </div>
        )}
        <div>
          <dt>Career apps</dt>
          <dd>{totals.apps.toLocaleString('en-US')}</dd>
        </div>
        <div>
          <dt>Career goals</dt>
          <dd>{totals.goals.toLocaleString('en-US')}</dd>
        </div>
      </dl>
    </section>
  )
}
