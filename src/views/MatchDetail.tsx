/**
 * One match, as a summary.
 *
 * Scope is CPL's "Match summary" panel and nothing else: the scoreline, the
 * half-time score, and the event timeline. Lineups and team statistics are a
 * separate panel there and are not synced, so there is nothing here that can
 * render half-empty.
 *
 * It opens as an overlay rather than a tab, following PlayerDetail: the list
 * behind it keeps its season, its filter and its scroll position, so closing
 * returns you to the row you tapped instead of the top of the page.
 */
import { useEffect, useMemo, useRef } from 'react'
import { BallIcon, CardIcon, ChevronLeft, SubIcon } from '../components/icons'
import type { Match } from '../data/form'
import { chronological, fullTime, halfTime, summaryFor, type EventKind, type MatchEvent } from '../data/matches'
import { useLang } from '../i18n/context'
import { formatDate } from '../i18n/dates'
import type { StringKey } from '../i18n/strings'

const LABEL: Record<EventKind, StringKey> = {
  goal: 'ev.goal',
  penalty: 'ev.penalty',
  own: 'ev.own',
  yellow: 'ev.yellow',
  red: 'ev.red',
  sub: 'ev.sub',
  other: 'ev.other',
}

function EventIcon({ type }: { type: EventKind }) {
  if (type === 'sub') return <SubIcon size={15} />
  if (type === 'yellow' || type === 'red') return <CardIcon size={15} />
  return <BallIcon size={15} />
}

function EventCard({
  event,
  index,
  crest,
}: {
  event: MatchEvent
  index: number
  /** The club this event belongs to — shown only where the column cannot say so. */
  crest: string
}) {
  const { t, n } = useLang()
  const isGoal = event.type === 'goal' || event.type === 'penalty' || event.type === 'own'

  return (
    <article
      className={`mev mev--${event.side} mev--${event.type}${isGoal ? ' is-goal' : ''}`}
      /*
       * The stagger index is a custom property rather than an inline
       * animation-delay so the stylesheet keeps control of the timing — and so
       * the reduced-motion block can cancel it in one place.
       */
      style={{ '--i': index } as React.CSSProperties}
    >
      <span className="mev__icon" aria-hidden="true">
        <EventIcon type={event.type} />
      </span>

      {/*
        * On a phone the two columns collapse into one, so an event's position
        * no longer says which club it belongs to. This crest carries that,
        * and is hidden again as soon as the columns return.
        */}
      {crest && <img className="mev__club" src={crest} alt="" width="18" height="18" />}

      <span className="mev__copy">
        <small className="mev__label">{t(LABEL[event.type])}</small>
        <strong className="mev__player">{n(event.player, event.playerKm)}</strong>
        {event.detail && (
          <small className="mev__detail">
            <span className="mev__tag">{event.type === 'sub' ? t('ev.off') : t('ev.assist')}</span>{' '}
            {/*
              * CPL writes the assist as "Assist: NAME"; the tag beside it
              * already says so, so the prefix is stripped rather than printed
              * twice in two different languages.
              */}
            {n(event.detail.replace(/^assist:\s*/i, ''), event.detailKm)}
          </small>
        )}
      </span>

      {event.photo && (
        <img className="mev__face" src={event.photo} alt="" width="38" height="38" loading="lazy" />
      )}
    </article>
  )
}

type Props = { match: Match; onClose: () => void }

export function MatchDetail({ match, onClose }: Props) {
  const { lang, t, n } = useLang()
  const closeRef = useRef<HTMLButtonElement>(null)
  const summary = summaryFor(match.id)

  const events = useMemo(() => (summary ? chronological(summary.events) : []), [summary])

  // Escape closes, and focus starts on the close button — same as PlayerDetail.
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const ft = summary && fullTime(summary)
  const ht = summary && halfTime(summary)
  const home = n(match.home.name, match.home.nameKm)
  const away = n(match.away.name, match.away.nameKm)

  return (
    <div className="pstage" role="dialog" aria-modal="true" aria-label={`${home} – ${away}`}>
      <button type="button" className="pstage__scrim" aria-label={t('ms.close')} onClick={onClose} />

      <div className="pstage__panel mstage">
        <div className="aura" aria-hidden="true">
          <span className="aura__bloom aura__bloom--a" />
          <span className="aura__bloom aura__bloom--b" />
          <span className="aura__net" />
        </div>

        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="circle-btn"
              onClick={onClose}
              aria-label={t('ms.close')}
              ref={closeRef}
            >
              <ChevronLeft />
            </button>
            <h1 className="topbar__title">{t('ms.summary')}</h1>
          </div>

          <div className="topbar__right">
            <a className="link-btn" href={match.url} target="_blank" rel="noreferrer">
              {t('ms.onCpl')}
            </a>
          </div>
        </header>

        <div className="mstage__body">
          <section className="mscore">
            <div className="mscore__side">
              <img src={match.home.logo} alt="" width="62" height="62" />
              <strong>{home}</strong>
            </div>

            <div className="mscore__mid">
              {match.score ? (
                <span className="mscore__line">
                  <b>{match.score.home}</b>
                  <i>:</i>
                  <b>{match.score.away}</b>
                </span>
              ) : (
                <span className="mscore__vs">{t('next.vs')}</span>
              )}

              <span className="mscore__state">
                {match.score ? t('ms.fullTime') : t('ms.upcoming')}
              </span>

              {ht && (
                <span className="mscore__ht">
                  {t('ms.halfTime')} <b>{ht.score}</b>
                </span>
              )}
            </div>

            <div className="mscore__side">
              <img src={match.away.logo} alt="" width="62" height="62" />
              <strong>{away}</strong>
            </div>
          </section>

          {events.length > 0 ? (
            <section className="mtl">
              <span className="mtl__spine" aria-hidden="true" />
              <ol className="mtl__list">
                {events.map((event, i) => (
                  <li key={`${event.minute}-${event.side}-${event.player}-${i}`} className="mtl__row">
                    <div className="mtl__slot mtl__slot--home">
                      {event.side === 'home' && (
                        <EventCard event={event} index={i} crest={match.home.logo} />
                      )}
                    </div>

                    <span className="mtl__minute" style={{ '--i': i } as React.CSSProperties}>
                      {event.minute}
                    </span>

                    <div className="mtl__slot mtl__slot--away">
                      {event.side === 'away' && (
                        <EventCard event={event} index={i} crest={match.away.logo} />
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : (
            <p className="empty">{match.score ? t('ms.noSummary') : t('ms.upcoming')}</p>
          )}

          <dl className="minfo">
            <div>
              <dt>{t('ms.date')}</dt>
              <dd>{formatDate(match.date, lang)}</dd>
            </div>
            <div>
              <dt>{t('ms.venue')}</dt>
              <dd>{match.venue || '—'}</dd>
            </div>
            <div>
              <dt>{t('ms.kickoff')}</dt>
              <dd>{match.kickOff || '—'}</dd>
            </div>
            {match.week && (
              <div>
                <dt>{t('next.week')}</dt>
                <dd>{match.week}</dd>
              </div>
            )}
            {ft && (
              <div>
                <dt>{t('ms.fullTime')}</dt>
                <dd>{ft.score}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  )
}
