import { useMemo } from 'react'
import { ChevronRight } from '../../components/icons'
import { CLUB as club } from '../../data/squad'
import { useLang } from '../../i18n/context'
import type { StringKey } from '../../i18n/strings'
import type { GoTo } from './shared'

export function SquadSpotlight({ go }: GoTo) {
  const { t, n } = useLang()
  const squad = club.squad
  const picks = useMemo(() => {
    const byGoals = [...squad].sort((a, b) => b.totals.goals - a.totals.goals)[0]
    const byApps = [...squad].sort((a, b) => b.totals.appearances - a.totals.appearances)[0]
    const captain = squad.find((p) => p.armband === 'Captain')
    return [
      byGoals && {
        p: byGoals,
        tagKey: 'stat.topScorer' as StringKey,
        stat: t('stat.nGoals', { n: byGoals.totals.goals }),
      },
      byApps && {
        p: byApps,
        tagKey: 'stat.mostApps' as StringKey,
        stat: t('stat.nApps', { n: byApps.totals.appearances }),
      },
      captain && { p: captain, tagKey: 'stat.captain' as StringKey, stat: `#${captain.number}` },
    ].filter(Boolean) as { p: (typeof squad)[number]; tagKey: StringKey; stat: string }[]
    // `t` is a dependency: the stat strings are built here, not at render.
  }, [squad, t])

  return (
    <article className="card">
      <header className="card__head">
        <h3>{t('home.spotlight')}</h3>
        <button type="button" className="link-btn" onClick={() => go('profile')}>
          {t('home.allPlayers', { n: squad.length })} <ChevronRight size={14} />
        </button>
      </header>

      <div className="spotlight">
        {picks.map((pick) => (
          <button key={pick.tagKey} type="button" className="spot" onClick={() => go('profile')}>
            <img src={pick.p.photo} alt="" width="54" height="54" loading="lazy" />
            <span className="spot__text">
              <small>{t(pick.tagKey)}</small>
              <strong>{n(pick.p.name, pick.p.nameKm)}</strong>
              <span>{pick.stat}</span>
            </span>
          </button>
        ))}
      </div>
    </article>
  )
}

/* ------------------------------------------------------------ latest clip */
