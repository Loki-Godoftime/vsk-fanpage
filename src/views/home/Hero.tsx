import { AnniversaryFireworks } from '../../components/AnniversaryFireworks'
import { ChevronRight } from '../../components/icons'
import { outcome, recentForm } from '../../data/form'
import { CLUB as club } from '../../data/squad'
import { CURRENT_TABLE as SEASON, HOME_SLUG } from '../../data/standings'
import { useLang } from '../../i18n/context'
import type { GoTo } from './shared'

/*
 * 11th, 12th and 13th are the exceptions that a bare `n % 10` lookup gets
 * wrong. The league table never reaches them, but the anniversary count will
 * in 2027, so the check is written out properly rather than assumed away.
 */
function ordinal(n: number) {
  const tens = n % 100
  if (tens >= 11 && tens <= 13) return 'th'
  return ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'
}

/*
 * The club was founded in 2016, so the 2026/27 season is its tenth — a fact
 * the hero reads off the data rather than being told, which is why no "10"
 * appears anywhere in this file.
 *
 * It shows only on fifth years. A banner this loud is a campaign, not
 * furniture: without the gate the page would quietly announce an "11th
 * anniversary" next August and look like nobody was watching.
 */
function anniversary() {
  const seasonStart = Number(SEASON.label.slice(0, 4))
  const founded = Number(club.founded)
  if (!seasonStart || !founded) return null
  const years = seasonStart - founded
  return years > 0 && years % 5 === 0 ? { years, seasonStart, founded } : null
}

export function Hero({ go }: GoTo) {
  const { lang, t, n } = useLang()
  const me = SEASON.rows.find((r) => r.slug === HOME_SLUG)
  const form = recentForm()
  const anniv = anniversary()

  return (
    <section className={`hero${anniv ? ' hero--anniv' : ''}`}>
      {anniv && <AnniversaryFireworks />}

      {/*
        The mark stays English in both languages: it is the club's campaign
        lockup, the same artwork on the shirts and the stand, so it is treated
        as a logo rather than as a sentence. `lang="en"` says so to screen
        readers and to the Khmer stylesheet alike.

        The numeral is drawn twice. The visible face is a gradient clipped to
        the glyphs, and CSS paints text-shadow ON TOP of a clipped background
        — so the extrusion cannot live on the same element or it would flood
        the glyph interiors. The second copy sits behind, carries the shadow
        stack, and is hidden from assistive tech.
      */}
      {anniv && (
        <div className="anniv" lang="en">
          <span className="anniv__num">
            <span className="anniv__depth" aria-hidden="true">
              {anniv.years}
              <sup>{ordinal(anniv.years)}</sup>
            </span>
            <span className="anniv__face">
              {anniv.years}
              <sup>{ordinal(anniv.years)}</sup>
            </span>
          </span>
          <span className="anniv__word">Anniversary</span>
          <span className="anniv__span">
            {anniv.founded} – {anniv.seasonStart}
          </span>
        </div>
      )}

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
            {lang === 'en' && <sup>{ordinal(me.pos)}</sup>}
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
