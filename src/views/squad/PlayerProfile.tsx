import { useMemo, useState } from 'react'
import { TopBar } from '../../components/TopBar'
import { Aura } from '../../components/Aura'
import { useT } from '../../i18n/context'
import { PlayerDetail } from './PlayerDetail'
import {
  CLUB,
  GROUP_ORDER,
  GROUP_SHORT as SHORT,
  ORDERED_SQUAD as ORDERED,
  SQUAD,
} from '../../data/squad'
import { CURRENT_SEASON } from '../../data/form'
import { ClubHero } from './ClubHero'
import { PlayerCard } from './PlayerCard'

export function PlayerProfile() {
  const t = useT()
  const [group, setGroup] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ORDERED.filter((p) => {
      if (group !== 'all' && p.position !== group) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.detailPosition || p.position).toLowerCase().includes(q) ||
        p.number === q
      )
    })
  }, [group, query])

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of SQUAD) map.set(p.position, (map.get(p.position) ?? 0) + 1)
    return map
  }, [])

  // Prev/next walks the full squad, not the filtered slice — the detail view
  // is its own context once you're in it.
  const open = openIndex === null ? null : ORDERED[openIndex]
  const step = (delta: number) =>
    setOpenIndex((i) => (i === null ? null : (i + delta + ORDERED.length) % ORDERED.length))

  return (
    <div className="view view--scroll has-aura">
      <Aura motes={14} />

      <TopBar title={t('sq.title')}>
        <div className="segmented" role="tablist" aria-label={t('sq.positionPicker')}>
          <button
            type="button"
            role="tab"
            aria-selected={group === 'all'}
            className={`segmented__btn${group === 'all' ? ' is-active' : ''}`}
            onClick={() => setGroup('all')}
          >
            {t('sq.all')}
            <span className="segmented__count">{SQUAD.length}</span>
          </button>
          {GROUP_ORDER.filter((g) => counts.has(g)).map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={group === g}
              className={`segmented__btn${group === g ? ' is-active' : ''}`}
              onClick={() => setGroup(g)}
            >
              {SHORT[g] ?? g}
              <span className="segmented__count">{counts.get(g)}</span>
            </button>
          ))}
        </div>
      </TopBar>

      <ClubHero />

      <div className="squad-bar">
        <input
          className="search"
          type="search"
          placeholder={t('sq.searchPlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={t('sq.searchLabel')}
        />
        <span className="squad-bar__count">
          {visible.length} {t(visible.length === 1 ? 'sq.player' : 'sq.players')}
        </span>
        {/* The card numbers are this season's, not career — say which season. */}
        <span className="squad-bar__season">
          {t('sq.stats')}&nbsp;<b>{CURRENT_SEASON.label}</b>
        </span>
      </div>

      {visible.length === 0 ? (
        <p className="empty">{t('sq.noMatch', { q: query })}</p>
      ) : (
        <div className="squad-grid">
          {visible.map((p, i) => (
            <PlayerCard
              key={p.slug}
              player={p}
              index={i}
              onOpen={() => setOpenIndex(ORDERED.indexOf(p))}
            />
          ))}
        </div>
      )}

      <p className="source-note">
        Roster from{' '}
        <a href={CLUB.squadSource} target="_blank" rel="noreferrer">
          Wikipedia’s current squad
        </a>
        , every detail from{' '}
        <a href={CLUB.url} target="_blank" rel="noreferrer">
          cpl-cambodia.com
        </a>{' '}
        · refresh with <code>npm run sync:club</code>
      </p>

      {open && (
        <PlayerDetail
          player={open}
          onClose={() => setOpenIndex(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </div>
  )
}
