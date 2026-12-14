import { useEffect, useMemo } from 'react'
import { Sparkline } from '../../components/Sparkline'
import { ChevronLeft, ChevronRight } from '../../components/icons'
import { useLang } from '../../i18n/context'
import { initials } from '../../lib/initials'
import { CLUB, isKeeper, seasonCount, type Player } from '../../data/squad'
import { recentForm } from '../../data/form'
import { RecentFormPanel } from './RecentFormPanel'
import { CareerTable } from './CareerTable'

type Props = {
  player: Player
  onClose: () => void
  onPrev: () => void
  onNext: () => void
}

/**
 * Split the name so the surname gets its own line, the way the reference
 * layout stacks it. One-word names stay on a single line.
 */
function nameLines(name: string): string[] {
  const parts = name.trim().split(/\s+/)
  if (parts.length < 2) return parts
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]]
}

export function PlayerDetail({ player, onClose, onPrev, onNext }: Props) {
  const { t, n } = useLang()
  // Escape closes; arrows walk the squad without going back to the grid.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft') onPrev()
      else if (e.key === 'ArrowRight') onNext()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  // Lock the page behind the overlay.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const form = useMemo(() => recentForm(), [])
  const lastOpponent = form[0] && (form[0].home.isVisakha ? form[0].away : form[0].home)

  const keeper = isKeeper(player)
  const seasons = useMemo(() => seasonCount(player.career), [player.career])
  const totals = player.totals
  /*
   * Khmer where CPL has it. `initials()` below deliberately stays on the
   * English name: initials are a Latin convention, and the first glyph of a
   * Khmer name is a consonant that may carry a vowel sign belonging to the
   * rest of the syllable — slicing it off produces a fragment, not an initial.
   */
  const displayName = n(player.name, player.nameKm)
  const lines = nameLines(displayName)

  // Headline stat is whatever the position is actually judged on.
  const primary = keeper
    ? { value: totals.cleanSheets, caption: ['Clean sheets', 'career'] }
    : { value: totals.goals, caption: ['Goals scored', 'career'] }

  // Appearances per season, oldest first — the source lists newest first.
  const trend = useMemo(
    () => player.career.map((r) => r.apps).reverse(),
    [player.career],
  )

  const tiles = [
    { label: 'Appearances', value: totals.appearances },
    ...(keeper ? [] : [{ label: 'Assists', value: totals.assists }]),
    { label: 'Sub apps', value: totals.subs },
    { label: 'MVP', value: totals.mvp },
  ]

  return (
    <div className="pstage" role="dialog" aria-modal="true" aria-label={displayName}>
      <button type="button" className="pstage__scrim" aria-label="Close" onClick={onClose} />

      <div className="pstage__panel">
        <div className="aura" aria-hidden="true">
          <span className="aura__bloom aura__bloom--a" />
          <span className="aura__bloom aura__bloom--b" />
          <span className="aura__net" />
        </div>

        <header className="topbar">
          <div className="topbar__left">
            <button type="button" className="circle-btn" onClick={onClose} aria-label="Back to squad">
              <ChevronLeft />
            </button>
            <h1 className="topbar__title">All Players</h1>
          </div>

          <div className="topbar__right">
            <button type="button" className="topbar__next" onClick={onPrev}>
              <span className="circle-btn circle-btn--sm">
                <ChevronLeft size={16} />
              </span>
              <span>Previous</span>
            </button>
            <button type="button" className="topbar__next" onClick={onNext}>
              <span>{t('sq.nextPlayer')}</span>
              <span className="circle-btn circle-btn--sm">
                <ChevronRight size={16} />
              </span>
            </button>
          </div>
        </header>

        <div className="stage">
          <div className="stage__main">
            {/* Depth cue: the cutout sits in front of the name block. */}
            <div className="hero-figure" aria-hidden="true">
              <span className="hero-figure__net" />
              {player.photo ? (
                <img className="hero-figure__photo" src={player.photo} alt="" />
              ) : (
                <span className="hero-figure__initials">{initials(player.name)}</span>
              )}
            </div>

            <div className="identity">
              <span className="eyebrow">
                Number {player.number || '—'} · {player.detailPosition || player.position} ·{' '}
                {player.nationality}
              </span>

              <h2 className="display-name">
                {lines.map((line, i) => (
                  <span key={line + i} className="display-name__line">
                    {line}
                    {i === lines.length - 1 && (
                      <span className="display-name__crest">
                        <img src={CLUB.crest} alt="" width="42" height="42" />
                      </span>
                    )}
                  </span>
                ))}
              </h2>

              <div className="chip-row">
                <span className="chip">{CLUB.name}</span>
                {player.dateOfBirth && <span className="chip">Born {player.dateOfBirth}</span>}
                {player.age && <span className="chip">Age {player.age}</span>}
                {seasons > 0 && (
                  <span className="chip">
                    {seasons} {seasons === 1 ? 'season' : 'seasons'}
                  </span>
                )}
                {player.armband && <span className="chip chip--armband">{player.armband}</span>}
              </div>
            </div>

            <div className="stat-cluster">
              {player.source !== 'roster' && (
              <div className="form-pill">
                <img src={CLUB.crest} alt="" width="22" height="22" />
                {lastOpponent && <img src={lastOpponent.logo} alt="" width="22" height="22" />}
                <Sparkline points={trend} />
              </div>
              )}

              {player.source === 'roster' ? (
                /*
                 * Zeroed tiles would read as "0 goals, 0 appearances" — a
                 * claim, not an absence. Say what is actually known instead.
                 */
                <p className="no-record">
                  CPL publishes no profile for this player, so there are no appearances, goals or
                  cards to show — not nought of them.
                </p>
              ) : (
                <>
                  <div className="stat-row">
                    <div className="stat-card stat-card--primary">
                      <strong className="stat-card__value">{primary.value}</strong>
                      <span className="stat-card__caption">
                        {primary.caption[0]}
                        <br />
                        {primary.caption[1]}
                      </span>
                    </div>

                    <div className="stat-tiles">
                      {tiles.map((tile) => (
                        <div key={tile.label} className="stat-tile">
                          <strong>{tile.value}</strong>
                          <span>{tile.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card-row">
                    <span className="card-chip card-chip--yellow">{totals.yellow} yellow</span>
                    <span className="card-chip card-chip--red">{totals.red} red</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <RecentFormPanel player={player} />
        </div>


        <CareerTable player={player} />

        <p className="source-note">
          {player.source === 'roster' ? 'Listed on' : 'Career record from'}{' '}
          <a href={player.url} target="_blank" rel="noreferrer">
            {player.source === 'roster' ? 'the club’s Wikipedia roster' : 'cpl-cambodia.com'}
          </a>
          {player.photoCredit && (
            <>
              {' · '}Photo{' '}
              <a href={player.photoCredit.sourceUrl} target="_blank" rel="noreferrer">
                {player.photoCredit.author}
              </a>
              ,{' '}
              <a href={player.photoCredit.licenseUrl} target="_blank" rel="noreferrer">
                {player.photoCredit.license}
              </a>
              , {player.photoCredit.changes}
            </>
          )}
        </p>
      </div>
    </div>
  )
}
