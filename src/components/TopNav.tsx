import { useCallback, useEffect, useRef, useState } from 'react'
import { CloseIcon, MoonIcon, SunIcon } from './icons'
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

/*
 * The width at which the pill rail gives up and becomes a drawer. It is
 * written out here as well as in the stylesheet because the component has to
 * know when the drawer has stopped existing — a drawer left "open" after the
 * viewport grows is invisible but still holds focus.
 */
const DRAWER_MAX = 680

export function TopNav({ active, onChange, theme, onToggleTheme }: Props) {
  const { lang, setLang, t } = useLang()
  const navRef = useRef<HTMLElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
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

  /*
   * Growing past the breakpoint takes the drawer away whether or not it was
   * closed first, leaving it flagged open behind a `display: none`. Shrink
   * back and it is standing there already open, which nobody asked for.
   *
   * This watches `resize` rather than a `matchMedia` change event. The media
   * query is the obvious tool and it was the first attempt, but its change
   * event did not fire when the viewport was resized under test, and a
   * cleanup path that silently never runs is worse than none. `resize` fires.
   *
   * The scroll lock is NOT left to this: 20-nav-drawer.css scopes it inside
   * the same breakpoint so it cannot outlive the drawer even if this misses.
   */
  useEffect(() => {
    if (!menuOpen) return
    const sync = () => window.innerWidth > DRAWER_MAX && setMenuOpen(false)
    window.addEventListener('resize', sync)
    sync()
    return () => window.removeEventListener('resize', sync)
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    /*
     * The page scrolls in `.view--scroll`, not on the body, so locking the
     * body would do nothing. A root attribute lets the stylesheet freeze the
     * right element without this file knowing which one it is.
     */
    document.documentElement.dataset.navOpen = 'true'
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      delete document.documentElement.dataset.navOpen
    }
  }, [menuOpen])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    // Dropping focus to the top of the document would lose the reader's place.
    burgerRef.current?.focus()
  }, [])

  const pick = (id: TabId) => {
    onChange(id)
    closeMenu()
  }

  /*
   * The drawer is a sibling of the bar, not a child of it, and that is
   * load-bearing rather than tidy.
   *
   * `.topnav` carries `backdrop-filter`, and a filtered element becomes the
   * containing block for any `position: fixed` inside it. Nested in the
   * header, the drawer and its scrim were clipped to the bar's own 73px — a
   * full-height panel rendering as a 73px sliver. `.app` has no filter, so
   * out here `fixed` means the viewport again.
   */
  return (
    <>
      <header className="topnav">
        <button
          ref={burgerRef}
          type="button"
          className={`nav-burger${menuOpen ? ' is-open' : ''}`}
          aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          aria-expanded={menuOpen}
          aria-controls="nav-drawer"
          onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
        >
          <span className="nav-burger__box" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>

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

      {/*
        Kept mounted so it can animate out, and held `inert` while closed so
        its six buttons stay out of the tab order on the way past. Above the
        breakpoint the stylesheet takes it out of the layout entirely.
      */}
      <div
        id="nav-drawer"
        className={`nav-drawer${menuOpen ? ' is-open' : ''}`}
        inert={!menuOpen}
      >
        <div className="nav-drawer__scrim" onClick={closeMenu} />

        <nav className="nav-drawer__panel" aria-label={t('nav.menu')}>
          <div className="nav-drawer__head">
            <span className="nav-drawer__title">{t('nav.menu')}</span>
            <button
              ref={closeRef}
              type="button"
              className="nav-drawer__close"
              aria-label={t('nav.closeMenu')}
              onClick={closeMenu}
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <ul className="nav-drawer__list">
            {TABS.map((tab, i) => {
              const Icon = tab.icon
              const isActive = tab.id === active

              return (
                <li key={tab.id} style={{ '--i': i } as React.CSSProperties}>
                  <button
                    type="button"
                    className={`nav-drawer__item${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => pick(tab.id)}
                  >
                    <Icon size={19} />
                    <span>{t(tab.labelKey)}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <a
            className="nav-drawer__club"
            href={FAN_PAGE.url}
            target="_blank"
            rel="noreferrer"
          >
            {FAN_PAGE.name}
          </a>
        </nav>
      </div>
    </>
  )
}
