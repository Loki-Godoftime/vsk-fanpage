import { ChevronRight } from '../../components/icons'
import { outcome, recentForm } from '../../data/form'
import { CLUB as club } from '../../data/squad'
import { CURRENT_TABLE as SEASON, HOME_SLUG } from '../../data/standings'
import { useLang } from '../../i18n/context'
import type { GoTo } from './shared'

export function Hero({ go }: GoTo) {
  const { lang, t, n } = useLang()
  const me = SEASON.rows.find((r) => r.slug === HOME_SLUG)
  const form = recentForm()

  return (
    <section className="hero">
      <div className="hero__id">
        <img className="hero__crest" src={club.crest} alt="" width="104" height="104" />

        <div className="hero__text">
          <span className="eyebrow">
            {t('hero.league')} · {SEASON.label}
          </span>
          {/* The Khmer name is one word — វិសាខា — with no "FC" to set apart,
              so the two-tone split only applies to the English title. */}
          <h1>{lang === 'km' ? club.nameKm : <>Visakha <span>FC</span></>}</h1>
          <p className="hero__sub">
            “{n(club.nickname, club.nicknameKm)}” · {t('hero.founded')} {club.founded} ·{' '}
            {club.location}
          </p>

          <div className="hero__form">
            <span className="hero__form-label">{t('hero.last5')}</span>
            {[...form].reverse().map((m) => {
              const r = outcome(m)
              return (
                <span key={m.id} className={`form-dot form-dot--${r}`} title={`${m.home.abbr} ${m.score!.home}–${m.score!.away} ${m.away.abbr}`}>
                  {r.toUpperCase()}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      {me && (
        <button type="button" className="hero__rank" onClick={() => go('table')}>
          <span className="hero__rank-pos">
            {me.pos}
            {/* Khmer has no ordinal suffix — "ទី" would precede the number,
                which the big-numeral treatment here cannot carry. */}
            {lang === 'en' && (
              <sup>{me.pos === 1 ? 'st' : me.pos === 2 ? 'nd' : me.pos === 3 ? 'rd' : 'th'}</sup>
            )}
          </span>
          <span className="hero__rank-label">{t('hero.inLeague')}</span>
          <span className="hero__rank-grid">
            <span>
              <b>{me.played}</b>
              {t('hero.played')}
            </span>
            <span>
              <b>{me.points}</b>
              {t('hero.points')}
            </span>
            <span>
              <b>
                {me.gd > 0 ? '+' : ''}
                {me.gd}
              </b>
              {t('hero.gd')}
            </span>
          </span>
          <span className="hero__rank-cta">
            {t('hero.fullTable')} <ChevronRight size={14} />
          </span>
        </button>
      )}
    </section>
  )
}

/* ------------------------------------------------------------ next match */

/*
 * Kick-off is stored as a local wall-clock time ("2026-12-12", "18:00") with
 * no zone, which `new Date()` reads in the VIEWER's zone. That is right for
 * the Cambodian audience this is built for; a fan abroad sees their own clock
 * count down to the same instant only if their device is set to ICT.
 */
