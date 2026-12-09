import { MoonIcon, SunIcon } from './icons'
import { TABS, type TabId } from '../navigation'
import type { Theme } from '../hooks/useTheme'
import club from '../data/generated/club.json'

type Props = {
  active: TabId
  onChange: (id: TabId) => void
  theme: Theme
  onToggleTheme: () => void
}

export function TopNav({ active, onChange, theme, onToggleTheme }: Props) {
  return (
    <header className="topnav">
      <button type="button" className="topnav__brand" onClick={() => onChange('home')}>
        <span className="brand-mark">
          <img src="/brand/vsk-monogram.png" alt="Visakha FC" />
        </span>
        <span className="topnav__brand-text">Fan webpage</span>
      </button>

      <nav className="topnav__nav" aria-label="Sections">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = tab.id === active

          return (
            <button
              key={tab.id}
              type="button"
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

      <div className="topnav__end">
        <span className="topnav__club">
          <img src={club.crest} alt="" width="26" height="26" />
          <span>{club.nickname}</span>
        </span>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          <span className="theme-toggle__track">
            <span className="theme-toggle__thumb">{theme === 'dark' ? <MoonIcon size={14} /> : <SunIcon size={14} />}</span>
          </span>
        </button>
      </div>
    </header>
  )
}
