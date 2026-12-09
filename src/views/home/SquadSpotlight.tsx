import { useMemo } from 'react'
import { ChevronRight } from '../../components/icons'
import { CLUB as club } from '../../data/squad'
import type { GoTo } from './shared'

export function SquadSpotlight({ go }: GoTo) {
  const squad = club.squad
  const picks = useMemo(() => {
    const byGoals = [...squad].sort((a, b) => b.totals.goals - a.totals.goals)[0]
    const byApps = [...squad].sort((a, b) => b.totals.appearances - a.totals.appearances)[0]
    const captain = squad.find((p) => p.armband === 'Captain')
    return [
      byGoals && { p: byGoals, tag: 'Top scorer', stat: `${byGoals.totals.goals} goals` },
      byApps && { p: byApps, tag: 'Most appearances', stat: `${byApps.totals.appearances} apps` },
      captain && { p: captain, tag: 'Captain', stat: `#${captain.number}` },
    ].filter(Boolean) as { p: (typeof squad)[number]; tag: string; stat: string }[]
  }, [squad])

  return (
    <article className="card">
      <header className="card__head">
        <h3>Squad spotlight</h3>
        <button type="button" className="link-btn" onClick={() => go('profile')}>
          All {squad.length} players <ChevronRight size={14} />
        </button>
      </header>

      <div className="spotlight">
        {picks.map((pick) => (
          <button key={pick.tag} type="button" className="spot" onClick={() => go('profile')}>
            <img src={pick.p.photo} alt="" width="54" height="54" loading="lazy" />
            <span className="spot__text">
              <small>{pick.tag}</small>
              <strong>{pick.p.name}</strong>
              <span>{pick.stat}</span>
            </span>
          </button>
        ))}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------ latest clip */
