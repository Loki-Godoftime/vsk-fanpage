import { useCallback, useEffect, useRef, useState } from 'react'
import { MoonIcon, SunIcon } from './icons'
import { TABS, type TabId } from '../navigation'
import type { Theme } from '../hooks/useTheme'
import { FAN_PAGE } from '../data/social'
import club from '../data/generated/club.json'

type Props = {
  active: TabId
  onChange: (id: TabId) => void
  theme: Theme
  onToggleTheme: () => void
}

export function TopNav({ active, onChange, theme, onToggleTheme }: Props) {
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
  }, [measure])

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
        <span className="topnav__brand-text">Fan webpage</span>
      </button>

      <div
        className={`topnav__rail${edges.start ? ' has-start' : ''}${edges.end ? ' has-end' : ''}`}
      >
        <nav className="topnav__nav" aria-label="Sections" ref={navRef} onScroll={measure}>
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
                <span>{tab.label}</span>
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
          <img src={club.crest} alt="" width="26" height="26" />
          <span>{FAN_PAGE.name}</span>
        </a>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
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
