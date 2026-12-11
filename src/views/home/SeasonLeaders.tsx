import { useMemo } from 'react'
import { ChevronRight } from '../../components/icons'
import { CURRENT_SEASON } from '../../data/form'
import { SQUAD, currentSeasonRow, isKeeper, type Player } from '../../data/squad'
import { initials } from '../../lib/initials'
import type { GoTo } from './shared'

type Metric = {
  key: string
  label: string
  /** Null for a player the metric does not apply to — keepers only, for clean sheets. */
  value: (p: Player) => number | null
}

const METRICS: Metric[] = [
  { key: 'goals', label: 'Goals', value: (p) => currentSeasonRow(p)?.goals ?? 0 },
  { key: 'assists', label: 'Assists', value: (p) => currentSeasonRow(p)?.assists ?? 0 },
  { key: 'mvp', label: 'Player of the match', value: (p) => currentSeasonRow(p)?.mvp ?? 0 },
  {
    key: 'cleanSheets',
    label: 'Clean sheets',
    value: (p) => (isKeeper(p) ? currentSeasonRow(p)?.cleanSheets ?? 0 : null),
  },
]

type Leader = { key: string; label: string; player: Player; value: number }

/**
 * Who is leading the club this season, by metric.
 *
 * Only the current league campaign counts, and only metrics somebody has
 * actually registered: a "Top scorer — 0 goals" row would assert a standing
 * nobody holds. If the season has not produced a single number yet, the whole
 * card stays out of the grid rather than showing four empty rows.
 */
export function SeasonLeaders({ go }: GoTo) {
  const leaders = useMemo<Leader[]>(() => {
    return METRICS.flatMap((metric) => {
      const ranked = SQUAD.map((p) => ({ p, v: metric.value(p) }))
        .filter((x): x is { p: Player; v: number } => x.v !== null && x.v > 0)
        // Level on the metric: the player who needed fewer appearances leads.
        .sort((a, b) => b.v - a.v || (currentSeasonRow(a.p)?.apps ?? 0) - (currentSeasonRow(b.p)?.apps ?? 0))

      const top = ranked[0]
      return top ? [{ key: metric.key, label: metric.label, player: top.p, value: top.v }] : []
    })
  }, [])

  if (leaders.length === 0) return null

  const scale = Math.max(...leaders.map((l) => l.value))

  return (
    <article className="card">
      <header className="card__head">
        <div className="card__titles">
          <h3>Leading this season</h3>
          <p className="card__sub">{CURRENT_SEASON.label}</p>
        </div>
        <button type="button" className="link-btn" onClick={() => go('profile')}>
          Squad <ChevronRight size={14} />
        </button>
      </header>

      <ul className="leaders">
        {leaders.map((l) => (
          <li key={l.key}>
            <button type="button" className="leader" onClick={() => go('profile')}>
              <span className="leader__face">
                {l.player.photo ? (
                  <img src={l.player.photo} alt="" width="40" height="40" loading="lazy" />
                ) : (
                  <span className="leader__initials">{initials(l.player.name)}</span>
                )}
              </span>

              <span className="leader__text">
                <small>{l.label}</small>
                <strong>{l.player.name}</strong>
              </span>

              <span className="leader__meter" aria-hidden="true">
                <span className="leader__fill" style={{ width: `${(l.value / scale) * 100}%` }} />
              </span>

              <b className="leader__value">{l.value}</b>
            </button>
          </li>
        ))}
      </ul>
    </article>
  )
}
