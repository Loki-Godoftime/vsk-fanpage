import { useCallback, useEffect, useRef, useState } from 'react'
import { MoonIcon, SunIcon } from './icons'
import { TABS, type TabId } from '../navigation'
import type { Theme } from '../hooks/useTheme'
import { FAN_PAGE } from '../data/social'
import { useLang } from '../i18n/context'

type Props = {
  active: TabId
  onChange: (id: TabId) => void
  theme: Theme
  onToggleTheme: () => void
}

export function TopNav({ active, onChange, theme, onToggleTheme }: Props) {
  const { lang, setLang, t } = useLang()
  const navRef = useRef<HTMLElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)
  /*
   * The pill strip scrolls sideways with its scrollbar hidden, so without a
   * cue there is no way to tell that sections are off-screen. These flags
   * drive a fade on whichever edge still has content behind it.
   */
  const [edges, setEdges] = useState({ start: false, end: false })

  const measure = useCallback(() => {
    const el = navRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setEdges({ start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 })
  }, [])

  useEffect(() => {
    const el = navRef.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
    // `lang` is a dependency because Khmer labels are wider than the English
    // ones — the overflow fades are wrong until the strip is measured again.
  }, [measure, lang])

  // Keep the current section in view when the strip is too narrow to show all of it.
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [active])

  return (
    <header className="topnav">
      <button type="button" className="topnav__brand" onClick={() => onChange('home')}>
        <span className="brand-mark">
          <img src="/brand/vsk-monogram.png" alt="Visakha FC" />
        </span>
        <span className="topnav__brand-text">{t('shell.tagline')}</span>
      </button>

      <div
        className={`topnav__rail${edges.start ? ' has-start' : ''}${edges.end ? ' has-end' : ''}`}
      >
        <nav className="topnav__nav" aria-label={t('nav.home')} ref={navRef} onScroll={measure}>
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = tab.id === active

            return (
              <button
                key={tab.id}
                type="button"
                ref={isActive ? activeRef : undefined}
                className={`nav-pill${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onChange(tab.id)}
              >
                <Icon size={17} />
                <span>{t(tab.labelKey)}</span>
              </button>
            )
          })}
        </nav>
      </div>

      <div className="topnav__end">
        <a
          className="topnav__club"
          href={FAN_PAGE.url}
          target="_blank"
          rel="noreferrer"
          title={`${FAN_PAGE.name} on Facebook`}
        >
          <span>{FAN_PAGE.name}</span>
        </a>

        {/*
          * Both languages are on screen, each written in its own script, and
          * the active one is marked. A single toggle labelled in the OTHER
          * language has to be read before it can be understood; this says what
          * the choices are and which one you are in without being read at all.
          *
          * Two buttons rather than one switch: picking the language you are
          * already in is then a no-op instead of a surprise.
          */}
        <div className="lang-switch" role="group" aria-label={t('shell.langTitle')}>
          <button
            type="button"
            lang="en"
            className={`lang-switch__opt${lang === 'en' ? ' is-active' : ''}`}
            aria-pressed={lang === 'en'}
            onClick={() => setLang('en')}
          >
            EN
          </button>
          <button
            type="button"
            lang="km"
            className={`lang-switch__opt${lang === 'km' ? ' is-active' : ''}`}
            aria-pressed={lang === 'km'}
            onClick={() => setLang('km')}
          >
            ខ្មែរ
          </button>
        </div>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? t('shell.toLight') : t('shell.toDark')}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          <span className="theme-toggle__track">
            <span className="theme-toggle__thumb">
              {theme === 'dark' ? <MoonIcon size={14} /> : <SunIcon size={14} />}
            </span>
          </span>
        </button>
      </div>
    </header>
  )
}
